// Screens for the algorithm lab, drills, notebook, progress and plan.
import { h, buzz } from './ui.js';
import { shuffle } from './structures.js';
import { PUZZLES } from './puzzles.js';
import * as d from './drills.js';
import { PROBLEMS } from './visual-problems.js';
import { APPROACH } from './prep.js';
import * as draw from './draw.js';
import { hintBox } from './hints.js';
import { questionScreen } from './visual-screen.js';
import { screen, answers, reward, context } from './fun-screens.js';

const saved = () => context().state.games;
const today = () => Math.floor(Date.parse(`${context().today()}T00:00:00Z`) / 86400000);
const note = (topic, ok, id) => { d.record(context().state, topic, ok, id, today()); context().save(); };
const tile = (icon, name, about, open) => h('button', { class: 'tile', onclick: open }, h('i', {}, icon), h('b', {}, name), about ? h('small', {}, about) : null);

/* ---------- Puzzles ---------- */
function picture(p, tap) {
  const button = a => h('button', { onclick: () => tap(a.k) }, a.label);
  let main;
  if (p.type === 'board') {
    main = h('div', { class: 'map play', style: `--w:${p.cols}` }, ...p.cells.map((c, i) => h(c.k === null ? 'span' : 'button', { class: c.cls, 'data-k': c.k ?? '', ...(c.k === null ? {} : { onclick: () => tap(c.k) }) }, c.t, p.labels ? h('small', {}, String(p.labels[i])) : null)));
  } else if (p.type === 'graph') main = draw.graph(p.n, p.edges, { mark: i => p.marks?.[i] || '', onclick: i => tap(String(i)) });
  else if (p.type === 'tree') main = draw.tree(p.tree, { mark: v => p.marks?.[v] || '', onclick: v => tap(String(v)) });
  else if (p.type === 'stack') main = h('div', { class: 'well frames' }, ...[...p.frames].reverse().map(f => h('span', {}, f)));
  else main = h('pre', { class: 'code snippet' }, p.lines.join('\n'));
  return h('div', { class: 'scene' }, p.info ? h('p', { class: 'question centre' }, p.info) : null, main,
    ...(p.extra || []).map(([label, items]) => h('div', { class: 'aux' }, h('small', {}, label), draw.boxes(items))),
    p.actions ? h('div', { class: 'palette' }, ...p.actions.map(button)) : null);
}

function play(back, puzzle) {
  const levels = (saved().lab ||= {}), level = levels[puzzle.id] || 1;
  const game = puzzle.make(level, Math.random);
  const stage = h('div', {}), status = h('p', { class: 'status' }), after = h('div', { class: 'palette' });
  let wrong = 0, used = 0, over = false;
  const draw_ = () => stage.replaceChildren(picture(game.view(game.s), tap));
  function tap(key) {
    if (over) return;
    const result = game.tap(game.s, key);
    if (result === true) { status.textContent = ''; status.className = 'status'; }
    else { wrong++; buzz(false, context().state.sound); status.textContent = result; status.className = 'status bad'; }
    draw_();
    if (!game.won(game.s)) return;
    over = true;
    buzz(true, context().state.sound);
    status.textContent = used ? `Solved, using ${used} shown move(s).` : wrong ? `Solved with ${wrong} slip(s).` : 'Solved cleanly!';
    status.className = 'status good';
    levels[puzzle.id] = level + 1;
    note('Algorithm Lab', !wrong && !used);
    reward(used ? 5 : 20);
    after.replaceChildren(h('button', { class: 'primary', onclick: () => play(back, puzzle) }, 'Next level'));
  }
  screen(`${puzzle.icon} ${puzzle.name} · ${level}`, () => lab(back), h('p', { class: 'muted' }, game.ask), stage, status, after,
    hintBox(puzzle.hints, { hinglish: puzzle.hi, next: () => { if (!over) { used++; tap(game.next(game.s)); } } }),
    h('button', { class: 'quiet', onclick: () => play(back, puzzle) }, 'Restart'));
  draw_();
}

