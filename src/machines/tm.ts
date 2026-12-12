import type { Preset } from './types'

const bits = ['0', '1']
const toBin = (n: bigint, width = 1) => n.toString(2).padStart(width, '0')

/** Shared by the TM and LBA versions: mark one a, one b, one c per round. */
export function anbncn(end: 'B' | 'M_R', model: 'tm' | 'lba'): string {
  return `name: aⁿbⁿcⁿ
model: ${model}
sigma: a b c
input: aabbcc
start: q0
final: qf

// q0: mark the leftmost a as X
δ(q0, a) = (q1, X, R)
// q1: find the leftmost b, mark it Y
δ(q1, a) = (q1, a, R)
δ(q1, Y) = (q1, Y, R)
δ(q1, b) = (q2, Y, R)
// q2: find the leftmost c, mark it Z
δ(q2, b) = (q2, b, R)
δ(q2, Z) = (q2, Z, R)
δ(q2, c) = (q3, Z, L)
// q3: walk back to the last X
δ(q3, Z) = (q3, Z, L)
δ(q3, b) = (q3, b, L)
δ(q3, Y) = (q3, Y, L)
δ(q3, a) = (q3, a, L)
δ(q3, X) = (q0, X, R)
// No a left: q4 checks that only Y and Z remain
δ(q0, Y) = (q4, Y, R)
δ(q4, Y) = (q4, Y, R)
δ(q4, Z) = (q4, Z, R)
δ(q4, ${end}) = (qf, ${end}, L)
`
}

export const anbncnTest = (a: string, b: string, c: string) => (w: string) => {
  const m = new RegExp(`^(${a}+)(${b}+)(${c}+)$`).exec(w)
  return !!m && m[1].length === m[2].length && m[2].length === m[3].length
}

/** Shared by the TM and LBA versions. */
export function zeroOneZero(end: 'B' | 'M_R', model: 'tm' | 'lba'): string {
  return `name: 0ⁿ1ⁿ0ⁿ
model: ${model}
sigma: 0 1
input: 001100
start: q0
final: qf

// q0: mark the leftmost 0 as X
δ(q0, 0) = (q1, X, R)
// q1: find the leftmost 1, mark it Y
δ(q1, 0) = (q1, 0, R)
δ(q1, Y) = (q1, Y, R)
δ(q1, 1) = (q2, Y, R)
// q2: find the leftmost 0 of the last group, mark it Z
δ(q2, 1) = (q2, 1, R)
δ(q2, Z) = (q2, Z, R)
δ(q2, 0) = (q3, Z, L)
// q3: walk back to the last X
δ(q3, Z) = (q3, Z, L)
δ(q3, 1) = (q3, 1, L)
δ(q3, Y) = (q3, Y, L)
δ(q3, 0) = (q3, 0, L)
δ(q3, X) = (q0, X, R)
// No 0 left in the first group: q4 checks that only Y and Z remain
δ(q0, Y) = (q4, Y, R)
δ(q4, Y) = (q4, Y, R)
δ(q4, Z) = (q4, Z, R)
δ(q4, ${end}) = (qf, ${end}, L)
`
}

