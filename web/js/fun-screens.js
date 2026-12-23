// Screens for the fun modes.
import { h, buzz, share } from './ui.js';
import { touchStreak } from './core.js';
import * as f from './fun.js';
import { picture } from './draw.js';
import { hintBox } from './hints.js';
import { view, questionScreen } from './visual-screen.js';

const LIVE = 'https://brain-reel.vercel.app/';
let ctx, timer;
export const stop = () => clearInterval(timer);
export const context = () => ctx;
// Every screen gets the same header; leaving stops its timer.
export function screen(title, back, ...nodes) {
  stop();
  const card = h('article', { class: 'card' },
    h('button', { class: 'quiet back', onclick: () => { stop(); back(); } }, '← Back'), h('h2', {}, title), ...nodes);
  ctx.show(card);
  return card;
}
// Ticks only while the screen is still the one showing.
export const every = (ms, node, fn) => { stop(); timer = setInterval(() => (node.isConnected ? fn() : stop()), ms); };
export function reward(xp) {
  touchStreak(ctx.state, ctx.today());
  ctx.state.xp += xp;
  ctx.save();
}

// Four buttons; calls done(correct) once.
export function answers(item, done) {
  let answered = false;
  const buttons = item.options.map(option => h('button', { class: 'opt', onclick: e => {
    if (answered) return;
    answered = true;
    const ok = option === item.answer;
    buzz(ok, ctx.state.sound);
    e.currentTarget.classList.add(ok ? 'right' : 'wrong');
    buttons.find(b => b.textContent === item.answer).classList.add('right');
    done(ok);
  } }, option));
  return h('div', { class: 'opts' }, ...buttons);
}

function rush(back) {
  const best = ctx.state.games.rush || 0;
  screen('⏱️ 60-Second Rush', back, h('p', {}, 'Answer as many picture questions as you can. Three in a row raises your combo.'),
    h('p', { class: 'muted' }, `Your best: ${best}`), h('button', { class: 'primary', onclick: start }, 'Start'));
  function start() {
    const end = Date.now() + 60000;
    let score = 0, combo = 0;
    const clock = h('p', { class: 'status' }), stage = h('div', { class: 'stage' });
    const card = screen('⏱️ Rush', back, clock, stage);
    const tick = () => {
      const left = Math.ceil((end - Date.now()) / 1000);
      clock.textContent = `${Math.max(left, 0)}s · ${score} points · ×${f.points(combo) / 10}`;
      if (left > 0) return;
      stop();
      ctx.state.games.rush = Math.max(best, score);
      reward(Math.floor(score / 10));
      screen('⏱️ Time!', back, h('p', { class: 'status' }, `${score} points`),
        h('p', { class: 'muted' }, score > best ? 'New best!' : `Your best: ${best}`),
        h('button', { class: 'primary', onclick: () => rush(back) }, 'Play again'),
        h('button', { onclick: () => share(`I scored ${score} in BrainReel 60-Second Rush. Beat that! ${LIVE}`) }, 'Share score'));
    };
    const next = () => {
      const item = f.quickQuestion(Math.random);
      stage.replaceChildren(h('p', { class: 'question' }, item.prompt), picture(item.picture), answers(item, ok => {
        if (ok) { score += f.points(combo); combo++; } else combo = 0;
        tick();
        setTimeout(() => { if (stage.isConnected) next(); }, ok ? 300 : 900);
      }));
    };
    next(); tick();
    every(250, card, tick);
  }
}

