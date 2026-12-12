import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { STORAGE_PRESETS } from '@/machines/storage'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My machine
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: store the first symbol
δ(q0, 0) = ([q1, 0], 0, R)
δ(q0, 1) = ([q1, 1], 1, R)
// [q1, a]: walk to the end, still remembering a
δ([q1, 0], 0) = ([q1, 0], 0, R)
δ([q1, 0], 1) = ([q1, 0], 1, R)
δ([q1, 1], 0) = ([q1, 1], 0, R)
δ([q1, 1], 1) = ([q1, 1], 1, R)
δ([q1, 0], B) = (qf, B, L)
δ([q1, 1], B) = (qf, B, L)
`

function Explain() {
  return (
    <>
      <section>
        <h2>What&apos;s going on?</h2>
        <p>
          The finite control can remember a symbol while the head travels. A state written{' '}
          <Tex>{'[q, a]'}</Tex> is a pair: the control state <Tex>q</Tex>, plus the stored symbol{' '}
          <Tex>a</Tex>.
        </p>
        <ul>
          <li>
            <Tex>{'[q_1, 0]'}</Tex> and <Tex>{'[q_1, 1]'}</Tex> are two different states that do the
            same job. They share a colour in the diagram.
          </li>
          <li>
            The palindrome machine blanks the first symbol, carries it to the far end in{' '}
            <Tex>{'[q_1, a]'}</Tex>, and checks the last symbol against it in{' '}
            <Tex>{'[q_2, a]'}</Tex>.
          </li>
          <li>A mismatch has no rule, so the machine halts there and rejects.</li>
        </ul>
        <p>
          Writing rules for every value of <Tex>a</Tex> by hand gets long, so on paper one rule
          stands for all of them: “for all <Tex>{'a \\in \\{0, 1\\}'}</Tex>”. The editor shows each
          copy spelled out.
        </p>
        <Note>
          Nothing new is added to the machine. Each pair is just a state with a longer name, so the
          set of states is still finite: <Tex>{'Q \\times \\Gamma'}</Tex> at most.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <p>A Turing machine whose states are pairs:</p>
        <Tex block>{'Q = \\{\\,[q, a] \\mid q \\in Q_0,\\ a \\in \\Gamma\\,\\}'}</Tex>
        <DefTable
          rows={[
            ['Q_0', 'the control states (q0, q1, …)'],
            ['a', 'the symbol stored, carried from move to move'],
            [
              '\\delta',
              <>
                <Tex>{'\\delta([q, a], X) = ([p, b], Y, D)'}</Tex>: read the stored symbol as part
                of the state
              </>,
            ],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Storage in the state is a <b>programming technique</b>, not an extension: it is still a
            plain Turing machine.
          </li>
          <li>
            More than one symbol can be stored, e.g. [q, a, b], as long as the number is fixed.
          </li>
          <li>
            It is how a machine compares symbols far apart without marking the tape, such as the
            first and last symbol of a palindrome.
          </li>
        </ul>
      </section>
      <MakeYourOwn
        header={'name: My machine\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'}
        rules={'δ(q0, 0) = ([q1, 0], 0, R)   // remember 0\nδ([q1, 0], B) = (qf, B, L)'}
        notes={
          <li>
            A stored state is written in brackets, <code>[q1, 0]</code>. Spaces inside are ignored.
          </li>
        }
      />
      <Tips />
    </>
  )
}

export const STORAGE_TOPIC: Topic = {
  id: 'storage',
  title: 'Storage in the state',
  summary: 'States like [q1, 0] carry a symbol while the head moves.',
  presets: ordered(STORAGE_PRESETS),
  blank: BLANK,
  Explain,
}
