import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS as BASE } from '../web/content/cards.js';
import { INTERVIEW } from '../web/content/interview.js';
import { DAILY, dailySet, byId } from '../web/js/daily.js';

const CARDS = [...BASE, ...INTERVIEW];
const date = n => new Date(Date.parse('2027-01-01') + n * 86400000).toISOString().slice(0, 10);
const text = c => c.flash || `${c.q}${c.code || ''}`;

test('a year of daily sets is well formed and almost never repeats a generated question', () => {
  const seen = new Set();
  let made = 0;
  for (let n = 0; n < 365; n++) {
    const set = dailySet(CARDS, date(n));
    assert.equal(set.length, DAILY);
    assert.equal(new Set(set.map(c => c.id)).size, DAILY, `${date(n)} has a repeat`);
    for (const c of set.filter(c => c.id.startsWith('g:'))) {
      assert.equal(new Set(c.options).size, 4, c.q);
      assert.ok(!c.options.some(o => /NaN|undefined|Infinity/.test(o)), c.q);
      made++;
      seen.add(text(c));
    }
  }
  assert.equal(made, 365 * 90);
  console.log(`${made - seen.size} repeats in ${made}`);
  assert.ok(seen.size / made > 0.97, `${made - seen.size} repeats in ${made}`);
});

test('the same date gives the same questions, and a saved mistake can be rebuilt', () => {
  const a = dailySet(CARDS, '2027-03-05');
  assert.deepEqual(a, dailySet(CARDS, '2027-03-05'));
  for (const c of a) assert.deepEqual(byId(CARDS, c.id), c);
});
