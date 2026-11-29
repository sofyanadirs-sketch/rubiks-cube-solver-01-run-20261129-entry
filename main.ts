// Rubik's Cube solver entry for rubiks-cube-solver-01-run-20261129.
//
// Strategy (see SUBMIT.md for the full write-up):
// 1. A guaranteed pass: the two-phase solver's first solution of at most 22
//    moves, so every instance is always answered in the stated format.
// 2. Six improvement searches per cube, all with the same node budget, and
//    the shortest solution wins: the cube as drawn, on each of the three
//    U/D axes (a whole-cube relabelling changes which faces the solver's
//    coordinates treat as U/D), each once as drawn and once inverted (the
//    inverse cube has the same optimal length but a different two-phase
//    search, so it often yields a shorter answer).
// Every cutoff is a node count, never the clock, so two executions on the
// same set write the same bytes. Nothing is read from the network, the
// environment or anywhere outside /input and this program's own files.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AXES, Cube, invertCube, invertMoves, mapMovesBack, moveName, rotateString } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

/** Search nodes spent on each of the six improvement searches of one cube. */
const NODES_PER_SEARCH = 10000000;
/** Nodes allowed for the guaranteed first-solution pass of one cube. */
const NODES_FIRST = 20000000;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

for (const id of readdirSync(I).sort()) {
  let best = null;
  try {
    const text = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
    const cube = Cube.fromFacelets(text);
    if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

    // 1. Guaranteed answer: the first solution of at most 22 moves.
    const first = solve(cube, { maxLength: 22, nodes: NODES_FIRST, first: true });
    if (first.moves) best = first.moves;

    // 2. Improvement searches: three axes x as-drawn/inverted, each looking
    //    only for something strictly shorter than the best so far.
    const cap = best ? best.length - 1 : 22;
    for (let a = 0; a < 3; a++) {
      const rotated = Cube.fromFacelets(rotateString(text, AXES[a]));
      if (rotated === null) continue;
      for (const inv of [false, true]) {
        const target = inv ? invertCube(rotated) : rotated;
        const r = solve(target, { maxLength: cap, nodes: NODES_PER_SEARCH, first: false });
        if (!r.moves) continue;
        let m = inv ? invertMoves(r.moves) : r.moves;
        m = mapMovesBack(m, AXES[a]);
        if (!best || m.length < best.length) best = m;
      }
    }
  } catch {
    // A cube we cannot read still gets a well-formed (empty) answer, so one
    // bad instance cannot take the whole set down with it.
    best = null;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best ?? []).map(moveName).join(' ') + '\n');
}
