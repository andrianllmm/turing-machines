import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { NTM_PRESETS } from '@/machines/ntm'
import { DefTable, MakeYourOwn, Tips } from './common'
import type { Topic } from './types'

const BLANK = `name: My NTM
nondeterministic: true
sigma: 0 1
input: 0110
start: q0
final: qf

// At a 1, either keep going or guess "the next symbol is the last"
δ(q0, 0) = (q0, 0, R)
δ(q0, 1) = {(q0, 1, R), (q1, 1, R)}
δ(q1, 0) = (q2, 0, R)
δ(q2, B) = (qf, B, L)
`

function Explain() {
  return (
    <>
      <section>
        <h2>Definition</h2>
        <p>
          <b>Changes:</b> several moves for the same state and symbol. Same power.
        </p>
        <Tex block>{'\\delta(q, X) = \\{(p_1, Y_1, D_1), \\dots, (p_k, Y_k, D_k)\\}'}</Tex>
        <DefTable
          rows={[
            ['\\delta(q, X)', 'a set of moves; empty halts the branch'],
            ['\\text{accept}', 'some choices reach a final state'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>No extra power: a DTM can search the tree breadth-first, as this page does.</li>
          <li>It can be faster; whether that matters in polynomial time is P vs NP.</li>
          <li>Any model can be nondeterministic, e.g. the 2-tape ww machine.</li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            A state and symbol may have a <b>set</b> of moves; each choice starts a branch.
          </li>
          <li>
            <b>Accepts if any branch accepts.</b> A red dead end is just a wrong guess.
          </li>
          <li>
            The <b>computation tree</b> is searched level by level, so an endless branch can&apos;t
            hide an accepting one.
          </li>
          <li>The tape follows one branch. Click a dot to follow another.</li>
        </ul>
        <p>
          <b>Design trick:</b> <b>guess</b> what you can&apos;t know yet (where the middle is, which
          1 is the last), then <b>check</b> the guess deterministically.
        </p>
        <h3>The tree</h3>
        <DefTable
          rows={[
            ['\\text{green}', 'accepts'],
            ['\\text{red}', 'halts without accepting'],
            ['\\text{hollow}', 'not explored yet (search capped at 1500)'],
          ]}
        />
      </section>
      <MakeYourOwn
        header={
          'name: My NTM\nnondeterministic: true\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, 1) = {(q0, 1, R), (q1, 1, R)}   // two choices\nδ(q1, 0) = (q2, 0, R)'}
        notes={
          <li>
            Add <code>nondeterministic: true</code>; list choices in braces.
          </li>
        }
      />
      <Tips />
    </>
  )
}

export const NTM_TOPIC: Topic = {
  id: 'ntm',
  title: 'Nondeterministic TM',
  summary: 'Several moves at once; accept if any branch accepts. With the computation tree.',
  presets: ordered(NTM_PRESETS),
  blank: BLANK,
  Explain,
}
