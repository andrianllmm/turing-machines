import { OPS, type Op } from './bitwise'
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

function subtractor(): string {
  const lines: string[] = []
  for (const a of [0, 1])
    for (const b of [0, 1]) lines.push(`δ(q0, [${a}, ${b}, B]) = (q0, [${a}, ${b}, B], SR)`)
  lines.push('δ(q0, [B, B, B]) = (q1, [B, B, B], SL)')
  for (const c of [0, 1]) {
    lines.push(c ? '// q2: subtract with a borrow of 1' : '// q1: subtract with no borrow')
    for (const a of [0, 1])
      for (const b of [0, 1]) {
        const t = a - b - c
        lines.push(
          `δ(q${c + 1}, [${a}, ${b}, B]) = (q${t < 0 ? 2 : 1}, [${a}, ${b}, ${t & 1}], SL)`,
        )
      }
  }
  return lines.join('\n')
}

/** One pass left to right: each column [a, b, B] becomes [a, b, a op b]. No carry, so one state. */
function bitwise(op: Op): Preset {
  const lines: string[] = []
  for (const a of [0, 1])
    for (const b of [0, 1])
      lines.push(`δ(q0, [${a}, ${b}, B]) = (q0, [${a}, ${b}, ${op.f(a, b)}], SR)`)
  return {
    id: `mt-${op.key}`,
    problem: op.key,
    title: `Bitwise ${op.name}`,
    summary: `Track 3 ← track 1 ${op.name} track 2, bit by bit (equal widths)`,
    text: `name: Bitwise ${op.name}
model: multitrack
tracks: 3
sigma: 0 1
input: 1011 | 0110
start: q0
final: qf

// Each cell is a column [track 1, track 2, track 3]. Bits do not affect their neighbors
// (no carry), so one left-to-right pass is enough.
// q0: write track 1 ${op.name} track 2 on track 3
${lines.join('\n')}
// Past the operands
δ(q0, [B, B, B]) = (qf, [B, B, B], SL)
`,
    samples: [{ input: '1011 | 0110' }, { input: '1100 | 1010' }],
    test: {
      alphabet: pairs,
      maxLen: 6,
      toInput: split,
      tape: 0,
      track: 2,
      output: (w) => {
        const [a, b] = split(w)
        return [...a].map((x, i) => op.f(+x, +b[i])).join('')
      },
    },
  }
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
    id: 'mt-sub',
    problem: 'subtraction',
    title: 'n-bit subtraction',
    summary: 'Subtracts track 2 from track 1 into track 3 (equal widths; 0 when track 2 is larger)',
    text: `name: n-bit subtraction
model: multitrack
tracks: 3
sigma: 0 1
input: 1011 | 0110
start: q0
final: qf

// Each cell is a column [track 1, track 2, track 3].
// q0: shift right to the column past the operands
${subtractor()}
// Both operands used up with no borrow: track 3 holds the difference.
δ(q1, [B, B, B]) = (qf, [B, B, B], SR)
// A borrow is left over: track 2 was larger, so q3 overwrites track 3 with 0s.
δ(q2, [B, B, B]) = (q3, [B, B, B], SR)
${pairs.map((p) => [0, 1].map((d) => `δ(q3, [${p[0]}, ${p[1]}, ${d}]) = (q3, [${p[0]}, ${p[1]}, 0], SR)`).join('\n')).join('\n')}
δ(q3, [B, B, B]) = (qf, [B, B, B], SL)
`,
    samples: [{ input: '1011 | 0110' }, { input: '0110 | 1011' }, { input: '0 | 0' }],
    test: {
      alphabet: pairs,
      maxLen: 6,
      toInput: split,
      tape: 0,
      track: 2,
      output: (w) => {
        const [a, b] = split(w)
        if (!a) return ''
        const d = BigInt('0b' + a) - BigInt('0b' + b)
        return (d > 0n ? d : 0n).toString(2).padStart(a.length, '0')
      },
    },
  },
  ...OPS.map(bitwise),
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
  {
    id: 'mt-0n1n',
    problem: '0n1n',
    title: '0ⁿ1ⁿ',
    summary:
      'Accepts 0ⁿ1ⁿ, n > 0: the input stays on track 1, the crossing-off marks go on track 2',
    text: `name: 0ⁿ1ⁿ
model: multitrack
tracks: 2
sigma: 0 1
input: 0011
start: q0
final: qf

// Each cell is a column [symbol, mark]. Marking never overwrites the input.
// q0: mark the leftmost unmarked 0
δ(q0, [0, B]) = (q1, [0, X], SR)
// q1: find the leftmost unmarked 1, mark it
δ(q1, [0, B]) = (q1, [0, B], SR)
δ(q1, [1, X]) = (q1, [1, X], SR)
δ(q1, [1, B]) = (q2, [1, X], SL)
// q2: walk back to the last marked 0
δ(q2, [1, X]) = (q2, [1, X], SL)
δ(q2, [0, B]) = (q2, [0, B], SL)
δ(q2, [0, X]) = (q0, [0, X], SR)
// No unmarked 0 left: q3 checks that every 1 is marked
δ(q0, [1, X]) = (q3, [1, X], SR)
δ(q3, [1, X]) = (q3, [1, X], SR)
δ(q3, [B, B]) = (qf, [B, B], SL)
`,
    samples: [
      { input: '0011', expect: 'accept' },
      { input: '0111', expect: 'reject' },
      { input: '0101', expect: 'reject' },
    ],
    test: {
      alphabet: ['0', '1'],
      maxLen: 10,
      toInput: (w) => [w, ''],
      accepts: (w) => /^0+1+$/.test(w) && w.split('0').length === w.split('1').length,
    },
  },
  {
    id: 'mt-palindrome',
    problem: 'palindrome',
    title: 'Palindromes',
    summary:
      'Accepts palindromes over {0, 1}, ε included: marks on track 2, so the input is still there at the end',
    text: `name: Palindromes
model: multitrack
tracks: 2
sigma: 0 1
input: 0110
start: q0
final: qf

// Each cell is a column [symbol, mark].
// q0: mark the leftmost unmarked symbol; q1 remembers a 0, q2 a 1
δ(q0, [0, B]) = (q1, [0, X], SR)
δ(q0, [1, B]) = (q2, [1, X], SR)
// Nothing unmarked left (or nothing at all): every symbol was matched
δ(q0, [0, X]) = (qf, [0, X], SR)
δ(q0, [1, X]) = (qf, [1, X], SR)
δ(q0, [B, B]) = (qf, [B, B], SR)
// q1, q2: walk right to the last unmarked symbol
${['q1', 'q2'].map((q) => ['0', '1'].map((x) => `δ(${q}, [${x}, B]) = (${q}, [${x}, B], SR)`).join('\n')).join('\n')}
δ(q1, [B, B]) = (q3, [B, B], SL)
δ(q2, [B, B]) = (q4, [B, B], SL)
${['0', '1'].map((x) => `δ(q1, [${x}, X]) = (q3, [${x}, X], SL)\nδ(q2, [${x}, X]) = (q4, [${x}, X], SL)`).join('\n')}
// q3, q4: it must match; mark it
δ(q3, [0, B]) = (q5, [0, X], SL)
δ(q4, [1, B]) = (q5, [1, X], SL)
// Already marked: the remembered symbol was the middle of an odd palindrome
${['0', '1'].map((x) => `δ(q3, [${x}, X]) = (qf, [${x}, X], SR)\nδ(q4, [${x}, X]) = (qf, [${x}, X], SR)`).join('\n')}
// q5: walk back to the last marked symbol on the left
δ(q5, [0, B]) = (q5, [0, B], SL)
δ(q5, [1, B]) = (q5, [1, B], SL)
δ(q5, [0, X]) = (q0, [0, X], SR)
δ(q5, [1, X]) = (q0, [1, X], SR)
`,
    samples: [
      { input: 'ε', expect: 'accept' },
      { input: '0110', expect: 'accept' },
      { input: '10101', expect: 'accept' },
      { input: '0100', expect: 'reject' },
    ],
    test: {
      alphabet: ['0', '1'],
      maxLen: 10,
      toInput: (w) => [w, ''],
      accepts: (w) => w === [...w].reverse().join(''),
    },
  },
]
