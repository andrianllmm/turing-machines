import { instrRules, ruleLines, type Instr } from '../engine/counter'
import type { Preset } from './types'

/** Binary with no leading zeros; 0 is the empty string. */
const bin = (n: bigint) => (n === 0n ? '' : n.toString(2))
const num = (s: string) => (s ? BigInt('0b' + s) : 0n)
/** Two registers from a generated string such as "101|11". */
const two = (w: string) => {
  const [a = '', b = ''] = w.split('|')
  return [num(a), num(b)]
}
const twoInput = (w: string) => two(w).map(bin)

/** The rules of one instruction, with readable state names. */
function machine(x: Instr, tapes: number, name: string, input: string, comment: string) {
  const final = x.op === 'JZ' || x.op === 'JE' ? 'qn qj' : 'qn'
  const rules = instrRules(
    x,
    1,
    (i) => (i === 2 ? 'qn' : 'qj'),
    (l, op) => `q${l}_${op}`,
  )
  return `name: ${name}
${tapes > 1 ? `model: multitape\ntapes: ${tapes}\n` : ''}sigma: 0 1
input: ${input}
start: q0_${x.op.toLowerCase()}
final: ${final}

${comment}
${ruleLines(rules, tapes).join('\n')}
`
}

const one = { alphabet: ['0', '1'], maxLen: 8, toInput: (w: string) => [bin(num(w))] }
const pair = { alphabet: ['0', '1', '|'], maxLen: 7, toInput: twoInput }

export const COUNTER_PRESETS: Preset[] = [
  {
    id: 'counter-inc',
    problem: 'increment',
    title: 'INC(r)',
    summary: 'r ← r + 1, with r in binary on the tape',
    text: machine(
      { op: 'INC', r: 1 },
      1,
      'INC(r)',
      '1011',
      `// The register is in binary, no leading zeros; the head starts on the first bit.
// q0: go to the last bit. q1: add 1 with carry. q2: go back. qn: next instruction.`,
    ),
    samples: [{ input: '1011' }, { input: '111' }, { input: 'ε' }],
    test: { ...one, output: (w) => bin(num(w) + 1n) },
  },
  {
    id: 'counter-dec',
    problem: 'decrement',
    title: 'DEC(r)',
    summary: 'r ← r − 1, and 0 stays 0',
    text: machine(
      { op: 'DEC', r: 1 },
      1,
      'DEC(r)',
      '1000',
      `// q0: go to the last bit. q1: subtract 1 with borrow; a blank here means r was 0.
// q2: go back. q3: drop the leading 0 a borrow can leave (1000 - 1 = 0111 = 111).`,
    ),
    samples: [{ input: '1000' }, { input: '1' }, { input: 'ε' }],
    test: { ...one, output: (w) => bin(num(w) > 0n ? num(w) - 1n : 0n) },
  },
  {
    id: 'counter-clr',
    problem: 'clear',
    title: 'CLR(r)',
    summary: 'r ← 0: erase the tape',
    text: machine(
      { op: 'CLR', r: 1 },
      1,
      'CLR(r)',
      '1011',
      `// 0 is the blank tape, so clearing erases every bit.`,
    ),
    samples: [{ input: '1011' }, { input: 'ε' }],
    test: { ...one, output: () => '' },
  },
  {
    id: 'counter-cpy',
    problem: 'copy',
    title: 'CPY(r1, r2)',
    summary: 'r1 ← r2, on two tapes',
    text: machine(
      { op: 'CPY', r: 1, s: 2 },
      2,
      'CPY(r1, r2)',
      '11 | 1001',
      `// Tape 1 is r1, tape 2 is r2. q0: erase r1. q1: copy r2's bits. q2: go back.`,
    ),
    samples: [{ input: '11 | 1001' }, { input: '101 | ε' }],
    test: { ...pair, output: (w) => bin(two(w)[1]) },
  },
  {
    id: 'counter-jz',
    problem: 'jump-zero',
    title: 'JZ(r, z)',
    summary: 'Jump (qj) if r = 0, else go on to the next instruction (qn)',
    text: machine(
      { op: 'JZ', r: 1, z: 9 },
      1,
      'JZ(r, z)',
      'ε',
      `// With no leading zeros, r = 0 exactly when the tape is blank: one look decides.`,
    ),
    samples: [{ input: 'ε' }, { input: '100' }],
    test: { ...one, accepts: () => true, state: (w) => (num(w) === 0n ? 'qj' : 'qn') },
  },
  {
    id: 'counter-je',
    problem: 'jump-equal',
    title: 'JE(r1, r2, z)',
    summary: 'Jump (qj) if r1 = r2, else go on to the next instruction (qn)',
    text: machine(
      { op: 'JE', r: 1, s: 2, z: 9 },
      2,
      'JE(r1, r2, z)',
      '101 | 101',
      `// q0: compare bit by bit. Both blank at once: equal, go back (q2) and jump.
// Any difference, including different lengths: go back (q1) and go on.`,
    ),
    samples: [{ input: '101 | 101' }, { input: '101 | 100' }, { input: '1 | 10' }],
    test: {
      ...pair,
      accepts: () => true,
      state: (w) => (two(w)[0] === two(w)[1] ? 'qj' : 'qn'),
    },
  },
]
