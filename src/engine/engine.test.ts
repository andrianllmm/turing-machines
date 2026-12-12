import { describe, expect, it } from 'vitest'
import { forAll } from './expand'
import { formatRule } from './format'
import { parse } from './parse'
import { accepts, explore, pathTo, run } from './run'
import { initial, step, tapeString } from './step'
import type { Machine } from './types'

function load(text: string): Machine {
  const { machine, errors } = parse(text)
  if (!machine) throw new Error(errors.map((e) => `${e.line}: ${e.message}`).join('\n'))
  return machine
}

const INCREMENT = `
name: Increment
sigma: 0 1
start: q0
final: qf
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, B) = (q1, B, L)
δ(q1, 1) = (q1, 0, L)  // carry
δ(q1, 0) = (qf, 1, R)
δ(q1, B) = (qf, 1, R)
`

describe('parse', () => {
  it('reads headers, rules and notes', () => {
    const m = load(INCREMENT)
    expect(m.name).toBe('Increment')
    expect(m.states.map((s) => s.id)).toEqual(['q0', 'q1', 'qf'])
    expect(m.sigma).toEqual(['0', '1'])
    expect(m.gamma).toEqual(['0', '1', 'B'])
    expect(m.rules[3].note).toBe('carry')
    expect(m.rules).toHaveLength(6)
  })

  it('accepts d( and delta( and spacing variations', () => {
    const m = load('final: qf\nd(q0,0)=(qf,1,R)\ndelta( q0 , 1 ) = ( qf , 0 , L )')
    expect(m.rules).toHaveLength(2)
  })

  it('reports errors with line numbers', () => {
    const { machine, errors } = parse('final: qf\nδ(q0, 0) = (q1, 1)\nδ(q0, 1) = (q1, 1, X)\nfoo')
    expect(machine).toBeNull()
    expect(errors.map((e) => e.line)).toEqual([2, 3, 4])
  })

  it('rejects a second rule for the same pair unless nondeterministic', () => {
    const text = 'final: qf\nδ(q0, 0) = (q0, 1, R)\nδ(q0, 0) = (qf, 0, R)'
    expect(parse(text).errors[0].message).toMatch(/nondeterministic/)
    const m = load('nondeterministic: true\n' + text)
    expect(m.delta.size).toBe(1)
    expect([...m.delta.values()][0].actions).toHaveLength(2)
  })

  it('reads storage states and subroutine groups', () => {
    const m = load(
      'final: qf\nδ(q0, 0) = ([q1, 0], B, R)\nδ([q1,0], B) = (q0_inc, B, S)\nδ(q0_inc, B) = (qf, B, S)',
    )
    expect(m.states.find((s) => s.id === '[q1,0]')).toMatchObject({ base: 'q1', stored: ['0'] })
    expect(m.states.find((s) => s.id === 'q0_inc')?.group).toBe('inc')
  })

  it('checks list sizes for multitape', () => {
    const { errors } = parse(
      'model: multitape\ntapes: 3\nfinal: qf\nδ(q0, [0, B]) = (qf, [0, 0, B], [R, R, R])',
    )
    expect(errors[0].message).toMatch(/expected 3/)
  })

  it('requires a final state', () => {
    expect(parse('δ(q0, 0) = (q1, 0, R)').errors[0].message).toMatch(/final/)
  })
})

