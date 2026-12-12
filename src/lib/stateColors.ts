import type { Machine } from '@/engine/types'

export const PALETTE = [
  '#3b7dd8',
  '#e0701a',
  '#2a8a50',
  '#8e44ad',
  '#c0392b',
  '#16a085',
  '#b7950b',
  '#5d6d7e',
]

/**
 * Colour states by subroutine when there are any. Otherwise states that differ only in what they
 * store ([q1, 0] and [q1, 1]) share a colour, and every other state gets its own.
 */
export function stateColors(m: Machine): Map<string, string> {
  const groups = [...new Set(m.states.map((q) => q.group).filter(Boolean))] as string[]
  const bases = [...new Set(m.states.map((q) => q.base ?? q.id))]
  const out = new Map<string, string>()
  for (const q of m.states) {
    const c = groups.length
      ? q.group
        ? PALETTE[(groups.indexOf(q.group) + 1) % PALETTE.length]
        : PALETTE[0]
      : PALETTE[bases.indexOf(q.base ?? q.id) % PALETTE.length]
    out.set(q.id, c)
  }
  return out
}

/**
 * The colour of each state name as written in a description: the full name, and for a stored
 * state like [q1, 0] its control state q1.
 */
export function nameColors(m: Machine): Map<string, string> {
  const c = stateColors(m)
  const out = new Map<string, string>()
  for (const q of m.states) {
    const color = c.get(q.id)!
    out.set(q.id, color)
    if (q.base && !out.has(q.base)) out.set(q.base, color)
  }
  return out
}
