import { ordered } from '@/machines/problems'
import { CounterPanel, type CounterExample } from '@/components/CounterPanel'
import { Tex } from '@/components/Tex'
import { COUNTER_PRESETS } from '@/machines/counter'
import { DefTable, Tips } from './common'
import type { Topic } from './types'

const EXAMPLES: CounterExample[] = [
  {
    name: 'Add',
    regs: [3, 4],
    text: `// r1 = r1 + r2 (r2 ends at 0)
JZ(r2, 5)
INC(r1)
DEC(r2)
JE(r2, r2, 1)   // r2 = r2 always: an unconditional jump
HALT`,
  },
  {
    name: 'Copy',
    regs: [3, 9, 9],
    text: `// r2 = r1 without CPY, using r3; r1 is restored
CLR(r2)
CLR(r3)
JZ(r1, 8)       // move r1 into r2 and r3
DEC(r1)
INC(r2)
INC(r3)
JE(r1, r1, 3)
JZ(r3, 12)      // move r3 back into r1
DEC(r3)
INC(r1)
JE(r3, r3, 8)
HALT`,
  },
  {
    name: 'Multiply',
    regs: [3, 4],
    text: `// r3 = r1 × r2: add r1 to r3, r2 times (r2 ends at 0)
CLR(r3)
JZ(r2, 9)
DEC(r2)
CPY(r4, r1)
JZ(r4, 2)
DEC(r4)
INC(r3)
JE(r4, r4, 5)
HALT`,
  },
]

function Panel({ onOpenMachine }: { onOpenMachine: (name: string, text: string) => void }) {
  return <CounterPanel examples={EXAMPLES} onOpenMachine={onOpenMachine} />
}

const BLANK = COUNTER_PRESETS[0].text

function Explain() {
  return (
    <>
      <section>
        <h2>Definition</h2>
        <DefTable
          rows={[
            ['\\mathrm{CLR}(r)', 'r ← 0'],
            ['\\mathrm{INC}(r)', 'r ← r + 1'],
            ['\\mathrm{DEC}(r)', 'r ← r − 1, if r > 0'],
            ['\\mathrm{CPY}(r_j, r_k)', 'rⱼ ← rₖ'],
            ['\\mathrm{JZ}(r, z)', 'if r = 0, IC ← z; else IC ← IC + 1'],
            ['\\mathrm{JE}(r_j, r_k, z)', 'if rⱼ = rₖ, IC ← z; else IC ← IC + 1'],
            ['\\mathrm{HALT}', 'stop'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>Same power as Turing machines.</li>
          <li>
            <code>JE(r, r, z)</code> is an unconditional jump.
          </li>
        </ul>
      </section>
      <section>
        <h2>How it works</h2>
        <ul>
          <li>
            Registers <Tex>{'r_1, r_2, \\dots'}</Tex> hold natural numbers; a program of numbered
            instructions runs on them.
          </li>
          <li>
            The <b>instruction counter</b> (IC) picks the next instruction: starts at 1, halts at
            HALT.
          </li>
          <li>
            <b>Counter program</b> (below the machine): run a program instruction by instruction.
          </li>
          <li>
            <b>Machine view</b>: each instruction as a small TM, one tape per register.
          </li>
          <li>
            <i>Open as a Turing machine</i> compiles the whole program into one multitape TM.
          </li>
        </ul>
        <h3>On the tapes</h3>
        <ul>
          <li>Binary, no leading zeros: 0 is a blank tape.</li>
          <li>
            The IC lives in the state: instruction 3 runs in <code>q0_inc3</code>,{' '}
            <code>q1_inc3</code>, …
          </li>
          <li>DEC of 0 leaves 0.</li>
        </ul>
      </section>
      <section>
        <h2>Make your own</h2>
        <ul>
          <li>
            One instruction per line: <code>INC(r1)</code>, <code>CPY(r1, r2)</code>,{' '}
            <code>JZ(r1, 5)</code>, <code>JE(r1, r2, 7)</code>.
          </li>
          <li>
            Optional line numbers (<code>3: DEC(r2)</code>); <code>//</code> starts a comment.
          </li>
          <li>
            Starting registers: a list such as <code>3, 4</code>.
          </li>
        </ul>
      </section>
      <Tips />
    </>
  )
}

export const COUNTER_TOPIC: Topic = {
  id: 'counter',
  title: 'Counter machine',
  summary: 'Registers, a program and an IC; each instruction is a TM subroutine.',
  exampleGroup: 'Instructions',
  presets: ordered(COUNTER_PRESETS),
  blank: BLANK,
  Panel,
  Explain,
}
