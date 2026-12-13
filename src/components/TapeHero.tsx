import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const WORD = 'TURING MACHINE'
const BLANK = 'B'
/** Blank cells either side of the word. */
const PAD = 3
const TAPE = [...Array(PAD).fill(' '), ...WORD, ...Array(PAD).fill(' ')]
const FIRST = PAD
const LAST = PAD + WORD.length - 1
const STEP_MS = 280
const HOLD_MS = 2600

const sym = (ch: string) => (ch === ' ' ? BLANK : ch)
const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A head that writes TURING MACHINE onto a blank tape, one cell per step, then accepts and
 * starts over. Decorative: the page's real heading is visually hidden beside it.
 */
export function TapeHero() {
  // `step` cells have been written; the head sits on cell FIRST + step.
  const [step, setStep] = useState(() => (reducedMotion() ? WORD.length : 0))
  const [run, setRun] = useState(0)
  const done = step >= WORD.length

  useEffect(() => {
    if (reducedMotion()) return
    const id = setTimeout(
      () => (done ? setStep(0) : setStep((s) => s + 1)),
      done ? HOLD_MS : step === 0 ? 700 : STEP_MS,
    )
    return () => clearTimeout(id)
  }, [step, done, run])

  const head = Math.min(FIRST + step, LAST + 1)
  const state = done ? 'accept' : `q${step}`
  // The rule that just fired; the last one enters accept.
  const rule =
    step === 0
      ? 'Blank tape'
      : `δ(q${step - 1}, B) = (${done ? 'accept' : `q${step}`}, ${sym(WORD[step - 1])}, R)`

  return (
    <button
      type="button"
      aria-hidden
      tabIndex={-1}
      onClick={() => {
        setStep(0)
        setRun((r) => r + 1)
      }}
      className="group block w-full cursor-pointer select-none [--c:1.125rem] min-w-0 sm:[--c:2.5rem] lg:[--c:3rem]"
    >
      <div className="flex justify-center overflow-hidden mask-x-from-85% pt-9">
        <div className="relative flex flex-none border-y border-tape py-1.5">
          {/* The head, with its state riding on top. */}
          <div
            className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 z-10 w-(--c) transition-transform duration-200 ease-out"
            style={{ transform: `translateX(calc(var(--c) * ${head}))` }}
          >
            <div className="absolute inset-0 outline-3 outline-offset-2 outline-head" />
            <span
              className={cn(
                'absolute -top-8 left-1/2 -translate-x-1/2 rounded-full px-2 font-mono text-xs whitespace-nowrap sm:text-sm',
                done ? 'bg-ok text-background' : 'bg-foreground text-background',
              )}
            >
              {state}
            </span>
          </div>
          {TAPE.map((ch, p) => {
            const written = p >= FIRST && p < FIRST + step
            const shown = written ? sym(ch) : BLANK
            return (
              <span
                key={p}
                className={cn(
                  'grid h-[calc(var(--c)*1.15)] w-(--c) flex-none place-items-center border-l border-tape font-mono font-semibold transition-colors duration-300 last:border-r',
                  'text-[calc(var(--c)*0.55)]',
                  shown === BLANK && 'text-[calc(var(--c)*0.36)] font-normal text-blank',
                  written && p === FIRST + step - 1 && 'bg-written',
                )}
              >
                {shown}
              </span>
            )
          })}
        </div>
      </div>
      <p className="mt-3 text-center font-mono text-xs text-muted-foreground sm:text-sm">
        {rule}
        <span className={cn('ml-3 font-sans font-semibold', done ? 'text-ok' : 'opacity-0')}>
          Accepted
        </span>
      </p>
    </button>
  )
}
