import { forAll } from '@/engine/expand'
import type { Preset } from './types'

const bits = ['0', '1']
const ab = { a: bits }
const ax = { a: bits, x: bits }

/** [q2, a, x] reading y: accept on 101, otherwise slide the stored pair to x y. */
function lastTwo(): string {
  const out: string[] = []
  for (const a of bits)
    for (const x of bits)
      for (const y of bits)
        out.push(
          a + x + y === '101'
            ? `δ([q2, ${a}, ${x}], ${y}) = (qf, ${y}, R)`
            : `δ([q2, ${a}, ${x}], ${y}) = ([q2, ${x}, ${y}], ${y}, R)`,
        )
  return out.join('\n')
}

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
  {
    id: 'storage-rotate-left',
    problem: 'rotate-left',
    title: 'Rotate left',
    summary: 'Moves the leftmost bit to the right end (w = a·v → v·a, same width)',
    text: `name: Rotate left
sigma: 0 1
input: 1011
start: q0
final: qf

// q0: blank the leftmost bit a and store it: [q1, a]
${forAll(ab, 'δ(q0, a) = ([q1, a], B, R)')}
// [q1, a]: carry a to the right end and write it on the first blank
${forAll(ax, 'δ([q1, a], x) = ([q1, a], x, R)')}
${forAll(ab, 'δ([q1, a], B) = (qf, a, S)')}
`,
    samples: [{ input: '1011' }, { input: '1100' }, { input: '1' }],
    test: { alphabet: bits, minLen: 1, maxLen: 10, output: (w) => w.slice(1) + w[0] },
  },
  {
    id: 'storage-rotate-right',
    problem: 'rotate-right',
    title: 'Rotate right',
    summary: 'Moves the rightmost bit to the left end (w = v·a → a·v, same width)',
    text: `name: Rotate right
sigma: 0 1
input: 1011
start: q0
final: qf

// q0: walk to the rightmost bit
${forAll({ x: bits }, 'δ(q0, x) = (q0, x, R)')}
δ(q0, B) = (q1, B, L)
// q1: blank the rightmost bit a and store it: [q2, a]
${forAll(ab, 'δ(q1, a) = ([q2, a], B, L)')}
// [q2, a]: carry a to the left end and write it on the first blank
${forAll(ax, 'δ([q2, a], x) = ([q2, a], x, L)')}
${forAll(ab, 'δ([q2, a], B) = (qf, a, S)')}
`,
    samples: [{ input: '1011' }, { input: '1100' }, { input: '1' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 10,
      output: (w) => w.slice(-1) + w.slice(0, -1),
    },
  },
  {
    id: 'storage-wcw',
    problem: 'wcw',
    title: 'wcw',
    summary: 'Accepts wcw, w ∈ {0, 1}*: carry each symbol of the first w across c in the state',
    text: `name: wcw
sigma: 0 1 c
input: 01c01
start: q0
final: qf

// q0: cross off the leftmost symbol a of the first w and store it: [q1, a]
${forAll(ab, 'δ(q0, a) = ([q1, a], X, R)')}
// [q1, a]: carry a right to the c
${forAll(ax, 'δ([q1, a], x) = ([q1, a], x, R)')}
${forAll(ab, 'δ([q1, a], c) = ([q2, a], c, R)')}
// [q2, a]: skip crossed-off symbols, the next one must be a
${forAll(ab, 'δ([q2, a], X) = ([q2, a], X, R)')}
${forAll(ab, 'δ([q2, a], a) = (q3, X, L)')}
// q3, q4: walk back over the second w to c, then over the first to the last X
δ(q3, X) = (q3, X, L)
δ(q3, c) = (q4, c, L)
${forAll({ x: bits }, 'δ(q4, x) = (q4, x, L)')}
δ(q4, X) = (q0, X, R)
// First w used up: q5 checks the second is used up too
δ(q0, c) = (q5, c, R)
δ(q5, X) = (q5, X, R)
δ(q5, B) = (qf, B, L)
`,
    samples: [
      { input: 'c', expect: 'accept' },
      { input: '01c01', expect: 'accept' },
      { input: '01c10', expect: 'reject' },
      { input: '01c011', expect: 'reject' },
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
    id: 'storage-contains',
    problem: 'contains-101',
    title: 'Contains 101',
    summary:
      'Accepts strings containing 101: the state stores the last two symbols, so one pass is enough',
    text: `name: Contains 101
sigma: 0 1
input: 01101
start: q0
final: qf

// q0, [q1, a]: store the first two symbols: [q2, a, x]
${forAll(ab, 'δ(q0, a) = ([q1, a], a, R)')}
${forAll(ax, 'δ([q1, a], x) = ([q2, a, x], x, R)')}
// [q2, a, x] reading y: the last three symbols are a x y.
// 1 0 then 1 is 101: accept. Otherwise keep the last two, x y.
${lastTwo()}
`,
    samples: [
      { input: '01101', expect: 'accept' },
      { input: '101', expect: 'accept' },
      { input: '0110', expect: 'reject' },
      { input: '10', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: (w) => w.includes('101') },
  },
]
