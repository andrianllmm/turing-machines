import { useEffect, useRef, useState } from 'react'
import { cellAt } from '@/engine/step'
import type { Config, Machine } from '@/engine/types'
import { cn } from '@/lib/utils'
import { Sym } from './Symbol'

const CELL = 48

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(900)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

interface Props {
  machine: Machine
  config: Config
  /** Head positions before the last move, to mark the cells just written. */
  prev?: number[]
}

/** One strip per tape. Tracks stack inside a strip; several heads can share one strip. */
export function Tapes({ machine: m, config: c, prev }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const labelW = width < 560 ? 0 : 76
  let count = Math.max(5, Math.floor((width - labelW - 12) / CELL))
  if (count % 2 === 0) count--
  const half = (count - 1) / 2
  const multiHead = m.heads.length > 1 && m.tapes.length === 1
  const lbaEnd = m.model === 'lba' ? Math.max(...c.tapes[0].keys()) : 0

  return (
    <div className="my-2 flex flex-col gap-3.5" ref={ref} aria-label="Tapes">
      {m.tapes.map((tape, t) => {
        const heads = m.heads.map((h, i) => (h.tape === t ? i : -1)).filter((i) => i >= 0)
        const center = c.pos[heads[0]]
        const from = center - half
        const written = new Set(prev ? heads.map((i) => prev[i]) : [])
        const cells = Array.from({ length: count }, (_, k) => from + k)
        return (
          <div className="flex items-center gap-3" key={t}>
            {labelW > 0 && (
              <div className="flex w-16 flex-none flex-col justify-center py-1.5 text-right text-[13px] leading-tight text-muted-foreground">
                {tape.tracks > 1 ? (
                  Array.from({ length: tape.tracks }, (_, k) => (
                    <span key={k} className="flex min-h-11 flex-col justify-center">
                      {k === 0 && m.tapes.length > 1 && <span>Tape {t + 1}</span>}
                      <span className="text-[11px]">Track {k + 1}</span>
                    </span>
                  ))
                ) : (
                  <span>{m.tapes.length > 1 ? `Tape ${t + 1}` : 'Tape'}</span>
                )}
              </div>
            )}
            <div
              className={cn(
                'flex flex-1 justify-center overflow-hidden border-y border-tape py-1.5',
                multiHead && 'pt-7',
              )}
            >
              {cells.map((p) => {
                const outside =
                  (tape.bounds === 'semi' && p < 0) ||
                  (tape.bounds === 'markers' && (p < 0 || p > lbaEnd))
                const here = heads.filter((i) => c.pos[i] === p)
                const cell = cellAt(m, c.tapes, t, p)
                const cls = cn(
                  'relative flex w-12 flex-none flex-col border-l border-tape last:border-r',
                  outside &&
                    'bg-[repeating-linear-gradient(-45deg,transparent_0_6px,color-mix(in_srgb,var(--tape)_35%,transparent)_6px_7px)]',
                  tape.bounds === 'semi' && p === 0 && 'border-l-4 border-l-foreground',
                  here.length > 0 && 'z-10 outline-3 outline-offset-2 outline-head',
                  written.has(p) && 'bg-written',
                )
                return (
                  <div
                    key={p}
                    className={cls}
                    data-pos={p}
                    aria-label={
                      here.length ? `head ${here.map((i) => i + 1).join(', ')}` : undefined
                    }
                  >
                    {multiHead && here.length > 0 && (
                      <span className="absolute inset-x-0 -top-5.5 flex justify-center gap-0.5">
                        {here.map((i) => (
                          <span
                            key={i}
                            className="rounded-full bg-head px-1.5 font-mono text-[11px] font-bold text-neutral-900"
                          >
                            {i + 1}
                          </span>
                        ))}
                      </span>
                    )}
                    {!outside &&
                      cell.map((x, k) => (
                        <span
                          key={k}
                          className={cn(
                            'grid min-h-11 flex-1 place-items-center font-mono text-[22px] font-medium [&+&]:border-t [&+&]:border-dashed',
                            x === m.blank && 'text-[15px] text-blank',
                            m.model === 'lba' &&
                              m.markers.includes(x) &&
                              'text-[15px] font-bold text-muted-foreground [&_sub]:text-[10px]',
                          )}
                        >
                          <Sym s={x} />
                        </span>
                      ))}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/**
 * A k-tape machine drawn the way one tape simulates it: 2k tracks, two per tape. Track 2i holds
 * tape i; track 2i + 1 marks where head i is with X.
 */
export function TrackView({ machine: m, config: c, prev }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const labelW = width < 560 ? 0 : 76
  let count = Math.max(5, Math.floor((width - labelW - 12) / CELL))
  if (count % 2 === 0) count--
  const from = c.pos[0] - (count - 1) / 2
  const cells = Array.from({ length: count }, (_, k) => from + k)
  const rows = m.tapes.flatMap((_, t) => [
    { label: `Tape ${t + 1}`, tape: t, head: false },
    { label: `Head ${t + 1}`, tape: t, head: true },
  ])

  return (
    <div className="my-2 flex items-center gap-3" ref={ref} aria-label="Tapes as tracks">
      {labelW > 0 && (
        <div className="flex w-16 flex-none flex-col py-1.5 text-right text-[11px] leading-tight text-muted-foreground">
          {rows.map((r) => (
            <span key={r.label} className="flex min-h-8 items-center justify-end">
              {r.label}
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-1 justify-center overflow-hidden border-y border-tape py-1.5">
        {cells.map((p) => (
          <div key={p} className="flex w-12 flex-none flex-col border-l border-tape last:border-r">
            {rows.map((r) => {
              const here = c.pos[r.tape] === p
              const x = cellAt(m, c.tapes, r.tape, p)[0]
              return (
                <span
                  key={r.label}
                  className={cn(
                    'grid min-h-8 place-items-center font-mono text-lg',
                    r.head ? 'border-b border-tape' : 'border-b border-dashed',
                    !r.head && x === m.blank && 'text-sm text-blank',
                    !r.head && prev?.[r.tape] === p && 'bg-written',
                    r.head && here && 'bg-head font-bold text-neutral-900',
                  )}
                >
                  {r.head ? here ? 'X' : '' : <Sym s={x} />}
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
