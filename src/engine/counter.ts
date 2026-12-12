/**
 * Counter machines: a program over registers r1, r2, … holding natural numbers, and an
 * instruction counter (IC). Instructions are numbered from 1.
 */

export type Instr =
  | { op: 'CLR' | 'INC' | 'DEC'; r: number }
  | { op: 'CPY'; r: number; s: number }
  | { op: 'JZ'; r: number; z: number }
  | { op: 'JE'; r: number; s: number; z: number }
  | { op: 'HALT' }

export interface Program {
  instrs: Instr[]
  /** Source line of each instruction, from 1. */
  lines: number[]
  /** Number of registers used: the highest index. */
  registers: number
}

export interface CounterConfig {
  ic: number
  regs: bigint[]
  step: number
}

const ARITY: Record<string, [regs: number, target: boolean]> = {
  CLR: [1, false],
  INC: [1, false],
  DEC: [1, false],
  CPY: [2, false],
  JZ: [1, true],
  JE: [2, true],
  HALT: [0, false],
}

export function parseProgram(text: string): {
  program: Program | null
  errors: { line: number; message: string }[]
} {
  const instrs: Instr[] = []
  const lines: number[] = []
  const errors: { line: number; message: string }[] = []
  const targets: { line: number; z: number }[] = []
  text.split('\n').forEach((raw, i) => {
    const line = i + 1
    const src = raw.replace(/\/\/.*$/, '').trim()
    if (!src) return
    const m = /^(?:(\d+)\s*[.:]\s*)?([A-Za-z]+)\s*(?:\(([^)]*)\))?$/.exec(src)
    const fail = (message: string) => errors.push({ line, message })
    if (!m) return fail('Expected an instruction such as INC(r1) or JZ(r1, 5)')
    const [, num, name, argText = ''] = m
    const op = name.toUpperCase()
    if (num !== undefined && Number(num) !== instrs.length + 1)
      return fail(`This is instruction ${instrs.length + 1}, not ${num}`)
    if (!(op in ARITY))
      return fail(`Unknown instruction ${name}: use CLR, INC, DEC, CPY, JZ, JE or HALT`)
    const args = argText.trim() ? argText.split(',').map((a) => a.trim()) : []
    const [nRegs, hasTarget] = ARITY[op]
    if (args.length !== nRegs + (hasTarget ? 1 : 0))
      return fail(
        `${op} takes ${nRegs} register${nRegs === 1 ? '' : 's'}${hasTarget ? ' and an instruction number' : ''}`,
      )
    const regs = args.slice(0, nRegs).map((a) => {
      const r = /^r(\d+)$/i.exec(a)
      return r && Number(r[1]) >= 1 ? Number(r[1]) : NaN
    })
    if (regs.some(Number.isNaN)) return fail('Registers are written r1, r2, …')
    let z = 0
    if (hasTarget) {
      z = Number(args[nRegs])
      if (!/^\d+$/.test(args[nRegs]) || z < 1) return fail('Jump to an instruction number, from 1')
      targets.push({ line, z })
    }
    lines.push(line)
    const [r, s] = regs
    instrs.push(
      op === 'HALT'
        ? { op }
        : op === 'CPY'
          ? { op, r, s }
          : op === 'JZ'
            ? { op, r, z }
            : op === 'JE'
              ? { op, r, s, z }
              : { op: op as 'CLR' | 'INC' | 'DEC', r },
    )
  })
  for (const t of targets)
    if (t.z > instrs.length + 1)
      errors.push({
        line: t.line,
        message: `There is no instruction ${t.z}; the last is ${instrs.length}`,
      })
  if (errors.length) return { program: null, errors }
  const registers = Math.max(
    0,
    ...instrs.flatMap((x) => ('r' in x ? [x.r, 's' in x ? x.s : 0] : [])),
  )
  return { program: { instrs, lines, registers }, errors }
}

export function initialCounter(p: Program, regs: bigint[]): CounterConfig {
  return {
    ic: 1,
    regs: Array.from({ length: p.registers }, (_, i) => regs[i] ?? 0n),
    step: 0,
  }
}

/** The machine halts at HALT or when IC moves past the last instruction. */
export function counterHalted(p: Program, c: CounterConfig): boolean {
  return c.ic > p.instrs.length || p.instrs[c.ic - 1].op === 'HALT'
}

/** One instruction. DEC of 0 leaves 0. */
export function counterStep(p: Program, c: CounterConfig): CounterConfig {
  const x = p.instrs[c.ic - 1]
  const regs = [...c.regs]
  let ic = c.ic + 1
  switch (x.op) {
    case 'CLR':
      regs[x.r - 1] = 0n
      break
    case 'INC':
      regs[x.r - 1] += 1n
      break
    case 'DEC':
      if (regs[x.r - 1] > 0n) regs[x.r - 1] -= 1n
      break
    case 'CPY':
      regs[x.r - 1] = regs[x.s - 1]
      break
    case 'JZ':
      if (regs[x.r - 1] === 0n) ic = x.z
      break
    case 'JE':
      if (regs[x.r - 1] === regs[x.s - 1]) ic = x.z
      break
    case 'HALT':
      ic = c.ic
  }
  return { ic, regs, step: c.step + 1 }
}

