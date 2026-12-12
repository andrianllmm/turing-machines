import { Maximize, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** +, − and fit buttons for a zoomable drawing; Ctrl/⌘ + scroll also zooms. */
export function ZoomControls({
  k,
  zoomIn,
  zoomOut,
  fit,
  label,
  className,
}: {
  k: number
  zoomIn: () => void
  zoomOut: () => void
  fit: () => void
  label: string
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={`Zoom the ${label}`}
      title="Ctrl/⌘ + scroll to zoom, drag to move"
      className={cn('flex gap-0.5 rounded-md border bg-card/90 p-0.5', className)}
    >
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={zoomIn}
        disabled={k >= 6}
        aria-label="Zoom in"
      >
        <Plus />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={zoomOut}
        disabled={k <= 1}
        aria-label="Zoom out"
      >
        <Minus />
      </Button>
      <Button variant="ghost" size="icon-xs" onClick={fit} disabled={k === 1} aria-label="Fit">
        <Maximize />
      </Button>
    </div>
  )
}