export const TM_PRESETS: Preset[] = [
  {
    id: 'tm-anbncn',
    problem: 'anbncn',
    title: 'aⁿbⁿcⁿ',
    summary: 'Accepts aⁿbⁿcⁿ, n > 0',
    text: anbncn('B', 'tm'),
    samples: [
      { input: 'abc', expect: 'accept' },
      { input: 'aabbcc', expect: 'accept' },
      { input: 'aabbc', expect: 'reject' },
      { input: 'abcabc', expect: 'reject' },
      { input: 'acb', expect: 'reject' },
    ],
    test: { alphabet: ['a', 'b', 'c'], maxLen: 9, accepts: anbncnTest('a', 'b', 'c') },
  },
  {
    id: 'tm-010',
    problem: '0n1n0n',
    title: '0ⁿ1ⁿ0ⁿ',
    summary: 'Accepts 0ⁿ1ⁿ0ⁿ, n > 0',
    text: zeroOneZero('B', 'tm'),
    samples: [
      { input: '010', expect: 'accept' },
      { input: '001100', expect: 'accept' },
      { input: '0110', expect: 'reject' },
      { input: '010010', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: anbncnTest('0', '1', '0') },
  },
  {
    id: 'tm-0n1m0n1m',
    problem: '0n1m0n1m',
    title: '0ⁿ1ᵐ0ⁿ1ᵐ',
    summary: 'Accepts 0ⁿ1ᵐ0ⁿ1ᵐ, m, n > 0',
    text: `name: 0ⁿ1ᵐ0ⁿ1ᵐ
sigma: 0 1
input: 011011
start: q0
final: qf

// Phase 1 pairs the 0 groups (X with Y), phase 2 pairs the 1 groups (U with V).
// q0: mark the leftmost 0 as X
δ(q0, 0) = (q1, X, R)
// q1: skip the rest of the first 0 group
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q2, 1, R)
// q2: skip the first 1 group, mark the next 0 as Y
δ(q2, 1) = (q2, 1, R)
δ(q2, 0) = (q3, Y, L)
// q8: past some Ys already, only more Ys may come before the next 0
δ(q2, Y) = (q8, Y, R)
δ(q8, Y) = (q8, Y, R)
δ(q8, 0) = (q3, Y, L)
// q3: walk back to the last X
δ(q3, Y) = (q3, Y, L)
δ(q3, 1) = (q3, 1, L)
δ(q3, 0) = (q3, 0, L)
δ(q3, X) = (q0, X, R)
// q0: first 0 group done, mark the leftmost 1 as U
δ(q0, 1) = (q4, U, R)
// q4: skip the rest of the first 1 group
δ(q4, 1) = (q4, 1, R)
δ(q4, Y) = (q5, Y, R)
// q5: skip the Ys, mark the next 1 as V
δ(q5, Y) = (q5, Y, R)
δ(q5, 1) = (q6, V, L)
// q9: past some Vs already, only more Vs may come before the next 1
δ(q5, V) = (q9, V, R)
δ(q9, V) = (q9, V, R)
δ(q9, 1) = (q6, V, L)
// q6: walk back to the last U
δ(q6, V) = (q6, V, L)
δ(q6, Y) = (q6, Y, L)
δ(q6, 1) = (q6, 1, L)
δ(q6, U) = (q0, U, R)
// Both groups paired: q7 checks that only Y and V remain
δ(q0, Y) = (q7, Y, R)
δ(q7, Y) = (q7, Y, R)
δ(q7, V) = (q7, V, R)
δ(q7, B) = (qf, B, L)
`,
    samples: [
      { input: '0101', expect: 'accept' },
      { input: '011011', expect: 'accept' },
      { input: '0011000111', expect: 'reject' },
      { input: '01011', expect: 'reject' },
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
    id: 'tm-shift-left',
    problem: 'shift-left',
    title: 'Shift left',
    summary: 'Drops the leftmost bit and appends 0 (w → w·2, same width)',
    text: `name: Shift left
sigma: 0 1
input: 1011
start: q0
final: qf

// q0: blank out the leftmost bit
δ(q0, 0) = (q1, B, R)
δ(q0, 1) = (q1, B, R)
// q1: walk to the end, write 0 on the first blank
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, B) = (qf, 0, L)
`,
    samples: [{ input: '1011' }, { input: '0110' }, { input: '1' }],
    test: { alphabet: bits, minLen: 1, maxLen: 8, output: (w) => w.slice(1) + '0' },
  },
  {
    id: 'tm-shift-right',
    problem: 'shift-right',
    title: 'Shift right',
    summary: 'Prepends 0 and drops the rightmost bit (w → ⌊w/2⌋, same width)',
    text: `name: Shift right
sigma: 0 1
input: 1011
start: q0
final: qf

// q0: step left onto the blank and write 0 there
δ(q0, 0) = (q0, 0, L)
δ(q0, 1) = (q0, 1, L)
δ(q0, B) = (q1, 0, R)
// q1: walk to the rightmost bit
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, B) = (q2, B, L)
// q2: blank out the rightmost bit
δ(q2, 0) = (qf, B, L)
δ(q2, 1) = (qf, B, L)
`,
    samples: [{ input: '1011' }, { input: '1100' }, { input: '1' }],
    test: { alphabet: bits, minLen: 1, maxLen: 8, output: (w) => '0' + w.slice(0, -1) },
  },
  {
    id: 'tm-shift-right-v2',
    problem: 'shift-right',
    title: 'Shift right (one pass)',
    summary: 'Same result as shift right, in one left-to-right pass',
    text: `name: Shift right (one pass)
sigma: 0 1
input: 1011
start: q0
final: qf

// The state is the bit to write next: q0 = 0, q1 = 1.
// Write it, and remember the bit it replaces.
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q1, 0, R)
δ(q1, 0) = (q0, 1, R)
δ(q1, 1) = (q1, 1, R)
// End of the number: the last bit falls off
δ(q0, B) = (qf, B, L)
δ(q1, B) = (qf, B, L)
`,
    samples: [{ input: '1011' }, { input: '1100' }, { input: '1' }],
    test: { alphabet: bits, minLen: 1, maxLen: 8, output: (w) => '0' + w.slice(0, -1) },
  },
  {
    id: 'tm-increment',
    problem: 'increment',
    title: 'Increment',
    summary: 'Adds 1 to a binary number',
    text: `name: Increment
sigma: 0 1
input: 1011
start: q0
final: qf

// q0: walk to the rightmost bit
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, B) = (q1, B, L)
// q1: from the right, 1 → 0 and carry left
δ(q1, 1) = (q1, 0, L)
// The first 0 (or the blank past the left end) absorbs the carry
δ(q1, 0) = (qf, 1, R)
δ(q1, B) = (qf, 1, R)
`,
    samples: [{ input: '1011' }, { input: '111' }, { input: '0' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      output: (w) => toBin(BigInt('0b' + w) + 1n, w.length),
    },
  },
  {
    id: 'tm-decrement',
    problem: 'decrement',
    title: 'Decrement',
    summary: 'Subtracts 1 from a binary number of fixed width (0…0 wraps to 1…1)',
    text: `name: Decrement
sigma: 0 1
input: 1100
start: q0
final: qf

// q0: walk to the rightmost bit
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, B) = (q1, B, L)
// q1: from the right, 0 → 1 and borrow left
δ(q1, 0) = (q1, 1, L)
// The first 1 pays the borrow
δ(q1, 1) = (qf, 0, R)
// No 1 at all: the number was 0 and wraps around to all 1s
δ(q1, B) = (qf, B, R)
`,
    samples: [{ input: '1100' }, { input: '1' }, { input: '000' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      output: (w) => {
        const mod = 1n << BigInt(w.length)
        return toBin((BigInt('0b' + w) - 1n + mod) % mod, w.length)
      },
    },
  },
  {
    id: 'tm-ones-complement',
    problem: 'ones-complement',
    title: '1s complement',
    summary: 'Flips every bit',
    text: `name: 1s complement
sigma: 0 1
input: 1011
start: q0
final: qf

// q0: flip each bit, left to right
δ(q0, 0) = (q0, 1, R)
δ(q0, 1) = (q0, 0, R)
δ(q0, B) = (qf, B, L)
`,
    samples: [{ input: '1011' }, { input: '0000' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      output: (w) => [...w].map((b) => (b === '0' ? '1' : '0')).join(''),
    },
  },
]
