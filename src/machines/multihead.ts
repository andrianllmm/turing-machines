import type { Preset } from './types'

type S = string | number
const r = (from: string, read: S[], to: string, write: S[], move: string[]) =>
  `δ(${from}, [${read.join(', ')}]) = (${to}, [${write.join(', ')}], [${move.join(', ')}])`
const each = (xs: S[], f: (x: S) => string) => xs.map(f).join('\n')
const bits = ['0', '1']
const count = (w: string, ch: string) => [...w].filter((x) => x === ch).length

const header = (name: string, input: string) => `name: ${name}
model: multihead
heads: 2
sigma: 0 1
input: ${input}
start: q0
final: qf
`

export const MULTIHEAD_PRESETS: Preset[] = [
  {
    id: 'heads-palindrome',
    problem: 'palindrome',
    title: 'Palindromes',
    summary: 'Accepts palindromes over {0, 1}: one head reads forwards, the other backwards',
    text: `${header('Palindromes', '0110')}
// q0: head 2 walks to the last symbol; head 1 waits on the first
${each(['0', '1', 'B'], (x) => each(bits, (y) => r('q0', [x, y], 'q0', [x, y], ['S', 'R'])))}
${each(['0', '1', 'B'], (x) => r('q0', [x, 'B'], 'q1', [x, 'B'], ['S', 'L']))}
// q1: head 1 moves right, head 2 moves left; they must read the same
${each(bits, (x) => r('q1', [x, x], 'q1', [x, x], ['R', 'L']))}
// Both ran off their ends at once: every pair matched
${r('q1', ['B', 'B'], 'qf', ['B', 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '0110', expect: 'accept' },
      { input: '10101', expect: 'accept' },
      { input: '0100', expect: 'reject' },
    ],
    test: { alphabet: bits, maxLen: 10, accepts: (w) => w === [...w].reverse().join('') },
  },
  {
    id: 'heads-0n1n',
    problem: '0n1n',
    title: '0ⁿ1ⁿ',
    summary: 'Accepts 0ⁿ1ⁿ, n > 0: head 2 starts at the first 1, then both move in step',
    text: `${header('0ⁿ1ⁿ', '0011')}
// q0: head 2 skips the 0s to the first 1
${r('q0', [0, 0], 'q0', [0, 0], ['S', 'R'])}
${r('q0', [0, 1], 'q1', [0, 1], ['S', 'S'])}
// q1: head 1 on the 0s, head 2 on the 1s, in step
${r('q1', [0, 1], 'q1', [0, 1], ['R', 'R'])}
// Head 1 reached the 1s just as head 2 ran out of them
${r('q1', [1, 'B'], 'qf', [1, 'B'], ['S', 'S'])}
`,
    samples: [
      { input: '01', expect: 'accept' },
      { input: '0011', expect: 'accept' },
      { input: '0111', expect: 'reject' },
      { input: '0101', expect: 'reject' },
    ],
    test: {
      alphabet: bits,
      maxLen: 10,
      accepts: (w) => /^0+1+$/.test(w) && count(w, '0') === count(w, '1'),
    },
  },
  {
    id: 'heads-0n12n',
    problem: '0n12n',
    title: '0ⁿ1²ⁿ',
    summary: 'Accepts 0ⁿ1²ⁿ, n > 0: head 2 starts at the first 1, then takes two steps per 0',
    text: `${header('0ⁿ1²ⁿ', '001111')}
// q0: head 2 skips the 0s to the first 1, and reads it
${r('q0', [0, 0], 'q0', [0, 0], ['S', 'R'])}
${r('q0', [0, 1], 'q1', [0, 1], ['S', 'R'])}
// q1: the second 1 for this 0; head 1 moves to the next 0
${r('q1', [0, 1], 'q2', [0, 1], ['R', 'R'])}
// q2: the first 1 for the next 0
${r('q2', [0, 1], 'q1', [0, 1], ['S', 'R'])}
// Head 1 reached the 1s just as head 2 ran out of them
${r('q2', [1, 'B'], 'qf', [1, 'B'], ['S', 'S'])}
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
    id: 'heads-anbncn',
    problem: 'anbncn',
    title: 'aⁿbⁿcⁿ (3 heads)',
    summary:
      'Accepts aⁿbⁿcⁿ, n > 0: heads 2 and 3 start at the first b and c, then all three move in step',
    text: `name: aⁿbⁿcⁿ (3 heads)
model: multihead
heads: 3
sigma: a b c
input: aabbcc
start: q0
final: qf

// q0: heads 2 and 3 skip the a's
${r('q0', ['a', 'a', 'a'], 'q0', ['a', 'a', 'a'], ['S', 'R', 'R'])}
// q1: head 3 skips the b's
${r('q0', ['a', 'b', 'b'], 'q1', ['a', 'b', 'b'], ['S', 'S', 'R'])}
${r('q1', ['a', 'b', 'b'], 'q1', ['a', 'b', 'b'], ['S', 'S', 'R'])}
// q2: one a, one b and one c per step
${r('q1', ['a', 'b', 'c'], 'q2', ['a', 'b', 'c'], ['R', 'R', 'R'])}
${r('q2', ['a', 'b', 'c'], 'q2', ['a', 'b', 'c'], ['R', 'R', 'R'])}
// Each head reached the next group as the last one ran out
${r('q2', ['b', 'c', 'B'], 'qf', ['b', 'c', 'B'], ['S', 'S', 'S'])}
`,
    samples: [
      { input: 'abc', expect: 'accept' },
      { input: 'aabbcc', expect: 'accept' },
      { input: 'aabbc', expect: 'reject' },
      { input: 'abcabc', expect: 'reject' },
    ],
    test: {
      alphabet: ['a', 'b', 'c'],
      maxLen: 9,
      accepts: (w) => {
        const m = /^(a+)(b+)(c+)$/.exec(w)
        return !!m && m[1].length === m[2].length && m[2].length === m[3].length
      },
    },
  },
  {
    id: 'heads-wcw',
    problem: 'wcw',
    title: 'wcw',
    summary: 'Accepts wcw, w ∈ {0, 1}*: head 2 starts just past c, then both compare in step',
    text: `name: wcw
model: multihead
heads: 2
sigma: 0 1 c
input: 01c01
start: q0
final: qf

// q0: head 2 skips to just past the c; head 1 waits on the first symbol
${each(['0', '1', 'c'], (a) => each(bits, (x) => r('q0', [a, x], 'q0', [a, x], ['S', 'R'])))}
${each(['0', '1', 'c'], (a) => r('q0', [a, 'c'], 'q1', [a, 'c'], ['S', 'R']))}
// q1: the two copies must match symbol by symbol
${each(bits, (x) => r('q1', [x, x], 'q1', [x, x], ['R', 'R']))}
// Head 1 reached c as head 2 ran out
${r('q1', ['c', 'B'], 'qf', ['c', 'B'], ['S', 'S'])}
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
]
