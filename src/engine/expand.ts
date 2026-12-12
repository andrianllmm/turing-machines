/**
 * Expand rule templates the way "for all a ∈ {0, 1}" is used in notes: every combination of the
 * variables gives one rule. A variable is replaced only where it stands alone, so `a` changes in
 * δ(q0, a) and [q1, a] but not in the state name qa.
 */
export function forAll(vars: Record<string, string[]>, ...lines: string[]): string {
  const names = Object.keys(vars)
  let combos: Record<string, string>[] = [{}]
  for (const n of names) combos = combos.flatMap((c) => vars[n].map((v) => ({ ...c, [n]: v })))
  const out: string[] = []
  for (const line of lines)
    for (const c of combos) {
      let s = line
      for (const n of names) s = s.replace(new RegExp(`(?<![\\w])${n}(?![\\w])`, 'g'), c[n])
      if (!out.includes(s)) out.push(s)
    }
  return out.join('\n')
}
