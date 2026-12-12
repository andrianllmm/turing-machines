import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  compile,
  counterHalted,
  counterStep,
  formatInstr,
  fromTape,
  initialCounter,
  parseProgram,
  toTapes,
  type CounterConfig,
} from '@/engine/counter'
import { parse } from '@/engine/parse'
import { run } from '@/engine/run'
import { tapeString } from '@/engine/step'
import { cn } from '@/lib/utils'

export interface CounterExample {
  name: string
  text: string
  regs: number[]
}

interface Props {
  examples: CounterExample[]
  /** Open the compiled machine in the simulator below. */
  onOpenMachine: (name: string, text: string) => void
}

const LIMIT = 10_000

/** A counter program, run one instruction at a time, and the same program as a multitape TM. */
export function CounterPanel({ examples, onOpenMachine }: Props) {
  const [example, setExample] = useState(0)
  const [text, setText] = useState(examples[0].text)
  const [regText, setRegText] = useState(examples[0].regs.join(', '))
  const { program, errors } = useMemo(() => parseProgram(text), [text])
  const regs = useMemo(
    () =>
      regText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => (/^\d+$/.test(s) ? BigInt(s) : 0n)),
    [regText],
  )
  const regsOk = regText.split(',').every((s) => !s.trim() || /^\d+$/.test(s.trim()))

  const start = useMemo(() => (program ? initialCounter(program, regs) : null), [program, regs])
  const [hist, setHist] = useState<{ key: unknown; frames: CounterConfig[] }>({
    key: null,
    frames: [],
  })
  const frames = hist.key === start ? hist.frames : start ? [start] : []
  const cur = frames.at(-1)
  const halted = !!program && !!cur && counterHalted(program, cur)

  const stepOnce = () => {
    if (!program || !cur || halted) return
    setHist({ key: start, frames: [...frames, counterStep(program, cur)] })
  }
  const toEnd = () => {
    if (!program || !cur) return
    let c = cur
    const out = [...frames]
    while (!counterHalted(program, c) && c.step < LIMIT) out.push((c = counterStep(program, c)))
    setHist({ key: start, frames: out })
  }

  // The same program as a multitape TM, run to the end.
  const tm = useMemo(() => {
    if (!program || !regsOk) return null
    const machineText = compile(program, examples[example]?.name ?? 'Counter program', regs)
    const m = parse(machineText).machine
    if (!m) return null
    const input = toTapes(initialCounter(program, regs).regs)
    const r = run(m, input.length > 1 ? input : [input[0] ?? ''], 200_000)
    return {
      text: machineText,
      states: m.states.length,
      rules: m.rules.length,
      steps: r.config.step,
      halted: r.halt === 'accept',
      regs: m.tapes.map((_, t) => fromTape(tapeString(m, r.config, t))),
    }
  }, [program, regs, regsOk, example, examples])

  const pick = (i: number) => {
    setExample(i)
    setText(examples[i].text)
    setRegText(examples[i].regs.join(', '))
  }

  return (
    <section className="my-3 rounded-xl border bg-card p-3" aria-label="Counter program">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-medium">Counter program</h2>
        {examples.map((x, i) => (
          <Button
            key={x.name}
            size="xs"
            variant={i === example ? 'secondary' : 'outline'}
            className="rounded-full"
            onClick={() => pick(i)}
          >
            {x.name}
          </Button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <label className="mb-1 block text-xs text-muted-foreground" htmlFor="counter-program">
            Program, one instruction per line, numbered from 1
          </label>
          <textarea
            id="counter-program"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            rows={Math.max(8, text.split('\n').length)}
            className="w-full resize-y rounded-md border bg-background p-2 font-mono text-sm"
          />
          {errors.map((e) => (
            <p key={e.line + e.message} className="text-sm text-bad">
              Line {e.line}: {e.message}
            </p>
          ))}
        </div>
        <div className="min-w-0">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Registers r1, r2, …</span>
            <Input
              value={regText}
              onChange={(e) => setRegText(e.target.value)}
              spellCheck={false}
              className="h-8 w-40 font-mono"
              aria-invalid={!regsOk}
            />
          </label>
          {program && cur && (
            <>
              <ol className="my-2 max-h-56 overflow-auto rounded-md border font-mono text-sm">
                {program.instrs.map((x, i) => (
                  <li
                    key={i}
                    className={cn(
                      'flex gap-3 px-2 py-0.5',
                      cur.ic === i + 1 && 'bg-head/25 font-semibold',
                    )}
                    aria-current={cur.ic === i + 1 ? 'step' : undefined}
                  >
                    <span className="w-6 text-right text-muted-foreground">{i + 1}</span>
                    {formatInstr(x)}
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2 font-mono text-sm" aria-label="Registers">
                <span className="rounded-md border px-2 py-1">
                  IC <b>{cur.ic}</b>
                </span>
                {cur.regs.map((r, i) => (
                  <span key={i} className="rounded-md border px-2 py-1">
                    r{i + 1} <b>{r.toString()}</b>{' '}
                    <span className="text-muted-foreground">
                      ({r === 0n ? 'blank' : r.toString(2)})
                    </span>
                  </span>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setHist({ key: start, frames: [start!] })}
                >
                  Restart
                </Button>
                <Button size="sm" onClick={stepOnce} disabled={halted}>
                  Next instruction
                </Button>
                <Button size="sm" variant="outline" onClick={toEnd} disabled={halted}>
                  Run to HALT
                </Button>
                <span className="text-sm text-muted-foreground">
                  {cur.step} instructions ·{' '}
                  {halted ? (
                    <span className="text-ok">halted</span>
                  ) : cur.step >= LIMIT ? (
                    <span className="text-bad">stopped after {LIMIT}; it may loop forever</span>
                  ) : (
                    'running'
                  )}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
      {tm && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-2 text-sm text-muted-foreground">
          <span>
            As a {Math.max(1, program!.registers)}-tape TM ({tm.states} states, {tm.rules} rules, IC
            kept in the state):{' '}
            {tm.halted ? (
              <>
                halts after <b className="text-foreground">{tm.steps}</b> moves with{' '}
                <span className="font-mono">
                  {tm.regs.map((r, i) => `r${i + 1} = ${r}`).join(', ')}
                </span>
              </>
            ) : (
              <span className="text-bad">still running after {tm.steps} moves</span>
            )}
          </span>
          <Button
            size="xs"
            variant="outline"
            onClick={() => onOpenMachine(examples[example]?.name ?? 'Counter program', tm.text)}
          >
            Open as a Turing machine
          </Button>
        </div>
      )}
    </section>
  )
}
