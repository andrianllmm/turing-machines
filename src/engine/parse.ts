import type {
  Action,
  Cell,
  Dir,
  HeadSpec,
  Machine,
  Model,
  ParseError,
  Rule,
  StateInfo,
  Sym,
  TapeSpec,
} from './types'

export const MODELS: Model[] = [
  'tm',
  'lba',
  'semi-infinite',
  'multitrack',
  'multitape',
  'multihead',
]

const HEADER_KEYS = [
  'name',
  'model',
  'tapes',
  'tracks',
  'heads',
  'input',
  'sigma',
  'blank',
  'start',
  'final',
  'nondeterministic',
] as const
type HeaderKey = (typeof HEADER_KEYS)[number]

export interface ParseResult {
  machine: Machine | null
  errors: ParseError[]
}

/** Key used to look up δ(state, reads). */
export function key(state: string, read: Cell[]): string {
  return state + '\u0000' + read.map((c) => c.join('\u0001')).join('\u0002')
}

/** Split on commas that are not inside brackets, braces or parentheses. */
export function splitTop(s: string): string[] {
  const parts: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if ('([{'.includes(ch)) depth++
    else if (')]}'.includes(ch)) depth--
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  parts.push(cur.trim())
  return parts
}

/** Index of the bracket that closes the one at `open`, or -1. */
function closing(s: string, open: number): number {
  let depth = 0
  for (let i = open; i < s.length; i++) {
    if ('([{'.includes(s[i])) depth++
    else if (')]}'.includes(s[i])) {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

const isBracketed = (s: string) => s.startsWith('[') && s.endsWith(']')

/** "[q1, 0]" → "[q1,0]"; other names are trimmed. */
export function normalizeState(s: string): string {
  const t = s.trim()
  return isBracketed(t) ? '[' + splitTop(t.slice(1, -1)).join(',') + ']' : t
}

export function stateInfo(id: string): StateInfo {
  const info: StateInfo = { id }
  if (isBracketed(id)) {
    const [base, ...stored] = splitTop(id.slice(1, -1))
    info.base = base
    info.stored = stored
  }
  const name = info.base ?? id
  const u = name.indexOf('_')
  if (u > 0 && u < name.length - 1) info.group = name.slice(u + 1)
  return info
}

function parseDir(s: string, multitrack: boolean): Dir | null {
  const t = s.trim()
  if (t === 'L' || t === 'R' || t === 'S') return t
  if (multitrack && (t === 'SL' || t === 'SR')) return t === 'SL' ? 'L' : 'R'
  return null
}

const STATE_RE = /^(\[[^\]]+\]|[^\s,()[\]{}]+)$/

/** Parse a machine description: header lines (`key: value`) and δ rules. */
export function parse(text: string): ParseResult {
  const errors: ParseError[] = []
  const header: Partial<Record<HeaderKey, { value: string; line: number }>> = {}
  const ruleLines: { text: string; line: number; note?: string }[] = []

  text.split('\n').forEach((raw, i) => {
    const line = i + 1
    const c = raw.indexOf('//')
    const note = c >= 0 ? raw.slice(c + 2).trim() || undefined : undefined
    const s = (c >= 0 ? raw.slice(0, c) : raw).trim()
    if (!s) return
    if (/^(δ|d|delta)\s*\(/.test(s)) {
      ruleLines.push({ text: s, line, note })
      return
    }
    const m = /^([a-zA-Z]+)\s*:\s*(.*)$/.exec(s)
    if (!m) {
      errors.push({
        line,
        message: 'Expected a rule like δ(q0, 0) = (q1, X, R) or a header like start: q0',
      })
      return
    }
    const k = m[1].toLowerCase() as HeaderKey
    if (!HEADER_KEYS.includes(k)) {
      errors.push({ line, message: `Unknown setting "${m[1]}". Known: ${HEADER_KEYS.join(', ')}` })
      return
    }
    if (header[k]) errors.push({ line, message: `"${k}" is set twice` })
    header[k] = { value: m[2].trim(), line }
  })

  const model = (header.model?.value ?? 'tm') as Model
  if (!MODELS.includes(model)) {
    errors.push({
      line: header.model!.line,
      message: `Unknown model. Use one of: ${MODELS.join(', ')}`,
    })
    return { machine: null, errors }
  }

  const count = (k: 'tapes' | 'tracks' | 'heads', fallback: number) => {
    const h = header[k]
    if (!h) return fallback
    const n = Number(h.value)
    if (!Number.isInteger(n) || n < 1 || n > 8) {
      errors.push({ line: h.line, message: `${k} must be a whole number from 1 to 8` })
      return fallback
    }
    return n
  }
  const nTapes = model === 'multitape' ? count('tapes', 2) : 1
  const nTracks = model === 'multitrack' ? count('tracks', 2) : 1
  const nHeads = model === 'multitape' ? nTapes : model === 'multihead' ? count('heads', 2) : 1
  for (const k of ['tapes', 'tracks', 'heads'] as const) {
    const allowed =
      (k === 'tapes' && model === 'multitape') ||
      (k === 'tracks' && model === 'multitrack') ||
      (k === 'heads' && model === 'multihead')
    if (header[k] && !allowed)
      errors.push({ line: header[k]!.line, message: `"${k}" does not apply to model ${model}` })
  }

  const blank = header.blank?.value || 'B'
  const markers: [Sym, Sym] = ['M_L', 'M_R']
  const symbol = (s: string): Sym => {
    const t = s.trim()
    if (model === 'lba' && (t === 'ML' || t === 'MR')) return t === 'ML' ? 'M_L' : 'M_R'
    return t
  }
  const multi = nHeads > 1
  const multitrack = nTracks > 1

  /** Parse one side's symbols: one cell per head. */
  const cells = (s: string, line: number, what: string): Cell[] | null => {
    const t = s.trim()
    if (multi || multitrack) {
      if (!isBracketed(t)) {
        errors.push({
          line,
          message: `${what} must be a list like [${Array(multi ? nHeads : nTracks)
            .fill('X')
            .join(', ')}]`,
        })
        return null
      }
      const items = splitTop(t.slice(1, -1)).map(symbol)
      const want = multi ? nHeads : nTracks
      if (items.length !== want) {
        errors.push({ line, message: `${what} has ${items.length} symbols, expected ${want}` })
        return null
      }
      if (items.some((x) => !x || /[\s()[\]{}]/.test(x))) {
        errors.push({ line, message: `${what} has an empty or invalid symbol` })
        return null
      }
      return multi ? items.map((x) => [x]) : [items]
    }
    const x = symbol(t)
    if (!x || /[\s,()[\]{}]/.test(x)) {
      errors.push({ line, message: `${what} must be a single symbol` })
      return null
    }
    return [[x]]
  }

  const moves = (s: string, line: number): Dir[] | null => {
    const t = s.trim()
    if (multi) {
      if (!isBracketed(t)) {
        errors.push({
          line,
          message: `Moves must be a list like [${Array(nHeads).fill('R').join(', ')}]`,
        })
        return null
      }
      const items = splitTop(t.slice(1, -1))
      if (items.length !== nHeads) {
        errors.push({ line, message: `Moves has ${items.length} entries, expected ${nHeads}` })
        return null
      }
      const ds = items.map((x) => parseDir(x, false))
      if (ds.some((d) => !d)) {
        errors.push({ line, message: 'Each move must be L, R or S' })
        return null
      }
      return ds as Dir[]
    }
    const d = parseDir(t, multitrack)
    if (!d) {
      errors.push({
        line,
        message: multitrack ? 'Move must be SL, SR or S' : 'Move must be L, R or S',
      })
      return null
    }
    return [d]
  }

  const state = (s: string, line: number): string | null => {
    const t = normalizeState(s)
    if (!STATE_RE.test(t)) {
      errors.push({ line, message: `"${s.trim()}" is not a valid state name` })
      return null
    }
    return t
  }

  const action = (s: string, line: number): Action | null => {
    const t = s.trim()
    if (!t.startsWith('(') || closing(t, 0) !== t.length - 1) {
      errors.push({ line, message: 'Expected (next state, write, move)' })
      return null
    }
    const parts = splitTop(t.slice(1, -1))
    if (parts.length !== 3) {
      errors.push({
        line,
        message: `Expected 3 parts (next state, write, move), found ${parts.length}`,
      })
      return null
    }
    const to = state(parts[0], line)
    const write = cells(parts[1], line, 'Write')
    const move = moves(parts[2], line)
    return to && write && move ? { to, write, move } : null
  }

  const rules: Rule[] = []
  const delta = new Map<string, { rule: Rule; actions: Action[] }>()
  const nondeterministic = /^(true|yes|1)$/i.test(header.nondeterministic?.value ?? '')

  for (const { text: s, line, note } of ruleLines) {
    const open = s.indexOf('(')
    const close = closing(s, open)
    if (close < 0) {
      errors.push({ line, message: 'Unbalanced parentheses' })
      continue
    }
    const lhs = splitTop(s.slice(open + 1, close))
    const rest = s.slice(close + 1).trim()
    if (lhs.length !== 2) {
      errors.push({ line, message: 'Left side must be δ(state, symbol)' })
      continue
    }
    if (!rest.startsWith('=')) {
      errors.push({ line, message: 'Expected "=" after δ(…)' })
      continue
    }
    const rhs = rest.slice(1).trim()
    const from = state(lhs[0], line)
    const read = cells(lhs[1], line, 'Read')
    let actions: (Action | null)[]
    if (rhs.startsWith('{')) {
      if (!rhs.endsWith('}')) {
        errors.push({ line, message: 'Unclosed "{"' })
        continue
      }
      actions = splitTop(rhs.slice(1, -1)).map((a) => action(a, line))
      if (!nondeterministic && actions.length > 1)
        errors.push({ line, message: 'A set of moves needs "nondeterministic: true"' })
    } else actions = [action(rhs, line)]
    if (!from || !read || actions.some((a) => !a)) continue

    const k = key(from, read)
    const existing = delta.get(k)
    if (existing) {
      if (!nondeterministic) {
        errors.push({
          line,
          message: `Second rule for the same state and symbol (first on line ${existing.rule.line}). Add "nondeterministic: true" to allow choices.`,
        })
        continue
      }
      existing.actions.push(...(actions as Action[]))
      existing.rule.actions = existing.actions
      rules.push({ from, read, actions: actions as Action[], line, note })
      continue
    }
    const rule: Rule = { from, read, actions: actions as Action[], line, note }
    rules.push(rule)
    delta.set(k, { rule, actions: [...(actions as Action[])] })
  }

  if (!rules.length && !errors.length) errors.push({ line: 1, message: 'No rules yet' })

  // States, in order of first appearance, start state first.
  const start = header.start ? normalizeState(header.start.value) : rules[0]?.from
  const final = header.final ? splitList(header.final.value).map(normalizeState) : []
  if (header.start && !STATE_RE.test(start ?? ''))
    errors.push({ line: header.start.line, message: 'Invalid start state' })
  if (!final.length)
    errors.push({
      line: header.final?.line ?? 1,
      message: 'Set at least one final state, e.g. final: qf',
    })
  const ids: string[] = []
  const add = (q: string | undefined) => q && !ids.includes(q) && ids.push(q)
  add(start)
  for (const r of rules) {
    add(r.from)
    r.actions.forEach((a) => add(a.to))
  }
  final.forEach(add)

  // Alphabets.
  const used = new Set<Sym>()
  for (const r of rules) {
    r.read.flat().forEach((x) => used.add(x))
    r.actions.forEach((a) => a.write.flat().forEach((x) => used.add(x)))
  }
  const special = new Set<Sym>([blank, ...(model === 'lba' ? markers : [])])
  const sigma = header.sigma
    ? splitList(header.sigma.value)
    : [...used].filter((x) => !special.has(x)).sort()
  if (header.sigma)
    for (const x of sigma)
      if (special.has(x)) errors.push({ line: header.sigma.line, message: `Σ cannot contain ${x}` })
  const gamma = [...new Set([...sigma, ...used, blank])]

  const input = header.input
    ? multitrack || (nTapes > 1 && header.input.value.includes('|'))
      ? header.input.value.split('|').map((x) => (x.trim() === 'ε' ? '' : x.trim()))
      : [header.input.value === 'ε' ? '' : header.input.value]
    : ['']

  const tapes: TapeSpec[] = Array.from({ length: nTapes }, () => ({
    tracks: nTracks,
    bounds: model === 'lba' ? 'markers' : model === 'semi-infinite' ? 'semi' : 'infinite',
  }))
  const heads: HeadSpec[] = Array.from({ length: nHeads }, (_, i) => ({
    tape: model === 'multitape' ? i : 0,
  }))

  if (errors.length) return { machine: null, errors: errors.sort((a, b) => a.line - b.line) }
  return {
    machine: {
      model,
      name: header.name?.value ?? 'Untitled',
      states: ids.map(stateInfo),
      sigma,
      gamma,
      start: start!,
      final,
      blank,
      markers,
      tapes,
      heads,
      nondeterministic,
      rules,
      delta,
      input,
    },
    errors: [],
  }
}

/** "a, b c" → ["a", "b", "c"]; "{a, b}" works too. */
export function splitList(s: string): string[] {
  return s
    .replace(/^\{|\}$/g, '')
    .split(/[\s,]+/)
    .filter(Boolean)
}
