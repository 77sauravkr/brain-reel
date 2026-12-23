import { h, buzz, toast } from './ui.js';
import { load, parse, run, size } from './robot.js';

const LABEL = { F: '↑ Forward', L: '↺ Left', R: '↻ Right', P: '⬆ Pick', D: '⬇ Drop', x: 'Repeat', W: 'Until wall', f: 'f()' };
const ICON = { F: '↑', L: '↺', R: '↻', P: 'Pick', D: 'Drop', f: 'f()' };
let timer;

export function robotScreen(ctx) {
  clearInterval(timer);
  const { show, state, levels } = ctx;
  show(h('article', { class: 'card' },
    h('h2', {}, 'Robot Warehouse'),
    h('p', { class: 'muted' }, 'Program the robot. Use as few blocks as the par for three stars.'),
    h('div', { class: 'levels' }, ...levels.map((l, i) => h('button', { class: 'level', onclick: () => play(ctx, i) },
      h('b', {}, String(i + 1)), h('span', {}, l.name), h('small', {}, '★'.repeat(state.levels[l.id] || 0)))))));
}

function play(ctx, index) {
  clearInterval(timer);
  const level = ctx.levels[index];
  const programs = { main: [], fn: [] };
  let list = programs.main; // where the next block goes
  const board = h('div', { class: 'board' });
  const code = h('div', { class: 'programs' });
  const status = h('p', { class: 'status' });

  const draw = frame => {
    const base = load(level.map);
    board.style.setProperty('--w', base.w);
    const boxes = new Set(frame.boxes);
    const cells = [];
    for (let y = 0; y < base.h; y++) for (let x = 0; x < base.w; x++) {
      const at = `${x},${y}`;
      const cell = h('div', { class: `cell${base.walls.has(at) ? ' wall' : ''}${base.goals.has(at) ? ' goal' : ''}` });
      if (boxes.has(at)) cell.append('📦');
      if (frame.x === x && frame.y === y) cell.append(h('span', { class: `bot${frame.held ? ' held' : ''}`, style: `transform:rotate(${frame.dir * 90}deg)` }, '▲'));
      cells.push(cell);
    }
    board.replaceChildren(...cells);
  };
  const reset = () => { clearInterval(timer); status.textContent = ''; draw(run(level, []).frames[0]); };

  const blocks = nodes => nodes.map((node, i) => {
    const remove = e => { e.stopPropagation(); nodes.splice(i, 1); list = programs.main; reset(); render(); };
    if (typeof node === 'string') return h('button', { class: 'block', title: 'Tap to remove', onclick: remove }, ICON[node]);
    const head = node.op === 'x' ? `${node.n}×` : 'Until wall';
    return h('div', { class: `loop${list === node.body ? ' active' : ''}`, onclick: e => { e.stopPropagation(); list = node.body; render(); } },
      h('button', { class: 'block head', onclick: remove }, `${head} ✕`), ...blocks(node.body));
  });
  const track = (name, label) => h('div', { class: `track${list === programs[name] ? ' active' : ''}`, onclick: () => { list = programs[name]; render(); } },
    h('em', {}, label), ...blocks(programs[name]));
  function render() {
    code.replaceChildren(track('main', 'Program'), ...(level.ops.includes('f') ? [track('fn', 'f() =')] : []),
      h('small', { class: 'muted' }, `${size(programs.main) + size(programs.fn)} blocks · par ${level.par}. Tap a box to add into it, tap a block to remove it.`));
  }

  const add = op => {
    if (op === 'x' || op === 'W') {
      const node = op === 'W' ? { op, body: [] } : { op, n: Number(count.value), body: [] };
      list.push(node);
      list = node.body;
    } else list.push(op);
    reset(); render();
  };
  const count = h('select', { 'aria-label': 'Repeat count' }, ...[2, 3, 4, 5, 6, 7, 8].map(n => h('option', { value: String(n) }, `${n}×`)));

  const go = () => {
    reset();
    const result = run(level, programs.main, programs.fn);
    let i = 0;
    timer = setInterval(() => {
      if (!board.isConnected) return clearInterval(timer);
      if (i < result.frames.length) return draw(result.frames[i++]);
      clearInterval(timer);
      buzz(result.win, ctx.state.sound);
      if (!result.win) { status.textContent = result.error || 'Not there yet. Change the program and run again.'; return; }
      const stars = result.used <= level.par ? 3 : result.used <= level.par + 3 ? 2 : 1;
      const before = ctx.state.levels[level.id] || 0;
      if (stars > before) { ctx.state.levels[level.id] = stars; ctx.state.xp += (stars - before) * 10; ctx.save(); }
      status.replaceChildren(`Solved ${'★'.repeat(stars)} `,
        index + 1 < ctx.levels.length ? h('button', { class: 'primary', onclick: () => play(ctx, index + 1) }, 'Next level') : 'That was the last level!');
    }, 220);
  };

  ctx.show(h('article', { class: 'card' },
    h('button', { class: 'quiet back', onclick: () => robotScreen(ctx) }, '← Levels'),
    h('h2', {}, `${index + 1}. ${level.name}`), h('p', { class: 'muted' }, level.tip), board, status, code,
    h('div', { class: 'palette' }, ...level.ops.map(op => h('button', { class: 'block', onclick: () => add(op) }, LABEL[op])), level.ops.includes('x') ? count : null),
    h('div', { class: 'palette' },
      h('button', { class: 'primary', onclick: go }, '▶ Run'),
      h('button', { onclick: () => { programs.main.length = 0; programs.fn.length = 0; list = programs.main; reset(); render(); } }, 'Clear'),
      h('button', { class: 'quiet', onclick: () => { programs.main = parse(level.solution.main); programs.fn = parse(level.solution.fn); list = programs.main; reset(); render(); toast('One solution filled in'); } }, 'Show answer'))));
  reset(); render();
}
