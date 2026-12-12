import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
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
  /** How long the tape takes to slide under the head, in ms; 0 jumps. */
  slideMs?: number
}

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A row of cells centred on `center`. When the centre moves by a cell or two, the row slides
 * there instead of jumping, so the tape seems to move under a fixed head.
 */
function SlideRow({
  center,
  ms,
  className,
  head,
  children,
}: {
  center: number
  ms: number
  className?: string
  /** Drawn over the centre cell; it stays put while the cells slide. */
  head?: ReactNode
  children: ReactNode
}) {
  const row = useRef<HTMLDivElement>(null)
  const last = useRef(center)
  useLayoutEffect(() => {
    const dx = center - last.current
    last.current = center
    const el = row.current
    if (!el || !dx || Math.abs(dx) > 2 || ms < 30 || reducedMotion()) return
    el.animate([{ transform: `translateX(${dx * CELL}px)` }, { transform: 'none' }], {
      duration: ms,
      easing: 'cubic-bezier(.3,.7,.4,1)',
    })
  }, [center, ms])
  return (
    <div className={cn('relative flex flex-1 justify-center overflow-hidden', className)}>
      <div ref={row} className="flex flex-none">
        {children}
      </div>
      {head}
    </div>
  )
}

/** One strip per tape. Tracks stack inside a strip; several heads can share one strip. */
export function Tapes({ machine: m, config: c, prev, slideMs = 0 }: Props) {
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
        // One spare cell each side, clipped, so a slide never shows an empty edge.
        const from = center - half - 1
        const written = new Set(prev ? heads.map((i) => prev[i]) : [])
        const cells = Array.from({ length: count + 2 }, (_, k) => from + k)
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
            <SlideRow
              center={center}
              ms={slideMs}
              className={cn('border-y border-tape py-1.5', multiHead && 'pt-7')}
              head={
                <div
                  aria-hidden
                  className={cn(
                    'pointer-events-none absolute bottom-1.5 left-1/2 z-10 w-12 -translate-x-1/2 outline-3 outline-offset-2 outline-head',
                    multiHead ? 'top-7' : 'top-1.5',
                  )}
                />
              }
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
                  // The first head's box is drawn by the row; mark other heads on their cells.
                  here.some((i) => i !== heads[0]) &&
                    'z-10 outline-3 outline-offset-2 outline-head',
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
            </SlideRow>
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
export function TrackView({ machine: m, config: c, prev, slideMs = 0 }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const labelW = width < 560 ? 0 : 76
  let count = Math.max(5, Math.floor((width - labelW - 12) / CELL))
  if (count % 2 === 0) count--
  const from = c.pos[0] - (count - 1) / 2 - 1
  const cells = Array.from({ length: count + 2 }, (_, k) => from + k)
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
      <SlideRow center={c.pos[0]} ms={slideMs} className="border-y border-tape py-1.5">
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
      </SlideRow>
    </div>
  )
}
