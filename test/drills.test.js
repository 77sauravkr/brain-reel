import test from 'node:test';
import assert from 'node:assert/strict';
import * as d from '../web/js/drills.js';
import { PROBLEMS } from '../web/js/visual-problems.js';

test('every card has four distinct choices and a hint', () => {
  for (const c of d.allCards()) {
    assert.equal(new Set([c.a, ...c.wrong]).size, 4, c.q);
    assert.ok(c.hints.length, c.q);
  }
});

test('every interview problem has a Hinglish hint', () => {
  for (const p of PROBLEMS) assert.ok(d.HINGLISH[p.id], p.id);
});

test('a mistake returns after 1, 3 and 7 days, then leaves', () => {
  const state = { games: {} };
  d.record(state, 'T', false, 'x', 10);
  assert.deepEqual(d.dueNotes(state, 10), []);
  for (const day of [11, 14, 21]) {
    assert.deepEqual(d.dueNotes(state, day), ['x']);
    d.record(state, 'T', true, 'x', day);
  }
  assert.deepEqual(d.dueNotes(state, 99), []);
  assert.deepEqual(state.games.stats.T, { right: 3, wrong: 1 });
});

test('plan, pet and city grow sensibly', () => {
  assert.equal(d.planFor(500, PROBLEMS).day, 90);
  assert.equal(d.pet(0)[2], 'Egg');
  assert.equal(d.pet(30)[2], 'Owl');
  assert.equal(d.city(7).length, 2);
});