describe('step and run', () => {
  it('increments binary numbers', () => {
    const m = load(INCREMENT)
    for (const [x, y] of [
      ['0', '1'],
      ['1011', '1100'],
      ['111', '1000'],
    ]) {
      const r = run(m, [x])
      expect(r.halt).toBe('accept')
      expect(tapeString(m, r.config)).toBe(y)
    }
  })

  it('rejects when no rule applies', () => {
    const m = load('final: qf\nδ(q0, 0) = (qf, 0, R)')
    expect(run(m, ['1']).halt).toBe('no-rule')
  })

  it('stops at the step limit', () => {
    const m = load('final: qf\nδ(q0, B) = (q0, B, R)')
    expect(run(m, [''], 50).halt).toBe('step-limit')
  })

  it('keeps an LBA between its markers', () => {
    const lba = 'model: lba\nfinal: qf\nδ(q0, a) = (q0, a, R)\n'
    expect(run(load(lba + 'δ(q0, M_R) = (qf, M_R, L)'), ['aa']).halt).toBe('accept')
    expect(run(load(lba + 'δ(q0, MR) = (qf, MR, L)'), ['aa']).halt).toBe('accept')
    expect(run(load(lba + 'δ(q0, M_R) = (qf, M_R, R)'), ['aa']).halt).toBe('hit-marker')
    expect(run(load(lba + 'δ(q0, M_R) = (qf, a, L)'), ['aa']).halt).toBe('hit-marker')
    const c = initial(load(lba + 'δ(q0, M_R) = (qf, M_R, L)'), ['ab'])
    expect(c.pos).toEqual([1])
    expect(c.tapes[0].get(0)).toEqual(['M_L'])
    expect(c.tapes[0].get(3)).toEqual(['M_R'])
  })

  it('stops a semi-infinite tape at its left end', () => {
    const m = load('model: semi-infinite\nfinal: qf\nδ(q0, 0) = (q0, 0, L)')
    expect(run(m, ['0']).halt).toBe('fell-off-left')
  })

  it('moves all tracks together on a multitrack tape', () => {
    const m = load(
      'model: multitrack\ntracks: 2\nfinal: qf\nδ(q0, [0, 1]) = (q0, [1, 0], SR)\nδ(q0, [B, B]) = (qf, [B, B], S)',
    )
    const r = run(m, ['00', '11'])
    expect(r.halt).toBe('accept')
    expect(tapeString(m, r.config, 0, 0)).toBe('11')
    expect(tapeString(m, r.config, 0, 1)).toBe('00')
    expect(formatRule(m, m.rules[0])).toBe('δ(q0, [0, 1]) = (q0, [1, 0], SR)')
  })

  it('moves each head of a multitape machine on its own', () => {
    const m = load(
      'model: multitape\ntapes: 2\nfinal: qf\n' +
        forAll({ a: ['0', '1'] }, 'δ(q0, [a, B]) = (q0, [a, a], [R, R])') +
        '\nδ(q0, [B, B]) = (qf, [B, B], [S, L])',
    )
    const r = run(m, ['0110'])
    expect(r.halt).toBe('accept')
    expect(tapeString(m, r.config, 1)).toBe('0110')
    expect(r.config.pos).toEqual([4, 3])
    expect(formatRule(m, m.rules[0])).toBe('δ(q0, [0, B]) = (q0, [0, 0], [R, R])')
  })

  it('lets the later head win when two heads write one cell', () => {
    const m = load('model: multihead\nheads: 2\nfinal: qf\nδ(q0, [0, 0]) = (qf, [X, Y], [S, S])')
    const r = step(m, initial(m, ['0']))
    if ('halt' in r) throw new Error('expected a move')
    expect(r.children[0].conflict).toBe(true)
    expect(r.children[0].config!.tapes[0].get(0)).toEqual(['Y'])
  })

  it('does not flag two heads writing the same symbol to one cell', () => {
    const m = load('model: multihead\nheads: 2\nfinal: qf\nδ(q0, [0, 0]) = (qf, [X, X], [S, S])')
    const r = step(m, initial(m, ['0']))
    if ('halt' in r) throw new Error('expected a move')
    expect(r.children[0].conflict).toBeUndefined()
  })
})

describe('nondeterminism', () => {
  // Guess where "11" starts.
  const NTM = `nondeterministic: true
final: qf
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = {(q0, 1, R), (q1, 1, R)}
δ(q1, 1) = (qf, 1, R)`

  it('accepts if any branch accepts', () => {
    const m = load(NTM)
    expect(accepts(m, ['0110'])).toBe(true)
    expect(accepts(m, ['0101'])).toBe(false)
  })

  it('builds the computation tree breadth-first', () => {
    const m = load(NTM)
    const t = explore(m, ['11'])
    expect(t.accepted).not.toBeNull()
    expect(pathTo(t, t.accepted!).map((n) => n.config.state)).toEqual(['q0', 'q1', 'qf'])
    expect(t.complete).toBe(true)
  })

  it('can keep exploring after an accepting branch', () => {
    const m = load(NTM)
    const t = explore(m, ['110'], 400, true)
    expect(t.accepted).not.toBeNull()
    expect(t.complete).toBe(true)
    expect(t.nodes.filter((n) => n.halt && n.halt !== 'accept').length).toBeGreaterThan(0)
  })

  it('reports an incomplete search at the node limit', () => {
    const m = load('nondeterministic: true\nfinal: qf\nδ(q0, B) = {(q0, B, R), (q0, B, L)}')
    const t = explore(m, [''], 50)
    expect(t.accepted).toBeNull()
    expect(t.complete).toBe(false)
  })
})

describe('forAll', () => {
  it('expands every combination without touching state names', () => {
    expect(forAll({ a: ['0', '1'] }, 'δ(qa, a) = ([q1, a], a, R)').split('\n')).toEqual([
      'δ(qa, 0) = ([q1, 0], 0, R)',
      'δ(qa, 1) = ([q1, 1], 1, R)',
    ])
  })

  it('puts one string on each tape of a multitape machine', () => {
    const m = load('model: multitape\ntapes: 2\nfinal: qf\nδ(q0, [1, 0]) = (qf, [1, 0], [S, S])')
    const c = initial(m, ['1', '0'])
    expect(c.tapes[0].get(0)).toEqual(['1'])
    expect(c.tapes[1].get(0)).toEqual(['0'])
    expect(run(m, ['1', '0']).halt).toBe('accept')
  })
})