export function runCounter(p: Program, regs: bigint[], limit = 100_000) {
  let c = initialCounter(p, regs)
  while (!counterHalted(p, c) && c.step < limit) c = counterStep(p, c)
  return { config: c, halted: counterHalted(p, c) }
}

export function formatInstr(x: Instr): string {
  switch (x.op) {
    case 'HALT':
      return 'HALT'
    case 'CPY':
      return `CPY(r${x.r}, r${x.s})`
    case 'JZ':
      return `JZ(r${x.r}, ${x.z})`
    case 'JE':
      return `JE(r${x.r}, r${x.s}, ${x.z})`
    default:
      return `${x.op}(r${x.r})`
  }
}

// ---------------------------------------------------------------------------------------------
// As a multitape Turing machine. Each register is a tape holding its value in binary, most
// significant bit first, with no leading zeros: 0 is a blank tape. Between instructions a head
// rests on the leftmost bit (anywhere, on a blank tape). The IC is kept in the state.

type Bit = '0' | '1' | 'B'
type Part = Partial<Record<number, Bit>>
type Moves = Partial<Record<number, 'L' | 'R' | 'S'>>
const BITS: Bit[] = ['0', '1']
const ALL: Bit[] = ['0', '1', 'B']

/** One rule, with the tapes it does not mention read, kept and not moved. */
export interface PartRule {
  from: string
  read: Part
  to: string
  write?: Part
  move?: Moves
}

/** The rules of one instruction. `start(i)` is the first state of instruction i. */
export function instrRules(
  x: Instr,
  ic: number,
  start: (i: number) => string,
  name: (local: number | 'f', op: string) => string,
): PartRule[] {
  const next = start(ic + 1)
  const op = x.op.toLowerCase()
  const q = (i: number) => name(i, op)
  const rules: PartRule[] = []
  const add = (from: string, read: Part, to: string, write: Part = {}, move: Moves = {}) =>
    rules.push({ from, read, to, write: { ...read, ...write }, move })
  switch (x.op) {
    case 'HALT':
      break
    case 'CLR': {
      const t = x.r - 1
      for (const b of BITS) add(q(0), { [t]: b }, q(0), { [t]: 'B' }, { [t]: 'R' })
      add(q(0), { [t]: 'B' }, next)
      break
    }
    case 'INC': {
      const t = x.r - 1
      // Go to the last bit, then carry leftwards, then go back to the first bit.
      for (const b of BITS) add(q(0), { [t]: b }, q(0), {}, { [t]: 'R' })
      add(q(0), { [t]: 'B' }, q(1), {}, { [t]: 'L' })
      add(q(1), { [t]: '1' }, q(1), { [t]: '0' }, { [t]: 'L' })
      add(q(1), { [t]: '0' }, q(2), { [t]: '1' }, { [t]: 'L' })
      add(q(1), { [t]: 'B' }, next, { [t]: '1' })
      for (const b of BITS) add(q(2), { [t]: b }, q(2), {}, { [t]: 'L' })
      add(q(2), { [t]: 'B' }, next, {}, { [t]: 'R' })
      break
    }
    case 'DEC': {
      const t = x.r - 1
      // Go to the last bit, borrow leftwards, go back, then drop a leading 0.
      for (const b of BITS) add(q(0), { [t]: b }, q(0), {}, { [t]: 'R' })
      add(q(0), { [t]: 'B' }, q(1), {}, { [t]: 'L' })
      add(q(1), { [t]: '0' }, q(1), { [t]: '1' }, { [t]: 'L' })
      add(q(1), { [t]: '1' }, q(2), { [t]: '0' }, { [t]: 'L' })
      // A blank here means the register held 0: it stays 0.
      add(q(1), { [t]: 'B' }, next, {}, { [t]: 'R' })
      for (const b of BITS) add(q(2), { [t]: b }, q(2), {}, { [t]: 'L' })
      add(q(2), { [t]: 'B' }, q(3), {}, { [t]: 'R' })
      add(q(3), { [t]: '0' }, q(3), { [t]: 'B' }, { [t]: 'R' })
      add(q(3), { [t]: '1' }, next)
      add(q(3), { [t]: 'B' }, next)
      break
    }
    case 'CPY': {
      const [j, k] = [x.r - 1, x.s - 1]
      if (j === k) {
        for (const b of ALL) add(q(0), { [j]: b }, next)
        break
      }
      // Erase rj, then copy rk bit by bit, then go back to the first bits.
      for (const b of BITS) add(q(0), { [j]: b }, q(0), { [j]: 'B' }, { [j]: 'R' })
      add(q(0), { [j]: 'B' }, q(1))
      for (const b of BITS)
        add(q(1), { [j]: 'B', [k]: b }, q(1), { [j]: b }, { [j]: 'R', [k]: 'R' })
      add(q(1), { [j]: 'B', [k]: 'B' }, q(2), {}, { [j]: 'L', [k]: 'L' })
      for (const b of BITS) add(q(2), { [j]: b, [k]: b }, q(2), {}, { [j]: 'L', [k]: 'L' })
      add(q(2), { [j]: 'B', [k]: 'B' }, next, {}, { [j]: 'R', [k]: 'R' })
      break
    }
    case 'JZ': {
      const t = x.r - 1
      // Without leading zeros, a register is 0 exactly when its tape is blank.
      add(q(0), { [t]: '1' }, next)
      add(q(0), { [t]: 'B' }, start(x.z))
      break
    }
    case 'JE': {
      const [j, k] = [x.r - 1, x.s - 1]
      if (j === k) {
        for (const b of ALL) add(q(0), { [j]: b }, start(x.z))
        break
      }
      // Compare bit by bit; either way, go back to the first bits.
      for (const b of BITS) add(q(0), { [j]: b, [k]: b }, q(0), {}, { [j]: 'R', [k]: 'R' })
      for (const a of ALL)
        for (const b of ALL)
          if (a !== b) add(q(0), { [j]: a, [k]: b }, q(1), {}, { [j]: 'L', [k]: 'L' })
      add(q(0), { [j]: 'B', [k]: 'B' }, q(2), {}, { [j]: 'L', [k]: 'L' })
      for (const a of BITS)
        for (const b of BITS) add(q(1), { [j]: a, [k]: b }, q(1), {}, { [j]: 'L', [k]: 'L' })
      add(q(1), { [j]: 'B', [k]: 'B' }, next, {}, { [j]: 'R', [k]: 'R' })
      for (const b of BITS) add(q(2), { [j]: b, [k]: b }, q(2), {}, { [j]: 'L', [k]: 'L' })
      add(q(2), { [j]: 'B', [k]: 'B' }, start(x.z), {}, { [j]: 'R', [k]: 'R' })
      break
    }
  }
  return rules
}

