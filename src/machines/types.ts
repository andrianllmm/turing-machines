import type { Problem } from './problems'

export interface Sample {
  /** Input as typed in the input box; tracks are separated by "|". */
  input: string
  expect?: 'accept' | 'reject'
}

/**
 * Checked by the machine tests: every string over `alphabet` up to `maxLen` symbols (at least
 * `minLen`) is run, and the result must match `accepts` or, for a machine that computes, `output`.
 */
export interface PresetTest {
  alphabet: string[]
  maxLen: number
  minLen?: number
  accepts?: (w: string) => boolean
  /** Expected tape contents after accepting; null means the machine must not accept. */
  output?: (w: string) => string | null
  /** The final state the machine must halt in. */
  state?: (w: string) => string
  /** Tape and track holding the output. */
  tape?: number
  track?: number
  /** Turn one generated string into the machine's input (e.g. split operands onto tracks). */
  toInput?: (w: string) => string[]
  maxSteps?: number
}

export interface Preset {
  id: string
  /** The problem it solves; sets its place on the page and links it to other pages. */
  problem: Problem
  title: string
  /** The language accepted or the function computed. */
  summary: string
  text: string
  samples: Sample[]
  test: PresetTest
}
