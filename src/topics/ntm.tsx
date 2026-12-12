import { ordered } from '@/machines/problems'
import { Tex } from '@/components/Tex'
import { NTM_PRESETS } from '@/machines/ntm'
import { DefTable, MakeYourOwn, Note, Tips } from './common'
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
        <h2>What&apos;s going on?</h2>
        <p>
          A <b>nondeterministic</b> machine may have a set of moves for one state and symbol. It
          takes all of them at once, in a sense: every choice starts its own branch, and the machine{' '}
          <b>accepts if any branch accepts</b>.
        </p>
        <ul>
          <li>
            The <b>computation tree</b> shows every branch, searched breadth-first: level by level,
            so a branch that runs forever cannot hide one that accepts.
          </li>
          <li>
            The tape, diagram and controls follow one branch, the first accepting one when there is
            one. Click any dot in the tree to follow that branch instead.
          </li>
          <li>
            A red dot is a dead end: a guess that turned out wrong. That is not a rejection of the
            input; only every branch failing is.
          </li>
        </ul>
        <p>
          Guessing makes some machines much simpler. 2s complement flips every bit before the
          rightmost 1. Reading left to right you cannot know which 1 is the last, so the machine
          guesses, and only the right guess reaches the end with nothing but 0s after it.
        </p>
        <Note>
          The search is capped at 1500 configurations. A machine with an infinite branch may still
          be running when the cap is hit; the tree then says so.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <p>The transition function returns a set of moves:</p>
        <Tex block>{'\\delta(q, X) = \\{(p_1, Y_1, D_1), \\dots, (p_k, Y_k, D_k)\\}'}</Tex>
        <DefTable
          rows={[
            ['\\delta(q, X)', 'a finite set of moves; empty means this branch halts'],
            ['\\text{accept}', 'some sequence of choices reaches a final state'],
            ['\\text{reject}', 'no sequence of choices does'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Nondeterminism adds no power: a deterministic machine can search the computation tree
            breadth-first, exactly as this page does, and accept when it finds an accepting
            configuration.
          </li>
          <li>
            It can add speed. Whether that speed-up is real for polynomial time is the P versus NP
            question.
          </li>
          <li>
            Any of the other models can be nondeterministic too, such as the 2-tape ww machine.
          </li>
        </ul>
      </section>
      <MakeYourOwn
        header={
          'name: My NTM\nnondeterministic: true\nsigma: 0 1\ninput: 0110\nstart: q0\nfinal: qf'
        }
        rules={'δ(q0, 1) = {(q0, 1, R), (q1, 1, R)}   // two choices\nδ(q1, 0) = (q2, 0, R)'}
        notes={
          <li>
            Add <code>nondeterministic: true</code>, then write a set of moves in braces, or write
            several rules for the same state and symbol.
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
