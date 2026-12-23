// Pure game logic: no DOM, so Node can test it.
export const DAY = 86400000;
const WAIT = [1, 3, 7, 21]; // days before a card comes back, by how often it was since answered right

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayNumber = key => Math.floor(Date.parse(key + 'T00:00:00Z') / DAY);

export const fresh = () => ({ xp: 0, streak: 0, best: 0, lastDay: '', day: null, start: '', review: {}, topics: {}, cases: {}, levels: {}, dungeonBest: 0, games: {}, sound: true, remind: '' });

export function shuffle(list, rng = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function touchStreak(s, today) {
  if (s.lastDay === today) return s;
  s.streak = s.lastDay && dayNumber(today) - dayNumber(s.lastDay) === 1 ? s.streak + 1 : 1;
  s.best = Math.max(s.best, s.streak);
  s.lastDay = today;
  return s;
}
export const liveStreak = (s, today) => (s.lastDay && dayNumber(today) - dayNumber(s.lastDay) <= 1 ? s.streak : 0);

export function answer(s, card, right, today) {
  touchStreak(s, today);
  const t = (s.topics[card.topic] ||= [0, 0]);
  t[0] += right ? 1 : 0;
  t[1] += 1;
  const r = s.review[card.id];
  if (!right) s.review[card.id] = { step: 0, due: dayNumber(today) + WAIT[0] };
  else if (r) {
    const step = r.step + 1;
    if (step >= WAIT.length) delete s.review[card.id];
    else s.review[card.id] = { step, due: dayNumber(today) + WAIT[step] };
  }
  if (right) s.xp += 10;
  return s;
}

export const dueIds = (s, today) => Object.keys(s.review).filter(id => s.review[id].due <= dayNumber(today));

export const caseOfDay = (cases, today) => cases[dayNumber(today) % cases.length];
export const caseScore = opened => Math.max(20, 100 - 15 * Math.max(0, opened - 1));

export function weakTopics(s, n = 3) {
  return Object.entries(s.topics)
    .filter(([, [r, t]]) => t >= 2 && r < t)
    .sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])
    .slice(0, n)
    .map(([name, [r, t]]) => ({ name, right: r, total: t }));
}

// Dungeon: 8 enemies, 3 hearts; a streak of hits scores more.
export const newRun = (enemies, rng = Math.random) => ({ queue: shuffle(enemies, rng).slice(0, 8), i: 0, hearts: 3, combo: 0, score: 0 });
export function strike(run, right) {
  if (right) { run.combo += 1; run.score += 10 * run.combo; }
  else { run.combo = 0; run.hearts -= 1; }
  run.i += 1;
  return run.hearts <= 0 ? 'lost' : run.i >= run.queue.length ? 'won' : 'on';
}
