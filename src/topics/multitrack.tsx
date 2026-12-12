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
        <h2>What&apos;s going on?</h2>
        <p>
          Each tape cell is split into <Tex>k</Tex> <b>tracks</b>, drawn as stacked rows. One head
          covers the whole column: a move reads all <Tex>k</Tex> symbols at once, writes all{' '}
          <Tex>k</Tex>, and shifts the column left or right together.
        </p>
        <ul>
          <li>
            Symbols are lists, one per track: <Tex>{'[X_1, \\dots, X_k]'}</Tex>.
          </li>
          <li>
            Moves are written <Tex>SL</Tex> and <Tex>SR</Tex> (shift left, shift right), since the
            head moves the whole column.
          </li>
          <li>
            The input box takes one string per track, separated by <code>|</code>.
          </li>
        </ul>
        <p>
          The adder is a full adder: the state is the carry bit (<Tex>{'q_1'}</Tex> = 0,{' '}
          <Tex>{'q_2'}</Tex> = 1). It walks to the right end, then moves left one column at a time,
          writing <Tex>{'(a + b + c) \\bmod 2'}</Tex> on track 3. When both operands are used up, a
          carry of 1 becomes the sum&apos;s leading bit.
        </p>
        <Note>
          Tracks line up by column, so both operands must have the same width here. Pad the shorter
          one with leading zeros.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <p>
          A Turing machine whose tape symbols are <Tex>k</Tex>-tuples:
        </p>
        <Tex block>{'\\delta(q, [X_1, \\dots, X_k]) = (p, [Y_1, \\dots, Y_k], D)'}</Tex>
        <DefTable
          rows={[
            ['k', 'number of tracks'],
            ['[X_1, \\dots, X_k]', 'the column under the head, top track first'],
            ['D \\in \\{SL, SR\\}', 'one direction for the whole column'],
            ['\\Gamma', 'tuples of symbols; [B, …, B] is the blank'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Multiple tracks are a <b>programming technique</b>: a tuple is just one symbol of a
            larger alphabet, so this is still an ordinary Turing machine.
          </li>
          <li>Tracks keep things side by side: operands and result, or the input and its marks.</li>
          <li>Unlike a multitape machine, there is only one head: every track moves together.</li>
        </ul>
      </section>
      <MakeYourOwn
        header={
          'name: My machine\nmodel: multitrack\ntracks: 2\nsigma: 0 1\ninput: 0110 | 1001\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, [0, 1]) = (q0, [0, 1], SR)\nδ(q0, [B, B]) = (qf, [B, B], SL)'}
        notes={
          <li>
            Give <code>tracks</code> a number from 1 to 8. Every symbol is a list with one entry per
            track.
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
