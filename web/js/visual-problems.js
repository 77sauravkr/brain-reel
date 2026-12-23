// Common interview problems for 1-2 years of experience, in our own words.
// Each make(r) picks fresh numbers, solves them and records one frame per step. No DOM.
import { int, shuffle, distinct, randomTree, height, walk } from './structures.js';

const nums = (r, n, lo, hi) => Array.from({ length: n }, () => int(r, lo, hi));
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sorted = a => [...a].sort((x, y) => x - y);

// Records frames; each frame copies the picture so later changes do not rewrite it.
function recorder(base) {
  const steps = [];
  return { steps, add: (note, more = {}) => steps.push({ note, pic: structuredClone({ ...base, ...more }) }) };
}
// Four distinct choices: the answer, the likely mistakes, then near misses.
function choices(r, answer, wrong) {
  const set = new Set([String(answer)]);
  for (const w of wrong) if (set.size < 4) set.add(String(w));
  for (let d = 1; set.size < 4 && typeof answer === 'number'; d++) { set.add(String(answer + d)); if (set.size < 4) set.add(String(Math.max(0, answer - d))); }
  // List answers: fill any gap with reorderings.
  const inner = String(answer).match(/^\[(.*)\]$/)?.[1].split(', ');
  for (let t = 0; inner && set.size < 4 && t < 50; t++) set.add(`[${shuffle(r, inner).join(', ')}]`);
  return shuffle(r, [...set]);
}
const out = (r, pic, ask, answer, wrong, why, steps) => ({ pic, ask, answer: String(answer), options: choices(r, answer, wrong), why, steps });
const show = a => `[${a.join(', ')}]`;

function twoSum(r) {
  for (;;) {
    const a = distinct(r, 6, 1, 20), i = int(r, 0, 3), j = int(r, i + 1, 5), target = a[i] + a[j];
    const pairs = a.flatMap((x, p) => range(p + 1, 5).filter(q => x + a[q] === target).map(q => [p, q]));
    if (pairs.length !== 1) continue;
    const pic = { type: 'cells', items: a }, rec = recorder(pic), seen = [];
    for (let k = 0; k < a.length; k++) {
      const need = target - a[k], at = a.indexOf(need);
      if (at >= 0 && at < k) { rec.add(`${a[k]} needs ${need}, which is already in the map at index ${at}. Done.`, { on: [at, k], extra: [['map', seen]] }); break; }
      seen.push(`${a[k]}→${k}`);
      rec.add(`${a[k]} needs ${need}. Not seen yet, so remember ${a[k]}.`, { on: [k], extra: [['map', seen]] });
    }
    const fmt = p => `${p[0]} and ${p[1]}`;
    return out(r, pic, `Which two indexes add up to ${target}?`, fmt([i, j]),
      shuffle(r, a.flatMap((_, p) => range(p + 1, 5).map(q => fmt([p, q])))), 'A hash map remembers what you have seen: O(n) instead of O(n²).', rec.steps);
  }
}

function stock(r) {
  const a = nums(r, 7, 1, 30), pic = { type: 'bars', items: a }, rec = recorder(pic);
  let low = 0, best = 0, pair = [0, 0];
  a.forEach((p, i) => {
    if (p < a[low]) low = i;
    if (p - a[low] > best) { best = p - a[low]; pair = [low, i]; }
    rec.add(`Day ${i}: price ${p}. Cheapest so far ${a[low]}. Selling today gives ${p - a[low]}. Best ${best}.`, { on: [i], done: [low] });
  });
  rec.add(`Buy at ${a[pair[0]]}, sell at ${a[pair[1]]}: profit ${best}.`, { done: pair });
  return out(r, pic, 'Buy once, then sell later. What is the biggest profit?', best,
    [Math.max(...a) - Math.min(...a), a.at(-1) - a[0] > 0 ? a.at(-1) - a[0] : best + 2], 'Keep the lowest price so far while you walk once: O(n).', rec.steps);
}

