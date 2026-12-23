// Interview-skill drills, pet, cards, plan and notebook logic. No DOM.
// Each card: [question, right answer, wrong answers, hints, code?]
const Q = (q, a, wrong, hints, code) => ({ q, a, wrong, hints, code });

export const DECKS = [
  { id: 'pattern', icon: '🔍', name: 'Pattern Detective', ask: 'Which technique would you reach for?', cards: [
    Q('Longest substring with at most 2 different letters.', 'Sliding window', ['Binary search', 'Backtracking', 'Heap'], ['You want a continuous piece.', 'The piece grows and shrinks.']),
    Q('In a sorted array, find two numbers adding to a target using O(1) memory.', 'Two pointers', ['Hash map', 'DFS', 'Dynamic programming'], ['The array is sorted.', 'Start from both ends.']),
    Q('Find the smallest ship capacity that delivers all parcels in D days.', 'Binary search on the answer', ['Greedy only', 'Stack', 'Trie'], ['If capacity x works, x+1 also works.', 'Search over capacities, not the array.']),
    Q('Count the ways to climb a staircase taking 1, 2 or 3 steps.', 'Dynamic programming', ['Two pointers', 'Union-find', 'Heap'], ['The answer for n uses smaller n.', 'Same subproblems repeat.']),
    Q('Fewest moves for a knight to reach a square.', 'BFS', ['DFS', 'Greedy', 'Sliding window'], ['Every move costs the same.', 'Explore in rings.']),
    Q('Generate every way to arrange 4 letters.', 'Backtracking', ['Binary search', 'Prefix sum', 'Heap'], ['You need all of them.', 'Choose, explore, un-choose.']),
    Q('Answer 10,000 queries for the sum between index l and r.', 'Prefix sum', ['Sliding window', 'Sorting', 'Stack'], ['The array does not change.', 'Precompute running totals.']),
    Q('Keep the median of a stream of numbers.', 'Two heaps', ['One stack', 'Hash map', 'Two pointers'], ['You need the middle, repeatedly.', 'Split into a lower and an upper half.']),
    Q('Days until a warmer temperature, for each day.', 'Monotonic stack', ['Queue', 'Binary search', 'DFS'], ['Each day waits for a later, bigger value.', 'The latest waiting day is resolved first.']),
    Q('Decide whether course prerequisites contain a loop.', 'Topological sort', ['Sliding window', 'Binary search', 'Greedy'], ['Courses are nodes, requirements are arrows.', 'Keep removing nodes with nothing before them.']),
    Q('Merge k sorted lists.', 'Heap', ['Stack', 'Trie', 'Union-find'], ['You repeatedly need the smallest of k heads.', 'A structure that gives the minimum fast.']),
    Q('Find all words from a dictionary inside a letter grid.', 'Trie with DFS', ['Sorting', 'Prefix sum', 'Two pointers'], ['Many words share beginnings.', 'Walk the grid and the word tree together.']),
  ] },
  { id: 'blank', icon: '⌨️', name: 'Fill the Blank', ask: 'Which line completes the code?', cards: [
    Q('Binary search: the target is bigger than a[mid].', 'lo = mid + 1', ['hi = mid - 1', 'lo = mid', 'hi = mid + 1'], ['Throw away the left half.', 'mid was already checked.'], 'if a[mid] < target:\n    ____'),
    Q('Reverse a linked list.', 'curr.next = prev', ['prev.next = curr', 'curr = prev', 'curr.next = next'], ['Flip the arrow.', 'It should point backwards.'], 'next = curr.next\n____\nprev = curr\ncurr = next'),
    Q('BFS on a graph.', 'seen.add(y)', ['seen.add(x)', 'queue.pop()', 'return y'], ['Avoid queuing a node twice.', 'Mark it when you add it.'], 'for y in adj[x]:\n  if y not in seen:\n    ____\n    queue.append(y)'),
    Q('Maximum depth of a tree.', 'return 1 + max(left, right)', ['return left + right', 'return max(left, right)', 'return 1 + left'], ['Count this node too.', 'Take the deeper side.'], 'left = depth(node.left)\nright = depth(node.right)\n____'),
    Q('Sliding window of size k.', 'sum -= a[i - k]', ['sum -= a[i]', 'sum += a[i - k]', 'sum = a[i]'], ['One number leaves.', 'It is k places behind.'], 'sum += a[i]\nif i >= k:\n    ____'),
    Q('Cycle detection.', 'fast = fast.next.next', ['fast = fast.next', 'fast = slow.next', 'fast = head'], ['Fast moves twice as far.'], 'slow = slow.next\n____\nif slow == fast: return True'),
    Q('Climbing stairs.', 'a, b = b, a + b', ['a, b = a + b, b', 'a = b', 'b = a * 2'], ['Keep the last two values.', 'The new one is their sum.'], 'a, b = 1, 1\nfor _ in range(n - 1):\n    ____'),
    Q('Valid brackets.', 'return not stack', ['return True', 'return stack', 'return len(s) % 2 == 0'], ['Unclosed openers are a problem.'], 'for c in s: ...\n____'),
  ] },
  { id: 'edge', icon: '🧪', name: 'Edge Case Hunter', ask: 'Which input breaks this code?', cards: [
    Q('best = 0, then take the max of each element.', '[-4, -2]', ['[1, 2]', '[0, 5]', '[9]'], ['Think about the starting value.', 'What if nothing beats 0?'], 'best = 0\nfor x in a: best = max(best, x)'),
    Q('Return the middle of a sorted array for the median.', '[1, 2, 3, 4]', ['[1, 2, 3]', '[5]', '[2, 2, 2]'], ['Odd and even lengths differ.'], 'return a[len(a) // 2]'),
    Q('Read the first element.', '[]', ['[0]', '[-1]', '[1, 1]'], ['What is the smallest possible input?'], 'return a[0]'),
    Q('Get the second node of a list.', 'A list with one node', ['A list with two nodes', 'A sorted list', 'A list with repeats'], ['Walk past the end.'], 'return head.next.val'),
    Q('Average of the numbers.', '[]', ['[0]', '[1, 2]', '[-3]'], ['Look at the divisor.'], 'return sum(a) / len(a)'),
    Q('Find two different indexes that add to the target.', 'a = [3], target = 6', ['a = [1, 5], target = 6', 'a = [2, 4], target = 6', 'a = [6, 0], target = 6'], ['One element cannot be used twice.'], 'for x in a:\n  if target - x in a: return True'),
    Q('Binary search with lo < hi.', 'Target is the last element', ['Target is the first middle', 'Target is missing', 'Array has two equal halves'], ['Which value never gets checked?'], 'while lo < hi: ...\nreturn -1'),
    Q('Check for a palindrome ignoring nothing.', '"Abba"', ['"abba"', '"aa"', '"x"'], ['Compare letters exactly.', 'Think about case.'], 'return s == s[::-1]'),
  ] },
  { id: 'brute', icon: '🥊', name: 'Brute vs Optimal', ask: 'What is the better approach?', cards: [
    Q('Two Sum by checking every pair: O(n²).', 'Hash map, O(n)', ['Sort and scan all pairs, O(n²)', 'Recursion, O(2ⁿ)', 'Three loops, O(n³)'], ['Remember what you have seen.']),
    Q('Sum of each window of size k, added from scratch: O(nk).', 'Sliding window, O(n)', ['Binary search, O(log n)', 'Sort first, O(n log n)', 'Recursion, O(n²)'], ['Neighbouring windows overlap.']),
    Q('Fibonacci by plain recursion: O(2ⁿ).', 'Memoise, O(n)', ['Deeper recursion', 'Sort the calls', 'Use a queue, O(2ⁿ)'], ['The same calls repeat.']),
    Q('Search a sorted array one by one: O(n).', 'Binary search, O(log n)', ['Hash every element each time', 'Reverse and scan', 'Two loops'], ['Use the order.']),
    Q('Kth largest by fully sorting a huge stream.', 'Min-heap of size k', ['Sort again per item', 'A stack of all items', 'A linked list scan'], ['You only care about k items.']),
    Q('Connectivity checked by a fresh DFS after every new edge.', 'Union-find', ['BFS twice', 'Sort the edges each time', 'Adjacency matrix scan'], ['Keep groups instead of searching.']),
    Q('Subarray sum recomputed for every query.', 'Prefix sums, O(1) per query', ['Sliding window per query', 'Heap per query', 'Recursion'], ['Precompute once.']),
    Q('Prefix search by scanning every word.', 'Trie', ['Stack', 'Queue', 'Min-heap'], ['Share common beginnings.']),
  ] },
  { id: 'limit', icon: '📏', name: 'Constraint Reader', ask: 'What is the slowest complexity that will still pass in about a second?', cards: [
    Q('n ≤ 10', 'O(n!)', ['O(n)', 'O(log n)', 'O(n log n)'], ['Tiny input: even permutations fit.', '10! is about 3.6 million.']),
    Q('n ≤ 20', 'O(2ⁿ)', ['O(n)', 'O(n log n)', 'O(n²)'], ['2²⁰ is about a million.']),
    Q('n ≤ 500', 'O(n³)', ['O(n)', 'O(log n)', 'O(n log n)'], ['500³ is 125 million.']),
    Q('n ≤ 5,000', 'O(n²)', ['O(n)', 'O(n log n)', 'O(log n)'], ['5000² is 25 million.']),
    Q('n ≤ 1,000,000', 'O(n log n)', ['O(1)', 'O(log n)', 'O(√n)'], ['10¹² is far too slow.', 'About 20 million steps is fine.']),
    Q('n ≤ 100,000,000', 'O(n)', ['O(1)', 'O(log n)', 'O(√n)'], ['One pass, barely.']),
    Q('n ≤ 10¹⁸', 'O(log n)', ['O(1) only', 'O(log log n) only', 'O(√(log n)) only'], ['You cannot even visit n items.', 'Halve each step.']),
  ] },
  { id: 'follow', icon: '🔁', name: 'Follow-up Round', ask: 'The interviewer adds a twist. What changes?', cards: [
    Q('Two Sum, but the array is already sorted.', 'Two pointers, O(1) memory', ['A bigger hash map', 'Sort it again', 'Three loops'], ['Order lets you move inward.']),
    Q('Reverse a list, but without a loop.', 'Recursion', ['A second list only', 'Sorting', 'Binary search'], ['Let the call stack remember.']),
    Q('Binary search, but values repeat and you want the first one.', 'On a match, keep searching left', ['Return at once', 'Scan from the start', 'Search right'], ['A match may not be the first.']),
    Q('Max subarray, but also return the subarray.', 'Track the start index of the running sum', ['Sort first', 'Use a heap', 'Run it twice backwards'], ['Note where each restart happens.']),
    Q('Level order, but zigzag.', 'Reverse every second level', ['Use DFS only', 'Sort each level', 'Mirror the tree first and stop'], ['Same BFS, different output.']),
    Q('Top k words, but the stream never ends.', 'Counts plus a min-heap of size k', ['Store and sort everything', 'A stack', 'A queue of all words'], ['Memory is limited.']),
    Q('Number of islands, but land is added one cell at a time.', 'Union-find', ['Rerun DFS every time', 'Sort the cells', 'Binary search'], ['Merge groups as cells arrive.']),
    Q('LRU cache, but get and put must be O(1).', 'Hash map plus doubly linked list', ['Array with a scan', 'Min-heap', 'Two stacks'], ['Find fast and reorder fast.']),
  ] },
];

