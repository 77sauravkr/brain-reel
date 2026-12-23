import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../web/js/prep.js';
import { PROBLEMS } from '../web/js/visual-problems.js';

test('every problem has four distinct approach steps', () => {
  for (const { id } of PROBLEMS) assert.equal(new Set(p.APPROACH[id]).size, 4, id);
});

test('complexity labels match how the work grows', () => {
  // Work at n = 4096 over work at n = 1024.
  const ratio = { 'O(1)': 1, 'O(log n)': 1.2, 'O(√n)': 2, 'O(n)': 4, 'O(n log n)': 4.8, 'O(n²)': 16 };
  for (const { big, count, code } of p.COMPLEXITY) {
    const got = big === 'O(2ⁿ)' ? count(11) / count(10) : count(4096) / count(1024);
    assert.ok(Math.abs(got - (ratio[big] ?? 2)) < 0.1, `${big} ${code[0]}: ${got}`);
  }
});

test('situations use known structures and options include the answer', () => {
  for (const [, answer] of p.SITUATIONS) {
    const options = p.situationOptions(answer);
    assert.ok(p.STRUCTURES.includes(answer) && options.includes(answer));
    assert.equal(new Set(options).size, 4);
  }
});

test('every system level can be survived within budget, and an empty one fails', () => {
  for (const system of p.SYSTEMS) {
    assert.ok(p.simulate(system, {}).length, system.name);
    let found = false;
    for (let server = 0; server <= 16 && !found; server++) for (let m = 0; m < 16 && !found; m++) for (let replica = 0; replica <= 3 && !found; replica++) {
      const built = { server, replica, balancer: m & 1, cache: (m >> 1) & 1, queue: (m >> 2) & 1, cdn: (m >> 3) & 1 };
      found = !p.simulate(system, built).length;
    }
    assert.ok(found, system.name);
  }
});

test('mock interview spans three topics and packs name real problems', () => {
  for (let i = 0; i < 50; i++) assert.equal(new Set(p.mockSet().map(x => x.topic)).size, 3);
  for (const [name, , ids] of p.PACKS) assert.ok(ids.every(p.byId), name);
  assert.deepEqual(p.weakTopics([[{ topic: 'A', ok: false }, { topic: 'B', ok: true }]]), ['A']);
});
