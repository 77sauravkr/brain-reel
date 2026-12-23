import { CARDS } from '../content/cards.js';
import { INTERVIEW } from '../content/interview.js';
import { DAILY, dailySet, byId } from './daily.js';
import { CASES } from '../content/cases.js';
import { ENEMIES } from '../content/enemies.js';
import { LEVELS } from '../content/levels.js';
import * as core from './core.js';
import { h, $, buzz, toast, share } from './ui.js';
import { robotScreen } from './robot-screen.js';
import { gamesScreen, duelScreen } from './games.js';

const KEY = 'brainreel';
const WRITTEN = [...CARDS, ...INTERVIEW];
const ROUND = 10;
export const state = load();
function load() {
  try { return { ...core.fresh(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return core.fresh(); }
}
export const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); header(); };
export const today = () => core.dayKey();

const view = () => $('#view');
const show = (...nodes) => { view().replaceChildren(...nodes); view().scrollTop = 0; };
function header() {
  $('#streak').textContent = `🔥 ${core.liveStreak(state, today())}`;
  $('#xp').textContent = `⭐ ${state.xp}`;
}

// A choice list. `options[0]` is right unless `correct` is given. Calls done(right) once.
function choices(options, done, { correct = options[0], keepOrder = false, cls = 'opts' } = {}) {
  const box = h('div', { class: cls });
  for (const text of keepOrder ? options : core.shuffle(options)) {
    box.append(h('button', {
      class: 'opt', 'data-ok': text === correct ? '1' : '',
      onclick: e => {
        if (box.dataset.done) return;
        box.dataset.done = '1';
        const right = text === correct;
        box.querySelector('[data-ok="1"]').classList.add('right');
        if (!right) e.currentTarget.classList.add('wrong');
        buzz(right, state.sound);
        done(right);
      },
    }, text));
  }
  return box;
}

/* ---------- Feed: 100 questions a day, in rounds of 10 ---------- */
let queue = null; // today's cards: due mistakes first, then the daily set
let paused = false;
function startDay() {
  const date = today();
  if (state.day?.date !== date) {
    const set = dailySet(WRITTEN, date);
    const revise = core.dueIds(state, date).filter(id => !set.some(c => c.id === id)).slice(0, 10);
    state.day = { date, revise, hits: [] };
    state.start ||= date;
    queue = null;
    paused = false;
    save();
  }
  queue ||= [...state.day.revise.map(id => byId(WRITTEN, id)).filter(Boolean), ...dailySet(WRITTEN, date)];
}
const dayOfYear = () => core.dayNumber(state.day.date) - core.dayNumber(state.start) + 1;
function feed() {
  startDay();
  const i = state.day.hits.length;
  i >= queue.length || paused ? pause() : card(queue[i], i);
}
function card(c, index) {
  const day = state.day;
  const first = index - (index % ROUND);
  const footer = h('div', { class: 'after' });
  let answered = false;
  const next = () => { if (answered) feed(); };
  const done = right => {
    answered = true;
    day.hits.push(right);
    paused = day.hits.length % ROUND === 0;
    core.answer(state, c, right, today());
    save();
    footer.replaceChildren(
      h('p', { class: right ? 'verdict good' : 'verdict bad' }, right ? 'Correct +10' : 'Not this time. It will come back.'),
      c.fix ? h('p', { class: 'fix' }, `Fix: ${c.fix.trim()}`) : '',
      h('p', {}, c.why),
      h('button', { class: 'primary', onclick: next }, 'Next ↑'),
    );
    footer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const body = [h('p', { class: 'q' }, c.q)];
  if (c.type === 'bug') {
    const code = h('div', { class: 'code lines' });
    c.code.forEach((line, i) => code.append(h('button', {
      'data-ok': i === c.line ? '1' : '',
      onclick: e => {
        if (answered) return;
        code.querySelector('[data-ok="1"]').classList.add('right');
        if (i !== c.line) e.currentTarget.classList.add('wrong');
        buzz(i === c.line, state.sound);
        done(i === c.line);
      },
    }, line)));
    body.push(code);
  } else if (c.type === 'break') {
    body.push(choices(c.nodes, done, { correct: c.answer, keepOrder: true, cls: 'opts arch' }));
  } else if (c.type === 'memory') {
    const flash = h('div', { class: 'flash' }, c.flash);
    const holder = h('div', {}, flash);
    body[0].textContent = 'Remember this number';
    setTimeout(() => {
      body[0].textContent = c.q;
      holder.replaceChildren(choices(c.options, done));
    }, 2500);
    body.push(holder);
  } else {
    if (c.code) body.push(h('pre', { class: 'code' }, c.code));
    body.push(choices(c.options, done));
  }

  const el = h('article', { class: 'card' },
    h('div', { class: 'dots' }, ...queue.slice(first, first + ROUND).map((_, k) => h('i', { class: first + k < day.hits.length ? (day.hits[first + k] ? 'good' : 'bad') : first + k === index ? 'now' : '' }))),
    h('small', { class: 'muted' }, `Day ${dayOfYear()} · question ${index + 1} of ${queue.length}${index < day.revise.length ? ' · revision' : ''}`),
    h('span', { class: 'tag' }, c.topic), ...body, footer);
  let y0 = null;
  el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => {
    const atEnd = view().scrollHeight - view().scrollTop - view().clientHeight < 8;
    if (y0 !== null && atEnd && y0 - e.changedTouches[0].clientY > 70) next();
  }, { passive: true });
  show(el);
}
function pause() {
  const { hits } = state.day;
  const finished = hits.length >= queue.length;
  const shown = finished ? hits : hits.slice(-ROUND);
  const right = list => list.filter(Boolean).length;
  const text = `BrainReel day ${dayOfYear()}: ${right(hits)}/${hits.length}\n${shown.slice(-ROUND).map(x => (x ? '🟩' : '🟥')).join('')}\n🔥 ${state.streak} day streak`;
  show(h('article', { class: 'card center' },
    h('h1', {}, finished ? `${right(hits)} / ${hits.length}` : `${right(shown)} / ${shown.length}`),
    h('p', {}, finished ? `All ${DAILY} done for today. New questions tomorrow.` : `${hits.length} of ${queue.length} done today. A good place to stop, or carry on.`),
    finished ? null : h('button', { class: 'primary', onclick: () => { paused = false; feed(); } }, 'Next round'),
    h('button', { class: finished ? 'primary' : '', onclick: () => go('detective') }, 'Today\'s case'),
    h('button', { onclick: () => share(text) }, 'Share score')));
}

