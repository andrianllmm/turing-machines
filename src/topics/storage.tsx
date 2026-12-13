import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { STORAGE_PRESETS } from '@/machines/storage'
import { DefTable, MakeYourOwn, Tips } from './common'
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
        <h2>Definition</h2>
        <p>
          <b>Changes:</b> the state carries finite data while the head moves. Same power.
        </p>
        <Tex block>{'Q = \\{\\,[q, a] \\mid q \\in Q_0,\\ a \\in \\Gamma\\,\\}'}</Tex>
        <DefTable
          rows={[
            ['Q_0', 'control states'],
            ['a', 'stored symbol'],
            ['\\delta', 'δ([q, a], X) = ([p, b], Y, D)'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            A <b>programming technique</b>: still a plain TM, the states just have longer names.
          </li>
          <li>Any fixed number of symbols can be stored, e.g. [q, a, b].</li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            A state <Tex>{'[q, a]'}</Tex> is a control state <Tex>q</Tex> plus a remembered symbol{' '}
            <Tex>a</Tex>.
          </li>
          <li>
            <Tex>{'[q_1, 0]'}</Tex> and <Tex>{'[q_1, 1]'}</Tex> do the same job; they share a
            colour.
          </li>
          <li>
            One rule “for all <Tex>{'a \\in \\{0, 1\\}'}</Tex>” stands for a copy per value.
          </li>
          <li>Use it to carry a symbol across the tape without marking it.</li>
        </ul>
      </section>
      <MakeYourOwn
        header={'name: My machine\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'}
        rules={'δ(q0, 0) = ([q1, 0], 0, R)   // remember 0\nδ([q1, 0], B) = (qf, B, L)'}
        notes={
          <li>
            Write stored states in brackets: <code>[q1, 0]</code>.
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
