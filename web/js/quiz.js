// Picture questions: each one draws a data structure and computes its own answer.
import * as s from './structures.js';

const NAMES = 'ABCDEFG';
const list = a => a.join(' → ');
// Four distinct choices with the right one among them.
function options(r, answer, wrong) {
  const set = new Set([String(answer)]);
  for (const w of wrong) if (set.size < 4) set.add(String(w));
  return s.shuffle(r, [...set]);
}
const q = (r, prompt, picture, answer, wrong, why) =>
  ({ prompt, picture, options: options(r, answer, wrong), answer: String(answer), why });

function traversal(r) {
  const tree = s.randomTree(r, 6), kind = s.WALKS[s.int(r, 0, 3)];
  const all = s.WALKS.map(k => s.walk(tree, k).join(' '));
  const answer = s.walk(tree, kind).join(' ');
  const extra = [s.walk(tree, kind).reverse().join(' '), s.shuffle(r, s.walk(tree, kind)).join(' ')];
  return q(r, `What is the ${kind} traversal of this tree?`, { type: 'tree', tree }, answer,
    [...all.filter(x => x !== answer), ...extra],
    { preorder: 'Root, left, right.', inorder: 'Left, root, right: sorted for a search tree.', postorder: 'Left, right, root.', 'level order': 'Row by row, using a queue.' }[kind]);
}

function insertion(r) {
  const tree = s.randomTree(r, 6);
  const values = s.walk(tree, 'inorder');
  let v;
  do v = s.int(r, 10, 99); while (values.includes(v));
  const { parent, side } = s.slotFor(tree, v);
  const name = (p, sd) => `${sd} child of ${p}`;
  return q(r, `Insert ${v} into this binary search tree. Where does it go?`, { type: 'tree', tree },
    name(parent.v, side), [name(parent.v, side === 'left' ? 'right' : 'left'), ...s.shuffle(r, values).map(x => name(x, side))],
    'Smaller goes left, bigger goes right, until there is an empty spot.');
}

function leafCount(r) {
  const tree = s.randomTree(r, s.int(r, 6, 8)), n = s.leaves(tree);
  return q(r, 'How many leaf nodes does this tree have?', { type: 'tree', tree }, n, [n + 1, n - 1 || n + 3, n + 2],
    'A leaf has no children.');
}

function linear(r, queue) {
  const items = s.distinct(r, 7), start = items.slice(0, 3), data = [...start], ops = [];
  for (let i = 3; i < 7; i++) {
    if (data.length > 1 && r() < 0.45) { ops.push(queue ? 'dequeue()' : 'pop()'); queue ? data.shift() : data.pop(); }
    else { ops.push(`${queue ? 'enqueue' : 'push'}(${items[i]})`); data.push(items[i]); }
  }
  const answer = queue ? data[0] : data.at(-1);
  return q(r, `Run: ${ops.join(', ')}. What is at the ${queue ? 'front' : 'top'} now?`,
    { type: queue ? 'queue' : 'stack', items: start }, answer, s.shuffle(r, items.filter(x => x !== answer)),
    queue ? 'A queue is first in, first out.' : 'A stack is last in, first out.');
}

function binarySearch(r) {
  const a = s.distinct(r, 9).sort((x, y) => x - y), at = s.int(r, 0, 8);
  const seen = [];
  for (let lo = 0, hi = 8; lo <= hi;) {
    const mid = (lo + hi) >> 1;
    seen.push(a[mid]);
    if (mid === at) break;
    if (a[mid] < a[at]) lo = mid + 1; else hi = mid - 1;
  }
  const scan = a.slice(0, at + 1);
  return q(r, `Binary search for ${a[at]}. Which values are checked, in order?`, { type: 'array', items: a }, list(seen),
    [list(scan), list([a[4], a[at]]), list([...seen].reverse()), list([a[3], a[at]]), list([a[4], a[5], a[at]])],
    'Check the middle, throw away half, repeat.');
}

function listSurgery(r) {
  const a = s.distinct(r, 5), i = s.int(r, 0, 2);
  const path = 'head' + '.next'.repeat(i);
  const without = k => a.filter((_, j) => j !== k);
  return q(r, `Run: p = ${path};  p.next = p.next.next. What is the list now?`, { type: 'list', items: a }, list(without(i + 1)),
    [list(without(i)), list(without(i + 2)), list(a.filter((_, j) => j <= i || j > i + 2)), list(a)],
    'p now skips the node right after it.');
}

function dfs(r) {
  const n = 6, edges = s.weightedGraph(r, n).map(({ a, b }) => ({ a, b }));
  const adj = Array.from({ length: n }, () => []);
  for (const { a, b } of edges) { adj[a].push(b); adj[b].push(a); }
  adj.forEach(x => x.sort());
  const order = [];
  const go = x => { if (order.includes(x)) return; order.push(x); adj[x].forEach(go); };
  go(0);
  const bfs = [0];
  for (const x of bfs) for (const y of adj[x]) if (!bfs.includes(y)) bfs.push(y);
  const word = o => o.map(i => NAMES[i]).join(' ');
  const mixed = () => word([0, ...s.shuffle(r, order.slice(1))]);
  return q(r, 'DFS from A, taking neighbours in alphabetical order. What is the visit order?', { type: 'graph', n, edges },
    word(order), [word(bfs), mixed(), mixed(), mixed(), mixed(), mixed()],
    'Go as deep as you can before backing up.');
}

function heapRemove(r) {
  const a = s.distinct(r, 7).sort((x, y) => y - x);
  const heap = [a[0], a[1], a[2], ...s.shuffle(r, a.slice(3))];
  return q(r, 'Remove the max from this max-heap. Which value becomes the new root?', { type: 'heap', items: heap },
    a[1], [heap[6], a[2], heap[3]],
    'The last item moves to the root, then sinks below the bigger child.');
}

export const KINDS = [traversal, insertion, leafCount, r => linear(r, false), r => linear(r, true), binarySearch, listSurgery, dfs, heapRemove];
// `count` questions of different kinds.
export function quizRound(count, r = Math.random) {
  return s.shuffle(r, KINDS).slice(0, count).map(make => {
    for (;;) { const item = make(r); if (item.options.length === 4) return item; }
  });
}
