/** A tape symbol; end markers M_L / M_R are shown with subscripts. */
export function Sym({ s }: { s: string }) {
  const m = /^([A-Za-z]+)_([A-Za-z0-9]+)$/.exec(s)
  if (m)
    return (
      <>
        {m[1]}
        <sub>{m[2]}</sub>
      </>
    )
  return <>{s}</>
}
