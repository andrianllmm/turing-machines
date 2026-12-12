import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { TM_PRESETS } from '@/machines/tm'
import { MakeYourOwn, Note, Tips } from './common'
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
        <h2>What&apos;s going on?</h2>
        <p>
          The coloured circles are <b>states</b>. The squares underneath are <b>tape cells</b>. The
          current state has a yellow ring, and the cell under the <b>head</b> has a yellow outline.
        </p>
        <p>
          At each step the machine looks at its state <Tex>q</Tex> and the symbol <Tex>X</Tex> under
          the head, and finds the rule <Tex>{'\\delta(q, X) = (p, Y, D)'}</Tex>. That rule does
          three things:
        </p>
        <ol>
          <li>
            <b>write</b> <Tex>Y</Tex> over <Tex>X</Tex>
          </li>
          <li>
            <b>move</b> the head one cell, <Tex>L</Tex> or <Tex>R</Tex>
          </li>
          <li>
            <b>go</b> to state <Tex>p</Tex>
          </li>
        </ol>
        <p>
          The input starts on the tape with the head on its first symbol. Every other cell, forever
          to the left and right, holds the blank <Tex>B</Tex>.
        </p>
        <p>
          The machine <b>accepts</b> as soon as it enters a final state. If no rule matches, it{' '}
          <b>halts and rejects</b>. It may also run forever, which is why a run has a step limit.
        </p>
        <h3>Designing one</h3>
        <p>Give every state one job. Most recognizers repeat a loop:</p>
        <ol>
          <li>mark a symbol (a → X),</li>
          <li>walk to its partner and mark that too,</li>
          <li>walk back and repeat,</li>
          <li>when nothing is left to mark, check that only marks remain.</li>
        </ol>
        <Note>
          The last check needs its own state. If the start state simply skips marks, it can keep
          marking symbols that come later, and aⁿbⁿcⁿ would wrongly accept abcabc.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <p>A Turing machine is a 7-tuple</p>
        <Tex block>{'M = (Q, \\Sigma, \\Gamma, \\delta, q_0, B, F)'}</Tex>
        <table>
          <tbody>
            <tr>
              <td>
                <Tex>Q</Tex>
              </td>
              <td>finite set of states</td>
            </tr>
            <tr>
              <td>
                <Tex>\Sigma</Tex>
              </td>
              <td>input alphabet</td>
            </tr>
            <tr>
              <td>
                <Tex>\Gamma</Tex>
              </td>
              <td>
                tape alphabet: every symbol that can be on the tape, including <Tex>\Sigma</Tex> and{' '}
                <Tex>B</Tex>
              </td>
            </tr>
            <tr>
              <td>
                <Tex>\delta</Tex>
              </td>
              <td>
                transition function, <Tex>{'\\delta(q, X) = (p, Y, D)'}</Tex>,{' '}
                <Tex>{'D \\in \\{L, R\\}'}</Tex>
              </td>
            </tr>
            <tr>
              <td>
                <Tex>q_0</Tex>
              </td>
              <td>start state</td>
            </tr>
            <tr>
              <td>
                <Tex>B</Tex>
              </td>
              <td>
                blank symbol, in <Tex>\Gamma</Tex> but not in <Tex>\Sigma</Tex>
              </td>
            </tr>
            <tr>
              <td>
                <Tex>F</Tex>
              </td>
              <td>set of final (accepting) states</td>
            </tr>
          </tbody>
        </table>
        <h3>Facts</h3>
        <ul>
          <li>
            The languages Turing machines accept are the <b>recursively enumerable (RE)</b>{' '}
            languages.
          </li>
          <li>The tape can hold symbols outside Σ, such as the marks X, Y, Z.</li>
          <li>
            There is no separate input: the input is on the tape, and every move reads only the
            tape.
          </li>
          <li>
            A machine can also <b>compute</b>: the answer is what is on the tape when it halts
            (increment, shift, complement).
          </li>
          <li>
            Every extension (more tapes, tracks, heads, nondeterminism) accepts the same languages.
            They make machines easier to write, not more powerful.
          </li>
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
