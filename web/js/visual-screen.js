// The interview list, one visual question at a time, then a step-by-step replay.
import { h, buzz } from './ui.js';
import { touchStreak } from './core.js';
import * as d from './draw.js';
import { PROBLEMS } from './visual-problems.js';
import { hintBox } from './hints.js';
import { APPROACH } from './prep.js';
import { record, HINGLISH } from './drills.js';

export function view(p) {
  const has = (list, i) => (list || []).map(String).includes(String(i));
  const cls = i => `${has(p.off, i) ? ' used' : ''}${has(p.done, i) ? ' good-cell' : ''}${has(p.on, i) ? ' now' : ''}`;
  let main;
  if (p.type === 'cells') {
    main = h('div', { class: 'cells' }, ...p.items.map((v, i) => h('div', { class: 'slotbox' },
      h('span', { class: `val${cls(i)}` }, String(v)), h('small', {}, p.tags?.[i] || String(p.linked ? '→' : i)))),
    p.linked ? h('b', { class: 'tail' }, p.linked) : null);
  } else if (p.type === 'bars') {
    const top = Math.max(...p.items.map((v, i) => v + (p.water?.[i] || 0)), 1);
    main = h('div', { class: 'chart' }, ...p.items.map((v, i) => h('div', { class: 'column' },
      p.water?.[i] ? h('i', { class: 'wet', style: `height:${(p.water[i] / top) * 140}px` }) : null,
      h('i', { class: `solid${cls(i)}`, style: `height:${(v / top) * 140}px` }),
      h('small', {}, p.tags?.[i] ? `${v} ${p.tags[i]}` : String(v)))));
  } else if (p.type === 'grid') {
    main = h('div', { class: 'map', style: `--w:${p.rows[0].length}` }, ...p.rows.flatMap((row, y) => row.map((v, x) => h('span', { class: cls(`${y},${x}`) }, v))));
  } else if (p.type === 'spans') {
    main = h('div', { class: 'spans' }, ...p.spans.map(([s, e], i) => h('div', {},
      h('span', { class: cls(i).trim(), style: `margin-left:${(s / 21) * 100}%;width:${((e - s) / 21) * 100}%` }, `${s}-${e}`))));
  } else if (p.type === 'tree') {
    main = d.tree(p.tree, { mark: v => (has(p.on, v) ? 'seen' : has(p.done, v) ? 'good-node' : '') });
  } else {
    main = d.graph(p.n, p.edges, { directed: p.directed, mark: i => (has(p.on, i) ? 'seen' : has(p.done, i) ? 'good-node' : '') });
  }
  return h('div', { class: 'scene' }, main, ...(p.extra || []).map(([label, items]) =>
    h('div', { class: 'aux' }, h('small', {}, label), d.boxes(items))));
}

export function interviewScreen(ctx) {
  const solved = ctx.state.games.solved ||= [];
  const topics = [...new Set(PROBLEMS.map(p => p.topic))];
  ctx.show(h('article', { class: 'card' },
    h('button', { class: 'quiet back', onclick: () => ctx.back() }, '← Games'),
    h('h2', {}, 'Interview Visuals'),
    h('p', { class: 'muted' }, `Common questions for 1–2 years of experience. ${solved.length} of ${PROBLEMS.length} solved.`),
    ...topics.flatMap(topic => [h('h3', {}, topic), ...PROBLEMS.filter(p => p.topic === topic).map(p =>
      h('button', { class: 'opt', onclick: () => questionScreen(ctx, p) }, `${solved.includes(p.id) ? '✅ ' : ''}${p.name}`))])));
}

// `back` returns to wherever the question was opened from.
export function questionScreen(ctx, problem, back) {
  const solved = ctx.state.games.solved ||= [], index = PROBLEMS.indexOf(problem), item = problem.make(Math.random);
  const stage = h('div', { class: 'stage' }, view(item.pic));
  const after = h('div', { class: 'stage' });
  const choices = h('div', { class: 'opts' });
  let answered = false;
  const buttons = item.options.map(option => h('button', { class: 'opt', onclick: e => {
    if (answered) return;
    answered = true;
    const ok = option === item.answer;
    buzz(ok, ctx.state.sound);
    record(ctx.state, problem.topic, ok, problem.id, Math.floor(Date.parse(`${ctx.today()}T00:00:00Z`) / 86400000));
    ctx.save();
    e.currentTarget.classList.add(ok ? 'right' : 'wrong');
    buttons.find(b => b.textContent === item.answer).classList.add('right');
    if (ok) {
      touchStreak(ctx.state, ctx.today());
      if (!solved.includes(problem.id)) { solved.push(problem.id); ctx.state.xp += 10; }
      ctx.save();
    }
    after.replaceChildren(h('p', { class: `status ${ok ? 'good' : 'bad'}` }, ok ? 'Correct!' : `The answer is ${item.answer}.`),
      h('p', { class: 'lesson' }, item.why),
      h('button', { class: 'primary', onclick: replay }, '▶ Show me step by step'));
  } }, option));
  choices.append(...buttons);
  function replay() {
    let at = 0, timer = null;
    choices.remove(); // keeps the picture, note and controls on one screen
    const note = h('p', { class: 'question' });
    const count = h('small', { class: 'muted centre' });
    const play = h('button', { onclick: () => {
      if (timer) return stop();
      if (at === item.steps.length - 1) go(0);
      play.textContent = '⏸ Pause';
      timer = setInterval(() => { if (!play.isConnected || at === item.steps.length - 1) return stop(); go(at + 1); }, 1400);
    } }, '▶ Play');
    function stop() { clearInterval(timer); timer = null; play.textContent = '▶ Play'; }
    function go(i) {
      at = Math.max(0, Math.min(i, item.steps.length - 1));
      stage.replaceChildren(view(item.steps[at].pic));
      note.textContent = item.steps[at].note;
      count.textContent = `Step ${at + 1} of ${item.steps.length}`;
    }
    after.replaceChildren(note, h('div', { class: 'palette' },
      h('button', { onclick: () => { stop(); go(at - 1); } }, '← Back'), play,
      h('button', { onclick: () => { stop(); go(at + 1); } }, 'Next →')), count);
    go(0);
    stage.scrollIntoView({ block: 'center' });
  }
  ctx.show(h('article', { class: 'card' },
    h('button', { class: 'quiet back', onclick: () => (back ? back() : interviewScreen(ctx)) }, back ? '← Back' : '← All questions'),
    h('span', { class: 'tag' }, problem.topic), h('h2', {}, problem.name), h('p', { class: 'question' }, item.ask),
    stage, choices, after,
    hintBox([`This is a ${problem.topic.toLowerCase()} problem.`, ...APPROACH[problem.id], `First step with these numbers: ${item.steps[0].note}`],
      { hinglish: HINGLISH[problem.id], nextLabel: '✂️ Remove 2 wrong options', next: () => buttons.filter(b => b.textContent !== item.answer && !b.disabled).slice(0, 2).forEach(b => { b.disabled = true; }) }),
    h('div', { class: 'palette' },
      h('button', { class: 'quiet', onclick: () => questionScreen(ctx, problem, back) }, '🔀 New numbers'),
      back ? null : h('button', { class: 'quiet', onclick: () => questionScreen(ctx, PROBLEMS[(index + 1) % PROBLEMS.length]) }, 'Next question →'))));
}
