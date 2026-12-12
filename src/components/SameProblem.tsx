import { Link } from 'react-router'
import type { Preset } from '@/machines/types'
import type { Topic } from '@/topics/types'

/** Links to the examples on other pages that solve the same problem as `preset`. */
export function SameProblem({
  topics,
  topic,
  preset,
}: {
  topics: Topic[]
  topic: Topic
  preset: Preset
}) {
  const others = topics.flatMap((t) =>
    t.id === topic.id
      ? []
      : t.presets.filter((p) => p.problem === preset.problem).map((p) => ({ t, p })),
  )
  if (!others.length) return null
  return (
    <nav aria-label="Same problem elsewhere" className="mt-8 flex flex-wrap items-baseline gap-2">
      <span className="text-sm text-muted-foreground">Same problem elsewhere:</span>
      {others.map(({ t, p }) => (
        <Link
          key={p.id}
          to={`/${t.id}?doc=${p.id}`}
          className="rounded-full border px-3 py-0.5 text-sm hover:bg-muted"
        >
          {t.title}
          {p.title !== preset.title && <span className="text-muted-foreground"> · {p.title}</span>}
        </Link>
      ))}
    </nav>
  )
}
