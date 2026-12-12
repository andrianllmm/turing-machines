import { Link } from 'react-router'
import { Prose } from '@/components/Prose'
import { TopBar } from '@/components/TopBar'
import type { Theme } from '@/lib/theme'
import { TOPICS } from '@/topics'

export function Overview({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  return (
    <>
      <TopBar topics={TOPICS} theme={theme} onToggleTheme={onToggleTheme} />
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-5">
        <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Turing machines, step by step
        </h1>
        <p className="mb-6 max-w-prose text-lg text-muted-foreground">
          Watch the head read, write and move. Every model below has examples you can step through,
          a state diagram that follows along, and an editor to write your own.
        </p>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
          {TOPICS.map((t) => (
            <Link
              key={t.id}
              to={'/' + t.id}
              className="flex flex-col gap-1.5 rounded-xl border bg-card p-4 transition-colors hover:border-head"
            >
              <b className="text-base">{t.title}</b>
              <span className="text-sm text-muted-foreground">{t.summary}</span>
              <small className="mt-auto text-muted-foreground">
                {t.presets.length} example{t.presets.length === 1 ? '' : 's'}
              </small>
            </Link>
          ))}
        </div>
        <Prose>
          <section>
            <h2>How the models compare</h2>
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Heads</th>
                  <th>Moves</th>
                  <th>Accepts</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Linear-bounded automaton</td>
                  <td>1, between end markers</td>
                  <td>L / R</td>
                  <td>context-sensitive languages</td>
                </tr>
                <tr>
                  <td>Turing machine</td>
                  <td>1</td>
                  <td>L / R</td>
                  <td>recursively enumerable languages</td>
                </tr>
                <tr>
                  <td>Multiple tracks</td>
                  <td>1 over k tracks</td>
                  <td>SL / SR (whole column)</td>
                  <td>same as a TM</td>
                </tr>
                <tr>
                  <td>Multitape</td>
                  <td>1 per tape</td>
                  <td>L / R / S per tape</td>
                  <td>same as a TM</td>
                </tr>
                <tr>
                  <td>Multihead</td>
                  <td>k on one tape</td>
                  <td>L / R / S per head</td>
                  <td>same as a TM</td>
                </tr>
                <tr>
                  <td>Semi-infinite tape</td>
                  <td>1</td>
                  <td>L / R, nothing left of the start</td>
                  <td>same as a TM</td>
                </tr>
                <tr>
                  <td>Nondeterministic</td>
                  <td>1</td>
                  <td>a set of choices</td>
                  <td>same as a TM (accepts if any branch accepts)</td>
                </tr>
              </tbody>
            </table>
          </section>
          <section>
            <h2>Reading the page</h2>
            <ul>
              <li>Coloured circles are states. The current one has a yellow ring.</li>
              <li>
                Squares are tape cells. The yellow outline is the head; a shaded cell was just
                written.
              </li>
              <li>The highlighted editor line is the rule that just fired.</li>
              <li>
                Use <kbd>→</kbd> to step, <kbd>←</kbd> to go back, <kbd>Space</kbd> to run.
              </li>
            </ul>
          </section>
        </Prose>
      </main>
    </>
  )
}
