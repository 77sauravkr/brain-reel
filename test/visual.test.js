import test from 'node:test';
import assert from 'node:assert/strict';
import { PROBLEMS } from '../web/js/visual-problems.js';

// Seeded so a failure can be repeated.
const seeded = seed => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

test('every visual problem has four choices, the answer and steps', () => {
  for (const p of PROBLEMS) for (let seed = 1; seed <= 300; seed++) {
    const item = p.make(seeded(seed * 7919));
    assert.equal(new Set(item.options).size, 4, `${p.id} seed ${seed}: ${item.options}`);
    assert.ok(item.options.includes(item.answer), p.id);
    assert.ok(item.steps.length && item.steps.every(s => s.note && s.pic.type), p.id);
    assert.ok(!/undefined|NaN|Infinity/.test(JSON.stringify(item.options) + item.steps.map(s => s.note)), `${p.id} seed ${seed}`);
  }
});

// Answers checked against slow, obvious solutions.
const brute = {
  stock: a => Math.max(0, ...a.flatMap((x, i) => a.slice(i + 1).map(y => y - x))),
  kadane: a => Math.max(...a.flatMap((_, i) => a.slice(i).map((_, k) => a.slice(i, i + k + 1).reduce((s, x) => s + x, 0)))),
  water: a => Math.max(...a.flatMap((x, i) => a.slice(i + 1).map((y, k) => Math.min(x, y) * (k + 1)))),
  unique: a => Math.max(...a.map((_, i) => { let j = i; while (j < a.length && !a.slice(i, j).includes(a[j])) j++; return j - i; })),
  window: a => Math.max(...a.slice(2).map((x, i) => x + a[i] + a[i + 1])),
  robber: a => Math.max(...Array.from({ length: 64 }, (_, m) => (m & (m >> 1) ? 0 : a.reduce((s, x, i) => s + ((m >> i) & 1) * x, 0)))),
  kth: a => [...a].sort((x, y) => y - x)[2],
};

test('answers match brute force', () => {
  for (const [id, solve] of Object.entries(brute)) for (let seed = 1; seed <= 200; seed++) {
    const item = PROBLEMS.find(p => p.id === id).make(seeded(seed * 104729));
    assert.equal(item.answer, String(solve(item.pic.items)), `${id}: ${item.pic.items}`);
  }
});
