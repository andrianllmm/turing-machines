import { isPalindrome, zeroOne, zeroOneTest } from './tm'
import type { Preset } from './types'

type S = string | number
/** (to, [writes], [moves]) */
const act = (to: string, write: S[], move: string[]) =>
  `(${to}, [${write.join(', ')}], [${move.join(', ')}])`
const lhs = (from: string, read: S[]) => `δ(${from}, [${read.join(', ')}])`
const each = (xs: S[], f: (x: S) => string) => xs.map(f).join('\n')
const bits = ['0', '1']

export const NTM_PRESETS: Preset[] = [
  {
    id: 'ntm-twos-complement',
    problem: 'twos-complement',
    title: '2s complement (guess the last 1)',
    summary: 'Negates a fixed-width binary number in one pass by guessing where the rightmost 1 is',
    text: `name: 2s complement (guess the last 1)
nondeterministic: true
sigma: 0 1
input: 0110
start: q0
final: qf

// 2s complement keeps the rightmost 1 and the 0s after it, and flips
// every bit before it. Going left to right, the machine cannot know which
// 1 is the last, so it guesses: at each 1, keep flipping or keep this one.
δ(q0, 1) = {(q1, 0, R), (q2, 1, R)}
δ(q1, 1) = {(q1, 0, R), (q2, 1, R)}
δ(q1, 0) = (q1, 1, R)
// The number may have no 1 at all: guess that at the start, keep the 0s
δ(q0, 0) = {(q1, 1, R), (q3, 0, R)}
// q2: the guess was right only if nothing but 0s follow
δ(q2, 0) = (q2, 0, R)
δ(q2, B) = (qf, B, L)
// q3: all 0s; 2s complement of 0 is 0
δ(q3, 0) = (q3, 0, R)
δ(q3, B) = (qf, B, L)
`,
    samples: [{ input: '0110' }, { input: '0101' }, { input: '0000' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      output: (w) => {
        const mod = 1n << BigInt(w.length)
        return ((mod - BigInt('0b' + w)) % mod).toString(2).padStart(w.length, '0')
      },
    },
  },
  {
    id: 'ntm-contains',
    problem: 'contains-101',
    title: 'Contains 101',
    summary: 'Accepts strings containing 101: guess where it starts',
    text: `name: Contains 101
nondeterministic: true
sigma: 0 1
input: 01101
start: q0
final: qf

// q0: skip ahead; at a 1, also guess that 101 starts here
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = {(q0, 1, R), (q1, 1, R)}
// q1, q2: check the rest of the guess
δ(q1, 0) = (q2, 0, R)
δ(q2, 1) = (qf, 1, R)
`,
    samples: [
      { input: '01101', expect: 'accept' },
      { input: '0110', expect: 'reject' },
      { input: '101', expect: 'accept' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: (w) => w.includes('101') },
  },
  {
    id: 'ntm-ww',
    problem: 'ww',
    title: 'ww (guess the middle)',
    summary: 'Accepts ww, w ∈ {0, 1}*: guess where the second copy starts, then check',
    text: `name: ww (guess the middle)
model: multitape
tapes: 2
nondeterministic: true
sigma: 0 1
input: 0101
start: q0
final: qf

// q0: copy symbols to tape 2, and at any point guess "this is the middle"
${each(bits, (x) => `${lhs('q0', [x, 'B'])} = {${act('q0', [x, x], ['R', 'R'])}, ${act('q1', [x, 'B'], ['S', 'L'])}}`)}
${lhs('q0', ['B', 'B'])} = ${act('q1', ['B', 'B'], ['S', 'L'])}
// q1: rewind tape 2 to the start of the copy
${each(['0', '1', 'B'], (y) => each(bits, (x) => `${lhs('q1', [y, x])} = ${act('q1', [y, x], ['S', 'L'])}`))}
${each(['0', '1', 'B'], (y) => `${lhs('q1', [y, 'B'])} = ${act('q2', [y, 'B'], ['S', 'R'])}`)}
// q2: the rest of the input must equal the copy
${each(bits, (x) => `${lhs('q2', [x, x])} = ${act('q2', [x, x], ['R', 'R'])}`)}
${lhs('q2', ['B', 'B'])} = ${act('qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '0101', expect: 'accept' },
      { input: '0110', expect: 'reject' },
      { input: 'ε', expect: 'accept' },
    ],
    test: {
      alphabet: bits,
      maxLen: 8,
      accepts: (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2),
    },
  },
  {
    id: 'ntm-0n1n',
    problem: '0n1n',
    title: '0ⁿ1ⁿ (no choices)',
    summary:
      'The deterministic 0ⁿ1ⁿ run as an NTM: one choice per step, so the tree is a single path',
    text: zeroOne('B', 'ntm'),
    samples: [
      { input: '0011', expect: 'accept' },
      { input: '0111', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 8, accepts: zeroOneTest },
  },
  {
    id: 'ntm-palindrome',
    problem: 'palindrome',
    title: 'Palindromes (guess the middle)',
    summary:
      'Accepts palindromes over {0, 1}: copy to tape 2 until a guessed middle, then read the copy backwards',
    text: `name: Palindromes (guess the middle)
model: multitape
tapes: 2
nondeterministic: true
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: copy symbols to tape 2, and at any point guess where the middle is:
// between two symbols (stay), or on this symbol (skip it, odd length)
${each(bits, (x) => `${lhs('q0', [x, 'B'])} = {${act('q0', [x, x], ['R', 'R'])}, ${act('q1', [x, 'B'], ['S', 'L'])}, ${act('q1', [x, 'B'], ['R', 'L'])}}`)}
${lhs('q0', ['B', 'B'])} = ${act('q1', ['B', 'B'], ['S', 'L'])}
// q1: the rest of the input must be the copy read backwards
${each(bits, (x) => `${lhs('q1', [x, x])} = ${act('q1', [x, x], ['R', 'L'])}`)}
${lhs('q1', ['B', 'B'])} = ${act('qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '0110', expect: 'accept' },
      { input: '10101', expect: 'accept' },
      { input: '0100', expect: 'reject' },
      { input: 'ε', expect: 'accept' },
    ],
    test: { alphabet: bits, maxLen: 8, accepts: isPalindrome },
  },
]
