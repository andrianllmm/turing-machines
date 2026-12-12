/** A tape symbol, e.g. "0", "X", "B", "M_R". */
export type Sym = string

/** The contents of one tape cell: one symbol per track (length 1 unless the tape has tracks). */
export type Cell = Sym[]

/** Head move. SL / SR on a multitrack tape are L / R; they differ only in how they are written. */
export type Dir = 'L' | 'R' | 'S'

/**
 * How the machine is laid out. Programming techniques (storage in the state, subroutines) and
 * nondeterminism are properties of a machine, not separate models.
 */
export type Model = 'tm' | 'lba' | 'semi-infinite' | 'multitrack' | 'multitape' | 'multihead'

export type Bounds = 'infinite' | 'semi' | 'markers'

export interface TapeSpec {
  tracks: number
  bounds: Bounds
}

export interface HeadSpec {
  tape: number
}

export interface StateInfo {
  /** As written, e.g. "q1", "[q1,0]", "q0_inc". */
  id: string
  /** For a state that stores symbols, e.g. [q1,0]: base "q1". */
  base?: string
  /** For a state that stores symbols, e.g. [q1,0]: ["0"]. */
  stored?: Sym[]
  /** Subroutine the state belongs to, from its name: q0_inc → "inc". */
  group?: string
}

export interface Action {
  to: string
  /** One cell per head. */
  write: Cell[]
  /** One move per head. */
  move: Dir[]
}

/** One line of the transition function, δ(from, read) = actions. */
export interface Rule {
  from: string
  /** One cell per head. */
  read: Cell[]
  actions: Action[]
  /** 1-based source line. */
  line: number
  note?: string
}

export interface Machine {
  model: Model
  name: string
  states: StateInfo[]
  sigma: Sym[]
  gamma: Sym[]
  start: string
  final: string[]
  blank: Sym
  /** End markers of a linear-bounded automaton. */
  markers: [Sym, Sym]
  tapes: TapeSpec[]
  heads: HeadSpec[]
  nondeterministic: boolean
  rules: Rule[]
  /** Lookup by `key(from, read)`. */
  delta: Map<string, { rule: Rule; actions: Action[] }>
  /** Default input. For a multitrack machine, one string per track. */
  input: string[]
}

/** Sparse tape: cells that were never written are blank. */
export type Tape = ReadonlyMap<number, Cell>

export interface Config {
  state: string
  tapes: Tape[]
  /** Head positions, one per head. */
  pos: number[]
  step: number
}

export type Halt = 'accept' | 'no-rule' | 'fell-off-left' | 'hit-marker' | 'step-limit'

export interface ParseError {
  line: number
  message: string
}
