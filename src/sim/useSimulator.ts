import { useCallback, useEffect, useState } from 'react'
import { initial, step } from '../engine/step'
import type { Action, Config, Halt, Machine, Rule } from '../engine/types'

const NO_PLAN: readonly number[] = []

export interface Frame {
  config: Config
  /** The move that led here. */
  via?: { rule: Rule; action: Action; choice: number; conflict?: boolean }
}

export interface Peek {
  halt: Halt | null
  /** The move Step would make, when it can. */
  next?: { rule: Rule; action: Action }
}

/** What happens next from this configuration, without moving. */
export function peek(m: Machine, c: Config, maxSteps: number, choice = 0): Peek {
  if (m.final.includes(c.state)) return { halt: 'accept' }
  if (c.step >= maxSteps) return { halt: 'step-limit' }
  const r = step(m, c)
  if ('halt' in r) return { halt: r.halt }
  const child = r.children[Math.min(choice, r.children.length - 1)]
  return { halt: child.halt ?? null, next: { rule: r.rule, action: child.action } }
}

function advance(m: Machine, c: Config, want = 0): Frame | null {
  const r = step(m, c)
  if ('halt' in r) return null
  const choice = Math.min(want, r.children.length - 1)
  const child = r.children[choice]
  if (!child.config) return null
  return {
    config: child.config,
    via: { rule: r.rule, action: child.action, choice, conflict: child.conflict },
  }
}

/**
 * Step-through state for one machine and input. `runKey` identifies the run: when it changes, the
 * run starts over. For a nondeterministic machine, `plan[i]` is the choice to take at step i
 * (default: the first).
 */
export function useSimulator(
  m: Machine | null,
  input: string[],
  runKey: string,
  maxSteps: number,
  plan: readonly number[] = NO_PLAN,
) {
  const fresh = useCallback((): Frame[] => (m ? [{ config: initial(m, input) }] : []), [m, input])
  const [state, setState] = useState(() => ({ key: runKey, frames: fresh() }))
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(4)
  if (state.key !== runKey) {
    setState({ key: runKey, frames: fresh() })
    setPlaying(false)
  }
  // Until the reset above takes effect, never pair the new machine with the old run's frames.
  const frames = state.key === runKey ? state.frames : fresh()
  const cur = frames.at(-1)
  const status: Peek =
    m && cur ? peek(m, cur.config, maxSteps, plan[cur.config.step] ?? 0) : { halt: null }

  const stepOnce = useCallback(() => {
    setState((s) => {
      const c = s.frames.at(-1)
      if (!m || !c || peek(m, c.config, maxSteps, plan[c.config.step] ?? 0).halt) return s
      const f = advance(m, c.config, plan[c.config.step] ?? 0)
      return f ? { ...s, frames: [...s.frames, f] } : s
    })
  }, [m, maxSteps, plan])

  const back = useCallback(() => {
    setPlaying(false)
    setState((s) => (s.frames.length > 1 ? { ...s, frames: s.frames.slice(0, -1) } : s))
  }, [])

  const reset = useCallback(() => {
    setPlaying(false)
    setState((s) => ({ ...s, frames: s.frames.slice(0, 1) }))
  }, [])

  const runToEnd = useCallback(() => {
    setPlaying(false)
    setState((s) => {
      if (!m) return s
      const out = s.frames.slice()
      while (out.length < 200_000) {
        const c = out.at(-1)!
        const choice = plan[c.config.step] ?? 0
        if (peek(m, c.config, maxSteps, choice).halt) break
        const f = advance(m, c.config, choice)
        if (!f) break
        out.push(f)
      }
      return { ...s, frames: out }
    })
  }, [m, maxSteps, plan])

  /** Show these frames, e.g. a branch picked in the computation tree. */
  const jump = useCallback((frames: Frame[]) => {
    setPlaying(false)
    setState((s) => ({ ...s, frames }))
  }, [])

  const halted = status.halt !== null
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => (halted ? setPlaying(false) : stepOnce()), halted ? 0 : 1000 / speed)
    return () => clearTimeout(t)
  }, [playing, halted, frames.length, speed, stepOnce])

  return {
    frames,
    cur,
    status,
    playing,
    speed,
    setSpeed,
    play: () => !halted && setPlaying(true),
    pause: () => setPlaying(false),
    step: () => {
      setPlaying(false)
      stepOnce()
    },
    back,
    reset,
    runToEnd,
    jump,
  }
}

export type Simulator = ReturnType<typeof useSimulator>
