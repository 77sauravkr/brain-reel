// Logic for the fun modes: rush, duel, daily, bug hunt, sorting race, quest and driver. No DOM.
import { int, shuffle, distinct } from './structures.js';
import { KINDS } from './quiz.js';
import { PROBLEMS } from './visual-problems.js';

// Same seed, same questions, on every device.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function quickQuestion(r) {
  for (;;) {
    const q = KINDS[int(r, 0, KINDS.length - 1)](r);
    if (q.options.length === 4) return q;
  }
}
export const points = combo => 10 * Math.min(1 + Math.floor(combo / 3), 4);

export const DUEL_SIZE = 5;
export function duelSet(seed) {
  const r = seeded(seed);
  return Array.from({ length: DUEL_SIZE }, () => quickQuestion(r));
}
export const duelCode = ({ seed, right, secs }) => `${seed.toString(36)}-${right}-${secs}`;
export function readDuel(text) {
  const m = String(text).trim().match(/(?:^|#duel=)([0-9a-z]{1,7})-(\d)-(\d{1,4})$/);
  if (!m || Number(m[2]) > DUEL_SIZE) return null;
  return { seed: parseInt(m[1], 36), right: Number(m[2]), secs: Number(m[3]) };
}
// More right answers wins; time breaks a tie.
export const duelResult = (me, them) => Math.sign(me.right - them.right || them.secs - me.secs);

export const dayNumber = key => Math.floor(Date.parse(`${key}T00:00:00Z`) / 86400000);
export function dailyPuzzle(key) {
  const n = dayNumber(key), problem = PROBLEMS[n % PROBLEMS.length];
  return { problem, item: problem.make(seeded(n)), number: n - dayNumber('2026-12-01') + 1 };
}

export const TOPICS = [...new Set(PROBLEMS.map(p => p.topic))];
export const inTopic = topic => PROBLEMS.filter(p => p.topic === topic);
// A world's boss opens once all its questions are solved.
export const bossOpen = (topic, solved) => inTopic(topic).every(p => solved.includes(p.id));

/* ---------- Bug hunt ---------- */
// Each trace runs the broken code and records what you would see.
const step = (frames, note, items, on = [], extra) => frames.push({ note, pic: { type: 'cells', items: [...items], on, extra } });
export const BUGS = [
  {
    name: 'Find the maximum', input: [-7, -3, -9, -5], bad: 0, fix: 'best = a[0]',
    lines: ['best = 0', 'for x in a:', '  if x > best:', '    best = x', 'return best'],
    want: -3,
    run(a, f) { let best = 0; a.forEach((x, i) => { if (x > best) best = x; step(f, `x = ${x}, best = ${best}`, a, [i]); }); return best; },
  },
  {
    name: 'Sum the array', input: [4, 2, 6, 3], bad: 1, fix: 'for i from 0 to n - 1:',
    lines: ['total = 0', 'for i from 1 to n - 1:', '  total += a[i]', 'return total'],
    want: 15,
    run(a, f) { let total = 0; for (let i = 1; i < a.length; i++) { total += a[i]; step(f, `i = ${i}, total = ${total}`, a, [i]); } return total; },
  },
  {
    name: 'Binary search', input: [3, 8, 12, 20, 31], bad: 1, fix: 'while lo <= hi:', target: 31,
    lines: ['lo = 0, hi = n - 1', 'while lo < hi:', '  mid = (lo + hi) // 2', '  if a[mid] == 31: return mid', '  if a[mid] < 31: lo = mid + 1', '  else: hi = mid - 1', 'return -1'],
    want: 4,
    run(a, f) {
      let lo = 0, hi = a.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        step(f, `lo = ${lo}, hi = ${hi}, checking ${a[mid]}`, a, [mid]);
        if (a[mid] === 31) return mid;
        if (a[mid] < 31) lo = mid + 1; else hi = mid - 1;
      }
      step(f, `lo = ${lo}, hi = ${hi}: the loop stops without looking here`, a, [lo]);
      return -1;
    },
  },
  {
    name: 'Reverse in place', input: [1, 2, 3, 4], bad: 0, fix: 'for i from 0 to n / 2 - 1:',
    lines: ['for i from 0 to n - 1:', '  j = n - 1 - i', '  swap(a[i], a[j])'],
    want: '[4, 3, 2, 1]',
    run(input, f) { const a = [...input]; for (let i = 0; i < a.length; i++) { const j = a.length - 1 - i; [a[i], a[j]] = [a[j], a[i]]; step(f, `swap index ${i} and ${j}`, a, [i, j]); } return `[${a.join(', ')}]`; },
  },
  {
    name: 'Valid brackets', input: ['(', '(', ')'], bad: 3, fix: 'return stack is empty',
    lines: ['for c in s:', '  if c opens: push(c)', '  else if pop() does not match: return false', 'return true'],
    want: 'false',
    run(s, f) { const stack = []; s.forEach((c, i) => { if (c === '(') stack.push(c); else stack.pop(); step(f, `read ${c}`, s, [i], [['stack', [...stack]]]); }); return 'true'; },
  },
  {
    name: 'Two Sum', input: [3, 5, 1, 4], bad: 2, fix: 'check the map first, then add a[i]', target: 6,
    lines: ['for i in 0 .. n - 1:', '  need = 6 - a[i]', '  map[a[i]] = i', '  if need in map: return [map[need], i]'],
    want: '[1, 2]',
    run(a, f) {
      const map = {};
      for (let i = 0; i < a.length; i++) {
        const need = 6 - a[i];
        map[a[i]] = i;
        step(f, `a[${i}] = ${a[i]}, need ${need}${need in map ? ': found' : ''}`, a, [i], [['map', Object.entries(map).map(([k, v]) => `${k}→${v}`)]]);
        if (need in map) return `[${map[need]}, ${i}]`;
      }
      return '[]';
    },
  },
  {
    name: 'Maximum subarray', input: [2, -8, 3, 4], bad: 2, fix: 'run = max(x, run + x)',
    lines: ['run = 0, best = 0', 'for x in a:', '  run = run + x', '  best = max(best, run)', 'return best'],
    want: 7,
    run(a, f) { let run = 0, best = 0; a.forEach((x, i) => { run += x; best = Math.max(best, run); step(f, `x = ${x}, run = ${run}, best = ${best}`, a, [i]); }); return best; },
  },
  {
    name: 'Remove duplicates (sorted)', input: [1, 1, 2, 3, 3], bad: 2, fix: 'if a[i] != a[w - 1]:',
    lines: ['w = 1', 'for i in 1 .. n - 1:', '  if a[i] == a[w - 1]:', '    a[w] = a[i], w += 1', 'return a[0 .. w - 1]'],
    want: '[1, 2, 3]',
    run(input, f) { const a = [...input]; let w = 1; for (let i = 1; i < a.length; i++) { if (a[i] === a[w - 1]) a[w++] = a[i]; step(f, `i = ${i}, kept: ${a.slice(0, w).join(', ')}`, a, [i]); } return `[${a.slice(0, w).join(', ')}]`; },
  },
];
export function trace(bug) {
  const frames = [], got = String(bug.run(bug.input, frames));
  return { frames, got };
}

/* ---------- Sorting race ---------- */
export const SORTS = {
  Bubble(a, snap) {
    for (let end = a.length - 1; end > 0; end--) {
      let swapped = false;
      for (let i = 0; i < end; i++) { snap(i, i + 1); if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; snap(i, i + 1); swapped = true; } }
      if (!swapped) return;
    }
  },
  Insertion(a, snap) {
    for (let i = 1; i < a.length; i++)
      for (let j = i; j > 0; j--) { snap(j - 1, j); if (a[j - 1] <= a[j]) break; [a[j - 1], a[j]] = [a[j], a[j - 1]]; snap(j - 1, j); }
  },
  Selection(a, snap) {
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) { snap(min, j); if (a[j] < a[min]) min = j; }
      if (min !== i) { [a[i], a[min]] = [a[min], a[i]]; snap(i, min); }
    }
  },
  Merge(a, snap) {
    const sort = (lo, hi) => {
      if (hi - lo < 2) return;
      const mid = (lo + hi) >> 1;
      sort(lo, mid); sort(mid, hi);
      const left = a.slice(lo, mid), right = a.slice(mid, hi);
      for (let k = lo, i = 0, j = 0; i < left.length; k++) {
        a[k] = j >= right.length || left[i] <= right[j] ? left[i++] : right[j++];
        snap(k);
      }
    };
    sort(0, a.length);
  },
  Quick(a, snap) {
    const sort = (lo, hi) => {
      if (lo >= hi) return;
      let p = lo;
      for (let i = lo; i < hi; i++) { snap(i, hi); if (a[i] < a[hi]) { [a[i], a[p]] = [a[p], a[i]]; snap(i, p); p++; } }
      [a[p], a[hi]] = [a[hi], a[p]]; snap(p, hi);
      sort(lo, p - 1); sort(p + 1, hi);
    };
    sort(0, a.length - 1);
  },
};
export const RACE_INPUTS = ['random', 'nearly sorted', 'reversed'];
export function raceInput(kind, r, n = 14) {
  const a = distinct(r, n, 2, 40).sort((x, y) => x - y);
  if (kind === 'reversed') return a.reverse();
  if (kind === 'random') return shuffle(r, a);
  const i = int(r, 0, n - 3);
  [a[i], a[i + 2]] = [a[i + 2], a[i]];
  return a;
}
export function sortFrames(name, input) {
  const a = [...input], frames = [{ a: [...a], on: [] }];
  SORTS[name](a, (...on) => frames.push({ a: [...a], on }));
  return frames;
}

