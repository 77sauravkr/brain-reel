// Screens for the interview-prep modes.
import { h, buzz } from './ui.js';
import * as p from './prep.js';
import { shuffle } from './structures.js';
import { view, questionScreen } from './visual-screen.js';
import { PROBLEMS } from './visual-problems.js';
import { screen, answers, every, stop, reward, context } from './fun-screens.js';

const saved = () => context().state.games;
const pickOne = list => list[Math.floor(Math.random() * list.length)];

function explain(back) {
  const problem = pickOne(PROBLEMS), steps = p.APPROACH[problem.id];
  let at = 0, slips = 0;
  const said = h('ol', {}), status = h('p', { class: 'status' });
  const after = h('div', { class: 'palette' });
  const buttons = shuffle(Math.random, steps).map(text => h('button', { class: 'opt', onclick: e => {
    if (text !== steps[at]) { slips++; buzz(false, context().state.sound); status.textContent = 'Not yet. What comes first?'; return; }
    e.currentTarget.remove();
    said.append(h('li', {}, text));
    at++;
    status.textContent = '';
    if (at < steps.length) return;
    status.textContent = slips ? `Done, with ${slips} slip(s). Now say it aloud.` : 'Perfect order. Now say it aloud.';
    reward(slips ? 5 : 15);
    after.replaceChildren(h('button', { class: 'primary', onclick: () => explain(back) }, 'Next one'));
  } }, text));
  screen('🗣️ Explain It Back', back, h('span', { class: 'tag' }, problem.topic), h('h3', {}, problem.name),
    h('p', { class: 'muted' }, 'Tap the steps in the order you would explain them.'), said, h('div', { class: 'opts' }, ...buttons), status, after);
}

// A run of quick cards with a score; used by the two quiz-style modes.
function rounds(title, back, make, key) {
  let at = 0, right = 0;
  const next = () => {
    const item = make[at];
    const after = h('div', { class: 'stage' });
    screen(`${title} ${at + 1}/${make.length}`, back, ...item.show(), answers(item, ok => {
      if (ok) right++;
      after.replaceChildren(h('p', { class: 'lesson' }, item.why), h('button', { class: 'primary', onclick: () => {
        at++;
        if (at < make.length) return next();
        saved()[key] = Math.max(saved()[key] || 0, right);
        reward(right * 2);
        screen(title, back, h('p', { class: 'status' }, `${right} of ${make.length} right`), h('p', { class: 'muted' }, `Best: ${saved()[key]}`),
          h('button', { class: 'primary', onclick: () => (key === 'bigo' ? bigo(back) : structure(back)) }, 'Play again'));
      } }, 'Next'));
    }), after);
  };
  next();
}

function bigo(back) {
  rounds('📈 Big-O', back, shuffle(Math.random, p.COMPLEXITY).slice(0, 6).map(c => ({
    answer: c.big, options: p.bigOptions(c.big),
    why: `For n = 8, 16, 32 the work is ${[8, 16, 32].map(c.count).join(', ')}.`,
    show: () => [h('p', { class: 'question' }, 'What is the time complexity?'), h('pre', { class: 'code snippet' }, c.code.join('\n'))],
  })), 'bigo');
}

function structure(back) {
  rounds('🧰 Which Structure', back, shuffle(Math.random, p.SITUATIONS).slice(0, 8).map(([text, answer, why]) => ({
    answer, why, options: p.situationOptions(answer),
    show: () => [h('p', { class: 'muted' }, 'Which data structure fits best?'), h('p', { class: 'question' }, text)],
  })), 'which');
}

function system(back) {
  const level = Math.min(saved().system || 1, p.SYSTEMS.length), goal = p.SYSTEMS[level - 1];
  const built = {};
  const board = h('div', { class: 'stage' }), status = h('div', {});
  const change = (k, d) => { built[k] = Math.max(0, (built[k] || 0) + d); status.replaceChildren(); draw(); };
  const draw = () => {
    const chain = ['👥', built.cdn ? '🌍' : '', built.balancer ? '⚖️' : '', '🖥️'.repeat(Math.min(built.server || 0, 10)) || '❔', built.cache ? '⚡' : '', built.queue ? '📬' : '', '🗄️' + '📚'.repeat(Math.min(built.replica || 0, 8))];
    board.replaceChildren(h('p', { class: 'diagram' }, chain.filter(Boolean).join(' → ')),
      h('p', { class: 'status' }, `Spent ${p.costOf(built)} of ${goal.budget} coins`),
      ...Object.entries(p.PARTS).map(([k, part]) => h('div', { class: 'part' },
        h('span', {}, `${part.icon} ${part.name} · ${part.cost}`, h('small', {}, part.about)),
        h('button', { 'aria-label': `Remove ${part.name}`, onclick: () => change(k, -1) }, '−'), h('b', {}, String(built[k] || 0)),
        h('button', { 'aria-label': `Add ${part.name}`, onclick: () => change(k, 1) }, '+'))));
  };
  const run = () => {
    const problems = p.simulate(goal, built);
    buzz(!problems.length, context().state.sound);
    if (problems.length) return status.replaceChildren(...problems.map(t => h('p', { class: 'bad' }, `💥 ${t}`)));
    saved().system = level < p.SYSTEMS.length ? level + 1 : 1;
    reward(25);
    status.replaceChildren(h('p', { class: 'status good' }, 'The site survived!'), h('button', { class: 'primary', onclick: () => system(back) }, level < p.SYSTEMS.length ? 'Next level' : 'Start over'));
  };
  screen(`🏗️ ${goal.name} · ${level}/${p.SYSTEMS.length}`, back,
    h('p', {}, `Each second: ${goal.reads} reads, ${goal.writes} writes${goal.files ? `, ${goal.files} image requests` : ''}. Build a system that survives it.`),
    h('p', { class: 'muted' }, 'One database comes free: 100 operations a second, up to 100 of them writes.'),
    board, h('button', { class: 'primary', onclick: run }, '🚀 Send traffic'), status);
  draw();
}

