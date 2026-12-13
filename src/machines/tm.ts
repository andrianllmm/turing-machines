import type { Preset } from './types'

const bits = ['0', '1']
export const toBin = (n: bigint, width = 1) => n.toString(2).padStart(width, '0')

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

/** Shared by the TM and LBA versions: cross off one symbol on each side of c per round. */
export function wcw(end: 'B' | 'MR', model: 'tm' | 'lba'): string {
  return `name: wcw
model: ${model}
sigma: 0 1 c
input: 01c01
start: q0
final: qf

// q0: cross off the leftmost unmarked symbol of the first w,
// remembering it in the state: q1 carries a 0, q2 carries a 1
δ(q0, 0) = (q1, X, R)
δ(q0, 1) = (q2, X, R)
// q1, q2: walk right to c
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, c) = (q3, c, R)
δ(q2, 0) = (q2, 0, R)
δ(q2, 1) = (q2, 1, R)
δ(q2, c) = (q4, c, R)
// q3, q4: skip crossed-off symbols, the next one must match
δ(q3, X) = (q3, X, R)
δ(q3, 0) = (q5, X, L)
δ(q4, X) = (q4, X, R)
δ(q4, 1) = (q5, X, L)
// q5: walk back over the second w to c
δ(q5, X) = (q5, X, L)
δ(q5, c) = (q6, c, L)
// q6: walk back over the first w to the last X
δ(q6, 0) = (q6, 0, L)
δ(q6, 1) = (q6, 1, L)
δ(q6, X) = (q0, X, R)
// First w used up: q7 checks the second is used up too
δ(q0, c) = (q7, c, R)
δ(q7, X) = (q7, X, R)
δ(q7, ${end}) = (qf, ${end}, L)
`
}

export const wcwTest = (w: string) => {
  const parts = w.split('c')
  return parts.length === 2 && parts[0] === parts[1]
}

export const count = (w: string, c: string) => [...w].filter((x) => x === c).length
export const isPalindrome = (w: string) => w === [...w].reverse().join('')
export const zeroOneTest = (w: string) => /^0+1+$/.test(w) && count(w, '0') === count(w, '1')

type Model = 'tm' | 'lba' | 'semi-infinite' | 'ntm'
/** The header line for a model; the NTM page runs the rules as a nondeterministic machine. */
const modelLine = (m: Model) => (m === 'ntm' ? 'nondeterministic: true' : `model: ${m}`)

/** Shared by several pages: cross off one 0 and one 1 per round. */
export function zeroOne(end: 'B' | 'M_R', model: Model): string {
  return `name: 0ⁿ1ⁿ
model: ${model}
sigma: 0 1
input: 0011
start: q0
final: qf

// q0: mark the leftmost 0 as X
δ(q0, 0) = (q1, X, R)
// q1: find the leftmost 1, mark it Y
δ(q1, 0) = (q1, 0, R)
δ(q1, Y) = (q1, Y, R)
δ(q1, 1) = (q2, Y, L)
// q2: walk back to the last X
δ(q2, Y) = (q2, Y, L)
δ(q2, 0) = (q2, 0, L)
δ(q2, X) = (q0, X, R)
// No 0 left: q3 checks that only Ys remain
δ(q0, Y) = (q3, Y, R)
δ(q3, Y) = (q3, Y, R)
δ(q3, ${end}) = (qf, ${end}, L)
`.replace('model: ' + model, modelLine(model))
}

