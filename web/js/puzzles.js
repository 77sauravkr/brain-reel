// Visual algorithm puzzles. No DOM.
// Each puzzle: make(level, r) -> { s: state, ask, view(s), tap(s, key) -> true | 'why not', won(s), next(s) -> the correct key }.
// next() drives the last hint, and the tests solve every puzzle with it.
import { int, shuffle, distinct, insert, height, walk } from './structures.js';

const range = n => Array.from({ length: n }, (_, i) => i);
const L = 'ABCDEFGHI';
const act = (k, label = k) => ({ k: String(k), label: String(label) });
const cell = (k, t = '', cls = '') => ({ k: k === null ? null : String(k), t: String(t), cls });
const board = (cols, cells, more = {}) => ({ type: 'board', cols, cells, ...more });

function queens(level) {
  const n = level < 3 ? 4 : level < 5 ? 5 : 6;
  const attacks = (q, r, c) => q.some((qc, qr) => qc === c || Math.abs(qc - c) === Math.abs(qr - r));
  const solve = q => {
    if (q.length === n) return q;
    for (let c = 0; c < n; c++) if (!attacks(q, q.length, c)) { const found = solve([...q, c]); if (found) return found; }
    return null;
  };
  return {
    s: { q: [] }, ask: `Place ${n} queens, one per row from the top, so none attacks another.`,
    view: s => board(n, range(n * n).map(i => { const r = Math.floor(i / n), c = i % n; return cell(`${r},${c}`, s.q[r] === c ? '👑' : '', (r + c) % 2 ? 'dark' : ''); }), { actions: [act('undo', '↩ Backtrack')] }),
    tap(s, k) {
      if (k === 'undo') { s.q.pop(); return true; }
      const [r, c] = k.split(',').map(Number);
      if (r !== s.q.length) return `Fill row ${s.q.length + 1} next.`;
      if (attacks(s.q, r, c)) return 'A queen already attacks that square.';
      s.q.push(c); return true;
    },
    won: s => s.q.length === n,
    next: s => { const found = solve(s.q); return found ? `${s.q.length},${found[s.q.length]}` : 'undo'; },
  };
}

function sudoku(level, r) {
  const rows = shuffle(r, [0, 1]).concat(shuffle(r, [2, 3])), digits = shuffle(r, [1, 2, 3, 4]);
  const full = rows.flatMap(y => range(4).map(x => digits[(y * 2 + Math.floor(y / 2) + x) % 4]));
  const grid = [...full];
  const fits = (g, i, v) => g.every((w, j) => j === i || w !== v || !(Math.floor(j / 4) === Math.floor(i / 4) || j % 4 === i % 4 || (Math.floor(j / 8) === Math.floor(i / 8) && Math.floor((j % 4) / 2) === Math.floor((i % 4) / 2))));
  const count = g => { const i = g.indexOf(0); if (i < 0) return 1; let n = 0; for (let v = 1; v <= 4; v++) if (fits(g, i, v)) { g[i] = v; n += count(g); g[i] = 0; } return n; };
  let left = Math.min(5 + level, 10);
  for (const i of shuffle(r, range(16))) { if (!left) break; const keep = grid[i]; grid[i] = 0; if (count([...grid]) === 1) left--; else grid[i] = keep; }
  return {
    s: { g: grid, at: null }, ask: 'Fill the grid: 1 to 4 once in every row, column and 2×2 box. Tap a cell, then a number.',
    view: s => board(4, s.g.map((v, i) => cell(`c${i}`, v || '', `${s.at === i ? 'on' : ''} ${(Math.floor(i / 8) + Math.floor((i % 4) / 2)) % 2 ? 'dark' : ''}`)), { actions: [1, 2, 3, 4].map(v => act(v)) }),
    tap(s, k) {
      if (k[0] === 'c') { const i = Number(k.slice(1)); if (s.g[i]) return 'That cell is already filled.'; s.at = i; return true; }
      if (s.at === null) return 'Tap an empty cell first.';
      if (full[s.at] !== Number(k)) return 'That number clashes or leads to a dead end.';
      s.g[s.at] = Number(k); s.at = null; return true;
    },
    won: s => s.g.every(Boolean),
    next: s => {
      if (s.at !== null) return String(full[s.at]);
      const forced = s.g.findIndex((v, i) => !v && [1, 2, 3, 4].filter(d => fits(s.g, i, d)).length === 1);
      return `c${forced >= 0 ? forced : s.g.indexOf(0)}`;
    },
  };
}

