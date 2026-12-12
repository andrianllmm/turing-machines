import { isPalindrome, palindrome, zeroOne, zeroOneTest } from './tm'
import type { Preset } from './types'

const bits = ['0', '1']
const shifted = (w: string) => '0' + w.slice(0, -1)

export const SEMI_PRESETS: Preset[] = [
  {
    id: 'semi-shift-right',
    problem: 'shift-right',
    title: 'Shift right (falls off)',
    summary: 'The two-way shift right, run on a one-sided tape: its first move falls off the end',
    text: `name: Shift right (falls off)
model: semi-infinite
sigma: 0 1
input: 1011
start: q0
final: qf

// The same rules as shift right on a two-way tape.
// q0 steps left to write a 0 before the number, but there is no cell
// left of the first one: the head falls off and the machine halts.
δ(q0, 0) = (q0, 0, L)
δ(q0, 1) = (q0, 1, L)
δ(q0, B) = (q1, 0, R)
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, B) = (q2, B, L)
δ(q2, 0) = (qf, B, L)
δ(q2, 1) = (qf, B, L)
`,
    samples: [
      { input: '1011', expect: 'reject' },
      { input: '1', expect: 'reject' },
    ],
    test: { alphabet: bits, minLen: 1, maxLen: 8, output: () => null },
  },
  {
    id: 'semi-shift-right-v2',
    problem: 'shift-right',
    title: 'Shift right (one pass)',
    summary: 'Prepends 0 and drops the rightmost bit, never moving left of the first cell',
    text: `name: Shift right (one pass)
model: semi-infinite
sigma: 0 1
input: 1011
start: q0
final: qf

// Never moves left of where it starts, so it works on a one-sided tape.
// The state is the bit to write next: q0 = 0, q1 = 1.
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q1, 0, R)
δ(q1, 0) = (q0, 1, R)
δ(q1, 1) = (q1, 1, R)
// End of the number: the last bit falls off
δ(q0, B) = (qf, B, L)
δ(q1, B) = (qf, B, L)
`,
    samples: [{ input: '1011' }, { input: '1100' }, { input: '1' }],
    test: { alphabet: bits, minLen: 1, maxLen: 8, output: shifted },
  },
  {
    id: 'semi-increment',
    problem: 'increment',
    title: 'Increment (one-sided)',
    summary: 'Adds 1 to a binary number without ever moving left of the first cell',
    text: `name: Increment (one-sided)
model: semi-infinite
sigma: 0 1
input: 111
start: q0
final: qf

// On a two-way tape the carry out of 1…1 is written in the cell left of
// the number. Here that cell does not exist, so the first cell is marked
// (a = 0, b = 1) and the machine never steps left of it.
δ(q0, 0) = (q1, a, R)
δ(q0, 1) = (q1, b, R)
// q1: walk to the end
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, B) = (q2, B, L)
// q2: from the right, 1 → 0 and carry left
δ(q2, 1) = (q2, 0, L)
// A 0 absorbs the carry; q3 walks back to unmark the first cell
δ(q2, 0) = (q3, 1, L)
δ(q3, 0) = (q3, 0, L)
δ(q3, 1) = (q3, 1, L)
δ(q3, a) = (qf, 0, R)
δ(q3, b) = (qf, 1, R)
// The carry reached the first cell
δ(q2, a) = (qf, 1, R)
// It was 1…1: 1…1 + 1 = 10…0, so write 1 here and append one more 0
δ(q2, b) = (q4, 1, R)
δ(q4, 0) = (q4, 0, R)
δ(q4, B) = (qf, 0, L)
`,
    samples: [{ input: '111' }, { input: '1011' }, { input: '0' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      output: (w) => (BigInt('0b' + w) + 1n).toString(2).padStart(w.length, '0'),
    },
  },
  {
    id: 'semi-0n1n',
    problem: '0n1n',
    title: '0ⁿ1ⁿ',
    summary:
      'The two-way 0ⁿ1ⁿ, unchanged: it never moves left of the first symbol, so the wall never matters',
    text: zeroOne('B', 'semi-infinite'),
    samples: [
      { input: '01', expect: 'accept' },
      { input: '0011', expect: 'accept' },
      { input: '0111', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: zeroOneTest },
  },
  {
    id: 'semi-palindrome',
    problem: 'palindrome',
    title: 'Palindromes',
    summary:
      'The two-way palindrome machine, unchanged: walking back stops at the cell it blanked, never past the wall',
    text: palindrome('B', 'semi-infinite'),
    samples: [
      { input: 'ε', expect: 'accept' },
      { input: '0110', expect: 'accept' },
      { input: '0100', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: isPalindrome },
  },
]
