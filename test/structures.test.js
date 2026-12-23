import test from 'node:test';
import assert from 'node:assert/strict';
import * as s from '../web/js/structures.js';
import { KINDS, quizRound } from '../web/js/quiz.js';

test('tree walks and search-tree order', () => {
  const tree = [50, 30, 70, 20, 40].reduce(s.insert, null);
  assert.deepEqual(s.walk(tree, 'preorder'), [50, 30, 20, 40, 70]);
  assert.deepEqual(s.walk(tree, 'inorder'), [20, 30, 40, 50, 70]);
  assert.deepEqual(s.walk(tree, 'postorder'), [20, 40, 30, 70, 50]);
  assert.deepEqual(s.walk(tree, 'level order'), [50, 30, 70, 20, 40]);
  assert.equal(s.leaves(tree), 3);
  assert.equal(s.slotFor(tree, 35).parent.v, 40);
});

test('allowed swaps always end in a max-heap', () => {
  for (let i = 0; i < 300; i++) {
    const a = s.distinct(Math.random, 11);
    let swaps = 0;
    while (!s.isHeap(a)) {
      const c = a.findIndex((_, k) => s.canSwapUp(a, k));
      assert.ok(c > 0, `stuck: ${a}`);
      const p = s.parentOf(c);
      [a[c], a[p]] = [a[p], a[c]];
      assert.ok(++swaps < 100);
    }
  }
});

test('bracket moves reach a verdict', () => {
  const run = text => {
    const stack = [];
    for (let at = 0; ; at++) {
      const move = s.bracketMove(stack, text[at]);
      if (move === 'push') stack.push(text[at]);
      else if (move === 'pop') stack.pop();
      else return move;
    }
  };
  assert.equal(run('([]){}'), 'done');
  assert.equal(run('(]'), 'invalid');
  assert.equal(run('(('), 'invalid');
  assert.equal(run(')'), 'invalid');
});

test('the four lines reverse a list', () => {
  let state = s.reverseStart(5);
  while (state.curr !== null) state = s.reverseStep(state);
  assert.deepEqual(state.links, [null, 0, 1, 2, 3]);
  assert.equal(state.prev, 4);
});

test('kruskal spans every node without a loop', () => {
  for (let i = 0; i < 100; i++) {
    const n = 7, edges = s.weightedGraph(Math.random, n), chosen = [];
    for (let e = s.kruskalNext(n, edges, chosen); e !== null; e = s.kruskalNext(n, edges, chosen)) chosen.push(e);
    assert.ok(s.spansAll(n, chosen));
    const find = s.groups(n, edges, chosen);
    assert.equal(new Set([...Array(n).keys()].map(find)).size, 1);
  }
});

test('every quiz question has four choices including the answer', () => {
  for (let i = 0; i < 400; i++) {
    for (const item of quizRound(KINDS.length)) {
      assert.equal(new Set(item.options).size, 4);
      assert.ok(item.options.includes(item.answer), item.prompt);
    }
  }
});