function recursion(level, r) {
  const fn = [
    { name: 'sum', code: 'sum(n) = n + sum(n-1); sum(0) = 0', base: n => n === 0, value: (n, below) => n + below, leaf: 0 },
    { name: 'fact', code: 'fact(n) = n × fact(n-1); fact(1) = 1', base: n => n === 1, value: (n, below) => n * below, leaf: 1 },
    { name: 'power', code: 'power(n) = 2 × power(n-1); power(0) = 1', base: n => n === 0, value: (n, below) => 2 * below, leaf: 1 },
  ][(level - 1) % 3];
  const start = int(r, 3, Math.min(4 + Math.floor(level / 3), 6));
  const result = n => (fn.base(n) ? fn.leaf : fn.value(n, result(n - 1)));
  const want = s => (fn.base(s.stack.at(-1)) && s.back === null) || s.back !== null ? String(fn.base(s.stack.at(-1)) ? fn.leaf : fn.value(s.stack.at(-1), s.back)) : 'call';
  return {
    s: { stack: [start], back: null }, ask: `${fn.code}. Run ${fn.name}(${start}): call deeper, or choose what the top frame returns.`,
    view: s => {
      const top = s.stack.at(-1), right = s.stack.length ? (fn.base(top) ? fn.leaf : fn.value(top, s.back ?? result(top - 1))) : 0;
      const choices = [...new Set([right, right + 1, right + top, Math.max(0, right - 1), right * 2 + 1])].slice(0, 4).sort((a, b) => a - b);
      return { type: 'stack', frames: s.stack.map(n => `${fn.name}(${n})`), info: s.back === null ? '' : `The call below returned ${s.back}`, actions: [act('call', '📥 Call deeper'), ...choices.map(v => act(v, `Return ${v}`))] };
    },
    tap(s, k) {
      if (k !== want(s)) return k === 'call' ? 'This is the base case or the answer below is ready: return a value.' : want(s) === 'call' ? 'Not yet: it needs the result of a smaller call first.' : 'Wrong value. Use the formula with what came back.';
      if (k === 'call') s.stack.push(s.stack.at(-1) - 1);
      else { s.back = Number(k); s.stack.pop(); }
      return true;
    },
    won: s => !s.stack.length,
    next: want,
  };
}

function dpTable(level, r) {
  const lcs = level % 2 === 0;
  const a = lcs ? range(3).map(() => 'ABC'[int(r, 0, 2)]) : range(3), b = lcs ? range(4).map(() => 'ABC'[int(r, 0, 2)]) : range(4);
  const rows = a.length + (lcs ? 1 : 0), cols = b.length + (lcs ? 1 : 0), full = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const up = y ? full[(y - 1) * cols + x] : 0, left = x ? full[y * cols + x - 1] : 0;
    full.push(lcs ? (!x || !y ? 0 : a[y - 1] === b[x - 1] ? full[(y - 1) * cols + x - 1] + 1 : Math.max(up, left)) : (!x || !y ? 1 : up + left));
  }
  const given = i => (lcs ? i < cols || i % cols === 0 : i < cols || i % cols === 0);
  const first = range(full.length).filter(i => !given(i));
  return {
    s: { done: 0 },
    ask: lcs ? `Longest common subsequence of "${a.join('')}" (rows) and "${b.join('')}" (columns). Fill the highlighted cell.` : 'Count the paths from the top left, moving only right or down. Fill the highlighted cell.',
    view: s => {
      const at = first[s.done], answer = full[at] ?? 0;
      const header = lcs ? ['', '–', ...b] : [];
      const cells = lcs ? header.map(t => cell(null, t, 'head')) : [];
      range(rows).forEach(y => {
        if (lcs) cells.push(cell(null, y ? a[y - 1] : '–', 'head'));
        range(cols).forEach(x => { const i = y * cols + x, seen = given(i) || first.indexOf(i) < s.done; cells.push(cell(null, seen ? full[i] : i === at ? '?' : '', i === at ? 'on' : '')); });
      });
      const choices = [...new Set([answer, answer + 1, Math.max(0, answer - 1), answer + 2])].sort((x, y) => x - y);
      return board(cols + (lcs ? 1 : 0), cells, { actions: choices.map(v => act(v)) });
    },
    tap(s, k) { if (Number(k) !== full[first[s.done]]) return lcs ? 'Letters equal: diagonal + 1. Otherwise the larger of up and left.' : 'Add the cell above and the cell to the left.'; s.done++; return true; },
    won: s => s.done === first.length,
    next: s => String(full[first[s.done]]),
  };
}