function duel(back, code) {
  const rival = code ? f.readDuel(code) : null;
  const box = h('input', { placeholder: "Paste a friend's duel link or code", 'aria-label': 'Duel code' });
  const error = h('p', { class: 'bad' });
  screen('⚔️ Friend Duel', back,
    h('p', {}, rival ? `A friend scored ${rival.right}/${f.DUEL_SIZE} in ${rival.secs}s. Same questions, your turn.` : `Answer ${f.DUEL_SIZE} questions, then send the link. Your friend gets the same questions.`),
    h('button', { class: 'primary', onclick: () => play(rival?.seed ?? Math.floor(Math.random() * 2 ** 31), rival) }, rival ? 'Accept duel' : 'Start a new duel'),
    rival ? null : box,
    rival ? null : h('button', { onclick: () => (f.readDuel(box.value) ? duel(back, box.value) : (error.textContent = 'That is not a duel link.')) }, 'Open duel'),
    error);
  function play(seed, them) {
    const set = f.duelSet(seed), began = Date.now();
    let at = 0, right = 0;
    const next = () => {
      const item = set[at];
      screen(`⚔️ Question ${at + 1} of ${f.DUEL_SIZE}`, back, h('p', { class: 'question' }, item.prompt), picture(item.picture),
        answers(item, ok => {
          if (ok) right++;
          at++;
          const card = document.querySelector('.card');
          setTimeout(() => { if (card.isConnected) (at < f.DUEL_SIZE ? next() : end()); }, 800);
        }));
    };
    const end = () => {
      const me = { seed, right, secs: Math.min(9999, Math.round((Date.now() - began) / 1000)) };
      const base = window.Capacitor ? LIVE : location.origin + location.pathname;
      const link = `${base}#duel=${f.duelCode(me)}`;
      const verdict = them && ['You lost this one.', 'A dead heat!', 'You win!'][f.duelResult(me, them) + 1];
      reward(right * 3 + (them && f.duelResult(me, them) > 0 ? 15 : 0));
      screen('⚔️ Result', back, h('p', { class: 'status' }, `You: ${right}/${f.DUEL_SIZE} in ${me.secs}s`),
        them ? h('p', { class: 'status' }, `Friend: ${them.right}/${f.DUEL_SIZE} in ${them.secs}s. ${verdict}`) : null,
        h('button', { class: 'primary', onclick: () => share(`Duel me on BrainReel! I got ${right}/${f.DUEL_SIZE} in ${me.secs}s. ${link}`) }, 'Send challenge'),
        h('p', { class: 'code link' }, link));
    };
    next();
  }
}

function daily(back) {
  const day = ctx.today(), { problem, item, number } = f.dailyPuzzle(day);
  const saved = ctx.state.games.daily?.day === day ? ctx.state.games.daily : null;
  const after = h('div', { class: 'stage' });
  const result = ok => {
    const text = `BrainReel Daily #${number} ${ok ? '🟩' : '🟥'} ${problem.name} · 🔥 ${ctx.state.streak}\n${LIVE}`;
    after.replaceChildren(h('p', { class: `status ${ok ? 'good' : 'bad'}` }, ok ? 'Solved! Come back tomorrow.' : `The answer is ${item.answer}.`),
      h('p', { class: 'lesson' }, item.why), h('button', { class: 'primary', onclick: () => share(text) }, 'Share result'));
  };
  screen(`🟩 Daily #${number}`, back, h('span', { class: 'tag' }, problem.name), h('p', { class: 'question' }, item.ask), view(item.pic),
    saved ? h('p', { class: 'muted' }, 'You already played today.') : answers(item, ok => {
      ctx.state.games.daily = { day, ok };
      reward(ok ? 20 : 2);
      result(ok);
    }), after);
  if (saved) result(saved.ok);
}

function bugs(back) {
  const fixed = ctx.state.games.bugs ||= [];
  screen('🐛 Bug Hunt', back, h('p', { class: 'muted' }, `The code is wrong. Watch it run, then tap the broken line. ${fixed.length} of ${f.BUGS.length} fixed.`),
    ...f.BUGS.map((bug, i) => h('button', { class: 'opt', onclick: () => hunt(back, i) }, `${fixed.includes(bug.name) ? '✅ ' : '🐛 '}${bug.name}`)));
}
function hunt(back, index) {
  const bug = f.BUGS[index], { frames, got } = f.trace(bug);
  let at = 0, tries = 0, solved = false;
  const stage = h('div', {}), note = h('p', { class: 'question' }), status = h('p', { class: 'status' });
  const go = i => {
    at = (i + frames.length) % frames.length;
    stage.replaceChildren(view(frames[at].pic));
    note.textContent = `Step ${at + 1}/${frames.length}: ${frames[at].note}`;
  };
  const lines = bug.lines.map((text, i) => h('button', { class: 'code', onclick: e => {
    if (solved) return;
    const ok = i === bug.bad;
    buzz(ok, ctx.state.sound);
    e.currentTarget.classList.add(ok ? 'right' : 'wrong');
    if (!ok) { status.textContent = ++tries > 1 ? `Hint: look near "${bug.lines[bug.bad].trim().split(' ')[0]}".` : 'That line is fine.'; return; }
    solved = true;
    status.textContent = `Found it! Fix: ${bug.fix}`;
    const list = ctx.state.games.bugs ||= [];
    if (!list.includes(bug.name)) { list.push(bug.name); reward(15); }
    after.replaceChildren(h('button', { class: 'primary', onclick: () => hunt(back, (index + 1) % f.BUGS.length) }, 'Next bug'));
  } }, text));
  const after = h('div', { class: 'palette' });
  screen(`🐛 ${bug.name}`, () => bugs(back), h('p', {}, `It should return ${bug.want}, but returns ${got}.`), stage, note,
    h('div', { class: 'palette' }, h('button', { onclick: () => go(at - 1) }, '← Step'), h('button', { onclick: () => go(at + 1) }, 'Step →')),
    h('p', { class: 'muted' }, 'Tap the broken line:'), h('div', { class: 'code-lines listing' }, ...lines), status, after,
    hintBox([`The answer should be ${bug.want} but is ${got}. Find the step where they part.`, 'Check the starting values and the loop limits first.', `The broken line starts with "${bug.lines[bug.bad].trim().split(' ')[0]}".`, `The fix looks like: ${bug.fix}`]));
  go(0);
}

