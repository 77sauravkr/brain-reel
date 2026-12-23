import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { CARDS as BASE } from '../web/content/cards.js';
import { INTERVIEW } from '../web/content/interview.js';
import { CASES } from '../web/content/cases.js';
import { ENEMIES } from '../web/content/enemies.js';
import { LEVELS } from '../web/content/levels.js';
import * as core from '../web/js/core.js';
import { parse, run } from '../web/js/robot.js';

const CARDS = [...BASE, ...INTERVIEW];
const js = (src, ctx = {}) => vm.runInNewContext(src, ctx, { timeout: 500 });
const unique = list => assert.equal(new Set(list).size, list.length, `repeated: ${list}`);

test('ids and options are unique', () => {
  unique([...CARDS, ...CASES, ...ENEMIES, ...LEVELS].map(x => x.id));
  CARDS.filter(c => c.options).forEach(c => unique(c.options));
  CASES.forEach(c => unique(c.suspects));
  ENEMIES.forEach(e => unique(e.weapons));
  CARDS.filter(c => c.type === 'break').forEach(c => assert.ok(c.nodes.includes(c.answer), c.id));
});

test('output cards print the marked answer', () => {
  for (const c of CARDS.filter(c => c.type === 'output')) {
    const lines = [];
    js(c.code, { console: { log: v => lines.push(String(v)) } });
    assert.equal(lines.join('\n'), c.options[0], c.id);
  }
});

test('bug cards are broken as written and fixed by the marked line', () => {
  for (const c of CARDS.filter(c => c.type === 'bug')) {
    const call = lines => { try { return js(`${lines.join('\n')}\n${c.check}`); } catch { return 'threw'; } };
    assert.notEqual(call(c.code), c.want, `${c.id} already works`);
    assert.equal(call(c.code.with(c.line, c.fix)), c.want, c.id);
  }
});

test('every robot level is solved by its solution within par', () => {
  for (const l of LEVELS) {
    const r = run(l, parse(l.solution.main), parse(l.solution.fn));
    assert.ok(r.win, `${l.id}: ${r.error || 'not solved'}`);
    assert.ok(r.used <= l.par, `${l.id} uses ${r.used}, par ${l.par}`);
  }
});

test('robot stops endless programs', () => {
  assert.match(run(LEVELS[0], parse('W(L R)')).error, /never|Too many/);
  assert.match(run(LEVELS[0], ['f'], ['f']).error, /deeply|Too many/);
});

test('a mistake is due the next day', () => {
  const s = core.answer(core.fresh(), CARDS[0], false, '2026-01-01');
  assert.deepEqual(core.dueIds(s, '2026-01-01'), []);
  assert.deepEqual(core.dueIds(s, '2026-01-02'), [CARDS[0].id]);
});

test('streak grows daily and resets after a gap', () => {
  const s = core.fresh();
  core.touchStreak(s, '2026-01-31');
  core.touchStreak(s, '2026-02-01');
  assert.equal(s.streak, 2);
  assert.equal(core.liveStreak(s, '2026-02-03'), 0);
  core.touchStreak(s, '2026-02-03');
  assert.deepEqual([s.streak, s.best], [1, 2]);
});

test('mistakes leave review after enough correct answers', () => {
  const s = core.fresh();
  core.answer(s, CARDS[0], false, '2026-01-01');
  for (let i = 0; i < 4; i++) core.answer(s, CARDS[0], true, '2026-02-01');
  assert.equal(s.review[CARDS[0].id], undefined);
});

test('dungeon ends on three misses', () => {
  const r = core.newRun(ENEMIES);
  assert.equal(core.strike(r, false), 'on');
  core.strike(r, false);
  assert.equal(core.strike(r, false), 'lost');
});