/* ---------- Detective ---------- */
function detective() {
  const todays = core.caseOfDay(CASES, today());
  show(h('article', { class: 'card' },
    h('h2', {}, 'Server Detective'),
    h('p', { class: 'muted' }, 'Open clues, then name the culprit. Fewer clues, higher score.'),
    ...[todays, ...CASES.filter(c => c !== todays)].map(c => h('button', { class: 'row', onclick: () => openCase(c) },
      h('span', {}, c === todays ? `Today: ${c.title}` : c.title),
      h('b', {}, state.cases[c.id] === undefined ? '' : state.cases[c.id] ? `✓ ${state.cases[c.id]}` : '✗')))));
}
function openCase(c) {
  let opened = 0;
  const result = h('div', { class: 'after' });
  const clues = h('div', { class: 'clues' }, ...c.clues.map(k => {
    const b = h('button', { class: 'clue', onclick: () => {
      if (b.classList.contains('open')) return;
      opened++;
      b.classList.add('open');
      b.append(h('code', {}, k.text));
    } }, h('strong', {}, k.name));
    return b;
  }));
  show(h('article', { class: 'card' },
    h('button', { class: 'quiet back', onclick: detective }, '← All cases'),
    h('h2', {}, c.title), h('p', {}, c.story), clues,
    h('p', { class: 'q' }, 'Who did it?'),
    choices(c.suspects, right => {
      const score = right ? core.caseScore(opened) : 0;
      // Only the first try at a case counts.
      if (state.cases[c.id] === undefined) {
        state.cases[c.id] = score;
        state.xp += score;
        core.touchStreak(state, today());
        const t = (state.topics['Debugging'] ||= [0, 0]);
        t[0] += right ? 1 : 0; t[1] += 1;
        save();
      }
      result.replaceChildren(
        h('p', { class: right ? 'verdict good' : 'verdict bad' }, right ? `Case closed: ${score} points` : 'Wrong suspect'),
        h('p', {}, c.why), h('p', { class: 'lesson' }, c.lesson),
        h('button', { onclick: () => share(`I ${right ? `solved "${c.title}" for ${score}` : `missed "${c.title}"`} in BrainReel 🕵️`) }, 'Share'));
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }), result));
}

