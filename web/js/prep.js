// Interview-prep modes: explain the approach, guess the complexity, pick the structure,
// build a system, mock interview and company packs. No DOM.
import { shuffle } from './structures.js';
import { PROBLEMS } from './visual-problems.js';
import { TOPICS } from './fun.js';

// Each approach in the order you would say it to an interviewer.
export const APPROACH = {
  'two-sum': ['Keep a map from value to index', 'For each number, work out what it still needs', 'If that is already in the map, return both indexes', 'Otherwise store this number and move on'],
  stock: ['Track the lowest price seen so far', 'At each day, work out the profit if you sold now', 'Keep the biggest profit', 'Finish after one pass'],
  kadane: ['Keep a running sum and a best sum', 'If the running sum is zero or less, restart at this number', 'Otherwise add this number to it', 'Update the best after every number'],
  product: ['Create the result array', 'Left to right, store the product of everything before each spot', 'Right to left, keep the product of everything after', 'Multiply that into each spot'],
  zeroes: ['Put a write pointer at the start', 'Move a read pointer over the array', 'When it sees a non-zero, swap it to the write spot', 'Then advance the write pointer'],
  water: ['Put one pointer at each end', 'Area is the width times the shorter wall', 'Keep the biggest area seen', 'Move the pointer at the shorter wall inward'],
  rain: ['Find the tallest wall to the left of every bar', 'Find the tallest wall to the right of every bar', 'Water on a bar is the smaller of those minus its height', 'Add the water over all bars'],
  unique: ['Keep a window and the last position of each letter', 'Extend the window one letter at a time', 'On a repeat, move the left edge past the earlier copy', 'Record the longest window'],
  window: ['Add up the first k numbers', 'Slide: add the next number', 'Subtract the number that left the window', 'Keep the largest sum'],
  rotated: ['Look at the middle value', 'Work out which half is sorted', 'Check whether the target lies inside that half', 'Keep that half or the other one, and repeat'],
  bad: ['Search between version 1 and n', 'Test the middle version', 'If it is bad, keep it and everything before', 'If it is good, keep only what comes after'],
  greater: ['Keep a stack of numbers still waiting', 'For each new number, pop every smaller one', 'The new number is the answer for each popped one', 'Push the new number'],
  kth: ['Keep a min-heap', 'Push each number into it', 'When it holds more than k, pop the smallest', 'The top of the heap is the answer'],
  cycle: ['Start slow and fast at the head', 'Move slow one step and fast two', 'If they meet, there is a cycle', 'If fast reaches the end, there is none'],
  merge: ['Create a dummy head', 'Compare the two front nodes', 'Attach the smaller one and advance that list', 'Attach whatever is left over'],
  middle: ['Start slow and fast at the head', 'Move slow one step and fast two', 'Stop when fast reaches the end', 'Return slow'],
  depth: ['An empty tree has depth zero', 'Ask the left subtree for its depth', 'Ask the right subtree for its depth', 'Return one plus the larger'],
  lca: ['Start at the root', 'If both values are smaller, go left', 'If both are bigger, go right', 'Otherwise this node is the answer'],
  islands: ['Scan every cell of the grid', 'On unvisited land, add one to the count', 'Flood fill to mark all land joined to it', 'Continue scanning'],
  oranges: ['Put every rotten orange in a queue', 'Process the queue one minute at a time', 'Rot fresh neighbours and queue them', 'If any stay fresh, report that it is impossible'],
  courses: ['Count the prerequisites of every course', 'Queue the courses that have none', 'Take one and lower the count of those after it', 'Queue any that drop to zero'],
  stairs: ['Define ways(n) as routes to step n', 'You arrive from one or two steps below', 'So ways(n) is ways(n-1) plus ways(n-2)', 'Keep only the last two values'],
  coins: ['Let best[v] be the fewest coins for amount v', 'Start with best[0] as zero', 'For each amount, try every coin that fits', 'Take the smallest best[v - coin] plus one'],
  robber: ['Let best[i] be the most money up to house i', 'Skipping house i gives best[i-1]', 'Robbing it gives its money plus best[i-2]', 'Keep the larger of the two'],
  intervals: ['Sort the intervals by start', 'Take the first as the current block', 'If the next one overlaps, stretch the block', 'Otherwise start a new block'],
};

