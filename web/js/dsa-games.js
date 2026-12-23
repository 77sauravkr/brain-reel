// Picture games: quiz, tree walk, search tree, heap, brackets, linked list, spanning tree.
import { h, buzz } from './ui.js';
import * as s from './structures.js';
import * as d from './draw.js';
import { quizRound } from './quiz.js';

const cap = (level, list) => list[Math.min(level, list.length) - 1];
const hearts = n => '❤️'.repeat(Math.max(n, 0));

// Counts mistakes; three end the game.
function lives(ctx, finish, lesson) {
  let left = 3;
  return {
    get text() { return hearts(left); },
    miss() { left--; buzz(false, ctx.state.sound); if (!left) finish(false, lesson); },
  };
}

export function quizGame({ ctx, tip, board, status, finish, done }) {
  const round = quizRound(5);
  let at = 0, right = 0;
  tip.textContent = 'Look at the picture and answer. Get 4 of 5 to pass.';
  const draw = () => {
    const item = round[at];
    status.textContent = `Question ${at + 1} of 5 · ${right} right`;
    const note = h('p', { class: 'muted' });
    const next = h('div', { class: 'palette' });
    let answered = false;
    const buttons = item.options.map(option => h('button', { class: 'opt', onclick: e => {
      if (answered) return;
      answered = true;
      const ok = option === item.answer;
      if (ok) right++;
      buzz(ok, ctx.state.sound);
      e.currentTarget.classList.add(ok ? 'right' : 'wrong');
      buttons.find(b => b.textContent === item.answer).classList.add('right');
      note.textContent = item.why;
      next.append(h('button', { class: 'primary', onclick: () => {
        at++;
        if (at < round.length) return draw();
        next.replaceChildren();
        finish(right >= 4, `${right} of 5 right.`);
      } }, at === 4 ? 'See result' : 'Next question'));
    } }, option));
    board.replaceChildren(h('p', { class: 'question' }, item.prompt), d.picture(item.picture), h('div', { class: 'opts' }, ...buttons), note, next);
  };
  draw();
}

export function walkGame({ ctx, level, tip, board, status, finish, done }) {
  const tree = s.randomTree(Math.random, cap(level, [5, 6, 7, 8, 9]));
  const kind = s.WALKS[(level - 1) % 4], order = s.walk(tree, kind), picked = [];
  const rule = { preorder: 'root, left, right', inorder: 'left, root, right', postorder: 'left, right, root', 'level order': 'row by row, left to right' }[kind];
  const life = lives(ctx, finish, `${kind} is ${rule}.`);
  tip.textContent = `Tap the nodes in ${kind} order (${rule}).`;
  const draw = () => {
    status.textContent = `${life.text}  ${picked.join(' ')}`;
    board.replaceChildren(d.tree(tree, { mark: v => (picked.includes(v) ? 'seen' : ''), onclick: v => {
      if (done() || picked.includes(v)) return;
      if (order[picked.length] === v) picked.push(v); else life.miss();
      if (!done()) draw();
      if (picked.length === order.length) finish(true, `${kind}: ${order.join(' ')}`);
    } }));
  };
  draw();
}

export function bstGame({ ctx, level, tip, board, status, finish, done }) {
  const count = cap(level, [5, 6, 7, 8]);
  let values;
  do values = s.distinct(Math.random, count + 1); while (s.height(values.reduce(s.insert, null)) > 4);
  let tree = s.insert(null, values[0]), at = 1;
  const life = lives(ctx, finish, 'Start at the root: smaller goes left, bigger goes right.');
  tip.textContent = 'Build a binary search tree. Tap the empty spot where each number belongs.';
  const draw = () => {
    status.textContent = at < values.length ? `Place ${values[at]}   ${life.text}` : '';
    board.replaceChildren(
      h('div', { class: 'boxes' }, ...values.map((v, i) => h('span', { class: i === at ? 'now' : i < at ? 'used' : '' }, String(v)))),
      d.tree(tree, at < values.length ? { slot: ({ parent, side }) => {
        if (done()) return;
        const want = s.slotFor(tree, values[at]);
        if (want.parent === parent && want.side === side) { tree = s.insert(tree, values[at]); at++; }
        else life.miss();
        if (!done()) draw();
        if (at === values.length) finish(true, `Tree built. Inorder gives it sorted: ${s.walk(tree, 'inorder').join(' ')}`);
      } } : {}));
  };
  draw();
}

