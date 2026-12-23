# BrainReel

100 brain puzzles a day to open instead of Instagram: DSA, system design, bug hunts, logic and memory.

- **Feed**: 100 questions a day in rounds of 10, for a year and beyond. 90 are generated with computed
  answers (`web/js/gen.js`), 10 are hand-written. Mistakes return after 1, 3, 7 and 21 days.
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
