import { cn } from '@/lib/utils'

/** Explanation text below the simulator, in two columns on wide screens. */
export function Prose({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'prose prose-neutral dark:prose-invert mt-10 grid max-w-none grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-x-12 border-t pt-6',
        'prose-h2:mt-0 prose-h2:font-medium prose-h3:font-medium prose-pre:bg-muted prose-pre:text-foreground prose-table:text-sm prose-code:before:content-none prose-code:after:content-none',
        className,
      )}
    >
      {children}
    </div>
  )
}