function kadane(r) {
  let a;
  do a = nums(r, 7, -9, 9); while (!a.some(x => x > 0) || !a.some(x => x < 0));
  const pic = { type: 'cells', items: a }, rec = recorder(pic);
  let run = 0, start = 0, best = -Infinity, win = [0, 0];
  a.forEach((x, i) => {
    if (run <= 0) { run = x; start = i; } else run += x;
    if (run > best) { best = run; win = [start, i]; }
    rec.add(`At ${x}: running sum ${run} (from index ${start}). Best ${best}.`, { on: range(start, i), extra: [['best', [best]]] });
  });
  rec.add(`Best subarray sums to ${best}.`, { done: range(...win) });
  const positives = a.filter(x => x > 0).reduce((s, x) => s + x, 0);
  return out(r, pic, 'What is the largest sum of a continuous subarray?', best, [positives, Math.max(...a), best - 1],
    "Kadane: drop the running sum once it is not helping. O(n).", rec.steps);
}

function productExceptSelf(r) {
  const a = nums(r, 4, 1, 5), pic = { type: 'cells', items: a }, rec = recorder(pic), res = [];
  let left = 1, right = 1;
  a.forEach((x, i) => { res[i] = left; rec.add(`Left pass: result[${i}] = product of everything before it = ${left}.`, { on: [i], extra: [['result', res]] }); left *= x; });
  for (let i = a.length - 1; i >= 0; i--) { res[i] *= right; rec.add(`Right pass: multiply by everything after index ${i} (${right}).`, { on: [i], extra: [['result', res]] }); right *= a[i]; }
  const total = a.reduce((p, x) => p * x, 1);
  return out(r, pic, 'Make a new array where each spot is the product of all the OTHER numbers.', show(res),
    [show(a.map(() => total)), show([...res].reverse()), show(res.map((v, i) => v * a[i] + 1)), show(res.map(v => v + 1))],
    'Prefix product times suffix product, no division.', rec.steps);
}

function moveZeroes(r) {
  const a = shuffle(r, [0, 0, ...distinct(r, 4, 1, 9)]), b = [...a], pic = { type: 'cells', items: a }, rec = recorder(pic);
  let w = 0;
  for (let i = 0; i < b.length; i++) {
    if (b[i] !== 0) { [b[w], b[i]] = [b[i], b[w]]; rec.add(`${b[w]} is not zero: swap it into the write spot ${w}.`, { items: b, on: [i], done: range(0, w), tags: { [w]: 'write' } }); w++; }
    else rec.add('Zero: just move the read pointer on.', { items: b, on: [i], tags: { [w]: 'write' } });
  }
  const keep = a.filter(x => x), zero = a.filter(x => !x);
  return out(r, pic, 'Move all zeroes to the end, keeping the other numbers in order.', show([...keep, ...zero]),
    [show([...zero, ...keep]), show([...sorted(keep), ...zero]), show([...keep].reverse().concat(zero)), show([...keep.slice(1), keep[0], ...zero]), show(a)], 'Two pointers: one reads, one writes. In place, O(n).', rec.steps);
}

function water(r) {
  const a = nums(r, 7, 1, 9), pic = { type: 'bars', items: a }, rec = recorder(pic);
  let lo = 0, hi = 6, best = 0, pair = [0, 6];
  while (lo < hi) {
    const area = Math.min(a[lo], a[hi]) * (hi - lo);
    if (area > best) { best = area; pair = [lo, hi]; }
    rec.add(`Width ${hi - lo} × shorter wall ${Math.min(a[lo], a[hi])} = ${area}. Best ${best}. Move the shorter wall inward.`, { on: [lo, hi], tags: { [lo]: 'L', [hi]: 'R' } });
    if (a[lo] < a[hi]) lo++; else hi--;
  }
  rec.add(`The most water is ${best}.`, { done: pair });
  return out(r, pic, 'Pick two walls. What is the most water they can hold?', best, [Math.min(a[0], a[6]) * 6, Math.max(...a) * 2, best - 2],
    'Two pointers: only moving the shorter wall can ever help.', rec.steps);
}

function rain(r) {
  let a, level;
  do {
    a = nums(r, 8, 0, 6);
    level = a.map((h, i) => Math.min(Math.max(...a.slice(0, i + 1)), Math.max(...a.slice(i))) - h);
  } while (level.reduce((s, x) => s + x, 0) < 4);
  const total = level.reduce((s, x) => s + x, 0), pic = { type: 'bars', items: a }, rec = recorder(pic), filled = a.map(() => 0);
  let sum = 0;
  a.forEach((h, i) => {
    filled[i] = level[i]; sum += level[i];
    rec.add(`Bar ${i}: tallest on the left ${Math.max(...a.slice(0, i + 1))}, on the right ${Math.max(...a.slice(i))}. Holds ${level[i]}. Total ${sum}.`, { on: [i], water: filled });
  });
  return out(r, pic, 'It rains on these walls. How many units of water stay trapped?', total, [total + 2, total - 1, total + 4],
    'Water above a bar = min(tallest left, tallest right) − its height.', rec.steps);
}

