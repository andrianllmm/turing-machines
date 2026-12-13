import { OPS, type Op } from './bitwise'
import type { Preset } from './types'

type S = string | number

/** δ(from, [reads]) = (to, [writes], [moves]) */
const r = (from: string, read: S[], to: string, write: S[], move: string[]) =>
  `δ(${from}, [${read.join(', ')}]) = (${to}, [${write.join(', ')}], [${move.join(', ')}])`

/** One line per value of x. */
const each = (xs: S[], f: (x: S) => string) => xs.map(f).join('\n')

const bits = ['0', '1']
const bit = (s: S) => (s === 'B' ? 0 : Number(s))
const isBit = (s: S) => s !== 'B'

const header = (name: string, tapes: number, sigma: string, input: string) => `name: ${name}
model: multitape
tapes: ${tapes}
sigma: ${sigma}
input: ${input}
start: q0
final: qf
`

/** a+b as binary strings; '' operands are fine. Null when the input is not of that form. */
function sum(w: string): string | null {
  const m = /^([01]*)\+([01]*)$/.exec(w)
  if (!m) return null
  const n = Math.max(m[1].length, m[2].length)
  if (!n) return ''
  const s = BigInt('0b' + (m[1] || '0')) + BigInt('0b' + (m[2] || '0'))
  return s.toString(2).padStart(n, '0')
}

function add3(): string {
  const adds: string[] = []
  for (const c of [0, 1])
    for (const x of ['0', '1', 'B'])
      for (const y of ['0', '1', 'B']) {
        if (x === 'B' && y === 'B') continue
        const t = bit(x) + bit(y) + c
        adds.push(
          r(
            `q${3 + c}`,
            [x, y, 'B'],
            `q${3 + (t >> 1)}`,
            [x, y, t & 1],
            [isBit(x) ? 'L' : 'S', isBit(y) ? 'L' : 'S', 'L'],
          ),
        )
      }
  return `${header('Addition (3 tapes)', 3, '0 1 + =', '1011+110=')}
// Tape 1 holds a+b=. Tape 2 gets b, tape 3 gets the sum.
// q0: skip a
${each(bits, (b) => r('q0', [b, 'B', 'B'], 'q0', [b, 'B', 'B'], ['R', 'S', 'S']))}
${r('q0', ['+', 'B', 'B'], 'q1', ['+', 'B', 'B'], ['R', 'S', 'S'])}
// q1: move b and = to tape 2, blanking tape 1
${each(bits, (b) => r('q1', [b, 'B', 'B'], 'q1', ['B', b, 'B'], ['R', 'R', 'S']))}
${r('q1', ['=', 'B', 'B'], 'q2', ['B', '=', 'B'], ['L', 'S', 'S'])}
// q2: walk tape 1 back to +, then put heads 1 and 2 on the last bits
${r('q2', ['B', '=', 'B'], 'q2', ['B', '=', 'B'], ['L', 'S', 'S'])}
${r('q2', ['+', '=', 'B'], 'q3', ['+', '=', 'B'], ['L', 'L', 'S'])}
// q3 adds with no carry, q4 with a carry. A blank counts as 0 and its head
// stays put, so the operands may have different lengths.
${adds.join('\n')}
// Both operands used up; a final carry becomes the leading bit
${r('q3', ['B', 'B', 'B'], 'qf', ['B', 'B', 'B'], ['R', 'R', 'R'])}
${r('q4', ['B', 'B', 'B'], 'qf', ['B', 'B', 1], ['R', 'R', 'S'])}
`
}

function add4(): string {
  const adds: string[] = []
  for (const c of [0, 1])
    for (const x of ['0', '1', 'B'])
      for (const y of ['0', '1', 'B']) {
        if (x === 'B' && y === 'B') continue
        const t = bit(x) + bit(y) + c
        adds.push(
          r(
            `[q2, ${c}]`,
            ['=', x, y, 'B'],
            `[q2, ${t >> 1}]`,
            ['=', x, y, t & 1],
            ['S', isBit(x) ? 'L' : 'S', isBit(y) ? 'L' : 'S', 'L'],
          ),
        )
      }
  return `${header('Addition, carry in the state (4 tapes)', 4, '0 1 + =', '1011+110=')}
// Tape 1 holds a+b=. a goes to tape 2, b to tape 3, the sum to tape 4.
// q0: copy a to tape 2
${each(bits, (b) => r('q0', [b, 'B', 'B', 'B'], 'q0', [b, b, 'B', 'B'], ['R', 'R', 'S', 'S']))}
${r('q0', ['+', 'B', 'B', 'B'], 'q1', ['+', 'B', 'B', 'B'], ['R', 'S', 'S', 'S'])}
// q1: copy b to tape 3, then step onto both last bits
${each(bits, (b) => r('q1', [b, 'B', 'B', 'B'], 'q1', [b, 'B', b, 'B'], ['R', 'S', 'R', 'S']))}
${r('q1', ['=', 'B', 'B', 'B'], '[q2, 0]', ['=', 'B', 'B', 'B'], ['S', 'L', 'L', 'S'])}
// [q2, c]: add, with the carry c stored in the state. Tape 1 stays on =.
// A blank counts as 0 and its head stays put.
${adds.join('\n')}
// Both operands used up; a final carry becomes the leading bit
${r('[q2, 0]', ['=', 'B', 'B', 'B'], 'qf', ['=', 'B', 'B', 'B'], ['R', 'R', 'R', 'R'])}
${r('[q2, 1]', ['=', 'B', 'B', 'B'], 'qf', ['=', 'B', 'B', 1], ['S', 'S', 'S', 'S'])}
`
}

