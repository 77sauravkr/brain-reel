import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, validRedBlack, slidePath } from '../web/js/puzzles.js';

const seeded = seed => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

test('following the last hint solves every puzzle at every level', () => {
  for (const p of PUZZLES) for (let level = 1; level <= 6; level++) for (let seed = 1; seed <= (p.id === 'sliding' ? 3 : 40); seed++) {
    const game = p.make(level, seeded(seed * 7919 + level));
    let moves = 0;
    while (!game.won(game.s)) {
      const key = game.next(game.s), pic = game.view(game.s);
      const result = game.tap(game.s, key);
      assert.equal(result, true, `${p.id} level ${level} seed ${seed} key ${key}: ${result}`);
      assert.ok(pic.type, p.id);
      assert.ok(++moves < 200, `${p.id} level ${level} seed ${seed} never ends`);
    }
    game.view(game.s);
    assert.ok(moves > 0, `${p.id} level ${level} seed ${seed} starts solved`);
  }
});

test('every puzzle has hints', () => {
  for (const p of PUZZLES) assert.ok(p.hints.length >= 4 && p.hi, p.id);
});

test('red-black rules', () => {
  const tree = { v: 2, left: { v: 1, left: null, right: null }, right: { v: 3, left: null, right: null } };
  assert.ok(validRedBlack(tree, new Set([1, 3])));
  assert.ok(!validRedBlack(tree, new Set([2])));
  assert.ok(!validRedBlack(tree, new Set([1])));
});

test('sliding puzzle finds the one-move solution', () => {
  assert.equal(slidePath('123456708').length, 1);
});
