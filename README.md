# BrainReel

100 brain puzzles a day to open instead of Instagram: DSA, system design, bug hunts, logic and memory.

- **Feed**: 100 questions a day in rounds of 10, for a year and beyond. 90 are generated with computed
  answers (`web/js/gen.js`), 10 are hand-written. Mistakes return after 1, 3, 7 and 21 days.
- **Interview prep**: mock interview, company-type packs, explain-the-approach, Big-O guessing, pick-the-structure and a system builder.
- **Algorithm Lab**: 21 visual puzzles (N-Queens, DP, Dijkstra, A*, AVL, red-black and more) with one-at-a-time hints.
- **Drills and progress**: pattern, blank, edge-case, brute-force, constraint and follow-up cards, voice practice, mistake notebook, 90-day plan.
- **Play**: 60-second rush, friend duels by link, a daily puzzle, bug hunt, sorting race, quest map and an algorithm driver.
- **Games**: 25 step-by-step visual interview questions, plus DSA picture games: quiz, tree traversals, BST, heap, stack, linked list, spanning tree, sorting, binary search, Hanoi, DP paths and BFS.
- **Detective**: find the cause of a production incident from clues. One case a day.
- **Dungeon**: beat each problem with the right algorithm.
- **Robot**: program a robot with loops and a function.

```bash
npm test        # checks every code answer and every robot level
npm run dev     # http://localhost:4173
npm run apk     # needs JAVA_HOME (JDK 21) and ANDROID_HOME
```

Live at https://brain-reel.vercel.app

Add puzzles in `web/content/`; the first option is the correct one.
Bump `CACHE` in `web/sw.js` if you add files to it.