export const allCards = () => DECKS.flatMap(d => d.cards.map((c, i) => ({ ...c, id: `${d.id}:${i}`, deck: d })));

/* ---------- Notebook: a mistake comes back after 1, 3 and 7 days ---------- */
const GAPS = [1, 3, 7];
export function record(state, topic, ok, id, day) {
  const stats = (state.games.stats ||= {}), notes = (state.games.notes ||= {});
  const s = (stats[topic] ||= { right: 0, wrong: 0 });
  s[ok ? 'right' : 'wrong']++;
  if (!id) return;
  if (!ok) notes[id] = { step: 0, due: day + 1 };
  else if (notes[id] && notes[id].due <= day) {
    const step = notes[id].step + 1;
    if (step >= GAPS.length) delete notes[id]; else notes[id] = { step, due: day + GAPS[step] };
  }
}
export const dueNotes = (state, day) => Object.entries(state.games.notes || {}).filter(([, n]) => n.due <= day).map(([id]) => id);

/* ---------- Rewards ---------- */
export const PETS = [[0, '🥚', 'Egg'], [2, '🐣', 'Hatchling'], [7, '🐥', 'Chick'], [21, '🦉', 'Owl'], [60, '🐉', 'Algo Dragon']];
export const pet = best => PETS.filter(([need]) => best >= need).at(-1);
export const BUILDINGS = ['🏠', '🏡', '🏢', '🏬', '🏫', '🏦', '🏛️', '🏰', '🗼', '🎡'];
export const city = solved => Array.from({ length: Math.floor(solved / 3) }, (_, i) => BUILDINGS[i % BUILDINGS.length]);

