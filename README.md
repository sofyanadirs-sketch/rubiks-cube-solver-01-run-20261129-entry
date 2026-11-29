# Rubik's Cube Solver — make.fun bounty rubiks-cube-solver-01-run-20261129

A solver for the 3x3x3 cube in pure JavaScript/TypeScript, no dependencies,
no network. One program (`node main.ts`) answers a set of 10 scrambled cubes
in `/input/<id>/cube.txt` by writing `/output/<id>/solution.txt` for each.

## How it works

Herbert Kociemba's two-phase algorithm, implemented from scratch in
`twophase.mjs` on a cubie model (`cube.mjs`):

- **Phase 1** searches for a sequence reaching the subgroup
  `<U, D, R2, F2, L2, B2>` (corners and edges oriented, middle-slice edges
  inside the middle slice), guided by pruning tables for (slice, twist) and
  (slice, flip).
- **Phase 2** solves inside that subgroup, guided by pruning tables for
  (corner permutation, middle-edge order, parity) and (U/D-edge permutation,
  middle-edge order, parity).
- All tables are built once at startup by breadth-first search. All cutoffs
  are node counts, never the clock, so two runs write identical bytes.

The driver (`main.ts`) runs, per cube:

1. A guaranteed pass: the first solution of at most 22 moves, so every
   instance is always answered in the stated format.
2. Six improvement searches (10,000,000 nodes each), keeping the shortest:
   the cube on each of the three U/D axes (a whole-cube relabelling changes
   which faces the solver treats as U/D), each once as drawn and once
   inverted — the inverse cube has the same optimal length but a different
   two-phase search, so it often yields a shorter answer.

## Practice-set results (kit's official scorer)

| instance | scramble | par | solution | points |
|----------|----------|-----|----------|--------|
| i001 | 16 | 14 | 16 | 812.5 |
| i002 | 17 | 15 | 19 | 698.6 |
| i003 | 16 | 14 | 16 | 812.5 |
| i004 | 16 | 14 | 20 | 592.0 |
| i005 | 18 | 16 | 17 | 908.7 |
| i006 | 16 | 14 | 19 | 634.3 |
| i007 | 16 | 14 | 20 | 592.0 |
| i008 | 17 | 15 | 19 | 698.6 |
| i009 | 18 | 16 | 20 | 712.0 |
| i010 | 17 | 15 | 17 | 822.8 |

**Score: 728,407 / 1,000,000** (10/10 answered, passed). The house baseline
(two-phase, first solution ≤ 22 moves) scores ≈ 558,000 on the same set
(22 moves on every cube). Average solution length 18.5 moves; wall time
≈ 35 s on one CPU for the whole set (limit 60 s), deterministic.

## Run locally

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — driver: reads `/input`, writes `/output`, runs the searches.
- `cube.mjs` — cubie model, facelet parsing, inversion, whole-cube rotations.
- `twophase.mjs` — Kociemba two-phase solver (coordinates, tables, search).
- `SUBMIT.md` — approach, test results and notes for the submission.
- `LICENSE` — MIT.
- `.makefun/owner.json` — claim file naming the payout wallet.
