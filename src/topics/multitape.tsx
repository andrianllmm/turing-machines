import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { MULTITAPE_PRESETS } from '@/machines/multitape'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My machine
model: multitape
tapes: 2
sigma: 0 1
input: 0110
start: q0
final: qf

// Copy the input to tape 2
δ(q0, [0, B]) = (q0, [0, 0], [R, R])
δ(q0, [1, B]) = (q0, [1, 1], [R, R])
δ(q0, [B, B]) = (qf, [B, B], [S, S])
`

function Explain() {
  return (
    <>
      <section>
        <h2>What&apos;s going on?</h2>
        <p>
          A <b>multitape</b> machine has <Tex>k</Tex> tapes, each with its own head. One move reads
          all <Tex>k</Tex> symbols under the heads, writes <Tex>k</Tex> symbols, and moves each head
          on its own: <Tex>L</Tex>, <Tex>R</Tex> or <Tex>S</Tex> (stay).
        </p>
        <ul>
          <li>The input starts on tape 1. Every other tape starts blank.</li>
          <li>Every head starts on cell 0, head 1 on the first input symbol.</li>
          <li>
            Each strip is centred on its own head, so the heads can be far apart and still all in
            view.
          </li>
        </ul>
        <p>
          The extra tapes are scratch space. A second tape turns “match the 1s against the 0s” into
          a single pass: copy the 0s, then walk back over the copy as the 1s go by. A third tape
          holds a result, such as the sum in the adders.
        </p>
        <Note>
          Switch on <i>As one tape with 2k tracks</i> to see how a one-tape machine simulates this:
          each tape becomes a track, and a second track per tape marks where its head is with X.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <p>The transition function reads and writes a symbol per tape:</p>
        <Tex block>
          {'\\delta(q, [X_1, \\dots, X_k]) = (p, [Y_1, \\dots, Y_k], [D_1, \\dots, D_k])'}
        </Tex>
        <DefTable
          rows={[
            ['k', 'number of tapes, one head each'],
            ['X_i, Y_i', 'symbol read and written on tape i'],
            ['D_i \\in \\{L, R, S\\}', 'direction of head i'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Multitape machines accept the same languages as one-tape machines: a one-tape machine
            simulates <Tex>k</Tex> tapes with <Tex>2k</Tex> tracks.
          </li>
          <li>
            The simulation costs time: each step sweeps the tape to find every head, so <Tex>n</Tex>{' '}
            steps become about <Tex>{'O(n^2)'}</Tex>.
          </li>
          <li>Unlike multiple tracks, the heads move independently, so tapes need not line up.</li>
        </ul>
      </section>
      <MakeYourOwn
        header={
          'name: My machine\nmodel: multitape\ntapes: 2\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, [0, B]) = (q0, [0, 0], [R, R])\nδ(q0, [B, B]) = (qf, [B, B], [S, S])'}
        notes={
          <li>
            Give <code>tapes</code> a number from 1 to 8. Symbols and moves are lists with one entry
            per tape.
          </li>
        }
      />
      <Tips />
    </>
  )
}

export const MULTITAPE_TOPIC: Topic = {
  id: 'multitape',
  title: 'Multitape',
  summary: 'k tapes, a head on each, moving independently.',
  presets: ordered(MULTITAPE_PRESETS),
  blank: BLANK,
  Explain,
}