/** a ∸ b (0 when b > a) for a-b as binary strings, as wide as the wider operand. */
function difference(w: string): string | null {
  const m = /^([01]*)-([01]*)$/.exec(w)
  if (!m) return null
  const n = Math.max(m[1].length, m[2].length)
  if (!n) return ''
  const d = BigInt('0b' + (m[1] || '0')) - BigInt('0b' + (m[2] || '0'))
  return (d > 0n ? d : 0n).toString(2).padStart(n, '0')
}

/** The digit and borrow of x - y - borrow. */
const sub = (x: S, y: S, c: number) => {
  const t = bit(x) - bit(y) - c
  return { digit: t & 1, borrow: t < 0 ? 1 : 0 }
}

function sub3(): string {
  const subs: string[] = []
  for (const c of [0, 1])
    for (const x of ['0', '1', 'B'])
      for (const y of ['0', '1', 'B']) {
        if (x === 'B' && y === 'B') continue
        const { digit, borrow } = sub(x, y, c)
        subs.push(
          r(
            `q${3 + c}`,
            [x, y, 'B'],
            `q${3 + borrow}`,
            [x, y, digit],
            [isBit(x) ? 'L' : 'S', isBit(y) ? 'L' : 'S', 'L'],
          ),
        )
      }
  return `${header('Subtraction (3 tapes)', 3, '0 1 - =', '1011-110=')}
// Tape 1 holds a-b=. Tape 2 gets b, tape 3 gets a ∸ b (0 when b > a).
// q0: skip a
${each(bits, (b) => r('q0', [b, 'B', 'B'], 'q0', [b, 'B', 'B'], ['R', 'S', 'S']))}
${r('q0', ['-', 'B', 'B'], 'q1', ['-', 'B', 'B'], ['R', 'S', 'S'])}
// q1: move b and = to tape 2, blanking tape 1
${each(bits, (b) => r('q1', [b, 'B', 'B'], 'q1', ['B', b, 'B'], ['R', 'R', 'S']))}
${r('q1', ['=', 'B', 'B'], 'q2', ['B', '=', 'B'], ['L', 'S', 'S'])}
// q2: walk tape 1 back to -, then put heads 1 and 2 on the last bits
${r('q2', ['B', '=', 'B'], 'q2', ['B', '=', 'B'], ['L', 'S', 'S'])}
${r('q2', ['-', '=', 'B'], 'q3', ['-', '=', 'B'], ['L', 'L', 'S'])}
// q3 subtracts with no borrow, q4 with a borrow. A blank counts as 0 and its head
// stays put, so the operands may have different lengths.
${subs.join('\n')}
// Both operands used up with no borrow: tape 3 holds a - b
${r('q3', ['B', 'B', 'B'], 'qf', ['B', 'B', 'B'], ['R', 'R', 'R'])}
// A borrow is left over: b > a, so q5 overwrites the difference with 0s
${r('q4', ['B', 'B', 'B'], 'q5', ['B', 'B', 'B'], ['S', 'S', 'R'])}
${each(bits, (b) => r('q5', ['B', 'B', b], 'q5', ['B', 'B', 0], ['S', 'S', 'R']))}
${r('q5', ['B', 'B', 'B'], 'qf', ['B', 'B', 'B'], ['S', 'S', 'S'])}
`
}

