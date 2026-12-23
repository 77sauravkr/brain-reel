import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../web/js/games-logic.js';

test('binary search always wins within the limit, a linear scan does not', () => {
  for (let level = 1; level <= 5; level++) {
    const n = g.searchSize(level), range = { lo: 1, hi: n };
    let tries = 1;
    while (g.guess(range, (range.lo + range.hi) >> 1) !== 'found') tries++;
    assert.ok(tries <= g.searchLimit(n), `${n}: ${tries}`);
  }
  const range = { lo: 1, hi: 15 };
  for (let i = 1; i <= 4; i++) assert.notEqual(g.guess(range, i), 'found');
});

test('hanoi forbids a big disc on a small one', () => {
  const pegs = [[3, 2, 1], [], []];
  assert.ok(g.hanoiMove(pegs, 0, 1));
  assert.ok(!g.hanoiMove(pegs, 0, 1));
});

test('cheapest path is connected and adds up', () => {
  for (let i = 0; i < 50; i++) {
    const grid = g.pathGrid(4), { cost, path } = g.cheapest(grid);
    assert.equal(path.reduce((s, [x, y]) => s + grid[y][x], 0), cost);
    assert.equal(path.length, 2 * grid.length - 1);
  }
});

test('following bfsNext visits every node', () => {
  for (let i = 0; i < 50; i++) {
    const adj = g.bfsGraph(4), order = [];
    for (let next = g.bfsNext(adj, order); next.length; next = g.bfsNext(adj, order)) order.push(next[0]);
    assert.equal(order.length, adj.length);
  }
});

test('sort puzzles start unsorted at every level', () => {
  for (let level = 1; level <= 9; level++) assert.ok(g.inversions(g.sortPuzzle(level)) > 0);
});
