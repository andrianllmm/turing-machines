import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { TM_PRESETS } from '@/machines/tm'
import { DefTable, MakeYourOwn, Tips } from './common'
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
        <h2>Running a TM</h2>
        <ul>
          <li>
            The input starts on the tape, the head on its <b>first symbol</b>, in <Tex>{'q_0'}</Tex>
            . Every other cell is blank, <Tex>B</Tex>.
          </li>
          <li>
            Each step applies <Tex>{'\\delta(q, X) = (p, Y, D)'}</Tex>: write <Tex>Y</Tex>, move{' '}
            <Tex>D</Tex>, go to <Tex>p</Tex>.
          </li>
          <li>
            Circles are <b>states</b>; the current one has a yellow ring. Squares are <b>cells</b>;
            the yellow box is the <b>head</b>.
          </li>
        </ul>
        <DefTable
          rows={[
            ['\\text{Accept}', 'enter a final state'],
            ['\\text{Reject}', 'no move for (state, symbol): missing rules reject'],
            ['\\text{Loop}', 'run forever; why TMs accept RE, not only decidable, languages'],
          ]}
        />
        <h3>Instantaneous description</h3>
        <p>
          The tape with the state just before the scanned cell: <code>XXq10Y1</code> is state{' '}
          <Tex>{'q_1'}</Tex> on the 0. A move is written ID ⊢ ID.
        </p>
      </section>
      <section>
        <h2>Designing a TM</h2>
        <ol>
          <li>
            <b>Pick the marks</b>: one per kind of symbol crossed off (0 → X, 1 → Y).
          </li>
          <li>
            <b>Give each state one job</b>, written first: “q1: find the leftmost 1”.
          </li>
          <li>
            <b>Write the moves</b>. A walking state skips every symbol it may pass, marks included.
          </li>
          <li>
            <b>End check</b>: nothing left to mark, sweep the marks and accept on <Tex>B</Tex>.
          </li>
          <li>
            <b>Trace</b> one good and one bad string.
          </li>
        </ol>
        <h3>Patterns</h3>
        <DefTable
          rows={[
            ['\\text{Mark}', 'δ(q0, 0) = (q1, X, R)'],
            ['\\text{Skip}', 'δ(q1, a) = (q1, a, R) for each a it may pass'],
            ['\\text{Return}', 'walk L to the last mark (or B), then step R'],
            ['\\text{Sweep}', 'over the marks, accept on B'],
            ['\\text{Remember}', 'one state per value, or [q, a]'],
            ['\\text{Carry}', 'walk to the right end, then go L flipping bits'],
          ]}
        />
        <h3>Common mistakes</h3>
        <ul>
          <li>A walking state with no skip rule for a mark it made.</li>
          <li>
            No final sweep: <Tex>q_0</Tex> accepting on <Tex>B</Tex> lets aⁿbⁿcⁿ accept abcabc.
          </li>
          <li>Not turning back (L) after the last mark of a round.</li>
          <li>
            Is ε in the language? Only then add <Tex>{'\\delta(q_0, B) = (q_f, \\dots)'}</Tex>.
          </li>
          <li>Two rules for the same (state, symbol) make the machine nondeterministic.</li>
        </ul>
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
