import type { Preset } from './types'

const pairs = ['00', '01', '10', '11']
/** A string of bit pairs → the two tracks. */
const split = (w: string) => [
  [...w].filter((_, i) => i % 2 === 0).join(''),
  [...w].filter((_, i) => i % 2 === 1).join(''),
]

function adder(): string {
  const lines: string[] = []
  for (const a of [0, 1])
    for (const b of [0, 1]) lines.push(`δ(q0, [${a}, ${b}, B]) = (q0, [${a}, ${b}, B], SR)`)
  lines.push('δ(q0, [B, B, B]) = (q1, [B, B, B], SL)')
  for (const c of [0, 1]) {
    lines.push(c ? '// q2: add with a carry of 1' : '// q1: add with no carry')
    for (const a of [0, 1])
      for (const b of [0, 1]) {
        const t = a + b + c
        lines.push(`δ(q${c + 1}, [${a}, ${b}, B]) = (q${(t >> 1) + 1}, [${a}, ${b}, ${t & 1}], SL)`)
      }
  }
  return lines.join('\n')
}

export const MULTITRACK_PRESETS: Preset[] = [
  {
    id: 'mt-add',
    problem: 'addition',
    title: 'n-bit addition',
    summary: 'Adds track 1 and track 2 into track 3 (equal widths)',
    text: `name: n-bit addition
model: multitrack
tracks: 3
sigma: 0 1
input: 1011 | 0110
start: q0
final: qf

// Each cell is a column [track 1, track 2, track 3].
// q0: shift right to the column past the operands
${adder()}
// Both operands used up. The carry, if any, becomes the leading bit.
δ(q1, [B, B, B]) = (qf, [B, B, B], SR)
δ(q2, [B, B, B]) = (qf, [B, B, 1], SR)
`,
    samples: [{ input: '1011 | 0110' }, { input: '111 | 001' }, { input: '0 | 0' }],
    test: {
      alphabet: pairs,
      maxLen: 6,
      toInput: split,
      tape: 0,
      track: 2,
      output: (w) => {
        const [a, b] = split(w)
        if (!a) return ''
        return (BigInt('0b' + a) + BigInt('0b' + b)).toString(2).padStart(a.length, '0')
      },
    },
  },
  {
    id: 'mt-equal',
    problem: 'equal-tracks',
    title: 'Equal tracks',
    summary: 'Accepts when track 1 and track 2 hold the same string',
    text: `name: Equal tracks
model: multitrack
tracks: 2
sigma: 0 1
input: 0110 | 0110
start: q0
final: qf

// One move reads both tracks of a column: compare them directly.
δ(q0, [0, 0]) = (q0, [0, 0], SR)
δ(q0, [1, 1]) = (q0, [1, 1], SR)
δ(q0, [B, B]) = (qf, [B, B], SL)
`,
    samples: [
      { input: '0110 | 0110', expect: 'accept' },
      { input: '0110 | 0100', expect: 'reject' },
      { input: '01 | 011', expect: 'reject' },
    ],
    test: {
      alphabet: ['0', '1', '|'],
      maxLen: 7,
      toInput: (w) => w.split('|').slice(0, 2).concat(['']).slice(0, 2),
      accepts: (w) => {
        const t = w.split('|').slice(0, 2).concat(['']).slice(0, 2)
        return t[0] === t[1]
      },
    },
  },
]
