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
        <h2>Definition</h2>
        <p>
          <b>Changes:</b> no cells left of the start. Same power as a two-way tape.
        </p>
        <Tex block>{'M = (Q, \\Sigma, \\Gamma, \\delta, q_0, B, F)'}</Tex>
        <DefTable
          rows={[
            ['\\delta', 'δ(q, X) = (p, Y, D), D ∈ {L, R}, never left of cell 1'],
            ['\\text{rest}', 'as in a Turing machine'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>Same languages as a two-way tape.</li>
          <li>Simulate a two-way tape by folding it: 2 tracks, cells ≥ 0 above, &lt; 0 below.</li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>The tape starts at the input (the thick wall) and goes right forever.</li>
          <li>
            Moving <Tex>L</Tex> off the first cell: the head falls off and the machine rejects.
          </li>
          <li>Otherwise it is an ordinary TM.</li>
          <li>
            Compare the two shift-rights: the first writes left of the input and falls off; the
            one-pass version never looks left.
          </li>
        </ul>
        <p>
          <b>Rule of thumb:</b> a machine that never moves left of its first cell runs unchanged
          (0ⁿ1ⁿ, palindromes). One that writes left of the input (shift right, increment&apos;s
          overflow) must be redesigned.
        </p>
        <Note>Need to find the start? Mark the first cell, as increment does with a and b.</Note>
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
