# Turing machines

Visual, step-through simulators for Turing machines and their variants: linear-bounded automata, the basic Turing machine, programming techniques (storage in the state, multiple tracks, subroutines), nondeterministic machines, multitape, multihead and semi-infinite tapes, and counter machines.

Live site: https://andrianllmm.github.io/turing-machines/

## Development

Requires Node 24 and pnpm.

```sh
pnpm install
pnpm dev          # local dev server
pnpm test         # unit and machine tests
pnpm test:e2e     # browser tests
pnpm build        # production build in dist/
```

Other checks: `pnpm lint`, `pnpm typecheck`, `pnpm format:check`.

## License

MIT