/* ---------- 90-day plan ---------- */
export function planFor(day, problems) {
  const d = Math.min(Math.max(day, 1), 90), problem = problems[(d - 1) % problems.length], deck = DECKS[(d - 1) % DECKS.length];
  const tasks = [`Solve "${problem.name}"`, `5 cards of ${deck.name}`, d % 7 === 0 ? 'Take a mock interview' : 'One puzzle in the Algorithm Lab'];
  return { day: d, problem, deck, tasks, phase: d <= 30 ? 'Learn the patterns' : d <= 60 ? 'Practise under time' : 'Mock and revise' };
}

export const HINGLISH = {
  'two-sum': 'Har number ke liye dekho ki (target - number) pehle dikha hai kya. Map me yaad rakho.',
  stock: 'Ab tak ka sabse sasta price yaad rakho, aaj bechne ka profit nikalo.',
  kadane: 'Running sum negative ho jaye to chhod do, naye number se shuru karo.',
  product: 'Left wale sab ka product aur right wale sab ka product, dono multiply karo.',
  zeroes: 'Ek pointer padhta hai, ek likhta hai. Non-zero ko aage le aao.',
  water: 'Chhoti deewar wala pointer hi andar khiskao.',
  rain: 'Paani = min(left ki sabse unchi, right ki sabse unchi) - apni height.',
  unique: 'Letter repeat ho to window ka left side us se aage le jao.',
  window: 'Naya number jodo, purana ghatao.',
  rotated: 'Aadha hissa hamesha sorted hota hai, usi se decide karo.',
  bad: 'Beech wala version test karo, aadha hata do.',
  greater: 'Jinko bada number nahi mila unhe stack me rakho.',
  kth: 'k size ka min-heap rakho, sabse chhota hatate jao.',
  cycle: 'Fast do kadam, slow ek. Loop hai to milenge.',
  merge: 'Dono list ke aage wale me se chhota lo.',
  middle: 'Fast end pe pahunche tab slow beech me hoga.',
  depth: 'Left aur right me se bada depth lo, usme 1 jodo.',
  lca: 'Dono chhote hain to left, dono bade to right, warna yahi answer.',
  islands: 'Naya zameen dikhe to count badhao aur poora island mark karo.',
  oranges: 'Saare kharab santre ek saath queue me, har layer ek minute.',
  courses: 'Jiska koi prerequisite nahi, use pehle karo.',
  stairs: 'Step n pe n-1 se ya n-2 se aa sakte ho, dono jodo.',
  coins: 'Har amount ke liye har coin try karo, sabse kam lo.',
  robber: 'Ghar lootoge to pichla nahi loot sakte. Dono me se bada lo.',
  intervals: 'Start se sort karo, overlap ho to jod do.',
};
