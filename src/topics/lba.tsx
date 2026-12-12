import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { LBA_PRESETS } from '@/machines/lba'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My LBA
model: lba
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: walk right to the right end marker
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, MR) = (qf, MR, L)
`

function Explain() {
  return (
    <>
      <section>
        <h2>What&apos;s going on?</h2>
        <p>
          A <b>linear-bounded automaton</b> (LBA) is a Turing machine whose tape is fenced in. The
          input sits between a left end marker <Tex>{'M_L'}</Tex> and a right end marker{' '}
          <Tex>{'M_R'}</Tex>, and the hatched cells outside them do not exist for the machine.
        </p>
        <ul>
          <li>
            The head starts on the first input symbol, just right of <Tex>{'M_L'}</Tex>.
          </li>
          <li>
            It may read a marker, but it can never move past it or overwrite it. Trying to is a
            rejection.
          </li>
          <li>
            The end of the input shows up as <Tex>{'M_R'}</Tex>, not as a blank. That is the only
            change from the TM version of these machines.
          </li>
        </ul>
        <p>
          So the machine works in exactly as many cells as the input is long. It can still rewrite
          those cells as often as it likes, which is what lets it count: mark one a, one b and one c
          per round.
        </p>
        <Note>
          Space is the limit, not time. An LBA can run for a long while, but only on the cells the
          input gave it.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <p>An LBA is an 8-tuple</p>
        <Tex block>{'M = (Q, \\Sigma, \\Gamma, \\delta, q_0, M_L, M_R, F)'}</Tex>
        <DefTable
          rows={[
            ['Q', 'finite set of states'],
            ['\\Sigma', 'input alphabet'],
            ['\\Gamma', 'tape alphabet, including Σ and the markers'],
            [
              '\\delta',
              <>
                transition function, <Tex>{'\\delta(q, X) = (p, Y, D)'}</Tex>
              </>,
            ],
            ['q_0', 'start state'],
            ['M_L, M_R', 'left and right end markers; the head never passes them'],
            ['F', 'set of final (accepting) states'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            LBAs accept exactly the <b>context-sensitive languages</b>, such as aⁿbⁿcⁿ, which no
            pushdown automaton accepts.
          </li>
          <li>
            Every LBA language is decidable: with a fixed number of cells there are only finitely
            many configurations, so a run that repeats one must loop forever.
          </li>
          <li>
            A Turing machine is an LBA without the markers: its tape is unbounded, and it accepts
            the larger class of recursively enumerable languages.
          </li>
          <li>
            Whether deterministic LBAs are as powerful as nondeterministic ones is a famous open
            question.
          </li>
        </ul>
      </section>
      <MakeYourOwn
        header={'name: My LBA\nmodel: lba\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'}
        rules={'δ(q0, 0) = (q0, 0, R)\nδ(q0, MR) = (qf, MR, L)   // reached the right end marker'}
        notes={
          <li>
            Write the markers as <code>ML</code> and <code>MR</code>. Rules on a marker must write
            it back and move away from it.
          </li>
        }
      />
      <Tips />
    </>
  )
}

export const LBA_TOPIC: Topic = {
  id: 'lba',
  title: 'Linear-bounded automaton',
  summary: 'A TM confined to its input by end markers. Context-sensitive languages.',
  presets: ordered(LBA_PRESETS),
  blank: BLANK,
  Explain,
}