function mock(back) {
  const history = saved().mocks ||= [];
  const weak = p.weakTopics(history);
  screen('🎤 Mock Interview', back,
    h('p', {}, 'Three questions from three topics, 20 minutes. Answers stay hidden until the end.'),
    history.length ? h('p', { class: 'muted' }, `${history.length} taken. ${weak.length ? `Practise: ${weak.slice(0, 3).join(', ')}.` : 'No weak topics yet.'}`) : null,
    h('button', { class: 'primary', onclick: begin }, 'Start'));
  function begin() {
    const set = p.mockSet().map(problem => ({ problem, item: problem.make(Math.random) }));
    const results = [], end = Date.now() + p.MOCK_SECONDS * 1000;
    let at = 0;
    const next = () => {
      const { item, problem } = set[at], clock = h('p', { class: 'status' });
      const card = screen(`Question ${at + 1} of 3`, () => mock(back), clock, h('span', { class: 'tag' }, problem.name),
        h('p', { class: 'question' }, item.ask), view(item.pic),
        h('div', { class: 'opts' }, ...item.options.map(o => h('button', { class: 'opt', onclick: () => {
          results.push(o === item.answer);
          if (++at < set.length) next(); else report();
        } }, o))));
      const tick = () => {
        const left = Math.max(0, Math.round((end - Date.now()) / 1000));
        clock.textContent = `⏳ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        if (!left) report();
      };
      tick();
      every(500, card, tick);
    };
    const report = () => {
      stop();
      const done = set.map(({ problem }, i) => ({ topic: problem.topic, ok: !!results[i] }));
      history.push(done);
      history.splice(0, history.length - 20);
      const right = done.filter(d => d.ok).length;
      reward(right * 10);
      screen('📋 Report', () => mock(back), h('p', { class: 'status' }, `${right} of 3 right`),
        ...set.map(({ problem, item }, i) => h('div', { class: 'world' },
          h('b', {}, `${results[i] ? '✅' : '❌'} ${problem.name}`),
          h('small', { class: 'muted' }, `Answer: ${item.answer}. ${item.why}`),
          h('button', { onclick: () => questionScreen(context(), problem, () => mock(back)) }, 'Practise this'))));
    };
    next();
  }
}

function packs(back) {
  const solved = saved().solved ||= [];
  screen('🏢 Company Packs', back, h('p', { class: 'muted' }, 'Grouped by the kind of company. A study guide, not a list of questions any company has confirmed.'),
    ...p.PACKS.map(([name, about, ids]) => h('div', { class: 'world' },
      h('b', {}, `${name} · ${ids.filter(i => solved.includes(i)).length}/${ids.length}`), h('small', { class: 'muted' }, about),
      h('div', { class: 'palette' }, ...ids.map(p.byId).map(problem => h('button', {
        onclick: () => questionScreen(context(), problem, () => packs(back)),
      }, `${solved.includes(problem.id) ? '✅ ' : ''}${problem.name}`))))));
}

const MODES = [
  ['🎤', 'Mock Interview', '3 questions, 20 minutes', mock],
  ['🏢', 'Company Packs', 'By company type', packs],
  ['🗣️', 'Explain It Back', 'Order your approach', explain],
  ['📈', 'Guess Big-O', 'Read code, pick', bigo],
  ['🧰', 'Which Structure', 'Real situations', structure],
  ['🏗️', 'System Builder', 'Survive the traffic', system],
];
export const prepTiles = back => MODES.map(([icon, name, about, open]) => h('button', { class: 'tile', onclick: () => open(back) },
  h('i', {}, icon), h('b', {}, name), h('small', {}, about)));
