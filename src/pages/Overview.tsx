import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Prose } from '@/components/Prose'
import { TapeHero } from '@/components/TapeHero'
import { TopBar } from '@/components/TopBar'
import type { Theme } from '@/lib/theme'
import { TOPIC_GROUPS } from '@/topics'
import type { Topic } from '@/topics/types'

function Card({ t }: { t: Topic }) {
  return (
    <Link
      to={'/' + t.id}
      className="flex flex-col gap-1.5 rounded-xl border bg-card p-4 transition-colors hover:border-head"
    >
      <b className="text-base">{t.title}</b>
      <span className="text-sm text-muted-foreground">{t.summary}</span>
      <small className="mt-auto text-muted-foreground">
        {t.presets.length} example{t.presets.length === 1 ? '' : 's'}
      </small>
    </Link>
  )
}

const PARTS = [...new Set(TOPIC_GROUPS.map((g) => g.part))]

export function Overview({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  return (
    <>
      <TopBar theme={theme} onToggleTheme={onToggleTheme} />
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-5">
        <h1 className="sr-only">Turing machines</h1>
        <section className="mb-10 flex flex-col items-center gap-5 text-center">
          <TapeHero />
          <p className="max-w-xl text-muted-foreground">
            A head, a tape and a table of rules.
            <br />
            Write a machine, then step through it one rule at a time.
          </p>
          <Link
            to="/tm"
            className="group inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-1.5 text-sm font-medium text-background transition-opacity hover:opacity-85"
          >
            Start with the basic TM
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </section>
        <div className="grid gap-8">
          {PARTS.map((part) => (
            <section key={part}>
              <h2 className="mb-3 text-xl font-semibold tracking-tight">{part}</h2>
              {part === 'Variants' && (
                <p className="-mt-1 mb-4 max-w-3xl text-sm text-muted-foreground">
                  Every variant changes <b className="text-foreground">how</b> a TM is built, never{' '}
                  <b className="text-foreground">what</b> it accepts: a basic TM simulates each one,
                  so all accept exactly the recursively enumerable languages. The exception is the
                  LBA, which is weaker.
                </p>
              )}
              <div className="grid gap-5">
                {TOPIC_GROUPS.filter((g) => g.part === part).map((g) => (
                  <div key={g.label ?? part}>
                    {g.label && (
                      <h3 className="mb-2 text-sm font-medium text-muted-foreground">{g.label}</h3>
                    )}
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
                      {g.topics.map((t) => (
                        <Card key={t.id} t={t} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <Prose className="grid-cols-1">
          <section>
            <h2>How the models compare</h2>
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Changes</th>
                  <th>Tape</th>
                  <th>Heads</th>
                  <th>δ</th>
                  <th>Moves</th>
                  <th>Accepts</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <b>Turing machine</b>
                  </td>
                  <td>(the basic model)</td>
                  <td>1, infinite both ways</td>
                  <td>1</td>
                  <td>δ(q, X) = (p, Y, D)</td>
                  <td>L, R</td>
                  <td>RE</td>
                </tr>
                <Group>The tape&apos;s bounds</Group>
                <tr>
                  <td>
                    <b>LBA</b>
                  </td>
                  <td>tape fenced by end markers</td>
                  <td>
                    M<sub>L</sub> input M<sub>R</sub>
                  </td>
                  <td>1</td>
                  <td>same</td>
                  <td>L, R</td>
                  <td>context-sensitive (less)</td>
                </tr>
                <tr>
                  <td>
                    <b>Semi-infinite</b>
                  </td>
                  <td>no cells left of the start</td>
                  <td>infinite to the right</td>
                  <td>1</td>
                  <td>same</td>
                  <td>L, R</td>
                  <td>RE</td>
                </tr>
                <Group>The control</Group>
                <tr>
                  <td>
                    <b>Storage in the state</b>
                  </td>
                  <td>the state remembers data</td>
                  <td>1</td>
                  <td>1</td>
                  <td>δ([q, a], X) = ([p, b], Y, D)</td>
                  <td>L, R</td>
                  <td>RE</td>
                </tr>
                <tr>
                  <td>
                    <b>Subroutines</b>
                  </td>
                  <td>call another TM</td>
                  <td>1</td>
                  <td>1</td>
                  <td>
                    δ(q, b) = (q<sub>0_sub</sub>, b, S)
                  </td>
                  <td>L, R, S</td>
                  <td>RE</td>
                </tr>
                <Group>More storage</Group>
                <tr>
                  <td>
                    <b>Multitrack</b>
                  </td>
                  <td>each cell has k tracks</td>
                  <td>1, k tracks</td>
                  <td>1 (whole column)</td>
                  <td>
                    δ(q, [X<sub>1</sub>…X<sub>k</sub>]) = (p, [Y<sub>1</sub>…Y<sub>k</sub>], D)
                  </td>
                  <td>SL, SR</td>
                  <td>RE</td>
                </tr>
                <tr>
                  <td>
                    <b>Multitape</b>
                  </td>
                  <td>k separate tapes</td>
                  <td>k</td>
                  <td>1 per tape</td>
                  <td>
                    δ(q, [X<sub>1</sub>…X<sub>k</sub>]) = (p, [Y<sub>1</sub>…Y<sub>k</sub>], [D
                    <sub>1</sub>…D<sub>k</sub>])
                  </td>
                  <td>L, R, S each</td>
                  <td>RE</td>
                </tr>
                <tr>
                  <td>
                    <b>Multihead</b>
                  </td>
                  <td>k heads on one tape</td>
                  <td>1</td>
                  <td>k, independent</td>
                  <td>same as multitape</td>
                  <td>L, R, S each</td>
                  <td>RE</td>
                </tr>
                <Group>Nondeterminism</Group>
                <tr>
                  <td>
                    <b>NTM</b>
                  </td>
                  <td>several moves per (q, X)</td>
                  <td>1 (or more)</td>
                  <td>1</td>
                  <td>
                    δ(q, X) = {'{'}(p<sub>1</sub>, Y<sub>1</sub>, D<sub>1</sub>), …{'}'}
                  </td>
                  <td>L, R</td>
                  <td>RE</td>
                </tr>
              </tbody>
            </table>
          </section>
          <section>
            <h2>Theorems and facts</h2>
            <ul>
              <li>
                Every language a TM accepts, with or without extensions, is{' '}
                <b>recursively enumerable</b>.
              </li>
              <li>
                A basic TM simulates a <b>k-tape TM with 2k tracks</b>: per tape, one track for its
                contents and one marking its head.
              </li>
              <li>
                A deterministic TM simulates an NTM by searching its computation tree breadth-first.
                Same languages, possibly exponentially slower.
              </li>
              <li>A semi-infinite tape simulates a two-way tape by folding it into 2 tracks.</li>
              <li>
                Multihead ≠ multitrack: tracks move together (one column); heads move independently.
              </li>
            </ul>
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

function Group({ children }: { children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={7} className="pt-4 text-xs font-medium tracking-wide text-muted-foreground">
        {children}
      </td>
    </tr>
  )
}
