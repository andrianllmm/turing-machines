import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { MULTIHEAD_PRESETS } from '@/machines/multihead'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My machine
model: multihead
heads: 2
sigma: 0 1
input: 0110
start: q0
final: qf

// Head 2 runs ahead to the end; head 1 stays home
δ(q0, [0, 0]) = (q0, [0, 0], [S, R])
δ(q0, [0, 1]) = (q0, [0, 1], [S, R])
δ(q0, [0, B]) = (qf, [0, B], [S, S])
`

function Explain() {
  return (
    <>
      <section>
        <h2>What&apos;s going on?</h2>
        <p>
          A <b>multihead</b> machine has one tape and <Tex>k</Tex> heads on it, marked with numbered
          tags. A move reads the symbol under every head, writes under every head, and moves each
          head on its own.
        </p>
        <ul>
          <li>All heads start on the first input symbol.</li>
          <li>
            Two heads can sit on the same cell. If they write different symbols there, the later
            head wins (head 2 over head 1) and a warning appears.
          </li>
          <li>
            The strip is centred on head 1. A head off screen is still running; widen the window to
            see further.
          </li>
        </ul>
        <p>
          Heads make comparisons at a distance easy. For a palindrome, one head goes to the end,
          then the two walk towards each other comparing as they go: no marking, no extra tape.
        </p>
        <Note>
          The rule shape is the same as for a multitape machine: a list of symbols and a list of
          moves, one per head. Only the tape is shared.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <Tex block>
          {'\\delta(q, [X_1, \\dots, X_k]) = (p, [Y_1, \\dots, Y_k], [D_1, \\dots, D_k])'}
        </Tex>
        <DefTable
          rows={[
            ['k', 'number of heads, all on one tape'],
            ['X_i', 'symbol under head i'],
            ['Y_i', 'symbol head i writes; for a shared cell the last head wins'],
            ['D_i \\in \\{L, R, S\\}', 'direction of head i'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Multihead machines accept the same languages as one-head machines: a one-head machine
            can mark where each head is with its own symbol and sweep to find them.
          </li>
          <li>
            Each head moves independently, unlike multiple tracks, where one head moves a whole
            column.
          </li>
        </ul>
      </section>
      <MakeYourOwn
        header={
          'name: My machine\nmodel: multihead\nheads: 2\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, [0, 0]) = (q0, [0, 0], [S, R])\nδ(q0, [0, B]) = (qf, [0, B], [S, S])'}
        notes={
          <li>
            Give <code>heads</code> a number from 1 to 8. Symbols and moves are lists with one entry
            per head.
          </li>
        }
      />
      <Tips />
    </>
  )
}

export const MULTIHEAD_TOPIC: Topic = {
  id: 'multihead',
  title: 'Multihead',
  summary: 'One tape, k heads moving independently.',
  presets: ordered(MULTIHEAD_PRESETS),
  blank: BLANK,
  Explain,
}