function longestUnique(r) {
  const s = Array.from({ length: 8 }, () => 'abcde'[int(r, 0, 4)]), pic = { type: 'cells', items: s }, rec = recorder(pic);
  let start = 0, best = 0, win = [0, 0];
  const last = {};
  s.forEach((c, i) => {
    if (last[c] >= start) start = last[c] + 1;
    last[c] = i;
    if (i - start + 1 > best) { best = i - start + 1; win = [start, i]; }
    rec.add(`Read '${c}'. Window is "${s.slice(start, i + 1).join('')}" (length ${i - start + 1}). Best ${best}.`, { on: range(start, i) });
  });
  rec.add(`Longest window without repeats: ${best}.`, { done: range(...win) });
  return out(r, pic, 'Length of the longest substring with no repeated letter?', best, [new Set(s).size + 1, best - 1, best + 1],
    'Sliding window: when a letter repeats, jump the left edge past it.', rec.steps);
}

function windowSum(r) {
  const a = nums(r, 7, 1, 9), k = 3, pic = { type: 'cells', items: a }, rec = recorder(pic);
  let sum = 0, best = 0, end = 2;
  a.forEach((x, i) => {
    sum += x - (i >= k ? a[i - k] : 0);
    if (i < k - 1) return;
    if (sum > best) { best = sum; end = i; }
    rec.add(`Window sum ${sum}${i >= k ? ` (added ${x}, removed ${a[i - k]})` : ''}. Best ${best}.`, { on: range(i - k + 1, i) });
  });
  rec.add(`Largest window sum is ${best}.`, { done: range(end - k + 1, end) });
  const top3 = sorted(a).slice(-3).reduce((s, x) => s + x, 0);
  return out(r, pic, `Largest sum of ${k} numbers that sit next to each other?`, best, [top3, best - 1, best - 2],
    'Slide the window: add one, remove one. O(n), not O(n·k).', rec.steps);
}

function rotatedSearch(r) {
  const base = sorted(distinct(r, 8, 1, 60)), shift = int(r, 2, 6), a = [...base.slice(shift), ...base.slice(0, shift)];
  const at = int(r, 0, 7), target = a[at], pic = { type: 'cells', items: a }, rec = recorder(pic);
  let lo = 0, hi = 7, checks = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, off = range(0, 7).filter(i => i < lo || i > hi);
    checks++;
    if (a[mid] === target) { rec.add(`Middle is ${a[mid]}: found at index ${mid}.`, { done: [mid], off }); break; }
    const leftSorted = a[lo] <= a[mid];
    const goLeft = leftSorted ? target >= a[lo] && target < a[mid] : !(target > a[mid] && target <= a[hi]);
    rec.add(`Middle is ${a[mid]}. The ${leftSorted ? 'left' : 'right'} half is sorted, so ${target} must be on the ${goLeft ? 'left' : 'right'}.`, { on: [mid], off, tags: { [lo]: 'lo', [hi]: 'hi' } });
    if (goLeft) hi = mid - 1; else lo = mid + 1;
  }
  return out(r, pic, `This sorted array was rotated. With binary search, how many middle values are checked to find ${target}?`, checks, [at + 1, checks + 1, checks - 1 || 5, 8],
    'One half around the middle is always sorted; use it to decide. O(log n).', rec.steps);
}

function firstBad(r) {
  const n = 12, bad = int(r, 2, 11), items = range(1, n), pic = { type: 'cells', items }, rec = recorder(pic);
  let lo = 1, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1, isBad = mid >= bad;
    rec.add(`Test version ${mid}: ${isBad ? 'bad, so the first bad one is here or earlier' : 'good, so look later'}.`, { on: [mid - 1], off: range(0, n - 1).filter(i => i < lo - 1 || i > hi - 1) });
    if (isBad) hi = mid; else lo = mid + 1;
  }
  rec.add(`First bad version is ${lo}.`, { done: [lo - 1] });
  const tests = rec.steps.length - 1;
  return out(r, pic, `Versions 1-${n}. From version ${bad} on, every build is broken. How many versions does binary search test to find that out?`, tests, [bad, n, tests + 2],
    'Test the middle: each test removes half. O(log n).', rec.steps);
}

