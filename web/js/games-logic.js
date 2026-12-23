// Rules for the visual games. No DOM, so Node can test them.
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const cap = (level, list) => list[Math.min(level, list.length) - 1];

export function sortPuzzle(level, r = Math.random) {
  const a = Array.from({ length: cap(level, [5, 6, 7, 8, 9]) }, (_, i) => i + 1);
  do for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
  while (inversions(a) === 0);
  return a;
}
export const inversions = a => a.reduce((n, x, i) => n + a.slice(i + 1).filter(y => y < x).length, 0);

// The hidden number moves to whichever side is bigger, so luck cannot win.
export const searchSize = level => cap(level, [15, 31, 63, 100, 127]);
export const searchLimit = n => Math.floor(Math.log2(n)) + 1;
export function guess(range, g) {
  if (range.lo === range.hi && g === range.lo) return 'found';
  if (g - range.lo >= range.hi - g) { range.hi = g - 1; return 'lower'; }
  range.lo = g + 1;
  return 'higher';
}

export const hanoiDiscs = level => cap(level, [3, 4, 5, 6, 7]);
export function hanoiMove(pegs, from, to) {
  const disc = pegs[from].at(-1);
  if (disc === undefined || from === to || disc > (pegs[to].at(-1) ?? Infinity)) return false;
  pegs[to].push(pegs[from].pop());
  return true;
}

export function pathGrid(level, r = Math.random) {
  const n = cap(level, [4, 5, 5, 6]);
  return Array.from({ length: n }, () => Array.from({ length: n }, () => int(r, 1, 9)));
}
export function cheapest(grid) {
  const best = grid.map(row => [...row]);
  grid.forEach((row, y) => row.forEach((v, x) => {
    if (x || y) best[y][x] = v + Math.min(best[y - 1]?.[x] ?? Infinity, best[y][x - 1] ?? Infinity);
  }));
  let x = grid.length - 1, y = grid.length - 1;
  const path = [[x, y]];
  while (x || y) {
    if (y && (!x || best[y - 1][x] <= best[y][x - 1])) y--; else x--;
    path.unshift([x, y]);
  }
  return { cost: best.at(-1).at(-1), path };
}

export function bfsGraph(level, r = Math.random) {
  const n = cap(level, [6, 7, 8, 9]);
  const adj = Array.from({ length: n }, () => []);
  const link = (a, b) => { if (a !== b && !adj[a].includes(b)) { adj[a].push(b); adj[b].push(a); } };
  for (let i = 1; i < n; i++) link(i, int(r, 0, i - 1));
  for (let i = 0; i < 2; i++) link(int(r, 0, n - 1), int(r, 0, n - 1));
  return adj;
}
// Nodes that may be visited next in some valid BFS from node 0.
export function bfsNext(adj, order) {
  if (!order.length) return [0];
  for (const x of order) {
    const open = adj[x].filter(y => !order.includes(y));
    if (open.length) return open;
  }
  return [];
}
