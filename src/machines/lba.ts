import { anbncn, anbncnTest, wcw, wcwTest, zeroOneZero } from './tm'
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
]