/* ---------- Algorithm driver ---------- */
export const WALL = 0, ROAD = 1, MUD = 5;
export function cityMap(level, r = Math.random) {
  const size = level < 3 ? 5 : 6, weighted = level % 2 === 0;
  for (;;) {
    const cells = Array.from({ length: size * size }, () => (r() < 0.2 ? WALL : weighted && r() < 0.3 ? MUD : ROAD));
    cells[0] = cells[size * size - 1] = ROAD;
    const city = { size, cells, weighted };
    if (Number.isFinite(distances(city)[size * size - 1])) return city;
  }
}
export function neighbours({ size, cells }, i) {
  const x = i % size, y = Math.floor(i / size);
  return [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]]
    .filter(([a, b]) => a >= 0 && b >= 0 && a < size && b < size && cells[b * size + a] !== WALL)
    .map(([a, b]) => b * size + a);
}
export function distances(city) {
  const dist = city.cells.map(() => Infinity), seen = new Set();
  dist[0] = 0;
  for (;;) {
    let at = -1;
    dist.forEach((d, i) => { if (!seen.has(i) && d < (dist[at] ?? Infinity)) at = i; });
    if (at < 0) return dist;
    seen.add(at);
    for (const n of neighbours(city, at)) dist[n] = Math.min(dist[n], dist[at] + city.cells[n]);
  }
}
// BFS and Dijkstra both expand any closest cell that is reachable but not yet expanded.
export function nextCells(city, done) {
  const dist = distances(city);
  if (!done.length) return [0];
  const frontier = done.flatMap(i => neighbours(city, i)).filter(i => !done.includes(i));
  const low = Math.min(...frontier.map(i => dist[i]));
  return [...new Set(frontier.filter(i => dist[i] === low))];
}
export function route(city) {
  const dist = distances(city), path = [city.cells.length - 1];
  while (path[0] !== 0) path.unshift(neighbours(city, path[0]).find(n => dist[n] + city.cells[path[0]] === dist[path[0]]));
  return path;
}
