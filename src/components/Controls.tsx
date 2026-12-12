import { ChevronLeft, ChevronsRight, Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import type { Simulator } from '@/sim/useSimulator'

interface Props {
  sim: Simulator
  maxSteps: number
  setMaxSteps: (n: number) => void
  children?: React.ReactNode
}

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.role === 'slider')

const big =
  'h-14 min-w-20 flex-col gap-1 text-xs font-bold uppercase tracking-wider [&_svg]:size-4!'

/** Reset, Back, Step, Run/Pause, Run to end; ← → Space R on the keyboard. */
export function Controls({ sim, maxSteps, setMaxSteps, children }: Props) {
  const halted = sim.status.halt !== null
  const atStart = sim.frames.length <= 1

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'ArrowRight') sim.step()
      else if (e.key === 'ArrowLeft') sim.back()
      else if (e.key === ' ') (sim.playing ? sim.pause : sim.play)()
      else if (e.key === 'r' || e.key === 'R') sim.reset()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [sim])

  return (
    <div className="my-4 flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button
          className={cn(big, 'bg-reset text-white hover:bg-reset/85')}
          onClick={sim.reset}
          disabled={atStart}
          title="Reset (R)"
        >
          <RotateCcw />
          Reset
        </Button>
        <Button
          variant="outline"
          className={big}
          onClick={sim.back}
          disabled={atStart}
          title="Back (←)"
        >
          <ChevronLeft />
          Back
        </Button>
        <Button
          className={cn(big, 'bg-step text-white hover:bg-step/85')}
          onClick={sim.step}
          disabled={halted}
          title="Step (→)"
        >
          <StepForward />
          Step
        </Button>
        {sim.playing ? (
          <Button variant="outline" className={big} onClick={sim.pause} title="Pause (Space)">
            <Pause />
            Pause
          </Button>
        ) : (
          <Button
            variant="outline"
            className={big}
            onClick={sim.play}
            disabled={halted}
            title="Run (Space)"
          >
            <Play />
            Run
          </Button>
        )}
        <Button
          variant="outline"
          className={big}
          onClick={sim.runToEnd}
          disabled={halted}
          title="Run to the end"
        >
          <ChevronsRight />
          To end
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <label className="flex items-center gap-2.5">
          Speed
          <Slider
            className="w-32"
            min={1}
            max={30}
            value={[sim.speed]}
            onValueChange={([v]) => sim.setSpeed(v)}
            aria-label="Speed"
            aria-valuetext={`${sim.speed} steps per second`}
          />
        </label>
        <label className="flex items-center gap-2">
          Max steps
          <Input
            type="number"
            min={1}
            max={1_000_000}
            value={maxSteps}
            onChange={(e) => setMaxSteps(Math.max(1, +e.target.value || 1))}
            className="h-8 w-28"
          />
        </label>
        {children}
      </div>
    </div>
  )
}
