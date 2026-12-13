import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { LBA_PRESETS } from '@/machines/lba'
import { DefTable, MakeYourOwn, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My LBA
model: lba
sigma: 0 1
input: 0110
start: q0
final: qf

// q0: walk right to the right end marker
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = (q0, 1, R)
δ(q0, MR) = (qf, MR, L)
`

function Explain() {
  return (
    <>
      <section>
        <h2>Definition</h2>
        <p>
          <b>Changes:</b> the tape is fenced in by end markers. <b>Weaker:</b> only the
          context-sensitive languages.
        </p>
        <Tex block>{'M = (Q, \\Sigma, \\Gamma, \\delta, q_0, M_L, M_R, F)'}</Tex>
        <DefTable
          rows={[
            ['M_L, M_R', 'end markers; the head never passes them'],
            ['\\Gamma', 'tape alphabet, markers included'],
            ['Q, \\Sigma, \\delta, q_0, F', 'as in a Turing machine'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Accepts the <b>context-sensitive</b> languages, e.g. aⁿbⁿcⁿ.
          </li>
          <li>Always decidable: finitely many configurations, so loops can be detected.</li>
          <li>Deterministic vs nondeterministic LBAs: still an open question.</li>
        </ul>
        <h3>LBA vs TM</h3>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>LBA</th>
              <th>TM</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Tuple</td>
              <td>8</td>
              <td>7</td>
            </tr>
            <tr>
              <td>Tape</td>
              <td>
                between <Tex>{'M_L'}</Tex> and <Tex>{'M_R'}</Tex>
              </td>
              <td>infinite both ways</td>
            </tr>
            <tr>
              <td>End of input</td>
              <td>
                reads <Tex>{'M_R'}</Tex>
              </td>
              <td>
                reads <Tex>B</Tex>
              </td>
            </tr>
            <tr>
              <td>Languages</td>
              <td>context-sensitive</td>
              <td>RE</td>
            </tr>
          </tbody>
        </table>
        <p>
          <b>Converting:</b> an LBA becomes a TM by replacing <Tex>{'M_R'}</Tex> with <Tex>B</Tex>{' '}
          in its rules.
        </p>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            A Turing machine fenced in by end markers <Tex>{'M_L'}</Tex> and <Tex>{'M_R'}</Tex>: it
            only has the input&apos;s cells.
          </li>
          <li>It can read a marker but never pass or overwrite it.</li>
          <li>
            The input ends at <Tex>{'M_R'}</Tex>, not a blank. That is the only change from the TM
            versions.
          </li>
          <li>It can rewrite its cells as often as it likes; space is the limit, not time.</li>
        </ul>
      </section>
      <MakeYourOwn
        header={'name: My LBA\nmodel: lba\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'}
        rules={'δ(q0, 0) = (q0, 0, R)\nδ(q0, MR) = (qf, MR, L)   // right end marker'}
        notes={
          <li>
            Markers are <code>ML</code> and <code>MR</code>. Write them back and move away.
          </li>
        }
      />
      <Tips />
    </>
  )
}

export const LBA_TOPIC: Topic = {
  id: 'lba',
  title: 'Linear-bounded automaton',
  summary: 'A TM confined to its input by end markers. Context-sensitive languages.',
  presets: ordered(LBA_PRESETS),
  blank: BLANK,
  Explain,
}
