import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export interface View {
  x: number
  y: number
  w: number
  h: number
}

const MIN = 1
const MAX = 6

/**
 * Zoom and pan for an SVG drawing by narrowing its viewBox; the element keeps its size.
 * Ctrl/⌘ + wheel (or a trackpad pinch) zooms at the pointer, dragging the background pans.
 * Targets matching `skip` (draggable or clickable parts) never start a pan.
 */
export function useZoom(base: View, reset: unknown, skip: string) {
  const [z, setZ] = useState({ k: 1, x: 0, y: 0, reset })
  const zoom = z.reset === reset ? z : { k: 1, x: 0, y: 0, reset }
  const ref = useRef<SVGSVGElement>(null)
  const w = base.w / zoom.k
  const h = base.h / zoom.k
  // Keep the view inside the drawing.
  const clampX = (x: number, k: number) => Math.max(0, Math.min(base.w - base.w / k, x))
  const clampY = (y: number, k: number) => Math.max(0, Math.min(base.h - base.h / k, y))
  const viewBox = `${base.x + zoom.x} ${base.y + zoom.y} ${w} ${h}`

  /** Zoom by `f` keeping the point at fraction (fx, fy) of the view in place. */
  const zoomBy = (f: number, fx = 0.5, fy = 0.5) =>
    setZ((p) => {
      const cur = p.reset === reset ? p : { k: 1, x: 0, y: 0, reset }
      const k = Math.max(MIN, Math.min(MAX, cur.k * f))
      const ax = cur.x + (base.w / cur.k) * fx
      const ay = cur.y + (base.h / cur.k) * fy
      return {
        k,
        x: clampX(ax - (base.w / k) * fx, k),
        y: clampY(ay - (base.h / k) * fy, k),
        reset,
      }
    })

  // Latest values for the native listeners below.
  const live = useRef({ zoomBy, base, zoom, clampX, clampY })
  useLayoutEffect(() => {
    live.current = { zoomBy, base, zoom, clampX, clampY }
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const frac = (e: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect()
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as const
    }
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      live.current.zoomBy(Math.exp(-e.deltaY * 0.002), ...frac(e))
    }
    let pan: { px: number; py: number; x: number; y: number } | null = null
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest(skip)) return
      const { zoom } = live.current
      if (zoom.k === 1) return
      pan = { px: e.clientX, py: e.clientY, x: zoom.x, y: zoom.y }
      el.setPointerCapture(e.pointerId)
      el.style.cursor = 'grabbing'
    }
    const onMove = (e: PointerEvent) => {
      if (!pan) return
      const { base, zoom, clampX, clampY } = live.current
      const r = el.getBoundingClientRect()
      const sx = base.w / zoom.k / r.width
      const sy = base.h / zoom.k / r.height
      const p = pan
      setZ((cur) => ({
        ...cur,
        x: clampX(p.x - (e.clientX - p.px) * sx, cur.k),
        y: clampY(p.y - (e.clientY - p.py) * sy, cur.k),
      }))
    }
    const onUp = () => {
      pan = null
      el.style.cursor = ''
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [skip])

  return {
    ref,
    viewBox,
    k: zoom.k,
    zoomIn: () => zoomBy(1.4),
    zoomOut: () => zoomBy(1 / 1.4),
    fit: () => setZ({ k: 1, x: 0, y: 0, reset }),
  }
}
