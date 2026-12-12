import { drag } from 'd3-drag'
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationNodeDatum,
} from 'd3-force'
import { select } from 'd3-selection'
import { cn } from '@/lib/utils'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { edgeLabel } from '@/engine/format'
import type { Action, Machine, Rule } from '@/engine/types'
import { SvgMarkerText } from './Symbol'

const PALETTE = [
  '#3b7dd8',
  '#e0701a',
  '#2a8a50',
  '#8e44ad',
  '#c0392b',
  '#16a085',
  '#b7950b',
  '#5d6d7e',
]
const MAX_LINES = 6

interface Node extends SimulationNodeDatum {
  id: string
  r: number
  color: string
  final: boolean
}

interface Edge {
  from: string
  to: string
  labels: { text: string; rule: Rule; action: Action }[]
}

function radius(id: string) {
  return Math.max(24, id.length * 4.6 + 10)
}

/**
 * Colour states by subroutine when there are any. Otherwise states that differ only in what they
 * store ([q1, 0] and [q1, 1]) share a colour, and every other state gets its own.
 */
function colors(m: Machine): Map<string, string> {
  const groups = [...new Set(m.states.map((q) => q.group).filter(Boolean))] as string[]
  const bases = [...new Set(m.states.map((q) => q.base ?? q.id))]
  const out = new Map<string, string>()
  for (const q of m.states) {
    const c = groups.length
      ? q.group
        ? PALETTE[(groups.indexOf(q.group) + 1) % PALETTE.length]
        : PALETTE[0]
      : PALETTE[bases.indexOf(q.base ?? q.id) % PALETTE.length]
    out.set(q.id, c)
  }
  return out
}

function layout(m: Machine, edges: Edge[]): Node[] {
  const c = colors(m)
  // Seed left to right in breadth-first order from the start state.
  const order: string[] = [m.start]
  for (let i = 0; i < order.length; i++)
    for (const e of edges) if (e.from === order[i] && !order.includes(e.to)) order.push(e.to)
  for (const q of m.states) if (!order.includes(q.id)) order.push(q.id)
  const nodes: Node[] = order.map((id, i) => ({
    id,
    r: radius(id),
    color: c.get(id) ?? PALETTE[0],
    final: m.final.includes(id),
    x: i * 170,
    y: (i % 2) * 40 - 20,
  }))
  // Long labels need room: space states apart by the width of the widest label between them.
  const links = edges
    .filter((e) => e.from !== e.to)
    .map((e) => ({
      source: e.from,
      target: e.to,
      len: Math.max(170, 7.2 * Math.max(...e.labels.map((l) => l.text.length)) + 70),
    }))
  const sim = forceSimulation(nodes)
    .force(
      'link',
      forceLink<Node, { source: string; target: string; len: number }>(links)
        .id((n) => n.id)
        .distance((l) => l.len)
        .strength(0.4),
    )
    .force('charge', forceManyBody().strength(-900))
    .force('x', forceX<Node>((_, i) => i * 150).strength(0.08))
    .force('y', forceY(0).strength(0.12))
    .force(
      'collide',
      forceCollide<Node>((n) => n.r + 40),
    )
    .stop()
  for (let i = 0; i < 300; i++) sim.tick()
  return nodes
}

function bounds(nodes: Node[]) {
  const pad = 140
  const xs = nodes.map((n) => n.x!)
  const ys = nodes.map((n) => n.y!)
  const x0 = Math.min(...xs) - pad
  const y0 = Math.min(...ys) - pad - 40
  return { x: x0, y: y0, w: Math.max(...xs) - x0 + pad, h: Math.max(...ys) - y0 + pad + 40 }
}

interface Props {
  machine: Machine
  current: string
  last?: { rule: Rule; action: Action }
  /** Changes on every move, to replay the highlight even on the same edge. */
  step?: number
  /** How long a taken edge and the entered state stay enlarged, in ms; 0 for no pulse. */
  pulseMs?: number
  /** Height the drawing is scaled to fit, in px. */
  maxHeight?: number
  /** Fill the parent box and scale to fit it entirely; it never scrolls. */
  fill?: boolean
}

