import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { MULTIHEAD_PRESETS } from '@/machines/multihead'
import { DefTable, MakeYourOwn, Tips } from './common'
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
        <h2>Definition</h2>
        <p>
          <b>Changes:</b> k heads on one tape, moving independently. Same power.
        </p>
        <Tex block>
          {'\\delta(q, [X_1, \\dots, X_k]) = (p, [Y_1, \\dots, Y_k], [D_1, \\dots, D_k])'}
        </Tex>
        <DefTable
          rows={[
            ['k', 'heads on one tape'],
            ['X_i, Y_i', 'read and written by head i'],
            ['D_i \\in \\{L, R, S\\}', 'move of head i'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>Same languages as one head: mark each head&apos;s cell and sweep.</li>
          <li>Same rule shape as multitape; only the tape is shared.</li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            One tape, <Tex>k</Tex> heads (numbered tags). A move reads, writes and moves each head.
          </li>
          <li>All heads start on the first symbol.</li>
          <li>Two heads writing one cell: the higher-numbered head wins, with a warning.</li>
          <li>Good for comparing at a distance: no marks, no extra tape.</li>
        </ul>
      </section>
      <MakeYourOwn
        header={
          'name: My machine\nmodel: multihead\nheads: 2\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, [0, 0]) = (q0, [0, 0], [S, R])\nδ(q0, [0, B]) = (qf, [0, B], [S, S])'}
        notes={
          <li>
            <code>heads</code>: 1 to 8. Symbols and moves are lists, one entry per head.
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