/* ---------- Guess the complexity ---------- */
// count(n) runs the loop shape so the label can be checked against it.
export const COMPLEXITY = [
  { big: 'O(n)', code: ['for i in 0 .. n - 1:', '  total += a[i]'], count: n => n },
  { big: 'O(n²)', code: ['for i in 0 .. n - 1:', '  for j in 0 .. n - 1:', '    check(i, j)'], count: n => n * n },
  { big: 'O(n²)', code: ['for i in 0 .. n - 1:', '  for j in i + 1 .. n - 1:', '    check(i, j)'], count: n => (n * (n - 1)) / 2 },
  { big: 'O(log n)', code: ['while n > 1:', '  n = n // 2'], count: n => Math.floor(Math.log2(n)) },
  { big: 'O(n log n)', code: ['for i in 0 .. n - 1:', '  j = n', '  while j > 1:', '    j = j // 2'], count: n => n * Math.floor(Math.log2(n)) },
  { big: 'O(1)', code: ['mid = a[n // 2]', 'return mid'], count: () => 1 },
  { big: 'O(n)', code: ['i = 1', 'while i < n:', '  for j in 0 .. i - 1: work()', '  i = i * 2'], count: n => { let c = 0; for (let i = 1; i < n; i *= 2) c += i; return c; } },
  { big: 'O(2ⁿ)', code: ['def f(n):', '  if n == 0: return 1', '  return f(n-1) + f(n-1)'], count: n => 2 ** (n + 1) - 1 },
  { big: 'O(√n)', code: ['i = 1', 'while i * i <= n:', '  i += 1'], count: n => Math.floor(Math.sqrt(n)) },
  { big: 'O(n)', code: ['for i in 0 .. n - 1:', '  for j in 0 .. 9:', '    work()'], count: n => n * 10 },
];
export const BIGS = ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'];
export function bigOptions(answer, r = Math.random) {
  return [answer, ...shuffle(r, BIGS.filter(b => b !== answer)).slice(0, 3)].sort((a, b) => BIGS.indexOf(a) - BIGS.indexOf(b));
}

/* ---------- Which structure ---------- */
export const STRUCTURES = ['Stack', 'Queue', 'Heap', 'Hash map', 'Trie', 'Graph', 'Tree', 'Deque', 'Union-find', 'Linked list'];
export const SITUATIONS = [
  ['The browser Back button', 'Stack', 'The last page visited comes back first.'],
  ['Undo in a text editor', 'Stack', 'The latest change is undone first.'],
  ['Print jobs sent to one printer', 'Queue', 'First come, first served.'],
  ['Food orders waiting in a kitchen', 'Queue', 'Oldest order first.'],
  ['An emergency room: the most serious patient goes next', 'Heap', 'A priority queue gives the highest priority quickly.'],
  ['Always fetching the 10 most viewed videos from a stream', 'Heap', 'A heap of size 10 keeps the top ones.'],
  ['Looking up a user by email instantly', 'Hash map', 'Average O(1) lookup by key.'],
  ['Counting how often each word appears', 'Hash map', 'Word to count.'],
  ['Search box suggestions as you type', 'Trie', 'Words sharing a prefix share a path.'],
  ['Checking a prefix against a dictionary', 'Trie', 'Lookup cost is the length of the prefix.'],
  ['Friend suggestions on a social network', 'Graph', 'People are nodes, friendships are edges.'],
  ['Shortest route between two metro stations', 'Graph', 'BFS or Dijkstra runs on it.'],
  ['Folders inside folders on your laptop', 'Tree', 'Each folder has one parent.'],
  ['Comments with nested replies', 'Tree', 'Each reply hangs under one comment.'],
  ['Maximum of every sliding window in O(n)', 'Deque', 'Add and remove at both ends.'],
  ['Are these two computers already connected, as cables are added?', 'Union-find', 'Merging groups and checking them is nearly O(1).'],
  ['A playlist where you keep removing and inserting around the current song', 'Linked list', 'Insert or delete next to a node in O(1).'],
];
export function situationOptions(answer, r = Math.random) {
  return shuffle(r, [answer, ...shuffle(r, STRUCTURES.filter(s => s !== answer)).slice(0, 3)]);
}