/* ---------- Dungeon ---------- */
let delve = null;
function dungeon() {
  if (!delve) {
    show(h('article', { class: 'card center' },
      h('h1', {}, '⚔️'), h('h2', {}, 'Algo Dungeon'),
      h('p', {}, '8 monsters, 3 hearts. Each monster is a problem: strike with the right algorithm. Hits in a row score more.'),
      h('p', { class: 'muted' }, `Best score: ${state.dungeonBest}`),
      h('button', { class: 'primary', onclick: () => { delve = core.newRun(ENEMIES); dungeon(); } }, 'Enter')));
    return;
  }
  const foe = delve.queue[delve.i];
  const after = h('div', { class: 'after' });
  show(h('article', { class: 'card' },
    h('div', { class: 'hud' }, h('span', {}, '❤️'.repeat(delve.hearts)), h('span', {}, `Monster ${delve.i + 1}/8`), h('span', {}, `Score ${delve.score}`)),
    h('h2', {}, `👾 ${foe.name}`), h('p', { class: 'q' }, foe.task),
    choices(foe.weapons, right => {
      const end = core.strike(delve, right);
      core.touchStreak(state, today());
      if (right) state.xp += 5;
      if (end !== 'on') state.dungeonBest = Math.max(state.dungeonBest, delve.score);
      save();
      const score = delve.score;
      after.replaceChildren(
        h('p', { class: right ? 'verdict good' : 'verdict bad' }, right ? `Hit!${delve.combo > 1 ? ` Combo x${delve.combo}` : ''}` : 'Miss. You lose a heart.'),
        h('p', {}, foe.why),
        end === 'on'
          ? h('button', { class: 'primary', onclick: dungeon }, 'Next monster')
          : h('button', { class: 'primary', onclick: () => { delve = null; dungeon(); } }, `${end === 'won' ? 'Dungeon cleared' : 'You fell'}: ${score} points`));
      after.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, { cls: 'opts grid' }), after));
}

/* ---------- Me ---------- */
const reminders = () => window.Capacitor?.Plugins?.LocalNotifications;
async function setReminder(time) {
  const api = reminders();
  await api.cancel({ notifications: [{ id: 1 }] });
  if (time) {
    if ((await api.requestPermissions()).display !== 'granted') return toast('Notifications are blocked in Android settings');
    const [hour, minute] = time.split(':').map(Number);
    await api.schedule({ notifications: [{ id: 1, title: 'BrainReel', body: 'Ten puzzles before you open Instagram?', schedule: { on: { hour, minute }, allowWhileIdle: true } }] });
  }
  state.remind = time;
  save();
  toast(time ? `Reminder set for ${time}` : 'Reminder off');
}
function me() {
  const weak = core.weakTopics(state);
  const stat = (value, label) => h('div', { class: 'stat' }, h('b', {}, String(value)), h('span', {}, label));
  const box = h('textarea', { rows: '3', placeholder: 'Paste a backup here' });
  const time = h('input', { type: 'time', value: state.remind || '21:00' });
  show(h('article', { class: 'card' },
    h('h2', {}, 'Your brain'),
    h('div', { class: 'stats' }, stat(state.best, 'best streak'), stat(Object.values(state.topics).reduce((n, t) => n + t[1], 0), 'answered'), stat(Object.keys(state.review).length, 'to revise'), stat(Object.keys(state.levels).length, 'robot levels')),
    h('h3', {}, 'Weak topics'),
    weak.length ? h('ul', {}, ...weak.map(w => h('li', {}, `${w.name}: ${w.right}/${w.total} right`))) : h('p', { class: 'muted' }, 'Play a few rounds to find out.'),
    h('h3', {}, 'Settings'),
    h('button', { onclick: () => { state.sound = !state.sound; save(); me(); } }, `Sound and vibration: ${state.sound ? 'on' : 'off'}`),
    reminders()
      ? h('div', { class: 'remind' }, h('span', {}, `Daily reminder: ${state.remind || 'off'}`), time,
        h('button', { onclick: async () => { await setReminder(time.value); me(); } }, 'Set'),
        h('button', { class: 'quiet', onclick: async () => { await setReminder(''); me(); } }, 'Off'))
      : null,
    h('h3', {}, 'Move progress to another device'),
    h('button', { onclick: () => share(JSON.stringify(state)) }, 'Copy or share backup'),
    box,
    h('button', { onclick: () => {
      try {
        const data = JSON.parse(box.value);
        if (typeof data.xp !== 'number' || typeof data.topics !== 'object') throw new Error();
        Object.assign(state, core.fresh(), data);
        queue = null;
        save(); toast('Progress restored'); me();
      } catch { toast('That is not a BrainReel backup'); }
    } }, 'Restore')));
}

/* ---------- Tabs ---------- */
const games = () => gamesScreen({ show, state, save, today, back: () => go('games') }, [
  ['⚔️', 'Algo Dungeon', 'DSA · pick the weapon', dungeon],
  ['🤖', 'Robot Warehouse', 'Loops and functions', () => robotScreen({ show, state, save, today, levels: LEVELS })],
]);
const screens = { feed, detective, games, me };
function go(name) {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === name));
  screens[name]();
}
document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
header();
// A friend's duel link opens straight into the duel.
function start() {
  const duel = location.hash.startsWith('#duel=') && location.hash;
  if (!duel) return go('feed');
  history.replaceState(null, '', location.pathname);
  go('games');
  duelScreen({ show, state, save, today, back: () => go('games') }, duel);
}
window.addEventListener('hashchange', () => { if (location.hash.startsWith('#duel=')) start(); });
start();
if ('serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js');
