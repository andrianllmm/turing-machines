import {
  anbncn,
  anbncnTest,
  isPalindrome,
  palindrome,
  toBin,
  wcw,
  wcwTest,
  zeroOne,
  zeroOneTest,
  zeroOneZero,
} from './tm'
import type { Preset } from './types'

export const LBA_PRESETS: Preset[] = [
  {
    id: 'lba-anbncn',
    problem: 'anbncn',
    title: 'aⁿbⁿcⁿ',
    summary: 'Accepts aⁿbⁿcⁿ, n > 0, without leaving the input',
    text: anbncn('M_R', 'lba'),
    samples: [
      { input: 'abc', expect: 'accept' },
      { input: 'aabbcc', expect: 'accept' },
      { input: 'aabbc', expect: 'reject' },
      { input: 'abcabc', expect: 'reject' },
    ],
    test: { alphabet: ['a', 'b', 'c'], maxLen: 9, accepts: anbncnTest('a', 'b', 'c') },
  },
  {
    id: 'lba-010',
    problem: '0n1n0n',
    title: '0ⁿ1ⁿ0ⁿ',
    summary: 'Accepts 0ⁿ1ⁿ0ⁿ, n > 0, without leaving the input',
    text: zeroOneZero('M_R', 'lba'),
    samples: [
      { input: '010', expect: 'accept' },
      { input: '001100', expect: 'accept' },
      { input: '0110', expect: 'reject' },
    ],
    test: { alphabet: ['0', '1'], maxLen: 10, accepts: anbncnTest('0', '1', '0') },
  },
  {
    id: 'lba-wcw',
    problem: 'wcw',
    title: 'wcw',
    summary: 'Accepts wcw, w ∈ {0, 1}*: the same string on both sides of c',
    text: wcw('MR', 'lba'),
    samples: [
      { input: 'c', expect: 'accept' },
      { input: '01c01', expect: 'accept' },
      { input: '01c10', expect: 'reject' },
      { input: '01c011', expect: 'reject' },
      { input: '0101', expect: 'reject' },
    ],
    test: {
      alphabet: ['0', '1', 'c'],
      maxLen: 9,
      accepts: wcwTest,
    },
  },
  {
    id: 'lba-0n1n',
    problem: '0n1n',
    title: '0ⁿ1ⁿ',
    summary: 'Accepts 0ⁿ1ⁿ, n > 0, without leaving the input',
    text: zeroOne('M_R', 'lba'),
    samples: [
      { input: '01', expect: 'accept' },
      { input: '0011', expect: 'accept' },
      { input: '0111', expect: 'reject' },
    ],
    test: { alphabet: ['0', '1'], maxLen: 10, accepts: zeroOneTest },
  },
  {
    id: 'lba-palindrome',
    problem: 'palindrome',
    title: 'Palindromes',
    summary: 'Accepts palindromes over {0, 1}, ε included, without leaving the input',
    text: palindrome('M_R', 'lba'),
    samples: [
      { input: 'ε', expect: 'accept' },
      { input: '0110', expect: 'accept' },
      { input: '10101', expect: 'accept' },
      { input: '0100', expect: 'reject' },
    ],
    test: { alphabet: ['0', '1'], maxLen: 10, accepts: isPalindrome },
  },
  {
    id: 'lba-increment',
    problem: 'increment',
    title: 'Increment',
    summary: 'Adds 1 to a binary number in place; it cannot grow past the markers, so 1…1 rejects',
    text: `name: Increment
model: lba
sigma: 0 1
input: 1011
start: q0
final: qf

// q0: walk to the rightmost bit
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, MR) = (q1, MR, L)
// q1: from the right, 1 → 0 and carry left
δ(q1, 1) = (q1, 0, L)
// The first 0 absorbs the carry
δ(q1, 0) = (qf, 1, R)
// A carry out of the leftmost bit would need a new cell, but the next one is
// ML. No rule: an LBA cannot grow its input, so 1…1 rejects.
`,
    samples: [
      { input: '1011', expect: 'accept' },
      { input: '0111', expect: 'accept' },
      { input: '111', expect: 'reject' },
    ],
    test: {
      alphabet: ['0', '1'],
      minLen: 1,
      maxLen: 8,
      output: (w) => {
        const v = BigInt('0b' + w) + 1n
        return v >> BigInt(w.length) ? null : toBin(v, w.length)
      },
    },
  },
]
