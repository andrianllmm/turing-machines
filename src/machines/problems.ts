import type { Preset } from './types'

/**
 * Every problem the examples solve, in the order pages list them: matching counts, then
 * comparing strings, then computing. A page shows its examples in this order and opens on the
 * first, so the same problem sits in the same place on every page.
 */
export const PROBLEMS = [
  // Matching counts
  { key: '0n1n', title: '0ⁿ1ⁿ' },
  { key: '0n12n', title: '0ⁿ1²ⁿ' },
  { key: 'anbncn', title: 'aⁿbⁿcⁿ' },
  { key: '0n1n0n', title: '0ⁿ1ⁿ0ⁿ' },
  { key: '0n1m0n1m', title: '0ⁿ1ᵐ0ⁿ1ᵐ' },
  { key: 'equal-01', title: 'Equal 0s and 1s' },
  { key: '0n1m-more', title: '0ⁿ1ᵐ, m > n' },
  // Comparing strings
  { key: 'palindrome', title: 'Palindromes' },
  { key: 'wcw', title: 'wcw' },
  { key: 'ww', title: 'ww' },
  { key: 'contains-101', title: 'Contains 101' },
  { key: 'first-unique', title: 'First symbol never repeats' },
  { key: 'equal-tracks', title: 'Equal tracks' },
  // Computing
  { key: 'increment', title: 'Increment' },
  { key: 'decrement', title: 'Decrement' },
  { key: 'add-two', title: 'Add 2' },
  { key: 'ones-complement', title: '1s complement' },
  { key: 'twos-complement', title: '2s complement' },
  { key: 'shift-left', title: 'Shift left' },
  { key: 'shift-right', title: 'Shift right' },
  { key: 'reverse', title: 'Reverse' },
  { key: 'addition', title: 'Addition' },
  // Counter machine instructions (INC and DEC are increment and decrement)
  { key: 'clear', title: 'CLR' },
  { key: 'copy', title: 'CPY' },
  { key: 'jump-zero', title: 'JZ' },
  { key: 'jump-equal', title: 'JE' },
] as const

export type Problem = (typeof PROBLEMS)[number]['key']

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
