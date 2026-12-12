import { useMemo } from 'react'
import { ZoomControls } from './ZoomControls'
import { useZoom } from '@/lib/useZoom'
import { HALT_TEXT } from '@/engine/format'
import type { Tree } from '@/engine/run'
import { cn } from '@/lib/utils'

const DX = 30
const DY = 46
const R = 10

interface Props {
  tree: Tree
  /** Nodes on the branch being shown, root first. */
  path: number[]
  onPick: (id: number) => void
  /** Fill the parent box, scaling the tree to fit instead of scrolling. */
  fill?: boolean
  className?: string
}

/** Tidy top-down layout: leaves left to right, a parent centred over its children. */
function layout(tree: Tree) {
  const x = new Array<number>(tree.nodes.length)
  let next = 0
  const place = (id: number): number => {
    const n = tree.nodes[id]
    if (!n.children.length) return (x[id] = next++)
    const xs = n.children.map(place)
    return (x[id] = (xs[0] + xs[xs.length - 1]) / 2)
  }
  place(0)
  const depth = Math.max(...tree.nodes.map((n) => n.depth))
  return { x, width: next, depth }
}

/** The computation tree of a nondeterministic machine, searched breadth-first. */
export function CompTree({ tree, path, onPick, fill = false, className }: Props) {
  const { x, width, depth } = useMemo(() => layout(tree), [tree])
  const onPath = new Set(path)
  const w = Math.max(1, width) * DX + 40
  const h = (depth + 1) * DY + 30
  const acc = tree.accepted
  const leaves = tree.nodes.filter((n) => !n.children.length)
  const open = leaves.filter((n) => !n.halt).length
  const zoom = useZoom({ x: 0, y: 0, w, h }, tree, '[role=treeitem]')

  return (
    <section
      className={cn(
        'rounded-xl border bg-card p-3',
        fill ? 'flex min-h-0 flex-col' : 'my-3',
        className,
      )}
      aria-label="Computation tree"
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <h2 className="font-medium">Computation tree</h2>
        <p className="text-muted-foreground">
          {tree.nodes.length} configurations ·{' '}
          {acc !== null ? (
            <span className="text-ok">
              accepted: a branch reaches a final state at step {tree.nodes[acc].depth}
            </span>
          ) : tree.complete ? (
            <span className="text-bad">rejected: every branch halts without accepting</span>
          ) : (
            <span>no accepting branch yet; the search stopped at its limit</span>
          )}
          {!tree.complete && open > 0 && acc !== null && ' (search stopped at its limit)'}
        </p>
      </div>
      <div className={cn('relative', fill ? 'min-h-0 flex-1' : 'max-h-80 overflow-auto')}>
        <ZoomControls {...zoom} label="computation tree" className="absolute top-1 right-1 z-10" />
        <svg
          ref={zoom.ref}
          width={fill ? '100%' : w}
          height={fill ? '100%' : h}
          viewBox={zoom.viewBox}
          preserveAspectRatio="xMidYMin meet"
          className="mx-auto block select-none"
          role="tree"
        >
          <g transform={`translate(20 ${R + 12})`}>
            {tree.nodes.map((n) =>
              n.parent === null ? null : (
                <line
                  key={'e' + n.id}
                  x1={x[n.parent] * DX}
                  y1={tree.nodes[n.parent].depth * DY}
                  x2={x[n.id] * DX}
                  y2={n.depth * DY}
                  className={cn(onPath.has(n.id) ? 'stroke-head stroke-3' : 'stroke-edge')}
                />
              ),
            )}
            {tree.nodes.map((n) => {
              const accepting = n.halt === 'accept'
              const halted = !!n.halt && !accepting
              const unexplored = !n.halt && !n.children.length
              const label = `${n.config.state}, step ${n.depth}${
                n.halt ? ': ' + HALT_TEXT[n.halt] : unexplored ? ': not explored yet' : ''
              }`
              return (
                <g
                  key={n.id}
                  transform={`translate(${x[n.id] * DX} ${n.depth * DY})`}
                  className="cursor-pointer"
                  onClick={() => onPick(n.id)}
                  role="treeitem"
                  aria-label={label}
                  aria-selected={path.at(-1) === n.id}
                >
                  <title>{label}</title>
                  <circle
                    r={R}
                    className={cn(
                      accepting
                        ? 'fill-ok'
                        : halted
                          ? 'fill-bad'
                          : unexplored
                            ? 'fill-background stroke-edge [stroke-dasharray:3_2]'
                            : 'fill-muted-foreground',
                      onPath.has(n.id) && 'stroke-head stroke-3',
                      path.at(-1) === n.id && '[stroke-width:5]',
                    )}
                  />
                  {tree.nodes.length <= 80 && (
                    <text
                      y={R + 11}
                      textAnchor="middle"
                      className="fill-muted-foreground font-mono text-[9px]"
                    >
                      {n.config.state}
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        </svg>
      </div>
    </section>
  )
}
