import { describe, expect, it } from 'vitest'
import { compile, fromTape, parseProgram, runCounter, toTapes } from './counter'
import { parse } from './parse'
import { run } from './run'
import { tapeString } from './step'

const ADD = `// r1 = r1 + r2
JZ(r2, 5)
INC(r1)
DEC(r2)
JE(r2, r2, 1)
HALT`

const MULTIPLY = `CLR(r3)
JZ(r2, 9)
DEC(r2)
CPY(r4, r1)
JZ(r4, 2)
DEC(r4)
INC(r3)
JE(r4, r4, 5)
HALT`

const program = (text: string) => {
  const { program, errors } = parseProgram(text)
  expect(errors).toEqual([])
  return program!
}

/** Runs the compiled machine and reads the registers back off its tapes. */
function viaTM(text: string, regs: bigint[]) {
  const p = program(text)
  const { machine, errors } = parse(compile(p))
  expect(errors).toEqual([])
  const input = toTapes(Array.from({ length: p.registers }, (_, i) => regs[i] ?? 0n))
  const r = run(machine!, input.length > 1 ? input : [input[0] ?? ''], 200_000)
  expect(r.halt).toBe('accept')
  return machine!.tapes.map((_, t) => fromTape(tapeString(machine!, r.config, t)))
}

describe('counter programs', () => {
  it('parses and reports errors by line', () => {
    expect(program(ADD).instrs).toHaveLength(5)
    expect(program(ADD).registers).toBe(2)
    const { errors } = parseProgram('INC(r1)\nJZ(r1)\nFOO(r1)\nJE(r1, r2, 9)\n9: HALT')
    expect(errors.map((e) => e.line)).toEqual([2, 3, 5, 4])
  })

  it('interprets, with DEC of 0 staying 0', () => {
    expect(runCounter(program(ADD), [3n, 4n]).config.regs).toEqual([7n, 0n])
    expect(runCounter(program(MULTIPLY), [3n, 4n]).config.regs[2]).toBe(12n)
    expect(runCounter(program('DEC(r1)\nDEC(r1)'), [1n]).config.regs).toEqual([0n])
  })

  it("puts the registers in the compiled machine's input", () => {
    const { machine } = parse(compile(program(ADD), 'Add', [5n, 0n]))
    expect(machine!.input).toEqual(['101', ''])
  })

  it('stops at the step limit on a loop', () => {
    const r = runCounter(program('JE(r1, r1, 1)'), [0n], 50)
    expect(r.halted).toBe(false)
  })

  const single = [
    'CLR(r1)',
    'INC(r1)',
    'DEC(r1)',
    'CPY(r1, r2)',
    'CPY(r2, r1)',
    'CPY(r1, r1)',
    'JZ(r1, 3)\nINC(r2)\nHALT',
    'JE(r1, r2, 3)\nINC(r3)\nHALT',
    'JE(r1, r1, 3)\nINC(r2)\nHALT',
  ]
  it.each(single)('compiles %s to a TM that agrees with the interpreter', (text) => {
    const p = program(text)
    for (let a = 0n; a < 10n; a++)
      for (let b = 0n; b < 10n; b++) {
        const regs = [a, b, 0n].slice(0, p.registers)
        expect(viaTM(text, regs), `${text} on ${regs}`).toEqual(runCounter(p, regs).config.regs)
      }
  })

  it.each([
    ['add', ADD],
    ['multiply', MULTIPLY],
  ])('compiles %s to a TM that agrees with the interpreter', (_, text) => {
    const p = program(text)
    for (let a = 0n; a < 6n; a++)
      for (let b = 0n; b < 6n; b++) {
        const regs = [a, b, 7n, 5n].slice(0, p.registers)
        expect(viaTM(text, regs)).toEqual(runCounter(p, regs).config.regs)
      }
  })
})
