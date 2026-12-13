import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { SUBROUTINE_PRESETS } from '@/machines/subroutines'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My machine
sigma: 0 1
input: 0110
start: q0
final: qf

// Main routine: call the subroutine with a stay move, halt when it returns
δ(q0, 0) = (q0_walk, 0, S)
δ(q0, 1) = (q0_walk, 1, S)
δ(qf_walk, B) = (qf, B, S)

// Subroutine "walk": go right to the first blank
δ(q0_walk, 0) = (q0_walk, 0, R)
δ(q0_walk, 1) = (q0_walk, 1, R)
δ(q0_walk, B) = (qf_walk, B, S)
`

function Explain() {
  return (
    <>
      <section>
        <h2>Definition</h2>
        <p>
          <b>Changes:</b> a TM can call another TM, like a function. Same power.
        </p>
        <Tex block>
          {
            '\\delta(q_0, \\varepsilon) = (q_1, M_1(T), S) \\qquad \\delta(q_1, \\varepsilon) = (q_f, M_2(T), S)'
          }
        </Tex>
        <DefTable
          rows={[
            ['M(T)', 'run machine M on tape T, then continue'],
            ['S', 'stay: used to call and return'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            A <b>programming technique</b>: the result is one ordinary TM.
          </li>
          <li>
            <Tex>S</Tex> adds no power: it is a move right and back.
          </li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            A <b>subroutine</b> is a small machine whose states share a suffix, e.g.{' '}
            <code>q0_inc</code> … <code>qf_inc</code>. Each has its own colour.
          </li>
          <li>
            <b>Call</b> with a stay move: read b, write it back, don&apos;t move:{' '}
            <Tex>{'\\delta(q_0, b) = (q_{0\\_1s}, b, S)'}</Tex>.
          </li>
          <li>
            <b>Return</b> the same way from its final state:{' '}
            <Tex>{'\\delta(q_{f\\_1s}, b) = (q_{0\\_inc}, b, S)'}</Tex>.
          </li>
          <li>2s complement = 1s complement, then increment.</li>
        </ul>
        <Note>
          Called from two places? Store the return point in the state: <code>[q0_inc, 1]</code>,{' '}
          <code>[q0_inc, 2]</code> (see Add 2).
        </Note>
      </section>
      <MakeYourOwn
        header={'name: My machine\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'}
        rules={'δ(q0, 0) = (q0_walk, 0, S)   // call "walk"\nδ(q0_walk, B) = (qf_walk, B, S)'}
        notes={
          <li>
            Suffix a subroutine&apos;s states with <code>_name</code>, e.g. <code>q0_walk</code>.
          </li>
        }
      />
      <Tips />
    </>
  )
}

export const SUBROUTINE_TOPIC: Topic = {
  id: 'subroutines',
  title: 'Subroutines',
  summary: 'Build a machine from smaller ones: call with S, return through a final state.',
  presets: ordered(SUBROUTINE_PRESETS),
  blank: BLANK,
  Explain,
}
