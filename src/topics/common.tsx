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
      <pre>{header + '\n\n' + rules}</pre>
      <ul>
        <li>
          <i>Edit → New machine</i>, or edit an example and press <b>Load machine</b> (
          <kbd>Ctrl</kbd> <kbd>S</kbd>). Saved in this browser.
        </li>
        <li>
          <code>final</code> is required. <code>start</code> defaults to the first rule&apos;s
          state, <code>blank</code> to <code>B</code>.
        </li>
        <li>
          <code>input</code>: the starting input (<code>ε</code> for empty). <code>//</code> starts
          a comment.
        </li>
        <li>No rule means halt and reject.</li>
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
        <li>Drag a state to pin it; double-click to release.</li>
        <li>
          <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + scroll zooms the diagram and the tree; drag to move.
        </li>
        <li>
          <i>Edit → Copy link</i> shares the machine; <i>Export</i> / <i>Import</i> use files.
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
