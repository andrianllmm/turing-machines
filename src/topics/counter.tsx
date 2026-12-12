import { CounterPanel, type CounterExample } from '@/components/CounterPanel'
import { Tex } from '@/components/Tex'
import { COUNTER_PRESETS } from '@/machines/counter'
import { DefTable, Note, Tips } from './common'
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
        <h2>What&apos;s going on?</h2>
        <p>
          A <b>counter machine</b> has registers <Tex>{'r_1, r_2, \\dots'}</Tex>, each holding a
          natural number, a program of numbered instructions, and an <b>instruction counter</b> (IC)
          that says which instruction runs next. It starts at 1 and halts at HALT or past the last
          instruction.
        </p>
        <p>
          The panel at the top runs a program one instruction at a time. Below it, each instruction
          is a small Turing machine you can step through: a counter machine is a multitape TM in
          disguise, with one tape per register.
        </p>
        <ul>
          <li>
            A register is in binary, most significant bit first, with <b>no leading zeros</b>: 0 is
            a blank tape. Between instructions the head rests on the first bit.
          </li>
          <li>
            The IC lives in the state: instruction 3 runs in states named <code>q0_inc3</code>,{' '}
            <code>q1_inc3</code>, …, and its last move enters instruction 4&apos;s first state, or
            the jump target&apos;s.
          </li>
          <li>
            Open as a Turing machine turns the whole program into one multitape machine and opens it
            in the simulator, where it runs to the same registers.
          </li>
        </ul>
        <Note>
          With no leading zeros, JZ needs one look (a blank tape is 0), and CPY and JE work for
          registers of any length. DEC of 0 leaves 0.
        </Note>
      </section>
      <section>
        <h2>Definition</h2>
        <DefTable
          rows={[
            ['\\mathrm{CLR}(r)', 'r \\leftarrow 0'],
            ['\\mathrm{INC}(r)', 'r \\leftarrow r + 1'],
            ['\\mathrm{DEC}(r)', 'r \\leftarrow r - 1 \\text{ if } r > 0'],
            ['\\mathrm{CPY}(r_j, r_k)', 'r_j \\leftarrow r_k'],
            [
              '\\mathrm{JZ}(r, z)',
              '\\text{if } r = 0 \\text{: IC} \\leftarrow z \\text{, else IC} \\leftarrow \\text{IC} + 1',
            ],
            [
              '\\mathrm{JE}(r_j, r_k, z)',
              '\\text{if } r_j = r_k \\text{: IC} \\leftarrow z \\text{, else IC} \\leftarrow \\text{IC} + 1',
            ],
            ['\\mathrm{HALT}', '\\text{stop}'],
          ]}
        />
        <h3>Facts</h3>
        <ul>
          <li>
            Counter machines and Turing machines compute the same functions: each instruction is a
            TM subroutine, and a TM can in turn be simulated by a counter machine.
          </li>
          <li>
            The instruction set is more than needed. Copy builds CPY from INC, DEC, JZ and JE, and{' '}
            <code>JE(r, r, z)</code> is an unconditional jump.
          </li>
        </ul>
      </section>
      <section>
        <h2>Make your own</h2>
        <p>
          Write a program in the panel: one instruction per line, such as <code>INC(r1)</code>,{' '}
          <code>CPY(r1, r2)</code>, <code>JZ(r1, 5)</code> or <code>JE(r1, r2, 7)</code>. A line may
          start with its number (<code>3: DEC(r2)</code>); <code>//</code> starts a comment. Set the
          starting registers as a list such as <code>3, 4</code>.
        </p>
      </section>
      <Tips />
    </>
  )
}

export const COUNTER_TOPIC: Topic = {
  id: 'counter',
  title: 'Counter machine',
  summary: 'Registers, a program and an IC; each instruction is a TM subroutine.',
  presets: COUNTER_PRESETS,
  blank: BLANK,
  Panel,
  Explain,
}
