import { anbncn, anbncnTest, zeroOneZero } from './tm'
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
    text: `name: wcw
model: lba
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
δ(q7, MR) = (qf, MR, L)
`,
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
      accepts: (w) => {
        const parts = w.split('c')
        return parts.length === 2 && parts[0] === parts[1]
      },
    },
  },
]
