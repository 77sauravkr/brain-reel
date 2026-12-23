// Algo Dungeon. weapons[0] wins.
const e = (id, name, task, weapons, why) => ({ id, name, task, weapons, why });
export const ENEMIES = [
  e('m1', 'Twin Goblin', 'Find the first repeated number. n = 1e6.', ['Hash set', 'Nested loops', 'Binary search', 'Stack'], 'One pass, O(n).'),
  e('m2', 'Sorted Serpent', 'Find x in a sorted array of 1e9.', ['Binary search', 'Linear scan', 'Hash set', 'Heap'], 'About 30 steps.'),
  e('m3', 'Maze Minotaur', 'Shortest path in an unweighted grid.', ['BFS', 'DFS', 'Greedy', 'Sorting'], 'Level by level gives shortest.'),
  e('m4', 'Toll Troll', 'Cheapest route, roads have different positive costs.', ["Dijkstra's", 'BFS', 'DFS', 'Union-Find'], 'Weighted edges need a priority queue.'),
  e('m5', 'Stair Golem', 'Count ways to climb n stairs in 1 or 2 steps.', ['Dynamic programming', 'BFS', 'Heap', 'Two pointers'], 'ways(n) = ways(n-1) + ways(n-2).'),
  e('m6', 'Median Wraith', 'Median of a never-ending stream.', ['Two heaps', 'Sort each time', 'One stack', 'Hash map'], 'Keep low and high halves.'),
  e('m7', 'Island Hydra', 'Count islands in a grid.', ['DFS flood fill', 'Binary search', 'Trie', 'Prefix sum'], 'Each fill sinks one island.'),
  e('m8', 'Echo Bat', 'Next greater element for every position.', ['Monotonic stack', 'Queue', 'Heap of all', 'Binary search'], 'Each item pushed and popped once.'),
  e('m9', 'Word Witch', 'Many words; how many start with "pre"?', ['Trie', 'Hash set', 'Stack', 'Heap'], 'Prefix counts live on trie nodes.'),
  e('m10', 'Window Spider', 'Smallest substring containing all of "abc".', ['Sliding window', 'Dynamic programming', 'BFS', 'Sorting'], 'Expand, then shrink while valid.'),
  e('m11', 'Clan Ogre', 'Edges arrive; detect the first that forms a cycle.', ['Union-Find', 'Topological sort', 'Heap', 'Trie'], 'Both ends already joined means a cycle.'),
  e('m12', 'Schedule Sphinx', 'Build order for packages with dependencies.', ['Topological sort', 'Dijkstra\'s', 'Sliding window', 'Binary search'], 'Dependencies come first.'),
  e('m13', 'Range Reaper', '1e5 queries: how many subarrays sum to K?', ['Prefix sum + hash map', 'Sliding window', 'Sorting', 'BFS'], 'Negatives break windows; prefix counts do not.'),
  e('m14', 'Heap Harpy', 'K-th largest element, data keeps arriving.', ['Min-heap of size K', 'Full sort', 'Queue', 'Trie'], 'The root is the answer.'),
  e('m15', 'Pair Phantom', 'Two numbers summing to K in a sorted array, O(1) memory.', ['Two pointers', 'Hash set', 'DP', 'Heap'], 'Move in from both ends.'),
  e('m16', 'Choice Chimera', 'Generate every subset of 15 items.', ['Backtracking', 'Greedy', 'Binary search', 'Union-Find'], 'Take or skip each item.'),
];