// Shared by the two weighted-graph puzzles.
function metro(level, r) {
  const n = Math.min(4 + level, 7), edges = [];
  const has = (a, b) => edges.some(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
  for (let i = 1; i < n; i++) edges.push({ a: i, b: int(r, 0, i - 1), w: int(r, 1, 9) });
  while (edges.length < n + 2) { const a = int(r, 0, n - 1), b = int(r, 0, n - 1); if (a !== b && !has(a, b)) edges.push({ a, b, w: int(r, 1, 9) }); }
  const dist = done => {
    const d = range(n).map(i => (i ? Infinity : 0));
    for (const x of done) for (const e of edges) { const y = e.a === x ? e.b : e.b === x ? e.a : null; if (y !== null) d[y] = Math.min(d[y], d[x] + e.w); }
    return d;
  };
  const closest = s => { const d = dist(s.done); return range(n).filter(i => !s.done.includes(i)).reduce((a, b) => (d[b] < d[a] ? b : a)); };
  return {
    s: { done: [] }, ask: 'You are Dijkstra starting at station A. Tap the next station to lock in: the unlocked one with the smallest time.',
    view: s => ({ type: 'graph', n, edges, marks: Object.fromEntries(s.done.map(i => [i, 'good-node'])), extra: [['best time so far', dist(s.done).map((d, i) => `${L[i]}:${d === Infinity ? '∞' : d}`)]] }),
    tap(s, k) { const i = Number(k), d = dist(s.done); if (s.done.includes(i)) return 'Already locked.'; if (d[i] !== d[closest(s)]) return 'Another station can be reached sooner.'; s.done.push(i); return true; },
    won: s => s.done.length === n,
    next: s => String(closest(s)),
  };
}

function astar(level, r) {
  const n = level < 3 ? 4 : 5, goal = n * n - 1;
  const around = i => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => [(i % n) + dx, Math.floor(i / n) + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n).map(([x, y]) => y * n + x);
  const h = i => n - 1 - (i % n) + n - 1 - Math.floor(i / n);
  let walls, g;
  const costs = done => { const d = { 0: 0 }; for (const x of done) for (const y of around(x)) if (!walls.has(y)) d[y] = Math.min(d[y] ?? Infinity, d[x] + 1); return d; };
  do {
    walls = new Set(range(n * n).filter(i => i && i !== goal && r() < 0.22));
    g = [0];
    for (const x of g) for (const y of around(x)) if (!walls.has(y) && !g.includes(y)) g.push(y);
  } while (!g.includes(goal));
  const best = done => {
    if (!done.length) return [0];
    const d = costs(done), open = Object.keys(d).map(Number).filter(i => !done.includes(i));
    const low = Math.min(...open.map(i => d[i] + h(i)));
    return open.filter(i => d[i] + h(i) === low);
  };
  return {
    s: { done: [] }, ask: 'You are A*. Tap the open square with the smallest f = steps walked + distance still to 🏁.',
    view: s => { const d = costs(s.done); return board(n, range(n * n).map(i => cell(i, walls.has(i) ? '🧱' : s.done.includes(i) ? '✓' : i in d ? `${d[i] + h(i)}` : i === goal ? '🏁' : '', s.done.includes(i) ? 'good-cell' : i in d ? 'on' : ''))); },
    tap(s, k) { const i = Number(k); if (!best(s.done).includes(i)) return 'Pick the open square with the lowest number.'; s.done.push(i); return true; },
    won: s => s.done.includes(goal),
    next: s => String(best(s.done)[0]),
  };
}

function avl(level, r) {
  const kind = ['right', 'left', 'left-right', 'right-left'][(level - 1) % 4];
  const [a, b, c] = distinct(r, 3).sort((x, y) => x - y);
  const values = { right: [c, b, a], left: [a, b, c], 'left-right': [c, a, b], 'right-left': [a, c, b] }[kind];
  return {
    s: { tree: values.reduce(insert, null) }, ask: `Inserted ${values.join(', ')}. The tree is unbalanced. Which rotation fixes it?`,
    view: s => ({ type: 'tree', tree: s.tree, actions: [act('right', '↻ Right'), act('left', '↺ Left'), act('left-right', 'Left then right'), act('right-left', 'Right then left')] }),
    tap(s, k) { if (k !== kind) return 'That would not balance it. Follow the path from the top to the newest node.'; s.tree = [b, a, c].reduce(insert, null); return true; },
    won: s => height(s.tree) === 2,
    next: () => kind,
  };
}

export function validRedBlack(tree, red) {
  if (red.has(tree.v)) return false;
  const blackHeight = t => {
    if (!t) return 1;
    if (red.has(t.v) && [t.left, t.right].some(c => c && red.has(c.v))) return -1;
    const l = blackHeight(t.left), rgt = blackHeight(t.right);
    return l < 0 || l !== rgt ? -1 : l + (red.has(t.v) ? 0 : 1);
  };
  return blackHeight(tree) > 0;
}
function redBlack(level, r) {
  const v = distinct(r, 7).sort((x, y) => x - y);
  const tree = [v[3], v[1], v[5], v[0], v[2], v[4], v[6]].reduce(insert, null);
  const answer = new Set([[v[1], v[5]], [v[0], v[2], v[4], v[6]]][int(r, 0, 1)]);
  const start = new Set(answer);
  do { start.clear(); answer.forEach(x => start.add(x)); for (const x of shuffle(r, v).slice(0, Math.min(1 + level, 3))) start.has(x) ? start.delete(x) : start.add(x); } while (validRedBlack(tree, start));
  return {
    s: { red: start }, ask: 'Make it a red-black tree. Tap a node to switch its colour. Root black, no red under red, same black count on every path.',
    view: s => ({ type: 'tree', tree, marks: Object.fromEntries(v.map(x => [x, s.red.has(x) ? 'red' : 'black'])) }),
    tap(s, k) { const x = Number(k); s.red.has(x) ? s.red.delete(x) : s.red.add(x); return true; },
    won: s => validRedBlack(tree, s.red),
    next: s => String(v.find(x => s.red.has(x) !== answer.has(x))),
  };
}

function hashing(level, r) {
  const size = 7, keys = distinct(r, Math.min(3 + level, 6), 10, 99);
  const slot = (table, key) => { let i = key % size; while (table[i] !== undefined) i = (i + 1) % size; return i; };
  return {
    s: { table: Array(size), at: 0 }, ask: 'Hash table with linear probing: slot = key % 7. If taken, try the next one. Tap where each key goes.',
    view: s => board(size, range(size).map(i => cell(i, s.table[i] ?? '', '')), { labels: range(size), info: s.at < keys.length ? `Insert ${keys[s.at]}` : 'All placed' }),
    tap(s, k) { const want = slot(s.table, keys[s.at]); if (Number(k) !== want) return 'Start at key % 7, then move right until a slot is free.'; s.table[want] = keys[s.at++]; return true; },
    won: s => s.at === keys.length,
    next: s => String(slot(s.table, keys[s.at])),
  };
}

function bloom(level, r) {
  const h1 = x => x % 10, h2 = x => (x * 3 + 1) % 10;
  const stored = distinct(r, 3, 10, 99), asked = shuffle(r, [stored[0], ...distinct(r, 8, 10, 99).filter(x => !stored.includes(x)).slice(0, 3)]);
  const bits = new Set(stored.flatMap(x => [h1(x), h2(x)]));
  const want = x => (bits.has(h1(x)) && bits.has(h2(x)) ? 'maybe' : 'no');
  return {
    s: { at: 0 }, ask: 'A Bloom filter uses h1 = x % 10 and h2 = (3x + 1) % 10. For each number, can it be in the set?',
    view: s => board(10, range(10).map(i => cell(null, bits.has(i) ? 1 : 0, bits.has(i) ? 'on' : '')), { labels: range(10), info: s.at < asked.length ? `Is ${asked[s.at]} stored?` : 'Done', actions: [act('no', 'Definitely not'), act('maybe', 'Maybe')] }),
    tap(s, k) { if (k !== want(asked[s.at])) return 'Work out both hashes and look at both bits.'; s.at++; return true; },
    won: s => s.at === asked.length,
    next: s => want(asked[s.at]),
  };
}

function knapsack(level, r) {
  const n = Math.min(3 + level, 6), items = range(n).map(i => ({ icon: ['💍', '📷', '💻', '🎸', '⌚', '🏺'][i], w: int(r, 1, 6), v: int(r, 2, 15) }));
  const cap = Math.max(6, Math.floor(items.reduce((s, x) => s + x.w, 0) / 2));
  const total = (set, key) => set.reduce((s, i) => s + items[i][key], 0);
  const sets = range(1 << n).map(m => range(n).filter(i => (m >> i) & 1)).filter(s => total(s, 'w') <= cap);
  const best = sets.reduce((a, b) => (total(b, 'v') > total(a, 'v') ? b : a));
  return {
    s: { pick: [], done: false }, ask: `Your bag holds ${cap} kg. Take the most valuable loot, then press Escape.`,
    view: s => board(3, items.map((x, i) => cell(i, `${x.icon} ₹${x.v} · ${x.w}kg`, s.pick.includes(i) ? 'good-cell wide' : 'wide')), { info: `Weight ${total(s.pick, 'w')}/${cap} · value ₹${total(s.pick, 'v')}`, actions: [act('done', '🏃 Escape')] }),
    tap(s, k) {
      if (k === 'done') { if (total(s.pick, 'v') < total(best, 'v')) return 'A better bag exists.'; s.done = true; return true; }
      const i = Number(k), at = s.pick.indexOf(i);
      if (at >= 0) s.pick.splice(at, 1);
      else if (total(s.pick, 'w') + items[i].w > cap) return 'Too heavy.';
      else s.pick.push(i);
      return true;
    },
    won: s => s.done,
    next: s => String(s.pick.find(i => !best.includes(i)) ?? best.find(i => !s.pick.includes(i)) ?? 'done'),
  };
}

function meetings(level, r) {
  const list = range(Math.min(4 + level, 8)).map(() => { const s = int(r, 9, 17); return [s, s + int(r, 1, 3)]; }).sort((a, b) => a[0] - b[0]);
  const clash = (i, j) => list[i][0] < list[j][1] && list[j][0] < list[i][1];
  const greedy = [];
  for (const i of range(list.length).sort((a, b) => list[a][1] - list[b][1])) if (!greedy.some(j => clash(i, j))) greedy.push(i);
  return {
    s: { pick: [] }, ask: `One room. Book as many meetings as possible: the best is ${greedy.length}. A meeting can start as another ends.`,
    view: s => board(1, list.map(([a, b], i) => cell(i, `${a}:00 – ${b}:00`, s.pick.includes(i) ? 'good-cell wide' : 'wide'))),
    tap(s, k) { const i = Number(k), at = s.pick.indexOf(i); if (at >= 0) s.pick.splice(at, 1); else if (s.pick.some(j => clash(i, j))) return 'It overlaps a meeting you booked.'; else s.pick.push(i); return true; },
    won: s => s.pick.length === greedy.length,
    next: s => String(s.pick.find(i => !greedy.includes(i)) ?? greedy.find(i => !s.pick.includes(i))),
  };
}

function huffman(level, r) {
  const n = Math.min(3 + level, 6), start = distinct(r, n, 1, 30).map((f, i) => ({ t: 'ETAOIN'[i], f }));
  const two = nodes => range(nodes.length).sort((a, b) => nodes[a].f - nodes[b].f).slice(0, 2);
  return {
    s: { nodes: start, pick: null }, ask: 'Huffman coding: merge the two smallest counts until one tree is left. Tap two boxes.',
    view: s => board(3, s.nodes.map((x, i) => cell(i, `${x.t}: ${x.f}`, s.pick === i ? 'on wide' : 'wide'))),
    tap(s, k) {
      const i = Number(k);
      if (s.pick === null) { s.pick = i; return true; }
      if (s.pick === i) { s.pick = null; return true; }
      const [a, b] = two(s.nodes).map(j => s.nodes[j].f), got = [s.nodes[s.pick].f, s.nodes[i].f].sort((x, y) => x - y);
      const first = s.pick;
      s.pick = null;
      if (got[0] !== a || got[1] !== b) return 'Those are not the two smallest.';
      const merged = { t: s.nodes[first].t + s.nodes[i].t, f: a + b };
      s.nodes = [...s.nodes.filter((_, j) => j !== first && j !== i), merged];
      return true;
    },
    won: s => s.nodes.length === 1,
    next: s => { const [a, b] = two(s.nodes); return String(s.pick === a ? b : a === s.pick || s.pick === null ? a : s.pick); },
  };
}

const WORDS = [['ca', ['cat', 'car', 'cart'], ['cup', 'dog']], ['to', ['top', 'toy', 'town'], ['tap', 'ten']], ['be', ['bee', 'bed', 'bell'], ['bat', 'bus']], ['st', ['star', 'stop', 'step'], ['sun', 'sit']]];
function trie(level, r) {
  const [prefix, hits, others] = WORDS[(level - 1) % WORDS.length];
  const all = [...hits, ...others].sort();
  const lines = () => { const out = []; const seen = new Set(); for (const w of all) for (let i = 1; i <= w.length; i++) { const p = w.slice(0, i); if (!seen.has(p)) { seen.add(p); out.push(`${'· '.repeat(i - 1)}${w[i - 1]}${all.includes(p) ? ' ●' : ''}`); } } return out; };
  const letters = shuffle(r, [...new Set(all.join(''))]);
  const left = s => hits.filter(w => !s.found.includes(w));
  return {
    s: { typed: '', found: [] }, ask: `Autocomplete: walk the trie and spell every word that starts with "${prefix}". ● marks the end of a word.`,
    view: s => ({ type: 'code', lines: lines(), info: `Typed: ${s.typed || '∅'} · found: ${s.found.join(', ') || 'none'}`, actions: letters.map(c => act(c)) }),
    tap(s, k) {
      const t = s.typed + k;
      if (!left(s).some(w => w.startsWith(t))) { s.typed = ''; return `No remaining "${prefix}" word starts with "${t}". Back to the root.`; }
      s.typed = t;
      if (left(s).includes(t)) { s.found.push(t); if (!left(s).some(w => w.startsWith(t))) s.typed = ''; }
      return true;
    },
    won: s => !left(s).length,
    next: s => left(s).find(w => w.startsWith(s.typed) && w !== s.typed)?.[s.typed.length] ?? left(s)[0][0],
  };
}

function friends(level, r) {
  const n = Math.min(4 + level, 7), asks = [], edges = [];
  const root = range(n), find = x => (root[x] === x ? x : find(root[x]));
  while (asks.length < n + 1) {
    const a = int(r, 0, n - 1), b = int(r, 0, n - 1);
    if (a === b) continue;
    const joined = find(a) === find(b);
    asks.push({ a, b, want: joined ? 'same' : 'join' });
    if (!joined) root[find(a)] = find(b);
  }
  return {
    s: { at: 0 }, ask: 'Union-find: for each new cable, do you merge two groups, or are they already connected?',
    view: s => ({ type: 'graph', n, edges: asks.slice(0, s.at).filter(x => x.want === 'join').map(({ a, b }) => ({ a, b })), info: s.at < asks.length ? `Cable ${L[asks[s.at].a]} — ${L[asks[s.at].b]}` : 'Done', actions: [act('join', '🔗 Join them'), act('same', '✅ Already connected')] }),
    tap(s, k) { if (k !== asks[s.at].want) return 'Follow the cables: can one reach the other?'; s.at++; return true; },
    won: s => s.at === asks.length,
    next: s => asks[s.at].want,
  };
}

function colouring(level, r) {
  const n = Math.min(4 + level, 8), hidden = range(n).map(i => (i < 3 ? i : int(r, 0, 2))), edges = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (hidden[a] !== hidden[b] && (b === a + 1 || r() < 0.3)) edges.push({ a, b });
  const near = i => edges.flatMap(e => (e.a === i ? [e.b] : e.b === i ? [e.a] : []));
  const solve = c => { const i = range(n).find(x => c[x] === undefined); if (i === undefined) return c; for (let k = 0; k < 3; k++) if (near(i).every(j => c[j] !== k)) { const found = solve({ ...c, [i]: k }); if (found) return found; } return null; };
  return {
    s: { c: {}, pen: 0 }, ask: 'Colour every node with 3 colours so that neighbours differ. Pick a colour, then tap a node.',
    view: s => ({ type: 'graph', n, edges, marks: Object.fromEntries(Object.entries(s.c).map(([i, k]) => [i, `colour${k}`])), info: `Painting ${['red', 'green', 'blue'][s.pen]}`, actions: [act('p0', '🔴'), act('p1', '🟢'), act('p2', '🔵'), act('clear', 'Clear')] }),
    tap(s, k) {
      if (k === 'clear') { s.c = {}; return true; }
      if (k[0] === 'p') { s.pen = Number(k[1]); return true; }
      const i = Number(k);
      if (near(i).some(j => s.c[j] === s.pen)) return 'A neighbour already has that colour.';
      s.c[i] = s.pen; return true;
    },
    won: s => Object.keys(s.c).length === n,
    next: s => {
      const found = solve(s.c);
      if (!found) return 'clear';
      const i = range(n).find(x => s.c[x] === undefined);
      return found[i] === s.pen ? String(i) : `p${found[i]}`;
    },
  };
}

const slideMoves = b => { const z = b.indexOf('0'); return [z - 3, z + 3, z % 3 ? z - 1 : -1, z % 3 < 2 ? z + 1 : -1].filter(i => i >= 0 && i < 9); };
const slide = (b, i) => { const a = [...b]; a[b.indexOf('0')] = a[i]; a[i] = '0'; return a.join(''); };
export function slidePath(from) {
  const goal = '123456780', prev = new Map([[from, null]]), queue = [from];
  for (const b of queue) {
    if (b === goal) break;
    for (const i of slideMoves(b)) { const c = slide(b, i); if (!prev.has(c)) { prev.set(c, [b, i]); queue.push(c); } }
  }
  const path = [];
  for (let b = goal; prev.get(b); b = prev.get(b)[0]) path.unshift(prev.get(b)[1]);
  return path;
}
function sliding(level, r) {
  let b = '123456780', last = '';
  for (let i = 0; i < 3 + level * 2 || b === '123456780'; i++) { const options = slideMoves(b).map(m => slide(b, m)).filter(x => x !== last); last = b; b = options[int(r, 0, options.length - 1)]; }
  return {
    s: { b }, ask: 'Slide tiles into the gap until they read 1 to 8. This is BFS over board states.',
    view: s => board(3, [...s.b].map((v, i) => cell(i, v === '0' ? '' : v, v === '0' ? 'dark' : ''))),
    tap(s, k) { const i = Number(k); if (!slideMoves(s.b).includes(i)) return 'Only a tile next to the gap can move.'; s.b = slide(s.b, i); return true; },
    won: s => s.b === '123456780',
    next: s => String(slidePath(s.b)[0]),
  };
}

const LADDERS = [['cold', 'warm', 'cord card ward warm wore core corm worm word bold'], ['head', 'tail', 'heal teal tell tall tail herd hear'], ['cat', 'dog', 'cot cog dog dot bat bog'], ['lead', 'gold', 'load goad gold lend held']];
const oneApart = (a, b) => a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1;
function ladder(level, r) {
  const [from, to, list] = LADDERS[(level - 1) % LADDERS.length];
  const words = shuffle(r, list.split(' '));
  const steps = () => { const d = { [to]: 0 }, queue = [to]; for (const w of queue) for (const x of [from, ...words]) if (!(x in d) && oneApart(w, x)) { d[x] = d[w] + 1; queue.push(x); } return d; };
  const d = steps();
  return {
    s: { path: [from] }, ask: `Turn "${from}" into "${to}", changing one letter at a time, in as few words as possible.`,
    view: s => board(3, words.map(w => cell(w, w, s.path.includes(w) ? 'good-cell wide' : 'wide')), { info: s.path.join(' → ') }),
    tap(s, k) { const at = s.path.at(-1); if (!oneApart(at, k)) return `"${k}" differs from "${at}" by more or less than one letter.`; if (d[k] !== d[at] - 1) return 'That word does not get you closer by the shortest way.'; s.path.push(k); return true; },
    won: s => s.path.at(-1) === to,
    next: s => words.find(w => oneApart(s.path.at(-1), w) && d[w] === d[s.path.at(-1)] - 1),
  };
}

function frog(level, r) {
  const n = Math.min(6 + level, 10), a = range(n).map(() => int(r, 1, 3));
  const need = a.map(() => 0);
  for (let i = n - 2; i >= 0; i--) need[i] = 1 + Math.min(...range(a[i]).map(k => need[Math.min(n - 1, i + k + 1)]));
  return {
    s: { at: 0 }, ask: `Each stone shows the longest jump from it. Reach the last stone in ${need[0]} jumps.`,
    view: s => board(n > 5 ? 5 : n, a.map((v, i) => cell(i, i === s.at ? `🐸 ${v}` : i === n - 1 ? '🏁' : v, i === s.at ? 'on' : i < s.at ? 'dark' : '')), { labels: range(n) }),
    tap(s, k) { const i = Number(k); if (i <= s.at || i - s.at > a[s.at]) return `From here you can jump ${a[s.at]} at most, forward.`; if (need[i] !== need[s.at] - 1) return 'You can get there, but it costs an extra jump.'; s.at = i; return true; },
    won: s => s.at === n - 1,
    next: s => String(range(n).find(i => i > s.at && i - s.at <= a[s.at] && need[i] === need[s.at] - 1)),
  };
}

function flood(level, r) {
  const n = level < 3 ? 4 : 5, icons = ['🟥', '🟩', '🟦', '🟨'];
  const g = range(n * n).map(() => int(r, 0, level < 2 ? 2 : 3));
  if (g.every(v => v === g[0])) g[g.length - 1] = (g[0] + 1) % 3;
  const region = grid => { const seen = [0]; for (const x of seen) for (const y of [x - n, x + n, x % n ? x - 1 : -1, x % n < n - 1 ? x + 1 : -1]) if (y >= 0 && y < n * n && !seen.includes(y) && grid[y] === grid[0]) seen.push(y); return seen; };
  const paint = (grid, c) => { const out = [...grid]; region(grid).forEach(i => { out[i] = c; }); return out; };
  const greedy = grid => [0, 1, 2, 3].filter(c => c !== grid[0]).reduce((a, c) => (region(paint(grid, c)).length > region(paint(grid, a)).length ? c : a), (grid[0] + 1) % 4);
  let limit = 0;
  for (let x = g; !x.every(v => v === x[0]); x = paint(x, greedy(x))) limit++;
  return {
    s: { g, moves: 0 }, ask: `Flood from the top left until the board is one colour. Try to finish in ${limit} moves.`,
    view: s => board(n, s.g.map(v => cell(null, icons[v])), { info: `Moves ${s.moves} (target ${limit})`, actions: icons.map((c, i) => act(i, c)) }),
    tap(s, k) { if (Number(k) === s.g[0]) return 'That is already the colour of your region.'; s.g = paint(s.g, Number(k)); s.moves++; return true; },
    won: s => s.g.every(v => v === s.g[0]),
    next: s => String(greedy(s.g)),
  };
}

function lru(level, r) {
  const size = level < 3 ? 2 : 3, asks = [];
  while (asks.length < 8) { const x = 'ABCDE'[int(r, 0, size + 1)]; if (x !== asks.at(-1)) asks.push(x); }
  const want = s => (s.shelf.includes(asks[s.at]) ? 'hit' : s.shelf.length < size ? 'add' : s.shelf[0]);
  return {
    s: { shelf: [], at: 0 }, ask: `LRU cache with ${size} slots. For each request: hit, add, or tap the item to throw out (the one unused the longest).`,
    view: s => board(size, range(size).map(i => { const item = [...s.shelf].sort()[i]; return cell(item ?? null, item ?? '·', ''); }), { info: s.at < asks.length ? `Requests: ${asks.map((x, i) => (i === s.at ? `[${x}]` : x)).join(' ')}` : 'Done', actions: [act('hit', '✅ Hit'), act('add', '➕ Add')] }),
    tap(s, k) {
      const item = asks[s.at], right = want(s);
      if (k !== right) return right === 'hit' ? `${item} is already on the shelf.` : right === 'add' ? 'There is a free slot.' : 'Which item was used longest ago? Read the requests backwards.';
      if (right === 'hit') s.shelf.splice(s.shelf.indexOf(item), 1); else if (right !== 'add') s.shelf.shift();
      s.shelf.push(item); s.at++; return true;
    },
    won: s => s.at === asks.length,
    next: want,
  };
}

const P = (id, icon, name, make, hints, hi) => ({ id, icon, name, make, hints, hi });
export const PUZZLES = [
  P('queens', '👑', 'N-Queens', queens, ['This is backtracking: try, and undo when stuck.', 'One queen per row, so only choose the column.', 'Before placing, check the column and both diagonals.', 'If a row has no safe square, press Backtrack and move the queen above.'], 'Ek row me ek queen rakho. Jagah na bache to pichli queen hata ke agla column try karo.'),
  P('sudoku', '🔢', 'Mini Sudoku', sudoku, ['Look for a row, column or box with only one gap.', 'For a cell, cross out numbers already in its row.', 'Then cross out those in its column and its box.', 'If one number is left, it goes there.'], 'Jis cell me sirf ek hi number aa sakta ho, pehle wahi bharo.'),
  P('recursion', '🗼', 'Recursion Tower', recursion, ['A call cannot finish until the call inside it returns.', 'Keep calling until you hit the base case.', 'The base case returns its value directly.', 'Then each frame uses the returned value in the formula, top first.'], 'Pehle neeche tak call karo, base case pe ruko, phir upar aate hue value jodte jao.'),
  P('dp', '🧮', 'DP Table', dpTable, ['Every cell is a smaller version of the question.', 'A cell is built only from cells already filled.', 'Paths: up plus left.', 'LCS: same letters take diagonal plus one, else the larger of up and left.'], 'Bade sawal ka jawab chhote jawabon se banta hai, isliye upar aur left wale cell dekho.'),
  P('metro', '🚇', 'Metro Router', metro, ['Dijkstra always locks the closest unlocked station.', 'Start: only A is known, at time 0.', 'Locking a station can shorten times to its neighbours.', 'Read the "best time" row and take the smallest unlocked one.'], 'Jo station sabse kam time me pahunch sakta hai, usse pakka karo, phir uske padosi update honge.'),
  P('astar', '⭐', 'A* Maze', astar, ['f = g + h.', 'g is how far you have walked.', 'h is the grid distance still left to the flag.', 'Only squares that show a number are open: take the smallest.'], 'A* me chala hua raasta + bacha hua andaza, dono jodke sabse chhota lete hain.'),
  P('avl', '🌲', 'AVL Balancer', avl, ['Balanced means left and right heights differ by at most 1.', 'The middle value must become the root.', 'A straight line needs one rotation, opposite to the lean.', 'A zig-zag needs two rotations.'], 'Beech wali value ko root banana hai. Seedhi line ho to ek rotation, tedhi ho to do.'),
  P('redblack', '🔴', 'Red-Black Painter', redBlack, ['The root is always black.', 'A red node cannot have a red child.', 'Count black nodes on each path to the bottom.', 'All those counts must match.'], 'Root kaala, laal ke neeche laal nahi, aur har raaste me kaale node barabar.'),
  P('hash', '🧺', 'Hash Collision', hashing, ['Divide the key by 7 and keep the remainder.', 'Go to that slot number.', 'If it is full, step one to the right.', 'After slot 6 comes slot 0.'], 'Key ko 7 se divide karo, remainder wale slot pe jao. Bhara ho to agle pe.'),
  P('bloom', '🌸', 'Bloom Filter', bloom, ['Each stored number switched on two bits.', 'Work out h1 and h2 for the new number.', 'If either bit is 0, it was never added.', 'If both are 1 it is only "maybe": others may have set them.'], 'Ek bhi bit 0 hai to pakka nahi hai. Dono 1 hain to shayad hai.'),
  P('knapsack', '🎒', 'Knapsack Heist', knapsack, ['Value alone or weight alone will mislead you.', 'Compare value per kg first.', 'Then check whether swapping one item for two gains more.', 'DP solves it: for each item, take it or skip it.'], 'Har item ke liye do hi option: lo ya chhodo. Value per kg se andaza lagao.'),
  P('meetings', '📅', 'Meeting Rooms', meetings, ['Greedy works here.', 'The meeting that ends earliest leaves the most room.', 'Take it, then drop everything that overlaps.', 'Repeat with what is left.'], 'Jo meeting sabse pehle khatam hoti hai, usse pehle lo.'),
  P('huffman', '🗜️', 'Huffman Zipper', huffman, ['Rare letters get the longest codes.', 'So merge the rarest first.', 'Find the smallest count, then the next smallest.', 'The merged box has their total and joins the others.'], 'Sabse chhote do numbers ko jodo, baar baar, jab tak ek na bache.'),
  P('trie', '🔤', 'Trie Word Hunt', trie, ['A trie stores one letter per level.', 'Words with the same start share a path.', 'Type the prefix first.', 'Then follow each branch below it to a ●.'], 'Pehle prefix type karo, phir uske neeche ki har branch follow karo.'),
  P('friends', '🤝', 'Friend Groups', friends, ['Think in groups, not single cables.', 'Two nodes are connected if any path of cables joins them.', 'If already connected, a new cable makes a loop.', 'Union-find keeps one leader per group.'], 'Agar ek node se dusre tak raasta pehle se hai, to already connected hai.'),
  P('colouring', '🎨', 'Map Colouring', colouring, ['Start with the node that has the most edges.', 'Its neighbours cannot use its colour.', 'A triangle needs all three colours.', 'Stuck? Clear and start elsewhere: that is backtracking.'], 'Sabse zyada connection wale node se shuru karo.'),
  P('sliding', '🧊', 'Sliding Puzzle', sliding, ['Each board is a node; each slide is an edge.', 'BFS finds the fewest slides.', 'Fix the top row first.', 'Then the left column, then the last four.'], 'Pehle upar ki row set karo, phir left column.'),
  P('ladder', '🪜', 'Word Ladder', ladder, ['Each word is a node.', 'Two words are joined if one letter differs.', 'Work backwards from the goal too.', 'BFS gives the shortest chain.'], 'Har step me sirf ek letter badlo, aur target ke paas jao.'),
  P('frog', '🐸', 'Frog Jump', frog, ['The longest jump is not always best.', 'Work back from the flag: which stones reach it directly?', 'Then which stones reach those?', 'Pick the landing stone that lets you go farthest next.'], 'Peeche se socho: kaunse stone se seedha flag tak pahunch sakte ho.'),
  P('flood', '💧', 'Flood Fill', flood, ['Your region is everything connected to the top left in one colour.', 'Each move grows it into touching squares of the new colour.', 'This is BFS or DFS from the corner.', 'A greedy choice: the colour that adds the most squares.'], 'Wahi colour chuno jisse tumhara area sabse zyada bade.'),
  P('lru', '🗄️', 'LRU Cache Shop', lru, ['LRU means least recently used.', 'Using an item makes it the freshest.', 'When full, the stalest one leaves.', 'Read the earlier requests from right to left to find it.'], 'Jo cheez sabse pehle use hui thi aur dobara nahi, wahi nikalo.'),
];