function race(back) {
  const kind = f.RACE_INPUTS[Math.floor(Math.random() * f.RACE_INPUTS.length)], input = f.raceInput(kind, Math.random);
  const names = Object.keys(f.SORTS).sort(() => Math.random() - 0.5).slice(0, 3);
  const runs = names.map(name => f.sortFrames(name, input));
  const lanes = runs.map(() => h('div', { class: 'lane' }));
  const labels = runs.map(() => h('b', {}));
  const status = h('p', { class: 'status' }, 'Which finishes first?');
  const bets = h('div', { class: 'palette' }, ...names.map((name, i) => h('button', { onclick: () => start(i) }, name)));
  const card = screen('🏎️ Sorting Race', back, h('p', { class: 'muted' }, `Input: ${kind}. Every look or change costs one tick.`),
    ...names.flatMap((name, i) => [labels[i], lanes[i]]), status, bets);
  const paint = tick => runs.forEach((frames, i) => {
    const frame = frames[Math.min(tick, frames.length - 1)];
    labels[i].textContent = `${names[i]} sort · ${Math.min(tick, frames.length - 1)} ticks${tick >= frames.length - 1 ? ' 🏁' : ''}`;
    lanes[i].replaceChildren(...frame.a.map((v, k) => h('i', { class: frame.on.includes(k) ? 'now' : '', style: `height:${(v / 40) * 100}%` })));
  });
  paint(0);
  function start(bet) {
    bets.replaceChildren();
    status.textContent = `You bet on ${names[bet]}.`;
    const fastest = Math.min(...runs.map(r => r.length)), longest = Math.max(...runs.map(r => r.length));
    let tick = 0;
    every(60, card, () => {
      paint(++tick);
      if (tick < longest - 1) return;
      stop();
      const won = runs[bet].length === fastest;
      status.textContent = won ? 'Your sort won!' : `${names[runs.findIndex(r => r.length === fastest)]} sort won.`;
      if (won) reward(10);
      bets.replaceChildren(h('button', { class: 'primary', onclick: () => race(back) }, 'New race'));
    });
  }
}

function quest(back) {
  const cleared = ctx.state.games.quest || 0, solved = ctx.state.games.solved ||= [];
  screen('🗺️ Quest Map', back, h('p', { class: 'muted' }, 'Solve every question in a world, then beat its boss to open the next.'),
    ...f.TOPICS.map((topic, i) => {
      const locked = i > cleared, list = f.inTopic(topic);
      return h('div', { class: `world${locked ? ' locked' : ''}` },
        h('b', {}, `${locked ? '🔒' : i < cleared ? '🏆' : '📍'} World ${i + 1}: ${topic}`),
        locked ? null : h('div', { class: 'palette' }, ...list.map(p => h('button', {
          onclick: () => questionScreen(ctx, p, () => quest(back)),
        }, `${solved.includes(p.id) ? '✅ ' : ''}${p.name}`))),
        locked ? null : h('button', { class: f.bossOpen(topic, solved) ? 'primary' : 'quiet', onclick: () => { if (f.bossOpen(topic, solved)) boss(back, i); } },
          f.bossOpen(topic, solved) ? '👹 Fight the boss' : '👹 Boss: solve all questions first'));
    }));
}
function boss(back, world) {
  const list = f.inTopic(f.TOPICS[world]);
  let health = 3, hearts = 3;
  const next = () => {
    const problem = list[Math.floor(Math.random() * list.length)], item = problem.make(Math.random);
    screen(`👹 Boss of world ${world + 1}`, () => quest(back),
      h('p', { class: 'status' }, `Boss ${'🟥'.repeat(health)}  You ${'❤️'.repeat(hearts)}`),
      h('p', { class: 'question' }, item.ask), view(item.pic),
      answers(item, ok => {
        if (ok) health--; else hearts--;
        const card = document.querySelector('.card');
        setTimeout(() => {
          if (!card.isConnected) return;
          if (health && hearts) return next();
          if (!health) { ctx.state.games.quest = Math.max(ctx.state.games.quest || 0, world + 1); reward(50); }
          screen(health ? '💀 The boss won' : '🏆 Boss beaten!', () => quest(back),
            h('button', { class: 'primary', onclick: () => (health ? boss(back, world) : quest(back)) }, health ? 'Try again' : 'Back to the map'));
        }, 1100);
      }));
  };
  next();
}

