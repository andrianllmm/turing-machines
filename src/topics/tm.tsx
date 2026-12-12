import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { TM_PRESETS } from '@/machines/tm'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My machine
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
        <h2>Definition</h2>
        <Tex block>{'M = (Q, \\Sigma, \\Gamma, \\delta, q_0, B, F)'}</Tex>
        <DefTable
          rows={[
            ['Q', 'states'],
            ['\\Sigma', 'input alphabet'],
            ['\\Gamma', 'tape alphabet: Σ, B and any marks'],
            ['\\delta', 'δ(q, X) = (p, Y, D), D ∈ {L, R}'],
            ['q_0', 'start state'],
            ['B', 'blank, in Γ but not Σ'],
            ['F', 'final (accepting) states'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Accepts the <b>recursively enumerable</b> languages.
          </li>
          <li>
            Can also <b>compute</b>: the answer is the tape when it halts.
          </li>
          <li>Every extension on this site accepts the same languages: easier, not stronger.</li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            Circles are <b>states</b>; the current one has a yellow ring. Squares are <b>cells</b>;
            the yellow box is the <b>head</b>.
          </li>
          <li>
            Each step applies <Tex>{'\\delta(q, X) = (p, Y, D)'}</Tex>: write <Tex>Y</Tex>, move{' '}
            <Tex>D</Tex> (<Tex>L</Tex> or <Tex>R</Tex>), go to <Tex>p</Tex>.
          </li>
          <li>
            The input starts under the head; every other cell is blank, <Tex>B</Tex>.
          </li>
          <li>
            <b>Accept</b>: enter a final state. <b>Reject</b>: no rule applies. It may also run
            forever.
          </li>
        </ul>
        <h3>Designing one</h3>
        <ol>
          <li>Mark a symbol (a → X).</li>
          <li>Find its partner and mark it.</li>
          <li>Walk back and repeat.</li>
          <li>Nothing left to mark: check only marks remain.</li>
        </ol>
        <Note>Give step 4 its own state. Otherwise aⁿbⁿcⁿ accepts abcabc.</Note>
      </section>
      <MakeYourOwn
        header={'name: My machine\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'}
        rules={'δ(q0, 0) = (q0, 0, R)   // keep 0, move right\nδ(q0, B) = (qf, B, L)'}
      />
      <Tips />
    </>
  )
}

export const TM_TOPIC: Topic = {
  id: 'tm',
  title: 'Turing machine',
  summary: 'One tape, one head, moves L or R. Recognizers and binary arithmetic.',
  presets: ordered(TM_PRESETS),
  blank: BLANK,
  Explain,
}
