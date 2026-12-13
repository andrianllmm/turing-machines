/** A bitwise operation: its problem key, its name and the bit it gives for a, b. */
export interface Op {
  key: 'xor' | 'and' | 'or'
  name: string
  f: (a: number, b: number) => number
}

export const OPS: Op[] = [
  { key: 'xor', name: 'XOR', f: (a, b) => a ^ b },
  { key: 'and', name: 'AND', f: (a, b) => a & b },
  { key: 'or', name: 'OR', f: (a, b) => a | b },
]
