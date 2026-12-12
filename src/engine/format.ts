import type { Action, Cell, Dir, Machine, Rule } from './types'

const list = (xs: string[]) => '[' + xs.join(', ') + ']'

/** Symbols as written in a rule: X, [X1, …, Xk] for tracks, or one per head. */
export function formatCells(m: Machine, cells: Cell[]): string {
  if (m.heads.length > 1) return list(cells.map((c) => c[0]))
  if (m.tapes[0].tracks > 1) return list(cells[0])
  return cells[0][0]
}

export function formatMove(m: Machine, move: Dir[]): string {
  if (m.heads.length > 1) return list(move)
  if (m.tapes[0].tracks > 1) return move[0] === 'S' ? 'S' : 'S' + move[0]
  return move[0]
}

export function formatAction(m: Machine, a: Action): string {
  return `(${a.to}, ${formatCells(m, a.write)}, ${formatMove(m, a.move)})`
}

/** δ(q, X) = (p, Y, D), or a set {…} when there is more than one choice. */
export function formatRule(m: Machine, r: Pick<Rule, 'from' | 'read' | 'actions'>): string {
  const rhs =
    r.actions.length === 1
      ? formatAction(m, r.actions[0])
      : '{' + r.actions.map((a) => formatAction(m, a)).join(', ') + '}'
  return `δ(${r.from}, ${formatCells(m, r.read)}) = ${rhs}`
}

/** Short edge label for the state diagram: X→Y,D. */
export function edgeLabel(m: Machine, read: Cell[], a: Action): string {
  return `${formatCells(m, read)}→${formatCells(m, a.write)},${formatMove(m, a.move)}`
}

export const HALT_TEXT = {
  accept: 'Accepted: reached a final state',
  'no-rule': 'Rejected: no rule for this state and symbol',
  'fell-off-left': 'Rejected: the head fell off the left end of the tape',
  'hit-marker': 'Rejected: the head tried to cross or overwrite an end marker',
  'step-limit': 'Stopped: reached the step limit (the machine may never halt)',
} as const
