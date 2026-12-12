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
        <h2>What&apos;s going on?</h2>
        <p>
          A big machine is easier to build from small ones. A <b>subroutine</b> is a smaller machine
          with its own states, here named with a suffix: <code>q0_1s</code> … <code>qf_1s</code> for
          1s complement, <code>q0_inc</code> … <code>qf_inc</code> for increment. Each subroutine
          has its own colour in the diagram.
        </p>
        <ul>
          <li>
            <b>Call</b>: the main routine moves into the subroutine&apos;s start state with a stay
            move <Tex>S</Tex> (write the symbol back, don&apos;t move), so the subroutine starts on
            the same cell.
          </li>
          <li>
            <b>Return</b>: the subroutine ends in its own final state, and the main routine takes
            over from there.
          </li>
        </ul>
        <p>
          2s complement is exactly “1s complement, then increment”: flip every bit, then add 1 from
          the right. The carry out of the leftmost bit is dropped, because the number has a fixed
          width.
        </p>
        <Note>
          A subroutine called from two places must know where to go back to. Add 2 calls increment
          twice; increment&apos;s states store the return point, <code>[q0_inc, 1]</code> or{' '}
          <code>[q0_inc, 2]</code>, which is storage in the state put to work.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <p>
          Shorthand for calling machines <Tex>{'M_1'}</Tex> then <Tex>{'M_2'}</Tex> on the tape{' '}
          <Tex>T</Tex>:
        </p>
        <Tex block>
          {
            '\\delta(q_0, \\varepsilon) = (q_1, M_1(T), S) \\qquad \\delta(q_1, \\varepsilon) = (q_f, M_2(T), S)'
          }
        </Tex>
        <DefTable
          rows={[
            ['q_{0\\_name} \\ldots q_{f\\_name}', 'the states of one subroutine'],
            ['S', 'stay: the move used to call and to return'],
            ['M(T)', 'run machine M on the current tape, then continue'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Subroutines are a <b>programming technique</b>: the result is still one ordinary Turing
            machine, just organised in parts.
          </li>
          <li>
            The stay move <Tex>S</Tex> adds no power: it can be replaced by a move right and a move
            back left.
          </li>
          <li>
            Recursion needs a stack, which a single tape can hold, so even recursive calls can be
            built this way.
          </li>
        </ul>
      </section>
      <MakeYourOwn
        header={'name: My machine\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'}
        rules={'δ(q0, 0) = (q0_walk, 0, S)   // call "walk"\nδ(q0_walk, B) = (qf_walk, B, S)'}
        notes={
          <li>
            Name a subroutine&apos;s states with a suffix after <code>_</code>, like{' '}
            <code>q0_walk</code>. The diagram colours each suffix as one group.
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
