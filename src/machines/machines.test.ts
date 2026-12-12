import { describe, expect, it } from 'vitest'
import { parse } from '../engine/parse'
import { accepts, explore, pathTo, run } from '../engine/run'
import { tapeString } from '../engine/step'
import type { Machine } from '../engine/types'
import { ALL_PRESETS } from './index'
import { splitInput } from './input'
import type { Preset } from './types'

function* strings(alphabet: string[], min: number, max: number): Generator<string> {
  let layer = ['']
  for (let n = 0; n <= max; n++) {
    if (n >= min) yield* layer
    layer = layer.flatMap((w) => alphabet.map((a) => w + a))
  }
}

function outcome(m: Machine, p: Preset, input: string[]) {
  const limit = p.test.maxSteps ?? 20_000
  if (m.nondeterministic) {
    const t = explore(m, input, limit)
    if (t.accepted === null) return { accepted: false, output: '', state: '' }
    const last = pathTo(t, t.accepted).at(-1)!
    return {
      accepted: true,
      output: tapeString(m, last.config, p.test.tape, p.test.track),
      state: last.config.state,
    }
  }
  const r = run(m, input, limit)
  expect(r.halt, 'machine ran into the step limit').not.toBe('step-limit')
  return {
    accepted: r.halt === 'accept',
    output: tapeString(m, r.config, p.test.tape, p.test.track),
    state: r.config.state,
  }
}

describe.each(ALL_PRESETS.map((p) => [p.id, p] as const))('%s', (_, p) => {
  const { machine, errors } = parse(p.text)

  it('parses', () => {
    expect(errors).toEqual([])
  })

  it('matches its samples', () => {
    for (const s of p.samples) {
      if (!s.expect) continue
      expect(accepts(machine!, splitInput(machine!, s.input), 20_000), s.input).toBe(
        s.expect === 'accept',
      )
    }
  })

  it(`is correct on every input up to length ${p.test.maxLen}`, () => {
    const { alphabet, minLen = 0, maxLen, toInput } = p.test
    for (const w of strings(alphabet, minLen, maxLen)) {
      const input = toInput ? toInput(w) : [w]
      const got = outcome(machine!, p, input)
      if (p.test.output) {
        const want = p.test.output(w)
        expect(got.accepted, `accepts ${JSON.stringify(w)}`).toBe(want !== null)
        if (want !== null) expect(got.output, `output for ${JSON.stringify(w)}`).toBe(want)
      } else {
        expect(got.accepted, `accepts ${JSON.stringify(w)}`).toBe(p.test.accepts!(w))
      }
      if (p.test.state && got.accepted)
        expect(got.state, `final state for ${JSON.stringify(w)}`).toBe(p.test.state(w))
    }
  })
})
