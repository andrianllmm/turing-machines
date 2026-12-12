import { initial, step } from './step'
import type { Action, Config, Halt, Machine, Rule } from './types'

export interface RunResult {
  config: Config
  halt: Halt
}

/** Run a deterministic machine until it halts or reaches `maxSteps`. */
export function run(m: Machine, input: string[], maxSteps = 10_000): RunResult {
  let c = initial(m, input)
  for (;;) {
    if (c.step >= maxSteps && !m.final.includes(c.state)) return { config: c, halt: 'step-limit' }
    const r = step(m, c)
    if ('halt' in r) return { config: c, halt: r.halt }
    const child = r.children[0]
    if (child.halt) return { config: c, halt: child.halt }
    c = child.config!
  }
}

export interface TreeNode {
  id: number
  parent: number | null
  depth: number
  config: Config
  /** The rule and choice that led here from the parent. */
  via?: { rule: Rule; action: Action; choice: number }
  children: number[]
  /** Set once the node is known to halt (accept, no rule, or an illegal move). */
  halt?: Halt
}

export interface Tree {
  nodes: TreeNode[]
  /** First accepting node found, breadth-first. */
  accepted: number | null
  /** False when the search stopped at the node limit before every branch halted. */
  complete: boolean
}

/**
 * Explore a (possibly nondeterministic) machine's computation tree breadth-first, so an endless
 * branch cannot hide an accepting one. Stops at the first accepting node or at `maxNodes`.
 */
export function explore(
  m: Machine,
  input: string[],
  maxNodes = 400,
  /** Keep exploring after an accepting node, to see every branch up to the limit. */
  all = false,
): Tree {
  let accepted: number | null = null
  const root: TreeNode = { id: 0, parent: null, depth: 0, config: initial(m, input), children: [] }
  const nodes = [root]
  const queue = [0]
  while (queue.length) {
    const n = nodes[queue.shift()!]
    const r = step(m, n.config)
    if ('halt' in r) {
      n.halt = r.halt
      if (r.halt === 'accept') {
        accepted ??= n.id
        if (!all) return { nodes, accepted, complete: true }
      }
      continue
    }
    for (const [choice, child] of r.children.entries()) {
      if (nodes.length >= maxNodes) return { nodes, accepted, complete: false }
      const node: TreeNode = {
        id: nodes.length,
        parent: n.id,
        depth: n.depth + 1,
        config: child.config ?? n.config,
        via: { rule: r.rule, action: child.action, choice },
        children: [],
        halt: child.halt,
      }
      nodes.push(node)
      n.children.push(node.id)
      if (!child.halt) queue.push(node.id)
    }
  }
  return { nodes, accepted, complete: true }
}

/** Configurations from the root to a node. */
export function pathTo(tree: Tree, id: number): TreeNode[] {
  const path: TreeNode[] = []
  for (
    let n: TreeNode | undefined = tree.nodes[id];
    n;
    n = n.parent === null ? undefined : tree.nodes[n.parent]
  )
    path.unshift(n)
  return path
}

/** Does the machine accept? Nondeterministic machines are searched breadth-first. */
export function accepts(m: Machine, input: string[], limit = 10_000): boolean {
  if (m.nondeterministic) {
    const t = explore(m, input, limit)
    return t.accepted !== null
  }
  return run(m, input, limit).halt === 'accept'
}
