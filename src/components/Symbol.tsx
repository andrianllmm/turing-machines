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

const MARKER = /\bM_([LR])\b/g

/** Text with end markers M_L / M_R written as subscripts (HTML). */
export function MarkerText({ text }: { text: string }) {
  const parts = text.split(MARKER)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <span key={i}>
            M<sub>{p}</sub>
          </span>
        ) : (
          p
        ),
      )}
    </>
  )
}

/** The same inside SVG text, with baseline-shifted tspans. */
export function SvgMarkerText({ text }: { text: string }) {
  const parts = text.split(MARKER)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <tspan key={i}>
            M
            <tspan baselineShift="sub" fontSize="0.75em">
              {p}
            </tspan>
          </tspan>
        ) : (
          p
        ),
      )}
    </>
  )
}
