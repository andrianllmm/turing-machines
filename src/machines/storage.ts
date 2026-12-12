import { forAll } from '@/engine/expand'
import type { Preset } from './types'

const bits = ['0', '1']
const ab = { a: bits }
const ax = { a: bits, x: bits }

export const STORAGE_PRESETS: Preset[] = [
  {
    id: 'storage-palindrome',
    problem: 'palindrome',
    title: 'Palindromes',
    summary: 'Accepts palindromes over {0, 1}, ε included',
    text: `name: Palindromes
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: blank the leftmost symbol a and store it: [q1, a]
${forAll(ab, 'δ(q0, a) = ([q1, a], B, R)')}
// Nothing left: every symbol was matched
δ(q0, B) = (qf, B, R)
// [q1, a]: carry a to the right end
${forAll(ax, 'δ([q1, a], x) = ([q1, a], x, R)')}
${forAll(ab, 'δ([q1, a], B) = ([q2, a], B, L)')}
// [q2, a]: the last symbol must be a; blank it
${forAll(ab, 'δ([q2, a], a) = (q3, B, L)')}
// Already blank: the stored symbol was the middle of an odd palindrome
${forAll(ab, 'δ([q2, a], B) = (qf, B, R)')}
// q3: walk back to the leftmost symbol, next round
${forAll({ x: bits }, 'δ(q3, x) = (q3, x, L)')}
δ(q3, B) = (q0, B, R)
`,
    samples: [
      { input: 'ε', expect: 'accept' },
      { input: '0110', expect: 'accept' },
      { input: '10101', expect: 'accept' },
      { input: '0100', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: (w) => w === [...w].reverse().join('') },
  },
  {
    id: 'storage-first-unique',
    problem: 'first-unique',
    title: 'First symbol never repeats',
    summary: 'Accepts strings whose first symbol appears nowhere else (01*, 10*)',
    text: `name: First symbol never repeats
sigma: 0 1
input: 0111
start: q0
final: qf

// q0: store the first symbol a in the state
${forAll(ab, 'δ(q0, a) = ([q1, a], a, R)')}
// [q1, a]: every later symbol must differ from a
δ([q1, 0], 1) = ([q1, 0], 1, R)
δ([q1, 1], 0) = ([q1, 1], 0, R)
// Reached the end without seeing a again
${forAll(ab, 'δ([q1, a], B) = (qf, B, L)')}
`,
    samples: [
      { input: '0111', expect: 'accept' },
      { input: '1', expect: 'accept' },
      { input: '0110', expect: 'reject' },
      { input: 'ε', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => w.length > 0 && !w.slice(1).includes(w[0]),
    },
  },
]