function nextGreater(r) {
  const a = distinct(r, 6, 1, 30), res = a.map(() => -1), pic = { type: 'cells', items: a }, rec = recorder(pic), stack = [];
  a.forEach((x, i) => {
    while (stack.length && a[stack.at(-1)] < x) { const j = stack.pop(); res[j] = x; rec.add(`${x} beats ${a[j]}: pop it, its answer is ${x}.`, { on: [i], done: [j], extra: [['stack', stack.map(k => a[k])], ['answer', res]] }); }
    stack.push(i);
    rec.add(`Push ${x}: it waits for a bigger number.`, { on: [i], extra: [['stack', stack.map(k => a[k])], ['answer', res]] });
  });
  return out(r, pic, 'For every number, find the next bigger number to its right (-1 if none).', show(res),
    [show(a.map((x, i) => a[i + 1] > x ? a[i + 1] : -1)), show(a.map((x, i) => { const m = Math.max(-1, ...a.slice(i + 1)); return m > x ? m : -1; })), show([...res].reverse()), show(res.map(v => v < 0 ? v : v + 1))],
    'A stack of numbers still waiting. Each is pushed and popped once: O(n).', rec.steps);
}

function cycle(r) {
  const items = distinct(r, 7), back = int(r, 1, 4), pic = { type: 'cells', items, linked: `↩ back to ${items[back]}` }, rec = recorder(pic);
  const next = i => (i === 6 ? back : i + 1);
  let slow = 0, fast = 0;
  do {
    slow = next(slow); fast = next(next(fast));
    rec.add(`Slow moves 1 step to ${items[slow]}, fast moves 2 steps to ${items[fast]}.`, { on: [slow], done: [fast], tags: slow === fast ? { [slow]: 'both' } : { [slow]: 'slow', [fast]: 'fast' } });
  } while (slow !== fast);
  rec.add(`They meet at ${items[slow]}, so there is a cycle.`, { done: [slow] });
  return out(r, pic, 'Slow takes 1 step, fast takes 2. At which node do they first meet?', items[slow], [items[back], items[6], ...shuffle(r, items)],
    "Floyd: in a loop the fast pointer must catch the slow one. O(1) memory.", rec.steps);
}

function mergeLists(r) {
  const all = distinct(r, 8, 1, 40), x = sorted(all.slice(0, 4)), y = sorted(all.slice(4)), res = [];
  const pic = { type: 'cells', items: x, linked: '∅', extra: [['list B', y]] }, rec = recorder(pic);
  for (let i = 0, j = 0; i < 4 || j < 4;) {
    const takeA = j >= 4 || (i < 4 && x[i] < y[j]);
    const v = takeA ? x[i++] : y[j++];
    res.push(v);
    rec.add(`Take ${v} from list ${takeA ? 'A' : 'B'}.`, { off: range(0, i - 1), extra: [['list B', y.slice(j)], ['merged', res]] });
  }
  return out(r, pic, 'Two sorted linked lists, A on top and B below. After merging, what is the 4th node?', res[3], [x[3], y[3], res[4], res[2]],
    'Always take the smaller head. O(n + m).', rec.steps);
}

function middle(r) {
  const n = int(r, 5, 8), items = distinct(r, n), pic = { type: 'cells', items, linked: '∅' }, rec = recorder(pic);
  let slow = 0, fast = 0;
  while (fast < n && fast + 1 < n) { slow++; fast += 2; rec.add(`Slow at ${items[slow]}, fast ${fast < n ? `at ${items[fast]}` : 'fell off the end'}.`, { on: [slow], tags: fast < n ? { [slow]: 'slow', [fast]: 'fast' } : { [slow]: 'slow' } }); }
  rec.add(`Middle node is ${items[slow]}.`, { done: [slow] });
  return out(r, pic, 'Return the middle node (the second one if there are two).', items[slow], [items[slow - 1], items[slow + 1], items[n - 1]],
    'When fast reaches the end, slow is halfway.', rec.steps);
}

