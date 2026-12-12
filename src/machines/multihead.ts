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
]
