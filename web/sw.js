// Network first so updates show up; cache so it works offline.
const CACHE = 'brainreel-8';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
  'js/app.js', 'js/core.js', 'js/ui.js', 'js/robot.js', 'js/robot-screen.js',
  'content/cards.js', 'content/cases.js', 'content/enemies.js', 'content/levels.js', 'content/interview.js', 'js/gen.js', 'js/daily.js', 'js/games.js', 'js/games-logic.js', 'js/structures.js', 'js/quiz.js', 'js/draw.js', 'js/dsa-games.js', 'js/visual-problems.js', 'js/visual-screen.js', 'js/fun.js', 'js/fun-screens.js', 'js/prep.js', 'js/prep-screens.js', 'js/puzzles.js', 'js/drills.js', 'js/hints.js', 'js/lab-screens.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
