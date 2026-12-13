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
        <h2>Definition</h2>
        <p>
          <b>Changes:</b> k tapes, each with its own head. Same power.
        </p>
        <Tex block>
          {'\\delta(q, [X_1, \\dots, X_k]) = (p, [Y_1, \\dots, Y_k], [D_1, \\dots, D_k])'}
        </Tex>
        <DefTable
          rows={[
            ['k', 'tapes, one head each'],
            ['X_i, Y_i', 'read and written on tape i'],
            ['D_i \\in \\{L, R, S\\}', 'move of head i'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Same languages as one tape: simulate with <Tex>2k</Tex> tracks.
          </li>
          <li>
            The simulation costs time: <Tex>n</Tex> steps become <Tex>{'O(n^2)'}</Tex>.
          </li>
          <li>Heads move independently, unlike tracks.</li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            <Tex>k</Tex> tapes, one head each. A move reads and writes all <Tex>k</Tex>.
          </li>
          <li>
            Each head moves on its own: <Tex>L</Tex>, <Tex>R</Tex> or <Tex>S</Tex> (stay).
          </li>
          <li>Input on tape 1; the others start blank.</li>
          <li>Extra tapes are scratch: a counter, a copy, or the result.</li>
        </ul>
        <h3>Rule shapes (2 tapes)</h3>
        <DefTable
          rows={[
            ['\\text{Copy / push}', '[a, B] → [a, a], [R, R]'],
            ['\\text{Pop}', '[1, 0] → [1, 0], [R, L]'],
            ['\\text{Rewind tape 2}', '[c, a] → [c, a], [S, L]'],
            ['\\text{Compare}', '[a, a] → [a, a], [R, R] (same way) or [R, L] (reversed)'],
            ['\\text{Output}', 'read one tape, write another'],
          ]}
        />
        <Note>
          <i>As one tape with 2k tracks</i> shows the one-tape simulation: one track per tape, plus
          one marking its head.
        </Note>
      </section>
      <MakeYourOwn
        header={
          'name: My machine\nmodel: multitape\ntapes: 2\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, [0, B]) = (q0, [0, 0], [R, R])\nδ(q0, [B, B]) = (qf, [B, B], [S, S])'}
        notes={
          <li>
            <code>tapes</code>: 1 to 8. Symbols and moves are lists, one entry per tape.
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
