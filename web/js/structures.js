// Data structures behind the picture games. No DOM, so Node can test them.
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const shuffle = (r, list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const distinct = (r, n, lo = 10, hi = 99) => {
  const set = new Set();
  while (set.size < n) set.add(int(r, lo, hi));
  return [...set];
};

export function insert(root, v) {
  const node = { v, left: null, right: null };
  if (!root) return node;
  let at = root;
  for (;;) {
    const side = v < at.v ? 'left' : 'right';
    if (!at[side]) { at[side] = node; return root; }
    at = at[side];
  }
}
export const height = t => (t ? 1 + Math.max(height(t.left), height(t.right)) : 0);
export const leaves = t => (!t ? 0 : !t.left && !t.right ? 1 : leaves(t.left) + leaves(t.right));
// A search tree no taller than 4, so it fits a phone.
export function randomTree(r, n) {
  for (;;) {
    const root = distinct(r, n).reduce(insert, null);
    if (height(root) <= 4) return root;
  }
}

export const WALKS = ['preorder', 'inorder', 'postorder', 'level order'];
export function walk(tree, kind) {
  if (kind === 'level order') {
    const queue = tree ? [tree] : [];
    for (const t of queue) queue.push(...[t.left, t.right].filter(Boolean));
    return queue.map(t => t.v);
  }
  const out = [];
  const go = t => {
    if (!t) return;
    if (kind === 'preorder') out.push(t.v);
    go(t.left);
    if (kind === 'inorder') out.push(t.v);
    go(t.right);
    if (kind === 'postorder') out.push(t.v);
  };
  go(tree);
  return out;
}

// The empty child where v belongs.
export function slotFor(tree, v) {
  const side = v < tree.v ? 'left' : 'right';
  return tree[side] ? slotFor(tree[side], v) : { parent: tree, side };
}

export const parentOf = i => (i - 1) >> 1;
export const isHeap = a => a.every((v, i) => !i || a[parentOf(i)] >= v);
// Child i may swap up only if it beats its parent and is the bigger child.
export function canSwapUp(a, i) {
  if (!i || a[i] <= a[parentOf(i)]) return false;
  const sibling = i % 2 ? i + 1 : i - 1;
  return (a[sibling] ?? -Infinity) < a[i];
}

const PAIRS = { '(': ')', '[': ']', '{': '}' };
export function bracketMove(stack, ch) {
  if (ch === undefined) return stack.length ? 'invalid' : 'done';
  if (PAIRS[ch]) return 'push';
  return PAIRS[stack.at(-1)] === ch ? 'pop' : 'invalid';
}
export function bracketString(r, pairs) {
  let s = '', opened = 0;
  const stack = [];
  while (opened < pairs || stack.length) {
    if (opened < pairs && (!stack.length || r() < 0.55)) {
      const o = '([{'[int(r, 0, 2)];
      stack.push(o); s += o; opened++;
    } else s += PAIRS[stack.pop()];
  }
  if (r() < 0.4) {
    const i = int(r, 0, s.length - 1);
    s = r() < 0.5 ? s.slice(0, i) + s.slice(i + 1) : s.slice(0, i) + ')]}'[int(r, 0, 2)] + s.slice(i + 1);
  }
  return s;
}

export const REVERSE_LINES = ['next = curr.next', 'curr.next = prev', 'prev = curr', 'curr = next'];
// links[i] is the node i points to; null is the end.
export function reverseStart(n) {
  return { links: Array.from({ length: n }, (_, i) => (i + 1 < n ? i + 1 : null)), prev: null, curr: 0, next: undefined, line: 0 };
}
export function reverseStep(s) {
  const t = { ...s, links: [...s.links], line: (s.line + 1) % 4 };
  if (s.line === 0) t.next = s.links[s.curr];
  if (s.line === 1) t.links[s.curr] = s.prev;
  if (s.line === 2) t.prev = s.curr;
  if (s.line === 3) t.curr = s.next;
  return t;
}

export function weightedGraph(r, n) {
  const edges = [];
  const has = (a, b) => edges.some(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
  const add = (a, b) => { if (a !== b && !has(a, b)) edges.push({ a, b }); };
  for (let i = 1; i < n; i++) add(i, int(r, 0, i - 1));
  while (edges.length < n + 2) add(int(r, 0, n - 1), int(r, 0, n - 1));
  const weights = distinct(r, edges.length, 1, 20);
  return edges.map((e, i) => ({ ...e, w: weights[i] }));
}
export function groups(n, edges, chosen) {
  const root = Array.from({ length: n }, (_, i) => i);
  const find = x => (root[x] === x ? x : (root[x] = find(root[x])));
  for (const i of chosen) root[find(edges[i].a)] = find(edges[i].b);
  return find;
}
// The cheapest edge that joins two separate groups.
export function kruskalNext(n, edges, chosen) {
  const find = groups(n, edges, chosen);
  const open = edges.map((_, i) => i).filter(i => find(edges[i].a) !== find(edges[i].b));
  return open.length ? open.reduce((a, b) => (edges[b].w < edges[a].w ? b : a)) : null;
}
export const spansAll = (n, chosen) => chosen.length === n - 1;