function sub4(): string {
  const subs: string[] = []
  for (const c of [0, 1])
    for (const x of ['0', '1', 'B'])
      for (const y of ['0', '1', 'B']) {
        if (x === 'B' && y === 'B') continue
        const { digit, borrow } = sub(x, y, c)
        subs.push(
          r(
            `[q2, ${c}]`,
            ['=', x, y, 'B'],
            `[q2, ${borrow}]`,
            ['=', x, y, digit],
            ['S', isBit(x) ? 'L' : 'S', isBit(y) ? 'L' : 'S', 'L'],
          ),
        )
      }
  return `${header('Subtraction, borrow in the state (4 tapes)', 4, '0 1 - =', '1011-110=')}
// Tape 1 holds a-b=. a goes to tape 2, b to tape 3, a ∸ b to tape 4 (0 when b > a).
// q0: copy a to tape 2
${each(bits, (b) => r('q0', [b, 'B', 'B', 'B'], 'q0', [b, b, 'B', 'B'], ['R', 'R', 'S', 'S']))}
${r('q0', ['-', 'B', 'B', 'B'], 'q1', ['-', 'B', 'B', 'B'], ['R', 'S', 'S', 'S'])}
// q1: copy b to tape 3, then step onto both last bits
${each(bits, (b) => r('q1', [b, 'B', 'B', 'B'], 'q1', [b, 'B', b, 'B'], ['R', 'S', 'R', 'S']))}
${r('q1', ['=', 'B', 'B', 'B'], '[q2, 0]', ['=', 'B', 'B', 'B'], ['S', 'L', 'L', 'S'])}
// [q2, c]: subtract, with the borrow c stored in the state. Tape 1 stays on =.
// A blank counts as 0 and its head stays put.
${subs.join('\n')}
// Both operands used up with no borrow: tape 4 holds a - b
${r('[q2, 0]', ['=', 'B', 'B', 'B'], 'qf', ['=', 'B', 'B', 'B'], ['R', 'R', 'R', 'R'])}
// A borrow is left over: b > a, so q3 overwrites the difference with 0s
${r('[q2, 1]', ['=', 'B', 'B', 'B'], 'q3', ['=', 'B', 'B', 'B'], ['S', 'S', 'S', 'R'])}
${each(bits, (b) => r('q3', ['=', 'B', 'B', b], 'q3', ['=', 'B', 'B', 0], ['S', 'S', 'S', 'R']))}
${r('q3', ['=', 'B', 'B', 'B'], 'qf', ['=', 'B', 'B', 'B'], ['S', 'S', 'S', 'S'])}
`
}

/** a op b for a#b as binary strings, right-aligned, as wide as the wider operand. */
const bitwiseOf = (op: Op) => (w: string) => {
  const m = /^([01]*)#([01]*)$/.exec(w)
  if (!m) return null
  const n = Math.max(m[1].length, m[2].length)
  const [a, b] = [m[1].padStart(n, '0'), m[2].padStart(n, '0')]
  return [...a].map((x, i) => op.f(+x, +b[i])).join('')
}

/** The 3-tape adder with no carry: one state q3 combines the bits right to left. */
function bitwise3(op: Op): Preset {
  const ops: string[] = []
  for (const x of ['0', '1', 'B'])
    for (const y of ['0', '1', 'B']) {
      if (x === 'B' && y === 'B') continue
      ops.push(
        r(
          'q3',
          [x, y, 'B'],
          'q3',
          [x, y, op.f(bit(x), bit(y))],
          [isBit(x) ? 'L' : 'S', isBit(y) ? 'L' : 'S', 'L'],
        ),
      )
    }
  return {
    id: `tapes-${op.key}`,
    problem: op.key,
    title: `Bitwise ${op.name} (3 tapes)`,
    summary: `Computes a ${op.name} b from a#b= on tape 1; the result ends on tape 3`,
    text: `${header(`Bitwise ${op.name} (3 tapes)`, 3, '0 1 # =', '1011#110=')}
// Tape 1 holds a#b=. Tape 2 gets b, tape 3 gets a ${op.name} b.
// q0: skip a
${each(bits, (b) => r('q0', [b, 'B', 'B'], 'q0', [b, 'B', 'B'], ['R', 'S', 'S']))}
${r('q0', ['#', 'B', 'B'], 'q1', ['#', 'B', 'B'], ['R', 'S', 'S'])}
// q1: move b and = to tape 2, blanking tape 1
${each(bits, (b) => r('q1', [b, 'B', 'B'], 'q1', ['B', b, 'B'], ['R', 'R', 'S']))}
${r('q1', ['=', 'B', 'B'], 'q2', ['B', '=', 'B'], ['L', 'S', 'S'])}
// q2: walk tape 1 back to #, then put heads 1 and 2 on the last bits
${r('q2', ['B', '=', 'B'], 'q2', ['B', '=', 'B'], ['L', 'S', 'S'])}
${r('q2', ['#', '=', 'B'], 'q3', ['#', '=', 'B'], ['L', 'L', 'S'])}
// q3: write a ${op.name} b right to left onto tape 3. No carry, so one state. A blank
// counts as 0 and its head stays put, so the operands may have different lengths.
${ops.join('\n')}
// Both operands used up
${r('q3', ['B', 'B', 'B'], 'qf', ['B', 'B', 'B'], ['R', 'R', 'R'])}
`,
    samples: [{ input: '1011#110=' }, { input: '1100#1010=' }],
    test: {
      alphabet: ['0', '1', '#'],
      maxLen: 7,
      toInput: (w) => [w + '='],
      tape: 2,
      output: bitwiseOf(op),
    },
  }
}