function maxDepth(r) {
  const tree = randomTree(r, int(r, 5, 8)), pic = { type: 'tree', tree }, rec = recorder(pic), done = [];
  const go = t => {
    if (!t) return 0;
    const a = go(t.left), b = go(t.right), d = 1 + Math.max(a, b);
    done.push(t.v);
    rec.add(`Node ${t.v}: left depth ${a}, right depth ${b}, so it is ${d}.`, { on: [t.v], done });
    return d;
  };
  const d = go(tree);
  return out(r, pic, 'What is the maximum depth of this tree (count nodes)?', d, [d - 1, d + 1, walk(tree, 'inorder').length],
    'depth = 1 + max(left, right). Recursion answers it in O(n).', rec.steps);
}

function lca(r) {
  const tree = randomTree(r, 8), values = walk(tree, 'inorder');
  let p, q, at, path;
  do {
    [p, q] = sorted(shuffle(r, values).slice(0, 2));
    path = [];
    for (at = tree; ; at = q < at.v ? at.left : at.right) { path.push(at.v); if (!(q < at.v || p > at.v)) break; }
  } while (path.length < 2);
  const pic = { type: 'tree', tree, done: [p, q] }, rec = recorder(pic);
  path.forEach((v, i) => rec.add(i === path.length - 1 ? `${p} and ${q} split at ${v} (or one of them is it). That is the answer.` : `Both are ${q < v ? 'smaller' : 'bigger'} than ${v}, go ${q < v ? 'left' : 'right'}.`, { on: [v] }));
  return out(r, pic, `Lowest common ancestor of ${p} and ${q} in this BST?`, at.v, [tree.v, p, q, ...shuffle(r, values)],
    'In a BST, the first node between the two values is the ancestor.', rec.steps);
}

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function islandsOf(grid) {
  const seen = new Set(), found = [];
  grid.forEach((row, y) => row.forEach((v, x) => {
    if (!v || seen.has(`${y},${x}`)) return;
    const part = [], queue = [[y, x]];
    seen.add(`${y},${x}`);
    for (const [a, b] of queue) {
      part.push(`${a},${b}`);
      for (const [dy, dx] of DIRS) if (grid[a + dy]?.[b + dx] && !seen.has(`${a + dy},${b + dx}`)) { seen.add(`${a + dy},${b + dx}`); queue.push([a + dy, b + dx]); }
    }
    found.push(part);
  }));
  return found;
}
function islands(r) {
  let grid, parts;
  do { grid = range(1, 5).map(() => range(1, 5).map(() => (r() < 0.42 ? 1 : 0))); parts = islandsOf(grid); } while (parts.length < 2 || parts.length > 6);
  const pic = { type: 'grid', rows: grid.map(row => row.map(v => (v ? '🟩' : '🌊'))) }, rec = recorder(pic), done = [];
  parts.forEach((part, i) => { rec.add(`New land found: island ${i + 1}. Flood fill marks all of it.`, { on: part, done }); done.push(...part); });
  rec.add(`${parts.length} islands.`, { done });
  return out(r, pic, 'How many islands? Land connects up, down, left and right only.', parts.length, [parts.length + 1, parts.length - 1, grid.flat().filter(Boolean).length],
    'BFS or DFS from every unvisited land cell. O(rows × cols).', rec.steps);
}

function oranges(r) {
  for (;;) {
    const g = range(1, 4).map(() => range(1, 4).map(() => (r() < 0.2 ? 0 : 1)));
    g[int(r, 0, 3)][int(r, 0, 3)] = 2;
    const icons = () => g.map(row => row.map(v => ['', '🍊', '🤢'][v]));
    const pic = { type: 'grid', rows: icons() }, rec = recorder(pic);
    let minutes = 0;
    for (;;) {
      const turn = [];
      g.forEach((row, y) => row.forEach((v, x) => { if (v === 1 && DIRS.some(([dy, dx]) => g[y + dy]?.[x + dx] === 2)) turn.push([y, x]); }));
      if (!turn.length) break;
      turn.forEach(([y, x]) => { g[y][x] = 2; });
      rec.add(`Minute ${++minutes}: ${turn.length} more turn rotten.`, { rows: icons(), on: turn.map(String) });
    }
    if (g.flat().includes(1) || minutes < 2) continue;
    return out(r, pic, 'Each minute a rotten orange spoils its 4 neighbours. Minutes until all are rotten?', minutes, [minutes - 1, minutes + 1, minutes + 2],
      'Multi-source BFS: each BFS layer is one minute.', rec.steps);
  }
}