/** Force-directed state diagram. Drag a state to pin it; double-click to release it. */
export function StateDiagram({
  machine: m,
  current,
  last,
  step = 0,
  pulseMs = 0,
  maxHeight = 440,
  fill = false,
}: Props) {
  const edges = useMemo(() => {
    const map = new Map<string, Edge>()
    for (const r of m.rules)
      for (const a of r.actions) {
        const k = r.from + '\u0000' + a.to
        if (!map.has(k)) map.set(k, { from: r.from, to: a.to, labels: [] })
        map.get(k)!.labels.push({ text: edgeLabel(m, r.read, a), rule: r, action: a })
      }
    return [...map.values()]
  }, [m])
  const [nodes, setNodes] = useState<Node[]>(() => layout(m, edges))
  const [view, setView] = useState(() => bounds(nodes))
  const [forMachine, setForMachine] = useState(m)
  if (forMachine !== m) {
    const n = layout(m, edges)
    setForMachine(m)
    setNodes(n)
    setView(bounds(n))
  }
  const svg = useRef<SVGSVGElement>(null)
  const content = useRef<SVGGElement>(null)
  const dragging = useRef(false)
  // Fit the view to everything drawn, labels included (not while a state is being dragged).
  const fit = () => {
    const g = content.current
    if (!g || dragging.current) return
    const b = g.getBBox()
    const next = { x: b.x - 16, y: b.y - 16, w: b.width + 32, h: b.height + 32 }
    setView((v) =>
      Math.abs(v.x - next.x) +
        Math.abs(v.y - next.y) +
        Math.abs(v.w - next.w) +
        Math.abs(v.h - next.h) >
      2
        ? next
        : v,
    )
  }
  useLayoutEffect(fit, [nodes, m])
  const wrap = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ width: 900, height: 440 })
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) =>
      setBox({ width: e.contentRect.width, height: e.contentRect.height }),
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const scale = fill
    ? // Fit the box both ways.
      Math.max(0.2, Math.min(1.2, box.width / view.w, box.height / view.h))
    : // Fit the width (scrolling sideways only below half size) and, down to 3/4 size, the height.
      Math.max(0.5, Math.min(1.2, box.width / view.w, Math.max(0.75, maxHeight / view.h)))

  useEffect(() => {
    if (!svg.current) return
    const el = svg.current
    const toSvg = (ev: { sourceEvent: MouseEvent | TouchEvent }) => {
      const pt = el.createSVGPoint()
      const src = 'touches' in ev.sourceEvent ? ev.sourceEvent.touches[0] : ev.sourceEvent
      if (!src) return null
      pt.x = src.clientX
      pt.y = src.clientY
      return pt.matrixTransform(el.getScreenCTM()!.inverse())
    }
    const behaviour = drag<SVGGElement, unknown>()
      .on('drag', function (ev) {
        const p = toSvg(ev)
        const id = this.dataset.id
        if (!p || !id) return
        setNodes((ns) =>
          ns.map((n) => (n.id === id ? { ...n, x: p.x, y: p.y, fx: p.x, fy: p.y } : n)),
        )
      })
      .on('start', () => (dragging.current = true))
      .on('end', () => {
        dragging.current = false
        fit()
      })
    select(el).selectAll<SVGGElement, unknown>('g[data-id]').call(behaviour)
  }, [nodes.length, m])

  const pulse = pulseMs >= 60 && step > 0
  const pulseStyle = { animationDuration: pulseMs + 'ms' }
  // Until the new layout above takes effect, draw nothing rather than the old machine's states.
  const live = forMachine === m ? nodes : []
  const pos = new Map(live.map((n) => [n.id, n]))
  const hasReverse = (e: Edge) =>
    edges.some((o) => o.from === e.to && o.to === e.from && o.from !== o.to)
  const isLast = (e: Edge) => !!last && last.rule.from === e.from && last.action.to === e.to

  return (
    <div
      ref={wrap}
      className={
        fill ? 'flex min-h-0 min-w-0 flex-1 items-center overflow-hidden' : 'my-1.5 overflow-x-auto'
      }
    >
      <svg
        ref={svg}
        className="mx-auto block select-none"
        width={view.w * scale}
        height={view.h * scale}
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        role="img"
        aria-label={`State diagram with ${m.states.length} states; current state ${current}`}
      >
        <g ref={content}>
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 0L10 5L0 10z" className="fill-edge" />
            </marker>
            <marker
              id="arrow-hot"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 0L10 5L0 10z" className="fill-head" />
            </marker>
          </defs>

          {edges.map((e) => {
            const a = pos.get(e.from)
            const b = pos.get(e.to)
            if (!a || !b) return null
            const hot = isLast(e)
            const shown = e.labels.slice(0, e.labels.length > MAX_LINES ? MAX_LINES - 1 : MAX_LINES)
            const more = e.labels.length - shown.length
            const lines = [
              ...shown.map((l) => ({
                text: l.text,
                hot: hot && l.rule === last!.rule && l.action === last!.action,
              })),
              ...(more > 0 ? [{ text: `+${more} more`, hot: false }] : []),
            ]
            let d: string
            let lx: number
            let ly: number
            let anchorBottom = true
            // Beside a mostly vertical edge, labels extend sideways, away from it.
            let side: 'start' | 'end' | null = null
            if (e.from === e.to) {
              // Point the loop away from the state's neighbours.
              let vx = 0
              let vy = 0
              for (const o of edges) {
                const other = o.from === e.from ? o.to : o.to === e.from ? o.from : null
                if (!other || other === e.from) continue
                const q = pos.get(other)
                if (!q) continue
                const l = Math.hypot(q.x! - a.x!, q.y! - a.y!) || 1
                vx += (q.x! - a.x!) / l
                vy += (q.y! - a.y!) / l
              }
              // Above the state, unless its neighbours are mostly above it.
              const up = vy > -0.5 * Math.max(1, Math.abs(vx))
              const k = up ? -1 : 1
              const x = a.x!
              const y = a.y! + k * a.r
              d = `M${x - a.r * 0.55} ${y - k * 6} C${x - a.r * 1.5} ${y + k * 70} ${x + a.r * 1.5} ${y + k * 70} ${x + a.r * 0.55} ${y - k * 6}`
              lx = x
              ly = y + k * 62
              anchorBottom = up
            } else {
              const dx = b.x! - a.x!
              const dy = b.y! - a.y!
              const len = Math.hypot(dx, dy) || 1
              const ux = dx / len
              const uy = dy / len
              const bend = hasReverse(e) ? 48 : 0
              const nx = -uy
              const ny = ux
              const sx = a.x! + ux * a.r + nx * bend * 0.35
              const sy = a.y! + uy * a.r + ny * bend * 0.35
              const ex = b.x! - ux * (b.r + 3) + nx * bend * 0.35
              const ey = b.y! - uy * (b.r + 3) + ny * bend * 0.35
              const cx = (a.x! + b.x!) / 2 + nx * bend * 2
              const cy = (a.y! + b.y!) / 2 + ny * bend * 2
              d = `M${sx} ${sy} Q${cx} ${cy} ${ex} ${ey}`
              lx = (sx + ex) / 2 + nx * bend
              ly = (sy + ey) / 2 + ny * bend
              anchorBottom = ny <= 0 || bend === 0
              if (Math.abs(ny) < 0.5) {
                const right = bend ? nx > 0 : true
                side = right ? 'start' : 'end'
                lx += right ? 8 : -8
              } else if (bend === 0) ly -= 8
            }
            const lineH = 15
            const top = side
              ? ly - ((lines.length - 1) * lineH) / 2 + 4
              : anchorBottom
                ? ly - (lines.length - 1) * lineH
                : ly + lineH
            return (
              <g key={e.from + '>' + e.to}>
                <path
                  key={hot ? 'hot' + step : 'edge'}
                  d={d}
                  className={
                    hot
                      ? cn('fill-none stroke-head stroke-3', pulse && 'edge-pulse')
                      : 'fill-none stroke-edge stroke-[1.6]'
                  }
                  style={hot && pulse ? pulseStyle : undefined}
                  markerEnd={hot ? 'url(#arrow-hot)' : 'url(#arrow)'}
                />
                <text
                  className="fill-muted-foreground stroke-background font-mono text-xs [paint-order:stroke] [stroke-linejoin:round] [stroke-width:4px]"
                  x={lx}
                  y={top}
                  textAnchor={side ?? 'middle'}
                >
                  {lines.map((l, i) => (
                    <tspan
                      key={i}
                      x={lx}
                      dy={i === 0 ? 0 : lineH}
                      className={l.hot ? 'fill-head-ink font-bold' : undefined}
                    >
                      <SvgMarkerText text={l.text} />
                    </tspan>
                  ))}
                </text>
              </g>
            )
          })}

          {(() => {
            const st = pos.get(m.start)
            if (!st) return null
            return (
              <path
                d={`M${st.x! - st.r - 46} ${st.y!} L${st.x! - st.r - 4} ${st.y!}`}
                className={'fill-none stroke-edge stroke-[1.6]'}
                markerEnd="url(#arrow)"
              />
            )
          })()}

          {live.map((n) => {
            const cur = n.id === current
            return (
              <g
                key={n.id}
                data-id={n.id}
                className="cursor-grab active:cursor-grabbing"
                transform={`translate(${n.x} ${n.y})`}
                onDoubleClick={() =>
                  setNodes((ns) =>
                    ns.map((o) => (o.id === n.id ? { ...o, fx: null, fy: null } : o)),
                  )
                }
              >
                {cur && (
                  <circle
                    key={'ring' + step}
                    r={n.r + 7}
                    className={cn('fill-none stroke-head stroke-5', pulse && 'ring-pulse')}
                    style={pulse ? pulseStyle : undefined}
                  />
                )}
                <circle
                  r={n.r}
                  fill={n.color}
                  className={
                    n.fx != null
                      ? 'stroke-foreground stroke-[1.5] [stroke-dasharray:3_3]'
                      : undefined
                  }
                />
                {n.final && <circle r={n.r - 5} className="fill-none stroke-white stroke-[1.6]" />}
                <text
                  className="pointer-events-none fill-white font-mono"
                  textAnchor="middle"
                  dy="0.35em"
                  fontSize={n.id.length > 6 ? 12 : 15}
                >
                  {n.id}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}
