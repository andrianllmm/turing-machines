import type { Machine } from '../engine/types'

/**
 * The input box holds one string. "|" separates tracks on a multitrack machine, and tapes on a
 * multitape machine (otherwise all input goes on tape 1).
 */
export function splitInput(m: Machine, s: string): string[] {
  const clean = (x: string) => (x.trim() === 'ε' ? '' : x.trim())
  const split = m.tapes[0].tracks > 1 || (m.tapes.length > 1 && s.includes('|'))
  return split ? s.split('|').map(clean) : [clean(s)]
}

export function joinInput(input: string[]): string {
  return input.join(' | ')
}

/** Symbols in the input that are not in Σ. */
export function badSymbols(m: Machine, input: string[]): string[] {
  const bad = new Set<string>()
  for (const s of input)
    for (const ch of s) if (!m.sigma.includes(ch) && ch !== m.blank) bad.add(ch)
  return [...bad]
}
