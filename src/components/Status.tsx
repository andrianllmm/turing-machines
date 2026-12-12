import { formatRule, HALT_TEXT } from '@/engine/format'
import type { Machine } from '@/engine/types'
import { cn } from '@/lib/utils'
import { MarkerText } from './Symbol'
import type { Frame, Peek } from '@/sim/useSimulator'

interface Props {
  machine: Machine
  frame: Frame
  status: Peek
  /** Extra detail after a halt, e.g. the output. */
  detail?: string
}

export function Status({ machine: m, frame, status, detail }: Props) {
  const via = frame.via
  return (
    <div
      className="mt-3 flex min-h-9 flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-sm text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      <span>
        Step <b className="text-foreground tabular-nums">{frame.config.step}</b>
      </span>
      <span className="flex items-center gap-1.5">
        State
        <span className="rounded-full bg-foreground px-2.5 font-mono text-background">
          {frame.config.state}
        </span>
      </span>
      <span className="font-mono text-foreground">
        {via ? (
          <MarkerText
            text={formatRule(m, {
              from: via.rule.from,
              read: via.rule.read,
              actions: [via.action],
            })}
          />
        ) : (
          'Not started'
        )}
      </span>
      <span
        className={cn(
          'font-semibold',
          status.halt === 'accept' ? 'text-ok' : status.halt && 'text-bad',
        )}
      >
        {status.halt ? HALT_TEXT[status.halt] : via ? 'Running' : 'Ready'}
        {status.halt && detail ? ` · ${detail}` : ''}
      </span>
      {via?.conflict && (
        <span className="text-bad">
          Two heads wrote different symbols to one cell; the later head won.
        </span>
      )}
    </div>
  )
}