function driver(back) {
  const level = ctx.state.games.driver || 1, city = f.cityMap(level), goal = city.cells.length - 1;
  const done = [];
  let hearts = 3, bike = null, over = false;
  const status = h('p', { class: 'status' }), board = h('div', {}), after = h('div', { class: 'palette' });
  const name = city.weighted ? 'Dijkstra' : 'BFS';
  const card = screen(`🚦 Driver · level ${level}`, back,
    h('p', { class: 'muted' }, `You are ${name}. Explore the city from 🛵 to 🍕: always tap a reachable spot with the SMALLEST ${city.weighted ? 'total cost (mud costs 5, road 1)' : 'number of steps'}.`),
    board, status, after);
  const dist = f.distances(city);
  const draw = () => {
    status.textContent = over ? status.textContent : `Explored ${done.length}  ${'❤️'.repeat(hearts)}`;
    board.replaceChildren(h('div', { class: 'map city', style: `--w:${city.size}` }, ...city.cells.map((cost, i) => {
      const explored = done.includes(i);
      const label = i === bike || (i === 0 && bike === null) ? '🛵' : i === goal ? '🍕' : cost === f.WALL ? '🧱' : explored ? String(dist[i]) : cost === f.MUD ? '🟫' : '';
      return h('button', { class: explored ? 'good-cell' : '', 'aria-label': `Cell ${i}`, onclick: () => tap(i) }, label);
    })));
  };
  function tap(i) {
    if (over || done.includes(i) || city.cells[i] === f.WALL) return;
    if (!f.nextCells(city, done).includes(i)) {
      hearts--; buzz(false, ctx.state.sound);
      if (!hearts) { over = true; status.textContent = `${name} always takes the closest unexplored spot.`; after.replaceChildren(h('button', { class: 'primary', onclick: () => driver(back) }, 'Try again')); }
      return draw();
    }
    done.push(i);
    draw();
    if (i !== goal) return;
    over = true;
    status.textContent = `Route found: cost ${dist[goal]}. Delivering…`;
    const path = f.route(city);
    let at = 0;
    every(300, card, () => {
      bike = path[at++];
      draw();
      if (at < path.length) return;
      stop();
      ctx.state.games.driver = level + 1;
      reward(20);
      status.textContent = `Delivered! Shortest route cost ${dist[goal]}.`;
      after.replaceChildren(h('button', { class: 'primary', onclick: () => driver(back) }, 'Next city'));
    });
  }
  draw();
}

const MODES = [
  ['⏱️', '60-Second Rush', 'Beat your best', rush],
  ['⚔️', 'Friend Duel', 'Challenge a friend', duel],
  ['🟩', 'Daily Puzzle', 'One a day, share it', daily],
  ['🐛', 'Bug Hunt', 'Tap the broken line', bugs],
  ['🏎️', 'Sorting Race', 'Bet and watch', race],
  ['🗺️', 'Quest Map', 'Worlds and bosses', quest],
  ['🚦', 'Algo Driver', 'Be BFS and Dijkstra', driver],
];
export function funTiles(context, back) {
  ctx = context;
  return MODES.map(([icon, name, about, open]) => h('button', { class: 'tile', onclick: () => open(back) },
    h('i', {}, icon), h('b', {}, name), h('small', {}, about)));
}
export function openDuel(context, back, code) {
  ctx = context;
  duel(back, code);
}

