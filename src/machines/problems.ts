import type { Preset } from './types'

/**
 * Every problem the examples solve, in the order pages list them: languages (matching counts,
 * then comparing strings), binary operations, then counter machine instructions. A page shows
 * its examples in this order and opens on the first, so the same problem sits in the same place
 * on every page. `group` is the heading the examples sit under in the picker.
 */
export const PROBLEMS = [
  // Matching counts
  { key: '0n1n', title: '0ⁿ1ⁿ', group: 'Languages' },
  { key: '0n12n', title: '0ⁿ1²ⁿ', group: 'Languages' },
  { key: 'anbncn', title: 'aⁿbⁿcⁿ', group: 'Languages' },
  { key: '0n1n0n', title: '0ⁿ1ⁿ0ⁿ', group: 'Languages' },
  { key: '0n1m0n1m', title: '0ⁿ1ᵐ0ⁿ1ᵐ', group: 'Languages' },
  { key: 'equal-01', title: 'Equal 0s and 1s', group: 'Languages' },
  { key: '0n1m-more', title: '0ⁿ1ᵐ, m > n', group: 'Languages' },
  // Comparing strings
  { key: 'palindrome', title: 'Palindromes', group: 'Languages' },
  { key: 'wcw', title: 'wcw', group: 'Languages' },
  { key: 'ww', title: 'ww', group: 'Languages' },
  { key: 'contains-101', title: 'Contains 101', group: 'Languages' },
  { key: 'first-unique', title: 'First symbol never repeats', group: 'Languages' },
  { key: 'equal-tracks', title: 'Equal tracks', group: 'Languages' },
  // Computing
  { key: 'increment', title: 'Increment', group: 'Binary operations' },
  { key: 'decrement', title: 'Decrement', group: 'Binary operations' },
  { key: 'add-two', title: 'Add 2', group: 'Binary operations' },
  { key: 'ones-complement', title: '1s complement', group: 'Binary operations' },
  { key: 'twos-complement', title: '2s complement', group: 'Binary operations' },
  { key: 'shift-left', title: 'Shift left', group: 'Binary operations' },
  { key: 'shift-right', title: 'Shift right', group: 'Binary operations' },
  { key: 'rotate-left', title: 'Rotate left', group: 'Binary operations' },
  { key: 'rotate-right', title: 'Rotate right', group: 'Binary operations' },
  { key: 'reverse', title: 'Reverse', group: 'Binary operations' },
  { key: 'addition', title: 'Addition', group: 'Binary operations' },
  { key: 'subtraction', title: 'Subtraction', group: 'Binary operations' },
  { key: 'xor', title: 'Bitwise XOR', group: 'Binary operations' },
  { key: 'and', title: 'Bitwise AND', group: 'Binary operations' },
  { key: 'or', title: 'Bitwise OR', group: 'Binary operations' },
  // Counter machine instructions (INC and DEC are increment and decrement)
  { key: 'clear', title: 'CLR', group: 'Instructions' },
  { key: 'copy', title: 'CPY', group: 'Instructions' },
  { key: 'jump-zero', title: 'JZ', group: 'Instructions' },
  { key: 'jump-equal', title: 'JE', group: 'Instructions' },
] as const

export type Problem = (typeof PROBLEMS)[number]['key']

/** The heading a problem's examples sit under in the example picker. */
export const problemGroup = (key: string): string =>
  PROBLEMS.find((p) => p.key === key)?.group ?? 'Examples'

const rank = new Map<string, number>(PROBLEMS.map((p, i) => [p.key, i]))

/**
 * A page's examples in the shared order. `first` lists problems a page puts ahead of the rest
 * because they are its point; within one problem, examples keep their order.
 */
export function ordered(presets: Preset[], first: Problem[] = []): Preset[] {
  const key = (p: Preset) =>
    first.includes(p.problem) ? first.indexOf(p.problem) - first.length : rank.get(p.problem)!
  return [...presets].sort((a, b) => key(a) - key(b))
}
