import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { MULTITRACK_PRESETS } from '@/machines/multitrack'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My machine
model: multitrack
tracks: 2
sigma: 0 1
input: 0110 | 1001
start: q0
final: qf

// Walk right over every column, then stop on the blank column
δ(q0, [0, 1]) = (q0, [0, 1], SR)
δ(q0, [1, 0]) = (q0, [1, 0], SR)
δ(q0, [B, B]) = (qf, [B, B], SL)
`

function Explain() {
  return (
    <>
      <section>
        <h2>Definition</h2>
        <p>
          <b>Changes:</b> each cell holds k tracks; one head covers the whole column. Same power.
        </p>
        <Tex block>{'\\delta(q, [X_1, \\dots, X_k]) = (p, [Y_1, \\dots, Y_k], D)'}</Tex>
        <DefTable
          rows={[
            ['k', 'tracks'],
            ['[X_1, \\dots, X_k]', 'the column under the head'],
            ['D \\in \\{SL, SR\\}', 'one direction for the column'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            A <b>programming technique</b>: a column is one symbol of a bigger alphabet.
          </li>
          <li>One head for all tracks, unlike multitape.</li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            Each cell holds <Tex>k</Tex> <b>tracks</b>, one symbol per row.
          </li>
          <li>One head reads and writes the whole column at once.</li>
          <li>
            Moves are <Tex>SL</Tex> / <Tex>SR</Tex>: the column shifts together.
          </li>
          <li>
            Input: one string per track, separated by <code>|</code>.
          </li>
          <li>Use tracks to keep things side by side: operands and sum, or input and marks.</li>
        </ul>
        <Note>Tracks line up by column, so the adder needs equal widths.</Note>
      </section>
      <MakeYourOwn
        header={
          'name: My machine\nmodel: multitrack\ntracks: 2\nsigma: 0 1\ninput: 0110 | 1001\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, [0, 1]) = (q0, [0, 1], SR)\nδ(q0, [B, B]) = (qf, [B, B], SL)'}
        notes={
          <li>
            <code>tracks</code>: 1 to 8. Symbols are lists, one entry per track.
          </li>
        }
      />
      <Tips />
    </>
  )
}

export const MULTITRACK_TOPIC: Topic = {
  id: 'multitrack',
  title: 'Multiple tracks',
  summary: 'Each cell holds k symbols; one head reads the whole column.',
  presets: ordered(MULTITRACK_PRESETS),
  blank: BLANK,
  Explain,
}