function lab(back) {
  const levels = saved().lab || {};
  screen('🧪 Algorithm Lab', back, h('p', { class: 'muted' }, 'Run the algorithm yourself. Stuck? Ask for hints one at a time.'),
    h('div', { class: 'tiles' }, ...PUZZLES.map(p => tile(p.icon, p.name, `Level ${levels[p.id] || 1}`, () => play(back, p)))));
}

/* ---------- Drills ---------- */
function card(c, onDone) {
  const item = { answer: c.a, options: shuffle(Math.random, [c.a, ...c.wrong]) };
  const after = h('div', { class: 'stage' });
  return [h('p', { class: 'muted' }, c.deck.ask), h('p', { class: 'question' }, c.q), c.code ? h('pre', { class: 'code snippet' }, c.code) : null,
    answers(item, ok => {
      note(c.deck.name, ok, c.id);
      if (ok) reward(5);
      after.replaceChildren(h('p', { class: `status ${ok ? 'good' : 'bad'}` }, ok ? 'Correct!' : `Answer: ${c.a}`), h('button', { class: 'primary', onclick: onDone }, 'Next'));
    }), after, hintBox(c.hints)];
}
function run(title, back, cards) {
  let at = 0;
  const next = () => {
    if (at >= cards.length) return screen(title, back, h('p', { class: 'status good' }, `Done: ${cards.length} cards.`));
    screen(`${title} ${at + 1}/${cards.length}`, back, ...card(cards[at], () => { at++; next(); }));
  };
  next();
}
const deckCards = deck => d.allCards().filter(c => c.deck.id === deck.id);
const playDeck = (back, deck) => run(`${deck.icon} ${deck.name}`, back, shuffle(Math.random, deckCards(deck)).slice(0, 5));

function voice(back) {
  const problem = PROBLEMS[Math.floor(Math.random() * PROBLEMS.length)];
  const status = h('p', { class: 'status' }), player = h('div', {}), model = h('ol', { class: 'hints' });
  let recorder = null;
  const button = h('button', { class: 'primary', onclick: async () => {
    if (recorder) { recorder.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
        player.replaceChildren(h('audio', { controls: '', src: url }), h('button', { onclick: () => model.replaceChildren(...APPROACH[problem.id].map(s => h('li', {}, s))) }, 'Compare with a model answer'));
        recorder = null; button.textContent = '🎙️ Record again'; status.textContent = 'Listen to yourself.';
      };
      recorder.start();
      button.textContent = '⏹ Stop';
      status.textContent = 'Recording…';
      // Leaving the screen releases the microphone.
      const watch = setInterval(() => { if (!button.isConnected) { clearInterval(watch); if (recorder?.state === 'recording') { recorder.onstop = () => stream.getTracks().forEach(t => t.stop()); recorder.stop(); } } }, 500);
    } catch { status.textContent = 'Microphone not available. Say it aloud, then compare below.'; player.replaceChildren(h('button', { onclick: () => model.replaceChildren(...APPROACH[problem.id].map(s => h('li', {}, s))) }, 'Show model answer')); }
  } }, '🎙️ Record');
  screen('🎙️ Voice Explain', back, h('h3', {}, problem.name), h('p', { class: 'muted' }, 'Explain your approach out loud. The recording stays on this device and is not saved.'),
    button, status, player, model, hintBox(APPROACH[problem.id].slice(0, 2)), h('button', { class: 'quiet', onclick: () => voice(back) }, 'Another question'));
}

