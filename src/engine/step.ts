import { key } from './parse'
import type { Action, Cell, Config, Halt, Machine, Rule, Sym, Tape } from './types'

export function blankCell(m: Machine, tape: number): Cell {
  return Array(m.tapes[tape].tracks).fill(m.blank)
}

export function cellAt(m: Machine, tapes: readonly Tape[], tape: number, pos: number): Cell {
  return tapes[tape].get(pos) ?? blankCell(m, tape)
}

/** What every head reads. */
export function reads(m: Machine, c: Config): Cell[] {
  return m.heads.map((h, i) => cellAt(m, c.tapes, h.tape, c.pos[i]))
}

/**
 * The starting configuration.
 * - Input goes on tape 1 (one string per track on a multitrack tape); other tapes are blank.
 * - A linear-bounded automaton gets M_L at cell 0 and M_R after the input.
 * - Every head starts on the first input symbol.
 */
export function initial(m: Machine, input: string[]): Config {
  const tapes: Map<number, Cell>[] = m.tapes.map(() => new Map())
  const tracks = m.tapes[0].tracks
  const lba = m.model === 'lba'
  const offset = lba ? 1 : 0
  if (tracks === 1 && m.tapes.length > 1 && input.length > 1) {
    // One string per tape.
    input.slice(0, m.tapes.length).forEach((s, t) => [...s].forEach((x, i) => tapes[t].set(i, [x])))
    return { state: m.start, tapes, pos: m.heads.map(() => 0), step: 0 }
  }
  const len = Math.max(0, ...input.map((s) => [...s].length))
  for (let i = 0; i < len; i++) {
    const cell: Cell = Array.from({ length: tracks }, (_, t) => [...(input[t] ?? '')][i] ?? m.blank)
    tapes[0].set(i + offset, cell)
  }
  if (lba) {
    tapes[0].set(0, [m.markers[0]])
    tapes[0].set(len + 1, [m.markers[1]])
  }
  return { state: m.start, tapes, pos: m.heads.map(() => offset), step: 0 }
}

export type Child = {
  action: Action
  /** The next configuration, unless this move is illegal. */
  config?: Config
  /** Why this move cannot be made. */
  halt?: Halt
  /** Two heads wrote different symbols to one cell; the later head's symbol was kept. */
  conflict?: boolean
}

export type StepResult = { halt: Halt } | { rule: Rule; children: Child[] }

const isMarker = (m: Machine, s: Sym) => m.model === 'lba' && m.markers.includes(s)

/** Apply one action: write under every head (in head order), then move every head. */
export function apply(m: Machine, c: Config, action: Action): Child {
  const read = reads(m, c)
  // Linear-bounded automaton: markers stay, and the head never crosses them.
  if (m.model === 'lba') {
    for (let i = 0; i < m.heads.length; i++) {
      const r = read[i][0]
      const w = action.write[i][0]
      if (isMarker(m, r) !== isMarker(m, w) || (isMarker(m, r) && r !== w))
        return { action, halt: 'hit-marker' }
      if (
        (r === m.markers[0] && action.move[i] === 'L') ||
        (r === m.markers[1] && action.move[i] === 'R')
      )
        return { action, halt: 'hit-marker' }
    }
  }
  const tapes = c.tapes.slice()
  const written = new Map<string, string>()
  let conflict = false
  m.heads.forEach((h, i) => {
    if (tapes[h.tape] === c.tapes[h.tape]) tapes[h.tape] = new Map(c.tapes[h.tape])
    const id = h.tape + ':' + c.pos[i]
    const sym = action.write[i].join('\u0001')
    if (written.has(id) && written.get(id) !== sym) conflict = true
    written.set(id, sym)
    ;(tapes[h.tape] as Map<number, Cell>).set(c.pos[i], action.write[i])
  })
  const pos = c.pos.map(
    (p, i) => p + (action.move[i] === 'L' ? -1 : action.move[i] === 'R' ? 1 : 0),
  )
  for (let i = 0; i < pos.length; i++)
    if (pos[i] < 0 && m.tapes[m.heads[i].tape].bounds === 'semi')
      return { action, halt: 'fell-off-left' }
  const config: Config = { state: action.to, tapes, pos, step: c.step + 1 }
  return conflict ? { action, config, conflict } : { action, config }
}

/** One move. A final state halts and accepts; no matching rule halts and rejects. */
export function step(m: Machine, c: Config): StepResult {
  if (m.final.includes(c.state)) return { halt: 'accept' }
  const entry = m.delta.get(key(c.state, reads(m, c)))
  if (!entry) return { halt: 'no-rule' }
  return { rule: entry.rule, children: entry.actions.map((a) => apply(m, c, a)) }
}

/** Contents of a tape (one track), blanks trimmed from both ends. */
export function tapeString(m: Machine, c: Config, tape = 0, track = 0): string {
  const keys = [...c.tapes[tape].keys()].filter((k) => {
    const s = c.tapes[tape].get(k)![track]
    return s !== m.blank && !isMarker(m, s)
  })
  if (!keys.length) return ''
  let out = ''
  for (let i = Math.min(...keys); i <= Math.max(...keys); i++) {
    const s = cellAt(m, c.tapes, tape, i)[track]
    out += isMarker(m, s) ? '' : s === m.blank ? m.blank : s
  }
  return out
}
