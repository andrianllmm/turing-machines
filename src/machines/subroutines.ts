import { forAll } from '@/engine/expand'
import type { Preset } from './types'

const bits = ['0', '1']
const b = { b: bits }
const toBin = (n: bigint, width: number) => n.toString(2).padStart(width, '0')

export const SUBROUTINE_PRESETS: Preset[] = [
  {
    id: 'sub-twos-complement',
    problem: 'twos-complement',
    title: '2s complement',
    summary: 'Negates a fixed-width binary number: 1s complement, then increment',
    text: `name: 2s complement
sigma: 0 1
input: 0110
start: q0
final: qf

// Main routine: call 1s complement, then increment, then halt.
// A call is a stay move S: read b, write b back, don't move.
${forAll(b, 'δ(q0, b) = (q0_1s, b, S)')}
${forAll(b, 'δ(qf_1s, b) = (q0_inc, b, S)')}
${forAll(b, 'δ(qf_inc, b) = (qf, b, S)')}
δ(qf_inc, B) = (qf, B, S)

// 1s complement: flip every bit, end on the last one
δ(q0_1s, 0) = (q0_1s, 1, R)
δ(q0_1s, 1) = (q0_1s, 0, R)
δ(q0_1s, B) = (qf_1s, B, L)

// Increment: the head starts on the rightmost bit
δ(q0_inc, 1) = (q0_inc, 0, L)
δ(q0_inc, 0) = (qf_inc, 1, L)
// Carry out of the leftmost bit: the width is fixed, so it is dropped
δ(q0_inc, B) = (qf_inc, B, R)
`,
    samples: [{ input: '0110' }, { input: '0001' }, { input: '0000' }, { input: '1000' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      output: (w) => {
        const mod = 1n << BigInt(w.length)
        return toBin((mod - BigInt('0b' + w)) % mod, w.length)
      },
    },
  },
  {
    id: 'sub-add-two',
    problem: 'add-two',
    title: 'Add 2',
    summary: 'Adds 2 by calling increment twice; the state remembers where to return',
    text: `name: Add 2
sigma: 0 1
input: 1011
start: q0
final: qf

// Main routine: walk to the rightmost bit, then call increment twice.
// One copy of increment serves both calls: its states carry the
// return point, [q0_inc, 1] for the first call and [q0_inc, 2] for the second.
${forAll(b, 'δ(q0, b) = (q0, b, R)')}
δ(q0, B) = ([q0_inc, 1], B, L)
// Return from call 1: call again. Return from call 2: halt.
${forAll(b, 'δ([qf_inc, 1], b) = ([q0_inc, 2], b, S)')}
${forAll(b, 'δ([qf_inc, 2], b) = (qf, b, S)')}

// Increment (r = return point), head on the rightmost bit
${forAll({ r: ['1', '2'] }, 'δ([q0_inc, r], 1) = ([q0_inc, r], 0, L)', 'δ([q0_inc, r], 0) = ([q1_inc, r], 1, R)', 'δ([q0_inc, r], B) = ([q1_inc, r], 1, R)', 'δ([q1_inc, r], 0) = ([q1_inc, r], 0, R)', 'δ([q1_inc, r], 1) = ([q1_inc, r], 1, R)', 'δ([q1_inc, r], B) = ([qf_inc, r], B, L)')}
`,
    samples: [{ input: '1011' }, { input: '111' }, { input: '0' }],
    test: {
      alphabet: bits,
      minLen: 1,
      maxLen: 8,
      output: (w) => toBin(BigInt('0b' + w) + 2n, w.length),
    },
  },
]