/* ---------- Notebook, plan, progress ---------- */
function notebook(back) {
  const due = d.dueNotes(context().state, today()), waiting = Object.keys(saved().notes || {}).length - due.length;
  const cards = d.allCards().filter(c => due.includes(c.id)), problems = PROBLEMS.filter(p => due.includes(p.id));
  screen('📒 Mistake Notebook', back, h('p', { class: 'muted' }, `Wrong answers come back after 1, 3 and 7 days. Due now: ${due.length}. Waiting: ${waiting}.`),
    cards.length ? h('button', { class: 'primary', onclick: () => run('📒 Revision', () => notebook(back), cards) }, `Revise ${cards.length} card(s)`) : null,
    ...problems.map(p => h('button', { class: 'opt', onclick: () => questionScreen(context(), p, () => notebook(back)) }, p.name)),
    due.length ? null : h('p', { class: 'status good' }, 'Nothing due today.'));
}

function plan(back) {
  const started = (saved().planStart ||= today()), day = today() - started + 1;
  const p = d.planFor(day, PROBLEMS);
  const done = (saved().planDone ||= {});
  context().save();
  screen('🎯 90-Day Plan', back, h('p', { class: 'status' }, `Day ${p.day} of 90 · ${p.phase}`),
    ...p.tasks.map((t, i) => h('button', { class: `opt${done[`${p.day}.${i}`] ? ' right' : ''}`, onclick: () => {
      if (i === 0) return questionScreen(context(), p.problem, () => { done[`${p.day}.0`] = true; context().save(); plan(back); });
      if (i === 1) { done[`${p.day}.1`] = true; context().save(); return playDeck(() => plan(back), p.deck); }
      done[`${p.day}.2`] = true; context().save(); plan(back);
    } }, `${done[`${p.day}.${i}`] ? '✅' : '⬜'} ${t}`)),
    h('p', { class: 'muted' }, 'The third task is ticked by tapping it once you have done it.'));
}

function progress(back) {
  const stats = Object.entries(saved().stats || {}).map(([t, s]) => [t, s.right / (s.right + s.wrong), s]).sort((a, b) => a[1] - b[1]);
  const solved = (saved().solved || []).length, [, face, name] = d.pet(context().state.best || 0);
  const topics = [...new Set(PROBLEMS.map(p => p.topic))];
  screen('📊 My Progress', back,
    h('div', { class: 'pet' }, h('i', {}, face), h('b', {}, name), h('small', { class: 'muted' }, `Grows with your best streak (${context().state.best || 0} days)`)),
    h('h3', {}, 'Your city'), h('p', { class: 'skyline' }, d.city(solved).join('') || '🌱'), h('small', { class: 'muted' }, `One building for every 3 questions solved (${solved} so far).`),
    h('h3', {}, 'Pattern cards'), h('div', { class: 'tiles' }, ...topics.map(topic => {
      const list = PROBLEMS.filter(p => p.topic === topic), got = list.filter(p => saved().solved?.includes(p.id)).length;
      return h('div', { class: `collect${got === list.length ? ' won' : ''}` }, h('b', {}, got === list.length ? `🃏 ${topic}` : `🔒 ${topic}`), h('small', {}, `${got}/${list.length}`));
    })),
    h('h3', {}, 'Weak topics first'), stats.length ? h('div', { class: 'heat' }, ...stats.map(([t, rate, s]) => h('div', { style: `--heat:${Math.round((1 - rate) * 70)}%` }, h('b', {}, t), h('small', {}, `${s.right} right · ${s.wrong} wrong`)))) : h('p', { class: 'muted' }, 'Answer some questions to see this.'));
}

export const labTiles = back => [
  tile('🧪', 'Algorithm Lab', `${PUZZLES.length} puzzles with hints`, () => lab(back)),
  tile('📊', 'My Progress', 'Pet, city, weak topics', () => progress(back)),
  tile('📒', 'Mistake Notebook', 'Revise what you missed', () => notebook(back)),
  tile('🎯', '90-Day Plan', 'Three tasks a day', () => plan(back)),
];
export const drillTiles = back => [
  ...d.DECKS.map(deck => tile(deck.icon, deck.name, `${deck.cards.length} cards`, () => playDeck(back, deck))),
  tile('🎙️', 'Voice Explain', 'Record your answer', () => voice(back)),
];