/* ---------- System builder ---------- */
export const PARTS = {
  server: { name: 'Server', icon: '🖥️', cost: 3, about: 'handles 100 requests/s' },
  balancer: { name: 'Load balancer', icon: '⚖️', cost: 2, about: 'needed to use more than one server' },
  cache: { name: 'Cache', icon: '⚡', cost: 3, about: 'answers 80% of reads' },
  replica: { name: 'Read replica', icon: '📚', cost: 4, about: '+100 database reads/s' },
  queue: { name: 'Queue', icon: '📬', cost: 2, about: 'soaks up write spikes' },
  cdn: { name: 'CDN', icon: '🌍', cost: 2, about: 'serves all images and video' },
};
// Traffic in requests per second.
export const SYSTEMS = [
  { name: 'Launch day', reads: 60, writes: 20, files: 0, budget: 3 },
  { name: 'Going viral', reads: 220, writes: 30, files: 0, budget: 14 },
  { name: 'Photo app', reads: 150, writes: 40, files: 300, budget: 13 },
  { name: 'Flash sale', reads: 300, writes: 220, files: 0, budget: 29 },
  { name: 'Big league', reads: 900, writes: 150, files: 500, budget: 50 },
];
export const costOf = built => Object.entries(built).reduce((s, [k, n]) => s + PARTS[k].cost * n, 0);
export function simulate(system, built) {
  const have = k => built[k] || 0;
  const servers = have('balancer') ? have('server') : Math.min(have('server'), 1);
  const app = system.reads + system.writes + (have('cdn') ? 0 : system.files);
  const dbReads = system.reads * (have('cache') ? 0.2 : 1);
  const dbWrites = have('queue') ? Math.min(system.writes, 100) : system.writes;
  const problems = [];
  if (app > servers * 100) problems.push(`Servers overloaded: ${app} requests/s, capacity ${servers * 100}.`);
  if (have('server') > 1 && !have('balancer')) problems.push('Extra servers sit idle without a load balancer.');
  if (dbWrites > 100) problems.push(`Database writes overloaded: ${system.writes}/s, one primary takes 100.`);
  const readRoom = have('replica') * 100 + Math.max(0, 100 - dbWrites);
  if (dbReads > readRoom) problems.push(`Database reads overloaded: ${Math.round(dbReads)}/s, room for ${readRoom}.`);
  if (costOf(built) > system.budget) problems.push('Over budget.');
  return problems;
}

/* ---------- Mock interview and packs ---------- */
export const MOCK_SECONDS = 20 * 60;
// Three questions from three different topics.
export function mockSet(r = Math.random) {
  return shuffle(r, TOPICS).slice(0, 3).map(t => shuffle(r, PROBLEMS.filter(p => p.topic === t))[0]);
}
export function weakTopics(history) {
  const miss = {};
  for (const { topic, ok } of history.flat()) if (!ok) miss[topic] = (miss[topic] || 0) + 1;
  return Object.entries(miss).sort((a, b) => b[1] - a[1]).map(([t]) => t);
}
export const PACKS = [
  ['Service companies', 'Mostly arrays, strings and linked lists', ['two-sum', 'stock', 'zeroes', 'window', 'middle', 'merge', 'cycle', 'stairs']],
  ['Product companies', 'Adds trees, graphs and stacks', ['kadane', 'unique', 'greater', 'kth', 'lca', 'depth', 'islands', 'intervals', 'rotated']],
  ['Big tech', 'Harder graphs, DP and two pointers', ['rain', 'water', 'product', 'oranges', 'courses', 'coins', 'robber', 'rotated', 'bad']],
];
export const byId = id => PROBLEMS.find(p => p.id === id);