/** δ lines for k tapes; tapes a rule does not mention are listed for every symbol. */
export function ruleLines(rules: PartRule[], k: number, lists = k > 1): string[] {
  const out: string[] = []
  for (const r of rules) {
    const free = Array.from({ length: k }, (_, i) => i).filter((i) => r.read[i] === undefined)
    const combos = free.reduce<Part[]>(
      (acc, t) => acc.flatMap((p) => ALL.map((b) => ({ ...p, [t]: b }))),
      [{}],
    )
    for (const c of combos) {
      const read = Array.from({ length: k }, (_, i) => r.read[i] ?? c[i]!)
      const write = Array.from({ length: k }, (_, i) => r.write?.[i] ?? read[i])
      const move = Array.from({ length: k }, (_, i) => r.move?.[i] ?? 'S')
      out.push(
        !lists
          ? `δ(${r.from}, ${read[0]}) = (${r.to}, ${write[0]}, ${move[0]})`
          : `δ(${r.from}, [${read.join(', ')}]) = (${r.to}, [${write.join(', ')}], [${move.join(', ')}])`,
      )
    }
  }
  return out
}

/** The whole program as one multitape machine, one tape per register. */
export function compile(p: Program, name = 'Counter program', regs: bigint[] = []): string {
  const k = Math.max(1, p.registers)
  const n = p.instrs.length
  const start = (i: number): string =>
    i > n || p.instrs[i - 1].op === 'HALT' ? 'qf' : `q0_${p.instrs[i - 1].op.toLowerCase()}${i}`
  const lines = p.instrs.flatMap((x, i) => {
    const ic = i + 1
    const rules = instrRules(x, ic, start, (l, op) => `q${l}_${op}${ic}`)
    return rules.length ? [`// ${ic}: ${formatInstr(x)}`, ...ruleLines(rules, k), ''] : []
  })
  return `name: ${name}
model: multitape
tapes: ${k}
sigma: 0 1
input: ${toTapes(Array.from({ length: k }, (_, i) => regs[i] ?? 0n))
    .map((x) => x || 'ε')
    .join(' | ')}
start: ${start(1)}
final: qf

${lines.join('\n')}`
}

/** Register values as tape contents, in binary. */
export function toTapes(regs: bigint[]): string[] {
  return regs.map((r) => (r === 0n ? '' : r.toString(2)))
}

export function fromTape(s: string): bigint {
  const bits = s.replace(/B/g, '')
  return bits ? BigInt('0b' + bits) : 0n
}
