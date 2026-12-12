import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { SEMI_PRESETS } from '@/machines/semi'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My machine
model: semi-infinite
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: walk right to the end of the input
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, B) = (qf, B, L)
`

function Explain() {
  return (
    <>
      <section>
        <h2>What&apos;s going on?</h2>
        <p>
          This tape is <b>semi-infinite</b> (one-sided): it starts at the cell where the input
          begins, drawn with a thick wall, and goes on forever to the right only.
        </p>
        <ul>
          <li>The head starts on the first cell, the first input symbol.</li>
          <li>
            Moving <Tex>L</Tex> from the first cell has nowhere to go. The head falls off and the
            machine halts and rejects.
          </li>
          <li>Everything else works exactly as on the usual two-way tape.</li>
        </ul>
        <p>
          Compare the two shift-right machines. The first writes its new 0 to the left of the
          number, which is fine on a two-way tape but impossible here. The one-pass version carries
          each bit one cell right instead and never looks left of where it started.
        </p>
        <Note>
          A machine that needs to know where the tape ends can mark the first cell with its own
          symbol, as the increment example does with a and b.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <p>The same 7-tuple as a Turing machine:</p>
        <Tex block>{'M = (Q, \\Sigma, \\Gamma, \\delta, q_0, B, F)'}</Tex>
        <DefTable
          rows={[
            [
              '\\delta',
              <>
                <Tex>{'\\delta(q, X) = (p, Y, D)'}</Tex>, <Tex>{'D \\in \\{L, R\\}'}</Tex>, but no
                move left of cell 1
              </>,
            ],
            ['B', 'blank; every cell right of the input'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            A one-sided tape accepts the same languages as a two-way tape: it is one of the Turing
            machine <b>extensions</b> that changes how a machine is built, not what it can do.
          </li>
          <li>
            To simulate a two-way tape, fold it in half: a 2-track one-sided tape keeps cells 0, 1,
            2, … on the upper track and −1, −2, … on the lower one, with the state remembering which
            half the head is in.
          </li>
          <li>The other direction is easy: a two-way tape can simply ignore its left half.</li>
        </ul>
      </section>
      <MakeYourOwn
        header={
          'name: My machine\nmodel: semi-infinite\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, 0) = (q0, 0, R)\nδ(q0, B) = (qf, B, L)'}
      />
      <Tips />
    </>
  )
}

export const SEMI_TOPIC: Topic = {
  id: 'semi-infinite',
  title: 'Semi-infinite tape',
  summary: 'A tape that ends on the left. Falling off the end rejects.',
  // The two shift-right versions come first: their contrast is the point of the page.
  presets: ordered(SEMI_PRESETS, ['shift-right']),
  blank: BLANK,
  Explain,
}
