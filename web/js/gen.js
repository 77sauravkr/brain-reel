// Question generators. Every answer is computed, so the same seed always gives the same correct question.
export function seeded(text) {
  let a = 2166136261;
  for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const one = (r, list) => list[int(r, 0, list.length - 1)];
const nums = (r, n, lo = 1, hi = 99) => {
  const set = new Set();
  while (set.size < n) set.add(int(r, lo, hi));
  return [...set];
};
const mix = (r, list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const join = a => a.join(' ');
const sum = a => a.reduce((x, y) => x + y, 0);
const fmt = x => String(Math.round(x * 100) / 100);

// Builds four distinct options, the right one first. Numeric answers get near-miss fillers.
const make = (topic, q, answer, wrong = [], why = '', code) => {
  const right = String(answer);
  const options = [...new Set([right, ...wrong.map(String)])].slice(0, 4);
  if (!Number.isNaN(Number(right))) {
    for (const d of [1, -1, 2, -2, 3, 5, 10, -10]) {
      if (options.length === 4) break;
      const v = fmt(Number(right) + d);
      if ((Number(v) >= 0 || Number(right) < 0) && !options.includes(v)) options.push(v);
    }
  }
  return { type: 'pick', topic, q, options, why: why || `The answer is ${right}.`, ...(code ? { code } : {}) };
};
// For answers that are sequences: wrong options are shuffles and reversals.
const seq = (r, topic, q, answer, others = [], why = '') => {
  const wrong = [...others, [...answer].reverse()];
  for (let i = 0; wrong.length < 12 && i < 40; i++) wrong.push(mix(r, answer));
  // Short or repetitive answers have few orderings, so also offer near-misses.
  wrong.push([...answer, answer[0]], answer.slice(1), answer.slice(0, -1));
  const texts = [...new Set(wrong.map(join))].filter(t => t && t !== join(answer));
  return make(topic, q, join(answer), texts, why);
};

const tree = values => {
  let root = null;
  for (const v of values) {
    const node = { v };
    if (!root) { root = node; continue; }
    let cur = root;
    for (;;) {
      const side = v < cur.v ? 'l' : 'r';
      if (!cur[side]) { cur[side] = node; break; }
      cur = cur[side];
    }
  }
  return root;
};
const walk = (t, order, out = []) => {
  if (!t) return out;
  if (order === 'pre') out.push(t.v);
  walk(t.l, order, out);
  if (order === 'in') out.push(t.v);
  walk(t.r, order, out);
  if (order === 'post') out.push(t.v);
  return out;
};
const height = t => (t ? 1 + Math.max(height(t.l), height(t.r)) : 0);
const leaves = t => (!t ? 0 : !t.l && !t.r ? 1 : leaves(t.l) + leaves(t.r));

const graph = (r, n) => {
  const edges = new Map();
  for (let i = 1; i < n; i++) edges.set(`${int(r, 0, i - 1)}-${i}`, 0);
  for (let i = 0; i < 2; i++) {
    const [a, b] = nums(r, 2, 0, n - 1).sort((x, y) => x - y);
    edges.set(`${a}-${b}`, 0);
  }
  const list = [...edges.keys()].map(k => k.split('-').map(Number));
  const name = i => 'ABCDEFGH'[i];
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of list) { adj[a].push(b); adj[b].push(a); }
  adj.forEach(a => a.sort((x, y) => x - y));
  return { list, adj, name, text: list.map(([a, b]) => `${name(a)}${name(b)}`).join(', ') };
};
const dist = adj => {
  const d = adj.map(() => -1);
  d[0] = 0;
  for (const q = [0]; q.length;) {
    const x = q.shift();
    for (const y of adj[x]) if (d[y] < 0) { d[y] = d[x] + 1; q.push(y); }
  }
  return d;
};
const faults = (pages, size, lru) => {
  const mem = [];
  let n = 0;
  for (const p of pages) {
    const at = mem.indexOf(p);
    if (at >= 0) { if (lru) mem.push(...mem.splice(at, 1)); continue; }
    n++;
    mem.push(p);
    if (mem.length > size) mem.shift();
  }
  return n;
};

export const GENERATORS = [
  r => { const s = [], ops = []; for (let i = 0; i < 7; i++) { if (s.length > 1 && r() < 0.35) { s.pop(); ops.push('pop'); } else { const v = int(r, 1, 99); s.push(v); ops.push(`push ${v}`); } }
    return seq(r, 'Stack', `Stack: ${ops.join(', ')}. What is left, bottom to top?`, s, [], 'pop removes the newest item.'); },
  r => { const q = [], ops = []; for (let i = 0; i < 7; i++) { if (q.length > 1 && r() < 0.35) { q.shift(); ops.push('remove'); } else { const v = int(r, 1, 99); q.push(v); ops.push(`add ${v}`); } }
    return seq(r, 'Queue', `Queue: ${ops.join(', ')}. What is left, front to back?`, q, [], 'A queue removes the oldest item.'); },
  r => { const a = nums(r, 11).sort((x, y) => x - y), t = one(r, a), seen = []; let l = 0, h = a.length - 1;
    while (l <= h) { const m = (l + h) >> 1; seen.push(a[m]); if (a[m] === t) break; if (a[m] < t) l = m + 1; else h = m - 1; }
    return make('Binary search', `Array ${join(a)}. Binary search for ${t} (mid = floor). How many elements are checked?`, seen.length, [], `It checks ${seen.join(', ')}.`); },
  r => { const a = nums(r, 6), k = int(r, 1, 3), b = [...a];
    for (let p = 0; p < k; p++) for (let i = 0; i + 1 < b.length - p; i++) if (b[i] > b[i + 1]) [b[i], b[i + 1]] = [b[i + 1], b[i]];
    return seq(r, 'Sorting', `Bubble sort ${join(a)}. Array after ${k} full pass(es)?`, b, [a, [...a].sort((x, y) => x - y)], 'Each pass bubbles the next largest to the end.'); },
  r => { const a = nums(r, 6), k = int(r, 1, 3), b = [...a];
    for (let i = 0; i < k; i++) { let m = i; for (let j = i + 1; j < b.length; j++) if (b[j] < b[m]) m = j; [b[i], b[m]] = [b[m], b[i]]; }
    return seq(r, 'Sorting', `Selection sort ${join(a)}. Array after ${k} swap round(s)?`, b, [a, [...a].sort((x, y) => x - y)], 'Each round puts the next smallest in place.'); },
  r => { const a = nums(r, 6), k = int(r, 2, 4), b = [...a.slice(0, k + 1).sort((x, y) => x - y), ...a.slice(k + 1)];
    return seq(r, 'Sorting', `Insertion sort ${join(a)}. Array after inserting the element at index ${k}?`, b, [a, [...a].sort((x, y) => x - y)], 'The first part is sorted, the rest is untouched.'); },
  r => { const a = nums(r, 6); let n = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) n++;
    return make('Sorting', `How many inversions are in ${join(a)}?`, n, [], 'An inversion is a pair that is in the wrong order.'); },
  r => { const a = nums(r, 8, -20, 30); let best = -Infinity, cur = 0; for (const x of a) { cur = Math.max(x, cur + x); best = Math.max(best, cur); }
    return make('DP', `Largest sum of a contiguous subarray in: ${join(a)}`, best, [sum(a), Math.max(...a), sum(a.filter(x => x > 0))], "Kadane's algorithm keeps the best sum ending here."); },
  r => { const a = nums(r, 8, 1, 60), d = a.map(() => 1); for (let i = 0; i < a.length; i++) for (let j = 0; j < i; j++) if (a[j] < a[i]) d[i] = Math.max(d[i], d[j] + 1);
    return make('DP', `Length of the longest strictly increasing subsequence of: ${join(a)}`, Math.max(...d)); },
  r => { const coins = [1, ...nums(r, 2, 3, 15)].sort((x, y) => x - y), n = int(r, 25, 120), d = [0];
    for (let i = 1; i <= n; i++) d[i] = 1 + Math.min(...coins.filter(c => c <= i).map(c => d[i - c]));
    return make('DP', `Fewest coins to make ${n} using coins ${coins.join(', ')}?`, d[n]); },
  r => { const w = int(r, 4, 8), h = int(r, 4, 8), cells = nums(r, 2, 1, w * h - 2), g = [];
    for (let y = 0; y < h; y++) { g[y] = []; for (let x = 0; x < w; x++) g[y][x] = cells.includes(y * w + x) ? 0 : !x && !y ? 1 : (g[y - 1]?.[x] || 0) + (g[y][x - 1] || 0); }
    const where = cells.map(c => `(column ${(c % w) + 1}, row ${Math.floor(c / w) + 1})`).join(' and ');
    return make('DP', `Paths from top-left to bottom-right of a ${w}×${h} grid (right/down only), avoiding ${where}?`, g[h - 1][w - 1]); },
  r => { const a = nums(r, 8, 1, 30), k = int(r, 2, 4), s = a.slice(0, a.length - k + 1).map((_, i) => sum(a.slice(i, i + k)));
    return make('Sliding window', `Largest sum of ${k} neighbouring items in: ${join(a)}`, Math.max(...s)); },
  r => { const a = nums(r, 8, 1, 30), l = int(r, 1, 3), h = int(r, l + 2, 7);
    return make('Prefix sum', `Array ${join(a)} (index from 0). Sum from index ${l} to ${h}?`, sum(a.slice(l, h + 1))); },
  r => { const a = nums(r, 9).sort((x, y) => x - y), [i, j] = nums(r, 2, 0, 8), t = a[i] + a[j]; let n = 0;
    for (let x = 0; x < a.length; x++) for (let y = x + 1; y < a.length; y++) if (a[x] + a[y] === t) n++;
    return make('Two pointers', `In ${join(a)}, how many pairs add up to ${t}?`, n, [], 'Move two pointers in from both ends.'); },
  r => { const v = nums(r, 7), t = tree(v), order = one(r, ['in', 'pre', 'post']), name = { in: 'Inorder', pre: 'Preorder', post: 'Postorder' };
    return seq(r, 'Trees', `Insert ${join(v)} into an empty BST. ${name[order]} traversal?`, walk(t, order), ['in', 'pre', 'post'].filter(o => o !== order).map(o => walk(t, o))); },
  r => { const v = nums(r, 8), t = tree(v);
    return make('Trees', `Insert ${join(v)} into an empty BST. Height in levels?`, height(t)); },
  r => { const v = nums(r, 9), t = tree(v);
    return make('Trees', `Insert ${join(v)} into an empty BST. How many leaf nodes?`, leaves(t)); },
  r => { const v = nums(r, 9), t = tree(v), x = one(r, v.slice(1)); const path = []; let c = t; while (c.v !== x) { path.push(c.v); c = x < c.v ? c.l : c.r; }
    return make('Trees', `BST built from ${join(v)}. What is the depth of ${x} (root is 0)?`, path.length, [], `Path: ${[...path, x].join(' → ')}.`); },
  r => { const v = nums(r, 7), h = []; for (const x of v) { h.push(x); let i = h.length - 1; while (i && h[(i - 1) >> 1] > h[i]) { const p = (i - 1) >> 1; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
    return seq(r, 'Heap', `Insert ${join(v)} one by one into a min-heap. The array is?`, h, [v, [...v].sort((x, y) => x - y)], 'Each new item sifts up past larger parents.'); },
  r => { const v = nums(r, 8), k = int(r, 2, 5), s = [...v].sort((x, y) => y - x);
    return make('Heap', `The ${k}${['', 'st', 'nd', 'rd', 'th', 'th'][k]} largest of ${join(v)}?`, s[k - 1], [s[k], s[k - 2], s[s.length - k]]); },
  r => { const size = one(r, [7, 11, 13]), keys = nums(r, 5, 10, 99), table = Array(size).fill(null); let at = 0;
    for (const k of keys) { at = k % size; while (table[at] !== null) at = (at + 1) % size; table[at] = k; }
    return make('Hashing', `Table of size ${size}, hash = key mod ${size}, linear probing. Insert ${join(keys)}. Which slot gets ${keys[4]}?`, at, [keys[4] % size, (at + 1) % size, (at + size - 1) % size]); },
  r => { const g = graph(r, 6), seen = [0];
    for (let i = 0; i < seen.length; i++) for (const y of g.adj[seen[i]]) if (!seen.includes(y)) seen.push(y);
    return seq(r, 'Graphs', `Undirected edges ${g.text}. BFS from A, neighbours in A-Z order?`, seen.map(g.name)); },
  r => { const g = graph(r, 6), seen = []; const go = x => { seen.push(x); g.adj[x].forEach(y => seen.includes(y) || go(y)); }; go(0);
    return seq(r, 'Graphs', `Undirected edges ${g.text}. DFS from A, neighbours in A-Z order?`, seen.map(g.name)); },
  r => { const g = graph(r, 8), d = dist(g.adj), t = d.indexOf(Math.max(...d));
    return make('Graphs', `Undirected edges ${g.text}. Fewest edges from A to ${g.name(t)}?`, d[t]); },
  r => { const n = 4, w = {}; for (const e of ['AB', 'AC', 'BC', 'BD', 'CD']) w[e] = int(r, 1, 20);
    const paths = [['AB', 'BD'], ['AC', 'CD'], ['AB', 'BC', 'CD'], ['AC', 'BC', 'BD']].map(p => sum(p.map(e => w[e])));
    return make('Graphs', `Roads: ${Object.entries(w).map(([e, c]) => `${e}=${c}`).join(', ')}. Cheapest cost from A to D?`, Math.min(...paths), paths, `Dijkstra over ${n} nodes finds ${Math.min(...paths)}.`); },
  r => { const n = int(r, 20, 900), e = int(r, 2, n - 2);
    return make('Graphs', `A forest has ${n} nodes and ${e} edges. How many connected trees?`, n - e, [], 'Every edge in a forest joins two trees into one.'); },
  r => { const n = int(r, 8, 90), e = int(r, n, Math.floor(n * (n - 1) / 4));
    return make('Graphs', `A simple undirected graph has ${n} vertices and ${e} edges. How many more edges make it complete?`, n * (n - 1) / 2 - e, [n * (n - 1) - e, n * n - e, n * (n - 1) / 2], 'A complete graph has n(n-1)/2 edges.'); },
  r => { const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 9), d = int(r, 1, 9), op = one(r, ['+', '-']);
    return make('Stack', `Evaluate the postfix expression: ${a} ${b} ${op} ${c} * ${d} +`, (op === '+' ? a + b : a - b) * c + d, [a + b * c + d, (a + b) * (c + d)]); },
  r => { const cap = 3, keys = Array.from({ length: 9 }, () => one(r, ['A', 'B', 'C', 'D', 'E'])), c = [];
    for (const k of keys) { const i = c.indexOf(k); if (i >= 0) c.splice(i, 1); c.push(k); if (c.length > cap) c.shift(); }
    return seq(r, 'Design', `LRU cache of size ${cap}. Access ${keys.join(' ')}. Contents, oldest to newest?`, c, [keys.slice(-cap), keys.slice(0, cap)]); },
  r => { const lru = r() < 0.5, size = int(r, 3, 4), pages = Array.from({ length: 12 }, () => int(r, 1, 6));
    return make('Operating systems', `${lru ? 'LRU' : 'FIFO'} page replacement, ${size} frames, pages ${join(pages)}. Page faults?`, faults(pages, size, lru), [faults(pages, size, !lru)]); },
  r => { const b = nums(r, 4, 1, 20), sjf = r() < 0.5, order = sjf ? [...b].sort((x, y) => x - y) : b; let t = 0, w = 0; for (const x of order) { w += t; t += x; }
    return make('Operating systems', `All arrive at time 0 with bursts ${b.join(', ')}. Average waiting time with ${sjf ? 'shortest job first' : 'FCFS'}?`, fmt(w / b.length)); },
  r => { const n = int(r, 25, 30), a = int(r, 0, 255), host = int(r, 1, 254), size = 2 ** (32 - n), net = Math.floor(host / size) * size, last = r() < 0.5;
    return make('Networking', `${last ? 'Broadcast' : 'Network'} address of 192.168.${a}.${host}/${n}: what is its last octet?`, last ? net + size - 1 : net, [last ? net : net + size - 1, last ? net + size : net + 1, host], `A /${n} block holds ${size} addresses.`); },
  r => { const perDay = int(r, 20, 9000) * 1e5, q = Math.round(perDay / 86400);
    return make('Estimation', `${perDay / 1e6} million requests a day is about how many per second?`, q, [q * 10, Math.round(q / 10), Math.round(perDay / 3600)], 'Divide by 86,400 seconds.'); },
  r => { const users = int(r, 2, 400), kb = int(r, 2, 90);
    return make('Estimation', `${users} million users each store ${kb} KB. Total storage in GB (1 GB = 1,000,000 KB)?`, users * kb, [users * kb * 10, users * kb / 10, users * kb * 1000]); },
  r => { const hit = int(r, 50, 99), c = int(r, 1, 5), db = int(r, 4, 30) * 5;
    return make('Caching', `Hit rate ${hit}%, cache read ${c} ms, a miss costs ${db} ms in total. Average latency in ms?`, fmt((hit * c + (100 - hit) * db) / 100)); },
  r => { const rps = int(r, 30, 900) * 10, each = int(r, 11, 90) * 10, n = Math.ceil(rps / each);
    return make('Scaling', `Peak ${rps} requests/s, one server handles ${each}/s. Servers needed, plus one spare?`, n + 1); },
  r => { const list = [80, 85, 90, 92, 95, 97, 98, 99, 99.5, 99.9], a = one(r, list), b = one(r, list), c = one(r, list), parallel = r() < 0.5;
    const up = [a, b, c].map(x => x / 100), series = 100 * up[0] * up[1] * up[2], par = 100 * (1 - (1 - up[0]) * (1 - up[1]) * (1 - up[2]));
    return make('Reliability', `Components ${a}%, ${b}% and ${c}% available, in ${parallel ? 'parallel (any one is enough)' : 'series (all are needed)'}. Overall availability %?`, +(parallel ? par : series).toFixed(5), [+(parallel ? series : par).toFixed(5), Math.min(a, b, c), +((a + b + c) / 3).toFixed(5)]); },
  r => { const n = int(r, 3, 21), w = int(r, 1, n), rd = int(r, 1, n), ok = rd + w > n;
    return make('Databases', `${n} replicas, writes wait for ${w}, reads ask ${rd}. Is every read guaranteed to see the latest write?`, ok ? 'Yes, the sets overlap' : 'No, they can miss each other', [ok ? 'No, they can miss each other' : 'Yes, the sets overlap', 'Only with one replica', 'Only for writes'], `R + W = ${rd + w}, N = ${n}. Overlap needs R + W > N.`); },
  r => { const n = int(r, 3, 12), k = int(r, 100, 9999);
    return make('Databases', `Sharding by key mod ${n} (shards 0 to ${n - 1}). Which shard holds key ${k}?`, k % n, [(k + 1) % n, (k + n - 1) % n, Math.floor(k / n) % n]); },
  r => { const cap = int(r, 5, 20), rate = int(r, 1, 5), used = int(r, 2, cap), wait = int(r, 1, 6), now = Math.min(cap, cap - used + rate * wait);
    return make('Scaling', `Token bucket: capacity ${cap}, refills ${rate}/s, starts full. ${used} requests arrive at once, then ${wait} s pass. Tokens now?`, now, [cap, cap - used, rate * wait]); },
  r => { const n = int(r, 3, 9), from = int(r, 1, n), k = int(r, 10, 900);
    return make('Scaling', `Round-robin over servers 1 to ${n}, starting at server ${from}. Which server gets request number ${k}?`, ((from + k - 2) % n) + 1, [((from + k - 1) % n) + 1, ((from + k + n - 3) % n) + 1, ((k - 1) % n) + 1, n]); },
  r => { const a = int(r, 9, 255), b = int(r, 9, 255), op = one(r, ['&', '|', '^']), f = { '&': a & b, '|': a | b, '^': a ^ b };
    return make('Bits', `What is ${a} ${op} ${b}?`, f[op], Object.values(f).filter(v => v !== f[op])); },
  r => { const a = int(r, 17, 1023), base = one(r, [2, 16]), s = a.toString(base).toUpperCase();
    return r() < 0.5 ? make('Bits', `What is ${a} in ${base === 2 ? 'binary' : 'hexadecimal'}?`, s, [a + 1, a - 1, a ^ 4, a + 2].map(x => x.toString(base).toUpperCase()))
      : make('Bits', `What is ${base === 2 ? 'binary' : 'hex'} ${s} in decimal?`, a); },
  r => { const from = int(r, 0, 60), n = from + int(r, 30, 900), step = int(r, 2, 9);
    return make('Code tracing', 'How many times does the loop body run?', Math.ceil((n - from) / step), [], 'Count the start, start + step, … below the limit.', `for (let i = ${from}; i < ${n}; i += ${step}) {}`); },
  r => { const n = int(r, 6, 250), s = int(r, 1, 5), t = int(r, 1, 3);
    let c = 0; for (let i = 0; i < n; i++) for (let j = i + s; j < n; j += t) c++;
    return make('Code tracing', 'What is the final value of c?', c, [n * n, n * (n - 1) / 2, n - s], '', `let c = 0;\nfor (let i = 0; i < ${n}; i++)\n  for (let j = i + ${s}; j < ${n}; j += ${t}) c++;`); },
  r => { const x = int(r, 2, 40), y = int(r, 3, 12), b = int(r, 1, 30);
    return make('Recursion', `What does f(${y}) return?`, x * y + b, [x * y, x * (y - 1) + b, x + y + b], `${b} is returned at the base, then ${x} is added at each of ${y} levels.`, `function f(n) {\n  return n === 0 ? ${b} : ${x} + f(n - 1);\n}`); },
  r => { const g = int(r, 2, 30), a = g * int(r, 2, 20), b = g * int(r, 2, 20), h = (p, q) => (q ? h(q, p % q) : p);
    return make('Maths', `Greatest common divisor of ${a} and ${b}?`, h(a, b)); },
  r => { const n = int(r, 3, 17), e = int(r, 8, 30), m = int(r, 7, 97); let v = 1; for (let i = 0; i < e; i++) v = (v * n) % m;
    return make('Maths', `${n}^${e} mod ${m} = ?`, v); },
  r => { const a = int(r, 12, 99), b = int(r, 12, 99), c = int(r, 10, 99);
    return make('Quick maths', `${a} × ${b} − ${c} = ?`, a * b - c, [a * b + c, a * b - c + 10, a * b - c - 10]); },
  r => { const p = int(r, 2, 95), n = int(r, 3, 90) * 20;
    return make('Aptitude', `${p}% of ${n} = ?`, fmt(p * n / 100)); },
  r => { const v = int(r, 21, 130), h = int(r, 2, 15), more = int(r, 1, 12);
    return make('Aptitude', `A car covers ${v * h} km in ${h} hours. At that speed, how far in ${h + more} hours (km)?`, v * (h + more)); },
  r => { const a = int(r, 4, 90), b = int(r, 4, 90);
    return make('Aptitude', `A finishes a job in ${a} days, B in ${b} days. Working together, how many days (2 decimals)?`, fmt(a * b / (a + b)), [fmt((a + b) / 2), fmt(a * b / (a + b) + 1), a + b]); },
  r => { const h = int(r, 0, 23), m = int(r, 0, 59), add = int(r, 45, 900), show = t => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, t = h * 60 + m + add;
    return make('Logic', `A job starts at ${show(h * 60 + m)} and runs for ${add} minutes. When does it finish (24-hour clock)?`, show(t), [show(t + 60), show(t - 10), show(t + 10)]); },
  r => { const a = int(r, 2, 30), d = int(r, 2, 15), k = int(r, 2, 4), type = int(r, 0, 2);
    const s = Array.from({ length: 6 }, (_, i) => (type === 0 ? a + d * i : type === 1 ? a + d * i * i : a * k ** i + d));
    return make('Logic', `What comes next: ${s.slice(0, 5).join(', ')}, ?`, s[5], [s[4] + (s[4] - s[3]), s[5] + d, s[4] * 2]); },
  r => { const w = Array.from({ length: 5 }, () => String.fromCharCode(65 + int(r, 0, 25))).join(''), k = int(r, 1, 12);
    const shift = n => [...w].map(c => String.fromCharCode((c.charCodeAt(0) - 65 + n) % 26 + 65)).join('');
    return make('Logic', `Each letter moves ${k} step(s) forward in the alphabet (Z wraps to A). ${w} becomes?`, shift(k), [shift(k + 1), shift(k + 25), shift(26 - k)]); },
  r => { const digits = Array.from({ length: int(r, 6, 7) }, () => int(r, 0, 9)).join(''); const set = new Set([digits]);
    while (set.size < 4) { const d = [...digits], i = int(r, 0, d.length - 2); [d[i], d[i + 1]] = [d[i + 1], d[i]]; d[int(r, 0, d.length - 1)] = String(int(r, 0, 9)); set.add(d.join('')); }
    return { type: 'memory', topic: 'Memory', q: 'Which number did you just see?', flash: digits, options: [...set], why: 'Grouping digits in pairs or threes makes them easier to hold.' }; },
];