const count = (w: string, ch: string) => [...w].filter((x) => x === ch).length

export const MULTITAPE_PRESETS: Preset[] = [
  {
    id: 'tapes-add3',
    problem: 'addition',
    title: 'Addition (3 tapes)',
    summary: 'Computes a + b from a+b= on tape 1; the sum ends on tape 3',
    text: add3(),
    samples: [{ input: '1011+110=' }, { input: '111+1=' }, { input: '0+0=' }],
    test: {
      alphabet: ['0', '1', '+'],
      maxLen: 7,
      toInput: (w) => [w + '='],
      tape: 2,
      output: sum,
    },
  },
  {
    id: 'tapes-add4',
    problem: 'addition',
    title: 'Addition, carry in the state (4 tapes)',
    summary: 'The same sum with a and b copied to their own tapes and the carry in the state',
    text: add4(),
    samples: [{ input: '1011+110=' }, { input: '1+1=' }],
    test: {
      alphabet: ['0', '1', '+'],
      maxLen: 7,
      toInput: (w) => [w + '='],
      tape: 3,
      output: sum,
    },
  },
  {
    id: 'tapes-sub3',
    problem: 'subtraction',
    title: 'Subtraction (3 tapes)',
    summary: 'Computes a ∸ b (0 when b > a) from a-b= on tape 1; the difference ends on tape 3',
    text: sub3(),
    samples: [{ input: '1011-110=' }, { input: '110-1011=' }, { input: '1-1=' }],
    test: {
      alphabet: ['0', '1', '-'],
      maxLen: 7,
      toInput: (w) => [w + '='],
      tape: 2,
      output: difference,
    },
  },
  {
    id: 'tapes-sub4',
    problem: 'subtraction',
    title: 'Subtraction, borrow in the state (4 tapes)',
    summary:
      'The same difference with a and b copied to their own tapes and the borrow in the state',
    text: sub4(),
    samples: [{ input: '1011-110=' }, { input: '10-11=' }],
    test: {
      alphabet: ['0', '1', '-'],
      maxLen: 7,
      toInput: (w) => [w + '='],
      tape: 3,
      output: difference,
    },
  },
  ...OPS.map(bitwise3),
  {
    id: 'tapes-0n1n',
    problem: '0n1n',
    title: '0ⁿ1ⁿ',
    summary: 'Accepts 0ⁿ1ⁿ, n > 0, by copying the 0s and matching them against the 1s',
    text: `${header('0ⁿ1ⁿ', 2, '0 1', '000111')}
// q0: copy each 0 to tape 2
${r('q0', [0, 'B'], 'q0', [0, 0], ['R', 'R'])}
// First 1: step head 2 back onto the last 0
${r('q0', [1, 'B'], 'q1', [1, 'B'], ['S', 'L'])}
// q1: each 1 uses up one 0
${r('q1', [1, 0], 'q1', [1, 0], ['R', 'L'])}
// Both ran out together
${r('q1', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '01', expect: 'accept' },
      { input: '000111', expect: 'accept' },
      { input: '00111', expect: 'reject' },
      { input: '0101', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => /^0+1+$/.test(w) && count(w, '0') === count(w, '1'),
    },
  },
  {
    id: 'tapes-0n12n',
    problem: '0n12n',
    title: '0ⁿ1²ⁿ',
    summary: 'Accepts 0ⁿ1²ⁿ, n > 0: each 0 is copied twice',
    text: `${header('0ⁿ1²ⁿ', 2, '0 1', '001111')}
// q0 and q0b: write two 0s on tape 2 for every 0 on tape 1
${r('q0', [0, 'B'], 'q0b', [0, 0], ['S', 'R'])}
${r('q0b', [0, 'B'], 'q0', [0, 0], ['R', 'R'])}
${r('q0', [1, 'B'], 'q1', [1, 'B'], ['S', 'L'])}
// q1: each 1 uses up one 0
${r('q1', [1, 0], 'q1', [1, 0], ['R', 'L'])}
${r('q1', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '011', expect: 'accept' },
      { input: '001111', expect: 'accept' },
      { input: '0011', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => /^0+1+$/.test(w) && 2 * count(w, '0') === count(w, '1'),
    },
  },
  {
    id: 'tapes-wcw',
    problem: 'wcw',
    title: 'wcw',
    summary: 'Accepts wcw, w ∈ {0, 1}*: copy the first w, then compare',
    text: `${header('wcw', 2, '0 1 c', '01c01')}
// q0: copy the first w to tape 2
${each(bits, (x) => r('q0', [x, 'B'], 'q0', [x, x], ['R', 'R']))}
${r('q0', ['c', 'B'], 'q1', ['c', 'B'], ['S', 'L'])}
// q1: rewind tape 2 to its start; head 1 waits on c
${each(bits, (x) => r('q1', ['c', x], 'q1', ['c', x], ['S', 'L']))}
${r('q1', ['c', 'B'], 'q2', ['c', 'B'], ['R', 'R'])}
// q2: compare the second w with the copy
${each(bits, (x) => r('q2', [x, x], 'q2', [x, x], ['R', 'R']))}
${r('q2', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '01c01', expect: 'accept' },
      { input: 'c', expect: 'accept' },
      { input: '01c10', expect: 'reject' },
    ],
    test: {
      alphabet: ['0', '1', 'c'],
      maxLen: 9,
      accepts: (w) => {
        const p = w.split('c')
        return p.length === 2 && p[0] === p[1]
      },
    },
  },
  {
    id: 'tapes-palindrome',
    problem: 'palindrome',
    title: 'Palindromes',
    summary: 'Accepts palindromes over {0, 1}: compare the input with a copy read backwards',
    text: `${header('Palindromes', 2, '0 1', '0110')}
// q0: copy the input to tape 2
${each(bits, (x) => r('q0', [x, 'B'], 'q0', [x, x], ['R', 'R']))}
${r('q0', ['B', 'B'], 'q1', ['B', 'B'], ['L', 'L'])}
// q1: rewind head 1; head 2 stays on the last symbol
${each(bits, (x) => each([...bits, 'B'], (y) => r('q1', [x, y], 'q1', [x, y], ['L', 'S'])))}
${each([...bits, 'B'], (y) => r('q1', ['B', y], 'q2', ['B', y], ['R', 'S']))}
// q2: head 1 forwards, head 2 backwards: they must agree
${each(bits, (x) => r('q2', [x, x], 'q2', [x, x], ['R', 'L']))}
${r('q2', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '0110', expect: 'accept' },
      { input: '010', expect: 'accept' },
      { input: '0100', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: (w) => w === [...w].reverse().join('') },
  },
  {
    id: 'tapes-ww',
    problem: 'ww',
    title: 'ww',
    summary: 'Accepts ww, w ∈ {0, 1}*: find the middle by counting, then compare the halves',
    text: `${header('ww', 2, '0 1', '0101')}
// q0, q1: head 1 moves two cells for every X written on tape 2,
// so tape 2 ends with half as many Xs. Odd length: no rule, reject.
${each(bits, (x) => r('q0', [x, 'B'], 'q1', [x, 'B'], ['R', 'S']))}
${each(bits, (x) => r('q1', [x, 'B'], 'q0', [x, 'X'], ['R', 'R']))}
${r('q0', ['B', 'B'], 'q2', ['B', 'B'], ['S', 'L'])}
// q2: walk head 1 back once per X: it ends on the first symbol of the second half
${each([...bits, 'B'], (y) => r('q2', [y, 'X'], 'q2', [y, 'X'], ['L', 'L']))}
${each([...bits, 'B'], (y) => r('q2', [y, 'B'], 'q3', [y, 'B'], ['S', 'R']))}
// q3: copy the second half over the Xs
${each(bits, (x) => r('q3', [x, 'X'], 'q3', [x, x], ['R', 'R']))}
${r('q3', ['B', 'B'], 'q4', ['B', 'B'], ['L', 'L'])}
// q4, q5: rewind both heads to the start
${each(bits, (x) => each(bits, (z) => r('q4', [x, z], 'q4', [x, z], ['L', 'L'])))}
${each(bits, (x) => r('q4', [x, 'B'], 'q5', [x, 'B'], ['L', 'S']))}
${r('q4', ['B', 'B'], 'q6', ['B', 'B'], ['R', 'R'])}
${each(bits, (x) => r('q5', [x, 'B'], 'q5', [x, 'B'], ['L', 'S']))}
${r('q5', ['B', 'B'], 'q6', ['B', 'B'], ['R', 'R'])}
// q6: the first half must match the copy of the second
${each(bits, (x) => r('q6', [x, x], 'q6', [x, x], ['R', 'R']))}
${each([...bits, 'B'], (y) => r('q6', [y, 'B'], 'qf', [y, 'B'], ['S', 'S']))}
`,
    samples: [
      { input: '0101', expect: 'accept' },
      { input: 'ε', expect: 'accept' },
      { input: '0110', expect: 'reject' },
      { input: '010', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2),
    },
  },
  {
    id: 'tapes-0n1n2n-3',
    problem: 'anbncn',
    title: '0ⁿ1ⁿ2ⁿ (3 tapes)',
    summary: 'Accepts 0ⁿ1ⁿ2ⁿ, n > 0: 0s counted on tape 2, 1s on tape 3',
    text: `${header('0ⁿ1ⁿ2ⁿ (3 tapes)', 3, '0 1 2', '001122')}
// q0: copy the 0s to tape 2
${r('q0', [0, 'B', 'B'], 'q0', [0, 0, 'B'], ['R', 'R', 'S'])}
${r('q0', [1, 'B', 'B'], 'q1', [1, 'B', 'B'], ['S', 'L', 'S'])}
// q1: each 1 uses up a 0 and is copied to tape 3
${r('q1', [1, 0, 'B'], 'q1', [1, 0, 1], ['R', 'L', 'R'])}
${r('q1', [2, 'B', 'B'], 'q2', [2, 'B', 'B'], ['S', 'S', 'L'])}
// q2: each 2 uses up a 1
${r('q2', [2, 'B', 1], 'q2', [2, 'B', 1], ['R', 'S', 'L'])}
${r('q2', ['B', 'B', 'B'], 'qf', ['B', 'B', 'B'], ['S', 'S', 'S'])}
`,
    samples: [
      { input: '012', expect: 'accept' },
      { input: '001122', expect: 'accept' },
      { input: '00112', expect: 'reject' },
    ],
    test: {
      alphabet: ['0', '1', '2'],
      maxLen: 9,
      accepts: (w) =>
        /^0+1+2+$/.test(w) && count(w, '0') === count(w, '1') && count(w, '1') === count(w, '2'),
    },
  },
  {
    id: 'tapes-0n1n2n-2',
    problem: 'anbncn',
    title: '0ⁿ1ⁿ2ⁿ (2 tapes)',
    summary:
      'Accepts 0ⁿ1ⁿ2ⁿ, n > 0, with one extra tape: the 1s walk it back, the 2s walk it forward',
    text: `${header('0ⁿ1ⁿ2ⁿ (2 tapes)', 2, '0 1 2', '001122')}
// q0: copy the 0s to tape 2
${r('q0', [0, 'B'], 'q0', [0, 0], ['R', 'R'])}
${r('q0', [1, 'B'], 'q1', [1, 'B'], ['S', 'L'])}
// q1: the 1s walk head 2 back over the 0s
${r('q1', [1, 0], 'q1', [1, 0], ['R', 'L'])}
${r('q1', [2, 'B'], 'q2', [2, 'B'], ['S', 'R'])}
// q2: the 2s walk it forward again
${r('q2', [2, 0], 'q2', [2, 0], ['R', 'R'])}
${r('q2', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '012', expect: 'accept' },
      { input: '001122', expect: 'accept' },
      { input: '0012', expect: 'reject' },
    ],
    test: {
      alphabet: ['0', '1', '2'],
      maxLen: 9,
      accepts: (w) =>
        /^0+1+2+$/.test(w) && count(w, '0') === count(w, '1') && count(w, '1') === count(w, '2'),
    },
  },
  {
    id: 'tapes-equal',
    problem: 'equal-01',
    title: 'Equal 0s and 1s',
    summary: 'Accepts strings with as many 0s as 1s: head 2 is a counter',
    text: `${header('Equal 0s and 1s', 2, '0 1', '0110')}
// Head 2 is a counter: right for a 0, left for a 1. Z marks zero.
${each(bits, (x) => r('q0', [x, 'B'], 'q1', [x, 'Z'], ['S', 'S']))}
${r('q0', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
${each(['Z', 'B'], (y) => r('q1', [0, y], 'q1', [0, y], ['R', 'R']))}
${each(['Z', 'B'], (y) => r('q1', [1, y], 'q1', [1, y], ['R', 'L']))}
// End of input with the counter back on Z
${r('q1', ['B', 'Z'], 'qf', ['B', 'Z'], ['S', 'S'])}
`,
    samples: [
      { input: '0110', expect: 'accept' },
      { input: '1100', expect: 'accept' },
      { input: '010', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: (w) => count(w, '0') === count(w, '1') },
  },
  {
    id: 'tapes-0n1m',
    problem: '0n1m-more',
    title: '0ⁿ1ᵐ, m > n',
    summary: 'Accepts 0ⁿ1ᵐ with more 1s than 0s',
    text: `${header('0ⁿ1ᵐ, m > n', 2, '0 1', '0111')}
// q0: copy the 0s
${r('q0', [0, 'B'], 'q0', [0, 0], ['R', 'R'])}
${r('q0', [1, 'B'], 'q1', [1, 'B'], ['S', 'L'])}
// q1: each 1 uses up a 0
${r('q1', [1, 0], 'q1', [1, 0], ['R', 'L'])}
// 0s used up and still a 1 left: q2 checks only 1s follow
${r('q1', [1, 'B'], 'q2', [1, 'B'], ['R', 'S'])}
${r('q2', [1, 'B'], 'q2', [1, 'B'], ['R', 'S'])}
${r('q2', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '0111', expect: 'accept' },
      { input: '1', expect: 'accept' },
      { input: '0011', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => /^0*1+$/.test(w) && count(w, '1') > count(w, '0'),
    },
  },
  {
    id: 'tapes-reverse',
    problem: 'reverse',
    title: 'Reverse',
    summary: 'Writes the input reversed on tape 2',
    text: `${header('Reverse', 2, '0 1', '0011')}
// q0: walk to the end of the input
${each(bits, (x) => r('q0', [x, 'B'], 'q0', [x, 'B'], ['R', 'S']))}
${r('q0', ['B', 'B'], 'q1', ['B', 'B'], ['L', 'S'])}
// q1: read tape 1 backwards, write tape 2 forwards
${each(bits, (x) => r('q1', [x, 'B'], 'q1', [x, x], ['L', 'R']))}
${r('q1', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'L'])}
`,
    samples: [{ input: '0011' }, { input: '1' }],
    test: {
      alphabet: bits,
      maxLen: 9,
      tape: 1,
      output: (w) => [...w].reverse().join(''),
    },
  },
  {
    id: 'tapes-0n1n0n',
    problem: '0n1n0n',
    title: '0ⁿ1ⁿ0ⁿ',
    summary:
      'Accepts 0ⁿ1ⁿ0ⁿ, n > 0, with one counter used twice: the 1s walk it back, the last 0s forward',
    text: `${header('0ⁿ1ⁿ0ⁿ', 2, '0 1', '001100')}
// q0: copy the first 0s to tape 2
${r('q0', [0, 'B'], 'q0', [0, 0], ['R', 'R'])}
${r('q0', [1, 'B'], 'q1', [1, 'B'], ['S', 'L'])}
// q1: the 1s walk head 2 back over the copy
${r('q1', [1, 0], 'q1', [1, 0], ['R', 'L'])}
${r('q1', [0, 'B'], 'q2', [0, 'B'], ['S', 'R'])}
// q2: the last 0s walk it forward again
${r('q2', [0, 0], 'q2', [0, 0], ['R', 'R'])}
${r('q2', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '010', expect: 'accept' },
      { input: '001100', expect: 'accept' },
      { input: '00110', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => {
        const m = /^(0+)(1+)(0+)$/.exec(w)
        return !!m && m[1].length === m[2].length && m[2].length === m[3].length
      },
    },
  },
  {
    id: 'tapes-0n1m0n1m',
    problem: '0n1m0n1m',
    title: '0ⁿ1ᵐ0ⁿ1ᵐ (3 tapes)',
    summary: 'Accepts 0ⁿ1ᵐ0ⁿ1ᵐ, m, n > 0: tape 2 counts the 0s, tape 3 the 1s',
    text: `${header('0ⁿ1ᵐ0ⁿ1ᵐ (3 tapes)', 3, '0 1', '011011')}
// q0, q1: push one mark per 0 on tape 2 (at least one 0)
${r('q0', [0, 'B', 'B'], 'q1', [0, 0, 'B'], ['R', 'R', 'S'])}
${r('q1', [0, 'B', 'B'], 'q1', [0, 0, 'B'], ['R', 'R', 'S'])}
// q1, q2: push one mark per 1 on tape 3 (at least one 1)
${r('q1', [1, 'B', 'B'], 'q2', [1, 'B', 1], ['R', 'S', 'R'])}
${r('q2', [1, 'B', 'B'], 'q2', [1, 'B', 1], ['R', 'S', 'R'])}
// Second group of 0s: heads 2 and 3 step back onto their top marks
${r('q2', [0, 'B', 'B'], 'q3', [0, 'B', 'B'], ['S', 'L', 'L'])}
// q3: pop a 0 mark per 0
${r('q3', [0, 0, 1], 'q3', [0, 0, 1], ['R', 'L', 'S'])}
// Tape 2 empty exactly at the second 1s: q4 pops a 1 mark per 1
${r('q3', [1, 'B', 1], 'q4', [1, 'B', 1], ['R', 'S', 'L'])}
${r('q4', [1, 'B', 1], 'q4', [1, 'B', 1], ['R', 'S', 'L'])}
// Input and tape 3 run out together
${r('q4', ['B', 'B', 'B'], 'qf', ['B', 'B', 'B'], ['S', 'S', 'S'])}
`,
    samples: [
      { input: '0101', expect: 'accept' },
      { input: '011011', expect: 'accept' },
      { input: '01011', expect: 'reject' },
      { input: '0011000111', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => {
        const m = /^(0+)(1+)(0+)(1+)$/.exec(w)
        return !!m && m[1].length === m[3].length && m[2].length === m[4].length
      },
    },
  },
  {
    id: 'tapes-increment',
    problem: 'increment',
    title: 'Increment',
    summary: 'Writes w + 1 on tape 2 and leaves the input as it was: read one tape, write another',
    text: `${header('Increment', 2, '0 1', '1011')}
// q0: both heads to the right end
${each(bits, (x) => r('q0', [x, 'B'], 'q0', [x, 'B'], ['R', 'R']))}
${r('q0', ['B', 'B'], 'q1', ['B', 'B'], ['L', 'L'])}
// q1: carry; each 1 becomes 0 on tape 2
${r('q1', [1, 'B'], 'q1', [1, 0], ['L', 'L'])}
// The first 0 absorbs the carry
${r('q1', [0, 'B'], 'q2', [0, 1], ['L', 'L'])}
// Past the left end with a carry: a new leading 1
${r('q1', ['B', 'B'], 'qf', ['B', 1], ['S', 'S'])}
// q2: no carry; copy the rest
${each(bits, (x) => r('q2', [x, 'B'], 'q2', [x, x], ['L', 'L']))}
${r('q2', ['B', 'B'], 'qf', ['B', 'B'], ['R', 'R'])}
`,
    samples: [{ input: '1011' }, { input: '111' }, { input: '0' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      tape: 1,
      output: (w) => (BigInt('0b' + w) + 1n).toString(2).padStart(w.length, '0'),
    },
  },
  {
    id: 'tapes-twos-complement',
    problem: 'twos-complement',
    title: '2s complement',
    summary: 'Writes the 2s complement of w on tape 2: copy up to the rightmost 1, flip the rest',
    text: `${header('2s complement', 2, '0 1', '0110')}
// q0: both heads to the right end
${each(bits, (x) => r('q0', [x, 'B'], 'q0', [x, 'B'], ['R', 'R']))}
${r('q0', ['B', 'B'], 'q1', ['B', 'B'], ['L', 'L'])}
// q1: copy the trailing 0s and the rightmost 1
${r('q1', [0, 'B'], 'q1', [0, 0], ['L', 'L'])}
${r('q1', [1, 'B'], 'q2', [1, 1], ['L', 'L'])}
${r('q1', ['B', 'B'], 'qf', ['B', 'B'], ['R', 'R'])}
// q2: write every bit left of it flipped
${r('q2', [0, 'B'], 'q2', [0, 1], ['L', 'L'])}
${r('q2', [1, 'B'], 'q2', [1, 0], ['L', 'L'])}
${r('q2', ['B', 'B'], 'qf', ['B', 'B'], ['R', 'R'])}
`,
    samples: [{ input: '0110' }, { input: '0001' }, { input: '0000' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      tape: 1,
      output: (w) => {
        const mod = 1n << BigInt(w.length)
        return ((mod - BigInt('0b' + w)) % mod).toString(2).padStart(w.length, '0')
      },
    },
  },
  {
    id: 'tapes-shift-right',
    problem: 'shift-right',
    title: 'Shift right',
    summary:
      'Writes w shifted right on tape 2 in one pass: a 0 first, then the copy, minus its last bit',
    text: `${header('Shift right', 2, '0 1', '1011')}
// q0: the new leading 0 on tape 2; tape 1 waits
${each(bits, (x) => r('q0', [x, 'B'], 'q1', [x, 0], ['S', 'R']))}
// q1: copy, so every bit lands one cell to the right of where it was
${each(bits, (x) => r('q1', [x, 'B'], 'q1', [x, x], ['R', 'R']))}
// q2: the last bit falls off the right: erase it
${r('q1', ['B', 'B'], 'q2', ['B', 'B'], ['S', 'L'])}
${each(bits, (x) => r('q2', ['B', x], 'qf', ['B', 'B'], ['S', 'S']))}
`,
    samples: [{ input: '1011' }, { input: '1100' }, { input: '1' }],
    test: { alphabet: bits, minLen: 1, maxLen: 8, tape: 1, output: (w) => '0' + w.slice(0, -1) },
  },
]