export function heapGame({ ctx, level, tip, board, status, finish, done }) {
  const count = cap(level, [5, 7, 9, 11, 15]);
  let a;
  do a = s.distinct(Math.random, count); while (s.isHeap(a));
  const life = lives(ctx, finish, 'Swap a child up only if it beats its parent and its sibling.');
  tip.textContent = 'Make this a max-heap: every parent bigger than its children. Tap a child to swap it with its parent.';
  let swaps = 0;
  const draw = () => {
    status.textContent = `Swaps: ${swaps}   ${life.text}`;
    board.replaceChildren(d.heap(a, { onclick: i => {
      if (done()) return;
      if (s.canSwapUp(a, i)) { const p = s.parentOf(i); [a[i], a[p]] = [a[p], a[i]]; swaps++; }
      else life.miss();
      if (!done()) draw();
      if (s.isHeap(a)) finish(true, `Max-heap built in ${swaps} swaps.`);
    } }), d.boxes(a));
  };
  draw();
}

export function bracketGame({ ctx, level, tip, board, status, finish, done }) {
  const text = s.bracketString(Math.random, cap(level, [3, 4, 5, 6, 7])), stack = [];
  let at = 0;
  const life = lives(ctx, finish, 'A closing bracket must match the top of the stack.');
  tip.textContent = 'Check the brackets with a stack. Push an opener, pop a matching closer, or call it invalid.';
  const act = move => {
    if (done()) return;
    if (move !== s.bracketMove(stack, text[at])) { life.miss(); if (!done()) draw(); return; }
    if (move === 'invalid') return finish(true, 'Correct, this string is invalid.');
    if (move === 'push') stack.push(text[at]); else stack.pop();
    at++;
    draw();
    if (s.bracketMove(stack, text[at]) === 'done') finish(true, 'Balanced! The stack is empty at the end.');
  };
  const draw = () => {
    status.textContent = life.text;
    board.replaceChildren(
      h('div', { class: 'boxes' }, ...[...text].map((c, i) => h('span', { class: i === at ? 'now' : i < at ? 'used' : '' }, c))),
      h('div', { class: 'well' }, ...[...stack].reverse().map(c => h('span', {}, c))),
      h('div', { class: 'palette' },
        h('button', { onclick: () => act('push') }, 'Push'),
        h('button', { onclick: () => act('pop') }, 'Pop'),
        h('button', { onclick: () => act('invalid') }, 'Invalid')));
  };
  draw();
}

export function listGame({ ctx, level, tip, board, status, finish, done }) {
  const n = cap(level, [3, 4, 5, 6]), names = 'ABCDEF';
  let state = s.reverseStart(n);
  const life = lives(ctx, finish, 'Save next, flip the arrow, move prev, move curr.');
  const choices = s.shuffle(Math.random, s.REVERSE_LINES);
  tip.textContent = 'Reverse the linked list. Tap the line of code that must run next.';
  const tags = i => ['prev', 'curr', 'next'].filter(k => state[k] === i).join(' ');
  const draw = () => {
    status.textContent = life.text;
    const nodes = Array.from({ length: n }, (_, i) => {
      const to = state.links[i];
      const arrow = to === null ? '→ ∅' : to > i ? `→ ${names[to]}` : `${names[to]} ←`;
      return h('div', { class: `lnode${state.curr === i ? ' now' : ''}` }, h('b', {}, names[i]), h('span', {}, arrow), h('small', {}, tags(i)));
    });
    board.replaceChildren(h('div', { class: 'chain' }, ...nodes),
      h('div', { class: 'code-lines' }, ...choices.map(text => h('button', { class: 'code', onclick: () => {
        if (done()) return;
        if (text !== s.REVERSE_LINES[state.line]) life.miss();
        else state = s.reverseStep(state);
        if (!done()) draw();
        if (state.curr === null) finish(true, `Reversed! The new head is ${names[n - 1]}.`);
      } }, text))));
  };
  draw();
}

export function mstGame({ ctx, level, tip, board, status, finish, done }) {
  const n = cap(level, [4, 5, 6, 7]), edges = s.weightedGraph(Math.random, n), chosen = [];
  const life = lives(ctx, finish, "Kruskal: always take the cheapest edge that does not close a loop.");
  tip.textContent = 'Connect every node with cable for the least money. Tap costs from cheapest up, never making a loop.';
  const draw = () => {
    const total = chosen.reduce((sum, i) => sum + edges[i].w, 0);
    status.textContent = `Cost: ${total}   ${life.text}`;
    board.replaceChildren(d.graph(n, edges, { edgeMark: i => (chosen.includes(i) ? 'picked' : ''), onedge: i => {
      if (done() || chosen.includes(i)) return;
      if (i === s.kruskalNext(n, edges, chosen)) chosen.push(i); else life.miss();
      if (!done()) draw();
      if (s.spansAll(n, chosen)) finish(true, `Minimum spanning tree, total ${chosen.reduce((sum, k) => sum + edges[k].w, 0)}.`);
    } }));
  };
  draw();
}
