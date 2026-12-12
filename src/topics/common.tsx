import { Tex } from '@/components/Tex'

/** How to write a machine, with the rule shape for this model. */
export function MakeYourOwn({
  header,
  rules,
  notes,
}: {
  header: string
  rules: string
  notes?: React.ReactNode
}) {
  return (
    <section>
      <h2>Make your own</h2>
      <p>
        Pick <i>Edit → New machine</i>, or change any example and press <b>Load machine</b> (
        <kbd>Ctrl</kbd> <kbd>S</kbd>). Your changes are saved in this browser. <i>Revert</i> undoes
        edits you have not loaded yet.
      </p>
      <p>A description is a few settings followed by one rule per line:</p>
      <pre>{header + '\n\n' + rules}</pre>
      <ul>
        <li>
          <code>start</code> defaults to the first rule&apos;s state. <code>final</code> is required
          (one or more states).
        </li>
        <li>
          <code>sigma</code> lists the input symbols; <code>blank</code> defaults to <code>B</code>.
        </li>
        <li>
          <code>input</code> is the input loaded when you open the machine. Write <code>ε</code> for
          the empty string.
        </li>
        <li>
          Anything after <code>//</code> is a comment. A comment on a rule&apos;s line is its note.
        </li>
        <li>
          Only write the rules you need. A missing rule means the machine halts there and rejects.
        </li>
        {notes}
      </ul>
    </section>
  )
}

export function Tips() {
  return (
    <section>
      <h2>Tips</h2>
      <table>
        <tbody>
          <tr>
            <td>
              <kbd>→</kbd> / <kbd>←</kbd>
            </td>
            <td>Step forward / back</td>
          </tr>
          <tr>
            <td>
              <kbd>Space</kbd>
            </td>
            <td>Run or pause</td>
          </tr>
          <tr>
            <td>
              <kbd>R</kbd>
            </td>
            <td>Reset to the start</td>
          </tr>
          <tr>
            <td>
              <kbd>Ctrl</kbd> <kbd>S</kbd>
            </td>
            <td>Load machine (in the editor)</td>
          </tr>
        </tbody>
      </table>
      <ul>
        <li>Drag a state to pin it in place; double-click it to let it go.</li>
        <li>
          The highlighted line in the editor is the rule that just fired. The shaded cell on the
          tape is the one it wrote.
        </li>
        <li>
          Machines may never halt, so <i>Max steps</i> stops a run. Raise it for long inputs.
        </li>
        <li>
          <i>Edit → Copy link</i> puts the whole machine in a link you can send. <i>Export</i> saves
          it as a file; <i>Import</i> opens one.
        </li>
      </ul>
    </section>
  )
}

export function Note({ children }: { children: React.ReactNode }) {
  return <p className="rounded-r-md border-l-3 border-head bg-muted px-3 py-2">{children}</p>
}

/** Definition table: a symbol (LaTeX) and what it means. */
export function DefTable({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <table>
      <tbody>
        {rows.map(([sym, text]) => (
          <tr key={sym}>
            <td className="whitespace-nowrap">
              <Tex>{sym}</Tex>
            </td>
            <td>{text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