function courses(r) {
  const n = 5, names = 'ABCDE', order = shuffle(r, range(0, 4));
  const edges = range(1, 4).map(i => ({ a: order[int(r, 0, i - 1)], b: order[i] }));
  for (let k = 0; k < 2; k++) { const i = int(r, 0, 3), j = int(r, i + 1, 4); if (!edges.some(e => e.a === order[i] && e.b === order[j])) edges.push({ a: order[i], b: order[j] }); }
  const pic = { type: 'graph', n, edges, directed: true }, rec = recorder(pic), taken = [];
  while (taken.length < n) {
    const next = range(0, 4).find(i => !taken.includes(i) && edges.every(e => e.b !== i || taken.includes(e.a)));
    taken.push(next);
    rec.add(`${names[next]} has no unfinished prerequisite: take it.`, { on: [next], done: taken, extra: [['order', taken.map(i => names[i])]] });
  }
  const word = o => o.map(i => names[i]).join(' ');
  const valid = o => edges.every(e => o.indexOf(e.a) < o.indexOf(e.b));
  const wrong = [word([...taken].reverse())];
  while (wrong.length < 8) { const o = shuffle(r, range(0, 4)); if (!valid(o)) wrong.push(word(o)); }
  return out(r, pic, 'An arrow X→Y means finish X before Y. Which course order works?', word(taken), wrong,
    'Topological sort: keep taking a course with nothing left before it.', rec.steps);
}

function stairs(r) {
  const n = int(r, 4, 8), ways = [1, 1], pic = { type: 'cells', items: range(0, n), extra: [['ways', ways]] }, rec = recorder(pic);
  for (let i = 2; i <= n; i++) { ways.push(ways[i - 1] + ways[i - 2]); rec.add(`Step ${i}: from step ${i - 1} (${ways[i - 1]}) or step ${i - 2} (${ways[i - 2]}) = ${ways[i]} ways.`, { on: [i], done: [i - 1, i - 2], extra: [['ways', ways]] }); }
  return out(r, { type: 'cells', items: range(0, n) }, `You climb 1 or 2 steps at a time. How many ways to reach step ${n}?`, ways[n], [2 * n, ways[n - 1], ways[n] + ways[n - 1]],
    'ways(n) = ways(n-1) + ways(n-2): the first DP to learn.', rec.steps);
}

function coins(r) {
  const [set, amount] = [[[1, 3, 4], 6], [[1, 5, 6], 10], [[1, 4, 5], 8], [[1, 3, 4], 10], [[1, 5, 7], 10]][int(r, 0, 4)];
  const pic = { type: 'cells', items: set }, rec = recorder({ type: 'cells', items: range(0, amount) }), best = [0];
  for (let v = 1; v <= amount; v++) {
    const use = set.filter(c => c <= v).reduce((a, c) => (best[v - c] < best[v - a] ? c : a));
    best[v] = best[v - use] + 1;
    rec.add(`Amount ${v}: best is coin ${use} plus the answer for ${v - use}, so ${best[v]} coin(s).`, { on: [v], done: [v - use], extra: [['coins needed', best]] });
  }
  let left = amount, greedy = 0;
  for (const c of [...set].reverse()) while (left >= c) { left -= c; greedy++; }
  return out(r, pic, `With these coins (use any number of times), fewest coins to make ${amount}?`, best[amount], [greedy, best[amount] + 1, best[amount] - 1 || 5],
    'Greedy (biggest coin first) can be wrong; DP tries every last coin.', rec.steps);
}

function robber(r) {
  const a = nums(r, 6, 1, 20), pic = { type: 'cells', items: a }, rec = recorder(pic), best = [];
  a.forEach((x, i) => {
    const skip = best[i - 1] ?? 0, take = x + (best[i - 2] ?? 0);
    best[i] = Math.max(skip, take);
    rec.add(`House ${i}: rob it (${take}) or skip it (${skip}). Keep ${best[i]}.`, { on: [i], extra: [['best', best]] });
  });
  const alt = k => a.filter((_, i) => i % 2 === k).reduce((s, x) => s + x, 0);
  return out(r, pic, 'Rob houses for the most money, never two that are next to each other.', best.at(-1), [Math.max(alt(0), alt(1)), alt(0), alt(1), best.at(-1) - 2],
    'best[i] = max(best[i-1], money[i] + best[i-2]).', rec.steps);
}