/** Shared by several pages: match and blank the two ends. Inside an LBA the right end is M_R. */
export function palindrome(end: 'B' | 'M_R', model: Model): string {
  return `name: Palindromes
model: ${model}
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: blank the leftmost symbol; q1 remembers a 0, q2 a 1
δ(q0, 0) = (q1, B, R)
δ(q0, 1) = (q2, B, R)
// Nothing left: every symbol was matched
δ(q0, B) = (qf, B, R)${end === 'B' ? '' : `\nδ(q0, ${end}) = (qf, ${end}, L)`}
// q1, q2: walk to the right end
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, B) = (q3, B, L)${end === 'B' ? '' : `\nδ(q1, ${end}) = (q3, ${end}, L)`}
δ(q2, 0) = (q2, 0, R)
δ(q2, 1) = (q2, 1, R)
δ(q2, B) = (q4, B, L)${end === 'B' ? '' : `\nδ(q2, ${end}) = (q4, ${end}, L)`}
// q3, q4: the rightmost symbol must match; blank it
δ(q3, 0) = (q5, B, L)
δ(q4, 1) = (q5, B, L)
// Already blank: the blanked symbol was the middle of an odd palindrome
δ(q3, B) = (qf, B, R)
δ(q4, B) = (qf, B, R)
// q5: walk back to the left end, next round
δ(q5, 0) = (q5, 0, L)
δ(q5, 1) = (q5, 1, L)
δ(q5, B) = (q0, B, R)
`.replace('model: ' + model, modelLine(model))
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
// q0: mark the leftmost 0 as X or the leftmost 1 as U; a Y means all paired
δ(q0, 0) = (q1, X, R)
δ(q0, 1) = (q3, U, R)
δ(q0, Y) = (q5, Y, R)
// q1: skip the rest of the first 0 group
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q2, 1, R)
// q2: skip the 1s and Ys, mark the next 0 as Y
δ(q2, 1) = (q2, 1, R)
δ(q2, Y) = (q2, Y, R)
δ(q2, 0) = (q4, Y, L)
// q3: run right to the end of the tape
δ(q3, 1) = (q3, 1, R)
δ(q3, Y) = (q3, Y, R)
δ(q3, V) = (q3, V, R)
δ(q3, B) = (q6, B, L)
// q6: skip the Vs at the end, mark the last unmarked 1 as V
δ(q6, V) = (q6, V, L)
δ(q6, 1) = (q4, V, L)
// q4: walk back to the last X or U
δ(q4, 0) = (q4, 0, L)
δ(q4, 1) = (q4, 1, L)
δ(q4, Y) = (q4, Y, L)
δ(q4, X) = (q0, X, R)
δ(q4, U) = (q0, U, R)
// q5: both groups paired, only Ys and Vs may remain
δ(q5, Y) = (q5, Y, R)
δ(q5, V) = (q5, V, R)
δ(q5, B) = (qf, B, S)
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
  {
    id: 'tm-0n1n',
    problem: '0n1n',
    title: '0ⁿ1ⁿ',
    summary: 'Accepts 0ⁿ1ⁿ, n > 0: cross off one 0 and one 1 per round',
    text: zeroOne('B', 'tm'),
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
    id: 'tm-0n12n',
    problem: '0n12n',
    title: '0ⁿ1²ⁿ',
    summary: 'Accepts 0ⁿ1²ⁿ, n > 0: cross off one 0 and two 1s per round',
    text: `name: 0ⁿ1²ⁿ
sigma: 0 1
input: 001111
start: q0
final: qf

// q0: mark the leftmost 0 as X
δ(q0, 0) = (q1, X, R)
// q1: find the leftmost 1, mark it Y
δ(q1, 0) = (q1, 0, R)
δ(q1, Y) = (q1, Y, R)
δ(q1, 1) = (q2, Y, R)
// q2: the next symbol must be a 1 too, mark it Y
δ(q2, 1) = (q3, Y, L)
// q3: walk back to the last X
δ(q3, Y) = (q3, Y, L)
δ(q3, 0) = (q3, 0, L)
δ(q3, X) = (q0, X, R)
// No 0 left: q4 checks that only Ys remain
δ(q0, Y) = (q4, Y, R)
δ(q4, Y) = (q4, Y, R)
δ(q4, B) = (qf, B, L)
`,
    samples: [
      { input: '011', expect: 'accept' },
      { input: '001111', expect: 'accept' },
      { input: '0011', expect: 'reject' },
      { input: '0111', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => /^0+1+$/.test(w) && 2 * count(w, '0') === count(w, '1'),
    },
  },
  {
    id: 'tm-equal',
    problem: 'equal-01',
    title: 'Equal 0s and 1s',
    summary: 'Accepts strings with as many 0s as 1s, in any order: cross off one pair per round',
    text: `name: Equal 0s and 1s
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: cross off the leftmost unmarked symbol and look for its partner
δ(q0, X) = (q0, X, R)
δ(q0, 0) = (q1, X, R)
δ(q0, 1) = (q2, X, R)
// Everything crossed off: the counts were equal
δ(q0, B) = (qf, B, L)
// q1: crossed off a 0, find a 1
δ(q1, 0) = (q1, 0, R)
δ(q1, X) = (q1, X, R)
δ(q1, 1) = (q3, X, L)
// q2: crossed off a 1, find a 0
δ(q2, 1) = (q2, 1, R)
δ(q2, X) = (q2, X, R)
δ(q2, 0) = (q3, X, L)
// q3: walk back to the left end, next round
δ(q3, 0) = (q3, 0, L)
δ(q3, 1) = (q3, 1, L)
δ(q3, X) = (q3, X, L)
δ(q3, B) = (q0, B, R)
`,
    samples: [
      { input: 'ε', expect: 'accept' },
      { input: '0110', expect: 'accept' },
      { input: '1100', expect: 'accept' },
      { input: '010', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: (w) => count(w, '0') === count(w, '1') },
  },
  {
    id: 'tm-0n1m',
    problem: '0n1m-more',
    title: '0ⁿ1ᵐ, m > n',
    summary: 'Accepts 0ⁿ1ᵐ with more 1s than 0s, n ≥ 0: pair them off, then require a 1 left over',
    text: `name: 0ⁿ1ᵐ, m > n
sigma: 0 1
input: 0111
start: q0
final: qf

// q0: mark the leftmost 0 as X
δ(q0, 0) = (q1, X, R)
// q1: find the leftmost 1, mark it Y
δ(q1, 0) = (q1, 0, R)
δ(q1, Y) = (q1, Y, R)
δ(q1, 1) = (q2, Y, L)
// q2: walk back to the last X
δ(q2, Y) = (q2, Y, L)
δ(q2, 0) = (q2, 0, L)
δ(q2, X) = (q0, X, R)
// No 0 left: skip the paired 1s (q3), at least one 1 must be left (q4)
δ(q0, Y) = (q3, Y, R)
δ(q3, Y) = (q3, Y, R)
δ(q0, 1) = (q4, 1, R)
δ(q3, 1) = (q4, 1, R)
// q4: only 1s up to the end
δ(q4, 1) = (q4, 1, R)
δ(q4, B) = (qf, B, L)
`,
    samples: [
      { input: '0111', expect: 'accept' },
      { input: '1', expect: 'accept' },
      { input: '0011', expect: 'reject' },
      { input: '0110', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => /^0*1+$/.test(w) && count(w, '1') > count(w, '0'),
    },
  },
  {
    id: 'tm-palindrome',
    problem: 'palindrome',
    title: 'Palindromes',
    summary: 'Accepts palindromes over {0, 1}, ε included: match and blank the two ends',
    text: palindrome('B', 'tm'),
    samples: [
      { input: 'ε', expect: 'accept' },
      { input: '0110', expect: 'accept' },
      { input: '10101', expect: 'accept' },
      { input: '0100', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: isPalindrome },
  },
  {
    id: 'tm-wcw',
    problem: 'wcw',
    title: 'wcw',
    summary: 'Accepts wcw, w ∈ {0, 1}*: the same string on both sides of c',
    text: wcw('B', 'tm'),
    samples: [
      { input: 'c', expect: 'accept' },
      { input: '01c01', expect: 'accept' },
      { input: '01c10', expect: 'reject' },
      { input: '01c011', expect: 'reject' },
    ],
    test: { alphabet: ['0', '1', 'c'], maxLen: 9, accepts: wcwTest },
  },
  {
    id: 'tm-ww',
    problem: 'ww',
    title: 'ww',
    summary:
      'Accepts ww, w ∈ {0, 1}*: find the middle by marking both ends, then compare the halves',
    text: `name: ww
sigma: 0 1
input: 0101
start: q0
final: qf

// Phase 1 finds the middle: mark one symbol at each end per round.
// The left half is marked x (0) and y (1), the right half X (0) and Y (1).
// q0: mark the leftmost unmarked symbol
δ(q0, 0) = (q1, x, R)
δ(q0, 1) = (q1, y, R)
// ε is ww with w = ε
δ(q0, B) = (qf, B, R)
// q1: walk right to the last unmarked symbol
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, B) = (q2, B, L)
δ(q1, X) = (q2, X, L)
δ(q1, Y) = (q2, Y, L)
// q2: mark it (an x or y here means the length is odd)
δ(q2, 0) = (q3, X, L)
δ(q2, 1) = (q3, Y, L)
// q3: walk back to the last left mark
δ(q3, 0) = (q3, 0, L)
δ(q3, 1) = (q3, 1, L)
δ(q3, x) = (q0, x, R)
δ(q3, y) = (q0, y, R)
// q0 on a right mark: everything is marked, the middle is here
δ(q0, X) = (q4, X, L)
δ(q0, Y) = (q4, Y, L)
// Phase 2 compares: blank the leftmost symbol of the left half, cross off the
// first unmatched one of the right half (Z) if it is the same.
// q4: walk back to the left end
δ(q4, x) = (q4, x, L)
δ(q4, y) = (q4, y, L)
δ(q4, Z) = (q4, Z, L)
δ(q4, B) = (q5, B, R)
// q5: blank it; q6 remembers a 0, q7 a 1
δ(q5, x) = (q6, B, R)
δ(q5, y) = (q7, B, R)
// q6, q7: skip the left half and the matched symbols, the next one must match
δ(q6, x) = (q6, x, R)
δ(q6, y) = (q6, y, R)
δ(q6, Z) = (q6, Z, R)
δ(q6, X) = (q4, Z, L)
δ(q7, x) = (q7, x, R)
δ(q7, y) = (q7, y, R)
δ(q7, Z) = (q7, Z, R)
δ(q7, Y) = (q4, Z, L)
// Left half used up: every symbol of the right half was matched
δ(q5, Z) = (qf, Z, R)
`,
    samples: [
      { input: 'ε', expect: 'accept' },
      { input: '0101', expect: 'accept' },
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
    id: 'tm-twos-complement',
    problem: 'twos-complement',
    title: '2s complement',
    summary:
      'Negates a binary number of fixed width: keep bits up to the rightmost 1, flip the rest',
    text: `name: 2s complement
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: walk to the rightmost bit
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, B) = (q1, B, L)
// q1: keep the trailing 0s and the rightmost 1
δ(q1, 0) = (q1, 0, L)
δ(q1, 1) = (q2, 1, L)
// No 1 at all: 0 is its own 2s complement
δ(q1, B) = (qf, B, R)
// q2: flip every bit left of it
δ(q2, 0) = (q2, 1, L)
δ(q2, 1) = (q2, 0, L)
δ(q2, B) = (qf, B, R)
`,
    samples: [{ input: '0110' }, { input: '0001' }, { input: '0000' }, { input: '1000' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      output: (w) => {
        const mod = 1n << BigInt(w.length)
        return toBin((mod - BigInt('0b' + w)) % mod, w.length)
      },
    },
  },
  {
    id: 'tm-reverse',
    problem: 'reverse',
    title: 'Reverse',
    summary: 'Reverses w ∈ {0, 1}*: carry the symbols over one at a time, last first',
    text: `name: Reverse
sigma: 0 1
input: 0011
start: q0
final: qf

// q0: walk to the right end, put a # after w
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, B) = (q1, #, L)
// q1: find the rightmost symbol of w not yet carried, cross it off;
// q2 carries a 0, q3 a 1
δ(q1, X) = (q1, X, L)
δ(q1, 0) = (q2, X, R)
δ(q1, 1) = (q3, X, R)
// q2, q3: walk right past the # and the copy, append the symbol
δ(q2, X) = (q2, X, R)
δ(q2, #) = (q2, #, R)
δ(q2, 0) = (q2, 0, R)
δ(q2, 1) = (q2, 1, R)
δ(q2, B) = (q4, 0, L)
δ(q3, X) = (q3, X, R)
δ(q3, #) = (q3, #, R)
δ(q3, 0) = (q3, 0, R)
δ(q3, 1) = (q3, 1, R)
δ(q3, B) = (q4, 1, L)
// q4: walk back to the #, next round
δ(q4, 0) = (q4, 0, L)
δ(q4, 1) = (q4, 1, L)
δ(q4, #) = (q1, #, L)
// All of w carried: q5 erases it and the #, leaving only the copy
δ(q1, B) = (q5, B, R)
δ(q5, X) = (q5, B, R)
δ(q5, #) = (qf, B, R)
`,
    samples: [{ input: '0011' }, { input: '1' }, { input: 'ε' }],
    test: { alphabet: bits, maxLen: 8, tape: 0, output: (w) => [...w].reverse().join('') },
  },
  {
    id: 'tm-add',
    problem: 'addition',
    title: 'Addition',
    summary:
      'Adds two binary numbers, a+b → a + b over a: decrement b and increment a until b is 0',
    text: `name: Addition
sigma: 0 1 +
input: 101+11
start: q0
final: qf

// q0 to q3: check the input is a+b with both numbers nonempty, end on b's last bit
δ(q0, 0) = (q1, 0, R)
δ(q0, 1) = (q1, 1, R)
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, +) = (q2, +, R)
δ(q2, 0) = (q3, 0, R)
δ(q2, 1) = (q3, 1, R)
δ(q3, 0) = (q3, 0, R)
δ(q3, 1) = (q3, 1, R)
δ(q3, B) = (q4, B, L)
// q4: decrement b, from the right: 0 → 1 and borrow left
δ(q4, 0) = (q4, 1, L)
// The first 1 pays the borrow: b was not 0
δ(q4, 1) = (q5, 0, L)
// q5: walk left to a's last bit
δ(q5, 0) = (q5, 0, L)
δ(q5, 1) = (q5, 1, L)
δ(q5, +) = (q6, +, L)
// q6: increment a, from the right: 1 → 0 and carry left
δ(q6, 1) = (q6, 0, L)
δ(q6, 0) = (q7, 1, R)
δ(q6, B) = (q7, 1, R)
// q7: walk right to b's last bit, next round
δ(q7, 0) = (q7, 0, R)
δ(q7, 1) = (q7, 1, R)
δ(q7, +) = (q7, +, R)
δ(q7, B) = (q4, B, L)
// The borrow reached +: b was 0, so a holds the sum. q8 erases + and b
δ(q4, +) = (q8, B, R)
δ(q8, 0) = (q8, B, R)
δ(q8, 1) = (q8, B, R)
δ(q8, B) = (qf, B, L)
`,
    samples: [{ input: '101+11' }, { input: '1+1' }, { input: '0+0' }],
    test: {
      alphabet: ['0', '1', '+'],
      maxLen: 7,
      maxSteps: 50_000,
      output: (w) => {
        const m = /^([01]+)\+([01]+)$/.exec(w)
        if (!m) return null
        return toBin(BigInt('0b' + m[1]) + BigInt('0b' + m[2]), m[1].length)
      },
    },
  },
  {
    id: 'tm-sub',
    problem: 'subtraction',
    title: 'Subtraction',
    summary:
      'Subtracts two binary numbers, a-b → a ∸ b over a (0 when b > a): decrement both until b is 0',
    text: `name: Subtraction
sigma: 0 1 -
input: 101-11
start: q0
final: qf

// q0 to q3: check the input is a-b with both numbers nonempty, end on b's last bit
δ(q0, 0) = (q1, 0, R)
δ(q0, 1) = (q1, 1, R)
δ(q1, 0) = (q1, 0, R)
δ(q1, 1) = (q1, 1, R)
δ(q1, -) = (q2, -, R)
δ(q2, 0) = (q3, 0, R)
δ(q2, 1) = (q3, 1, R)
δ(q3, 0) = (q3, 0, R)
δ(q3, 1) = (q3, 1, R)
δ(q3, B) = (q4, B, L)
// q4: decrement b, from the right: 0 → 1 and borrow left
δ(q4, 0) = (q4, 1, L)
// The first 1 pays the borrow: b was not 0
δ(q4, 1) = (q5, 0, L)
// q5: walk left to a's last bit
δ(q5, 0) = (q5, 0, L)
δ(q5, 1) = (q5, 1, L)
δ(q5, -) = (q6, -, L)
// q6: decrement a the same way
δ(q6, 0) = (q6, 1, L)
δ(q6, 1) = (q7, 0, R)
// q7: walk right to b's last bit, next round
δ(q7, 0) = (q7, 0, R)
δ(q7, 1) = (q7, 1, R)
δ(q7, -) = (q7, -, R)
δ(q7, B) = (q4, B, L)
// The borrow reached -: b was 0, so a holds the difference. q8 erases - and b
δ(q4, -) = (q8, B, R)
δ(q8, 0) = (q8, B, R)
δ(q8, 1) = (q8, B, R)
δ(q8, B) = (qf, B, L)
// The borrow ran off a's left end: a hit 0 before b did, so the answer is 0.
// q9 turns a's bits (all 1s after the borrow) back into 0s
δ(q6, B) = (q9, B, R)
δ(q9, 1) = (q9, 0, R)
δ(q9, -) = (q8, B, R)
`,
    samples: [{ input: '101-11' }, { input: '11-101' }, { input: '1-0' }],
    test: {
      alphabet: ['0', '1', '-'],
      maxLen: 7,
      maxSteps: 50_000,
      output: (w) => {
        const m = /^([01]+)-([01]+)$/.exec(w)
        if (!m) return null
        const d = BigInt('0b' + m[1]) - BigInt('0b' + m[2])
        return toBin(d > 0n ? d : 0n, m[1].length)
      },
    },
  },
]
