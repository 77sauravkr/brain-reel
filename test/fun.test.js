import test from 'node:test';
import assert from 'node:assert/strict';
import * as f from '../web/js/fun.js';

test('a duel code gives the friend the same questions', () => {
  const view = seed => JSON.stringify(f.duelSet(seed).map(q => [q.prompt, q.options, q.answer]));
  for (const seed of [1, 42, 2147483646]) assert.equal(view(seed), view(f.readDuel(f.duelCode({ seed, right: 3, secs: 40 })).seed));
  assert.deepEqual(f.readDuel('https://x.app/#duel=16-5-33'), { seed: 42, right: 5, secs: 33 });
  for (const bad of ['', 'hello', '16-9-3', '<b>-1-1']) assert.equal(f.readDuel(bad), null);
  assert.equal(f.duelResult({ right: 4, secs: 30 }, { right: 4, secs: 50 }), 1);
  assert.equal(f.duelResult({ right: 3, secs: 10 }, { right: 4, secs: 99 }), -1);
});

test('the daily puzzle is fixed for a date and changes the next day', () => {
  const a = f.dailyPuzzle('2026-12-23'), b = f.dailyPuzzle('2026-12-23'), c = f.dailyPuzzle('2026-12-24');
  assert.deepEqual(a.item, b.item);
  assert.equal(c.number, a.number + 1);
  assert.notEqual(a.problem.id, c.problem.id);
});

test('every bug gives a wrong answer and names a real line', () => {
  for (const bug of f.BUGS) {
    const { frames, got } = f.trace(bug);
    assert.notEqual(got, String(bug.want), bug.name);
    assert.ok(frames.length, bug.name);
    assert.ok(bug.bad < bug.lines.length, bug.name);
  }
});

test('every sort sorts', () => {
  for (const kind of f.RACE_INPUTS) for (let i = 0; i < 50; i++) {
    const input = f.raceInput(kind, Math.random);
    for (const name of Object.keys(f.SORTS)) {
      assert.deepEqual(f.sortFrames(name, input).at(-1).a, [...input].sort((x, y) => x - y), `${name} ${kind}`);
    }
  }
});

test('following nextCells reaches the goal and the route costs the shortest distance', () => {
  for (let level = 1; level <= 6; level++) for (let i = 0; i < 40; i++) {
    const city = f.cityMap(level), goal = city.cells.length - 1, done = [];
    while (!done.includes(goal)) done.push(f.nextCells(city, done)[0]);
    const path = f.route(city);
    assert.equal(path.slice(1).reduce((s, c) => s + city.cells[c], 0), f.distances(city)[goal]);
  }
});