function kthLargest(r) {
  const a = distinct(r, 7, 1, 50), k = 3, pic = { type: 'cells', items: a }, rec = recorder(pic);
  let heap = [];
  a.forEach((x, i) => {
    heap = sorted([...heap, x]);
    const dropped = heap.length > k ? heap.shift() : null;
    rec.add(`Add ${x}${dropped === null ? '' : `, then drop the smallest (${dropped})`}. The min-heap keeps the top ${k}.`, { on: [i], extra: [['heap (min first)', heap]] });
  });
  const s = sorted(a);
  return out(r, pic, `What is the ${k}rd largest number?`, s.at(-k), [a[k - 1], s[k - 1], s.at(-k - 1), s.at(-k + 1)],
    'A min-heap of size k: O(n log k), better than sorting everything.', rec.steps);
}

function intervals(r) {
  let list, merged;
  do {
    list = range(1, 5).map(() => { const s = int(r, 1, 16); return [s, s + int(r, 1, 4)]; }).sort((a, b) => a[0] - b[0]);
    merged = [];
    for (const [s, e] of list) { if (merged.length && s <= merged.at(-1)[1]) merged.at(-1)[1] = Math.max(merged.at(-1)[1], e); else merged.push([s, e]); }
  } while (merged.length < 2 || merged.length > 4);
  const word = l => l.map(([s, e]) => `${s}-${e}`).join(', ');
  const pic = { type: 'spans', spans: list }, rec = recorder(pic), res = [];
  list.forEach(([s, e], i) => {
    const overlap = res.length && s <= res.at(-1)[1];
    if (overlap) res.at(-1)[1] = Math.max(res.at(-1)[1], e); else res.push([s, e]);
    rec.add(overlap ? `${s}-${e} overlaps the last block: stretch it.` : `${s}-${e} starts after the last block ends: new block.`, { on: [i], extra: [['merged', res.map(x => x.join('-'))]] });
  });
  return out(r, pic, 'Merge all overlapping meetings. What is left?', word(merged),
    [word([[list[0][0], Math.max(...list.map(x => x[1]))]]), word(list), word(merged.slice(1)), word(merged.map(([s, e]) => [s, e + 1]))],
    'Sort by start, then extend or start a new block. O(n log n).', rec.steps);
}

export const PROBLEMS = [
  ['Arrays & hashing', 'two-sum', 'Two Sum', twoSum], ['Arrays & hashing', 'stock', 'Buy and Sell Stock', stock],
  ['Arrays & hashing', 'kadane', 'Maximum Subarray', kadane], ['Arrays & hashing', 'product', 'Product Except Self', productExceptSelf],
  ['Two pointers & window', 'zeroes', 'Move Zeroes', moveZeroes], ['Two pointers & window', 'water', 'Most Water', water],
  ['Two pointers & window', 'rain', 'Trapping Rain Water', rain], ['Two pointers & window', 'unique', 'Longest Unique Substring', longestUnique],
  ['Two pointers & window', 'window', 'Max Window Sum', windowSum],
  ['Binary search', 'rotated', 'Rotated Array Search', rotatedSearch], ['Binary search', 'bad', 'First Bad Version', firstBad],
  ['Stack & heap', 'greater', 'Next Greater Element', nextGreater], ['Stack & heap', 'kth', 'Kth Largest', kthLargest],
  ['Linked list', 'cycle', 'Detect a Cycle', cycle], ['Linked list', 'merge', 'Merge Two Sorted Lists', mergeLists], ['Linked list', 'middle', 'Middle of the List', middle],
  ['Trees', 'depth', 'Maximum Depth', maxDepth], ['Trees', 'lca', 'Lowest Common Ancestor', lca],
  ['Graphs', 'islands', 'Number of Islands', islands], ['Graphs', 'oranges', 'Rotting Oranges', oranges], ['Graphs', 'courses', 'Course Schedule', courses],
  ['Dynamic programming', 'stairs', 'Climbing Stairs', stairs], ['Dynamic programming', 'coins', 'Coin Change', coins], ['Dynamic programming', 'robber', 'House Robber', robber],
  ['Intervals', 'intervals', 'Merge Intervals', intervals],
].map(([topic, id, name, make]) => ({ topic, id, name, make }));
