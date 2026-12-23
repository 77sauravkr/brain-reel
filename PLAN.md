# BrainReel

A swipe feed of small puzzles to open instead of Instagram. Complex task (new app), built directly.

- `web/` static app, no framework, no login, progress in localStorage, offline via service worker
- `web/content/` puzzles (option[0] is the right one; shuffled on screen)
- `web/js/` core (pure logic, tested in Node) and screens
- Modes: Feed (10 cards, then stops), Detective (one case a day), Dungeon (card battle), Robot (command puzzle)
- Extras: streak, XP, mistakes return later, weak-topic stats, share result, sound and vibration,
  light/dark, backup, daily reminder (APK)
- `android/` Capacitor wrapper for the APK
