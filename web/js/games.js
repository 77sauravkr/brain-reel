// The Games tab: a hub and the visual mini-games.
import { h, buzz } from './ui.js';
import { touchStreak } from './core.js';
import * as g from './games-logic.js';
import { svg } from './draw.js';
import { interviewScreen } from './visual-screen.js';
import { funTiles, openDuel } from './fun-screens.js';
import { prepTiles } from './prep-screens.js';
import { labTiles, drillTiles } from './lab-screens.js';
import { hintBox, GAME_HINTS } from './hints.js';
import { quizGame, walkGame, bstGame, heapGame, bracketGame, listGame, mstGame } from './dsa-games.js';

let ctx;
const levelOf = id => ctx.state.games[id] || 1;

const GAMES = [
  ['quiz', '🖼️', 'Picture Quiz', 'Trees, stacks, graphs', quizGame],
  ['walk', '🌳', 'Tree Walk', 'Traversals', walkGame],
  ['bst', '🌱', 'Plant a BST', 'Binary search tree', bstGame],
  ['heap', '🏔️', 'Heap Up', 'Heaps', heapGame],
  ['brackets', '📚', 'Bracket Stack', 'Stacks', bracketGame],
  ['list', '🔗', 'Flip the List', 'Linked lists', listGame],
  ['mst', '🔌', 'Cheap Cables', 'Spanning tree', mstGame],
  ['sort', '📊', 'Sort Bars', 'Sorting', sortGame],
  ['search', '🎯', 'Number Hunt', 'Binary search', searchGame],
  ['hanoi', '🗼', 'Tower of Hanoi', 'Recursion', hanoiGame],
  ['path', '🗺️', 'Cheapest Path', 'Dynamic programming', pathGame],
  ['bfs', '🕸️', 'Ripple Graph', 'BFS', bfsGame],
];

export const duelScreen = (context, code) => openDuel(context, context.back, code);

export function gamesScreen(context, others) {
  ctx = context;
  const tile = (icon, name, about, level, onclick) => h('button', { class: 'tile', onclick },
    h('i', {}, icon), h('b', {}, name), h('small', {}, about), level ? h('em', {}, level) : null);
  ctx.show(h('article', { class: 'card' },
    h('h2', {}, 'DSA Games'),
    h('button', { class: 'tile', onclick: () => interviewScreen(ctx) },
      h('i', {}, '💼'), h('b', {}, 'Interview Visuals'), h('small', {}, 'Common 1–2 year questions, explained step by step')),
    h('h3', {}, 'Learn'),
    h('div', { class: 'tiles' }, ...labTiles(() => gamesScreen(context, others))),
    h('h3', {}, 'Drills'),
    h('div', { class: 'tiles' }, ...drillTiles(() => gamesScreen(context, others))),
    h('h3', {}, 'Play'),
    h('div', { class: 'tiles' }, ...funTiles(ctx, () => gamesScreen(context, others))),
    h('h3', {}, 'Interview prep'),
    h('div', { class: 'tiles' }, ...prepTiles(() => gamesScreen(context, others))),
    h('h3', {}, 'Practice'),
    h('div', { class: 'tiles' },
      ...GAMES.map(([id, icon, name, about, play]) => tile(icon, name, about, `Level ${levelOf(id)}`, () => open(name, id, play))),
      ...others.map(([icon, name, about, onclick]) => tile(icon, name, about, '', onclick)))));
}

// Shared frame: title, the board, a status line and the win or retry buttons.
function open(name, id, play) {
  const level = levelOf(id);
  const tip = h('p', { class: 'muted' });
  const board = h('div', { class: 'stage' });
  const status = h('p', { class: 'status' });
  const after = h('div', { class: 'palette' });
  let over = false;
  const again = () => open(name, id, play);
  const finish = (won, message) => {
    if (over) return;
    over = true;
    buzz(won, ctx.state.sound);
    status.textContent = message;
    status.className = `status ${won ? 'good' : 'bad'}`;
    if (won) {
      touchStreak(ctx.state, ctx.today());
      ctx.state.games[id] = level + 1;
      ctx.state.xp += 15;
      ctx.save();
    }
    after.replaceChildren(h('button', { class: 'primary', onclick: again }, won ? 'Next level' : 'Try again'));
  };
  ctx.show(h('article', { class: 'card' },
    h('button', { class: 'quiet back', onclick: () => ctx.back() }, '← Games'),
    h('h2', {}, `${name} · level ${level}`), tip, board, status, after,
    GAME_HINTS[id] ? hintBox(GAME_HINTS[id][0], { hinglish: GAME_HINTS[id][1] }) : null,
    h('button', { class: 'quiet', onclick: again }, 'Restart')));
  play({ ctx, level, tip, board, status, finish, done: () => over });
}

function sortGame({ level, tip, board, status, finish, done }) {
  const a = g.sortPuzzle(level), par = g.inversions(a);
  let moves = 0, picked = null;
  tip.textContent = `Tap two bars that touch to swap them. Sort short to tall in ${par} swaps.`;
  const draw = () => {
    status.textContent = `Swaps: ${moves} / ${par}`;
    board.replaceChildren(h('div', { class: 'bars' }, ...a.map((v, i) => h('button', {
      class: `bar${picked === i ? ' on' : ''}`, style: `height:${(v / a.length) * 100}%`,
      onclick: () => {
        if (done()) return;
        if (picked === null || Math.abs(picked - i) !== 1) picked = picked === i ? null : i;
        else { [a[i], a[picked]] = [a[picked], a[i]]; picked = null; moves++; }
        draw();
        if (g.inversions(a) === 0) finish(moves <= par, moves <= par ? 'Sorted with no wasted swap!' : `Sorted, but in ${moves} swaps. Only swap a pair that is in the wrong order.`);
      },
    }, String(v)))));
  };
  draw();
}

function searchGame({ level, tip, board, status, finish, done }) {
  const n = g.searchSize(level), limit = g.searchLimit(n), range = { lo: 1, hi: n };
  let used = 0;
  tip.textContent = `A number from 1 to ${n} is hiding, and it dodges. Find it in ${limit} guesses.`;
  const cells = Array.from({ length: n }, (_, i) => h('button', { class: 'num', onclick: () => {
    const v = i + 1;
    if (done() || v < range.lo || v > range.hi) return;
    used++;
    const answer = g.guess(range, v);
    cells.forEach((c, k) => c.classList.toggle('out', k + 1 < range.lo || k + 1 > range.hi));
    if (answer === 'found') { cells[i].classList.remove('out'); cells[i].classList.add('right'); return finish(true, `Found ${v} in ${used} guesses!`); }
    status.textContent = `${v}: the number is ${answer}. ${limit - used} guesses left.`;
    if (used >= limit) finish(false, 'Out of guesses. Cut the range in half each time.');
  } }, String(i + 1)));
  board.replaceChildren(h('div', { class: 'numbers' }, ...cells));
  status.textContent = `${limit} guesses left.`;
}

function hanoiGame({ level, tip, board, status, finish, done }) {
  const n = g.hanoiDiscs(level), par = 2 ** n - 1;
  const pegs = [Array.from({ length: n }, (_, i) => n - i), [], []];
  let moves = 0, from = null;
  tip.textContent = `Move the whole tower to the right peg. Tap a peg, then where to move. Never put a big disc on a small one.`;
  const draw = () => {
    status.textContent = `Moves: ${moves} (best ${par})`;
    board.replaceChildren(h('div', { class: 'pegs' }, ...pegs.map((peg, i) => h('button', {
      class: `peg${from === i ? ' on' : ''}`,
      onclick: () => {
        if (done()) return;
        if (from === null) from = peg.length ? i : null;
        else { if (g.hanoiMove(pegs, from, i)) moves++; from = null; }
        draw();
        if (pegs[2].length === n) finish(true, moves === par ? `Perfect: ${par} moves!` : `Done in ${moves}. The best is ${par}.`);
      },
    }, ...[...peg].reverse().map(d => h('span', { class: 'disc', style: `width:${30 + (d / n) * 70}%` }, String(d)))))));
  };
  draw();
}

function pathGame({ level, tip, board, status, finish, done }) {
  const grid = g.pathGrid(level), n = grid.length, best = g.cheapest(grid);
  const path = [[0, 0]];
  tip.textContent = 'Walk from the top left to the bottom right, only right or down, paying as little as you can.';
  const draw = (show = false) => {
    const total = path.reduce((s, [x, y]) => s + grid[y][x], 0);
    status.textContent = `Cost so far: ${total}`;
    board.replaceChildren(h('div', { class: 'grid', style: `--w:${n}` }, ...grid.flatMap((row, y) => row.map((v, x) => {
      const mine = path.some(p => p[0] === x && p[1] === y);
      const ideal = show && best.path.some(p => p[0] === x && p[1] === y);
      return h('button', { class: `square${mine ? ' mine' : ''}${ideal ? ' ideal' : ''}`, onclick: () => {
        if (done()) return;
        const [px, py] = path.at(-1);
        if (path.length > 1 && x === px && y === py) path.pop();
        else if ((x === px + 1 && y === py) || (x === px && y === py + 1)) path.push([x, y]);
        else return;
        draw();
        if (x === n - 1 && y === n - 1 && path.at(-1)[0] === x && path.at(-1)[1] === y) {
          const cost = path.reduce((s, [a, b]) => s + grid[b][a], 0);
          if (cost > best.cost) draw(true);
          finish(cost === best.cost, cost === best.cost ? `Cheapest possible: ${cost}!` : `You paid ${cost}; the green path costs ${best.cost}.`);
        }
      } }, String(v));
    }))));
  };
  draw();
}

function bfsGame({ level, tip, board, status, finish, done }) {
  const adj = g.bfsGraph(level), n = adj.length, order = [];
  let lives = 3;
  tip.textContent = 'A ripple starts at A. Tap the nodes in breadth-first order: all nearby ones before farther ones.';
  const at = i => [150 + 115 * Math.sin((2 * Math.PI * i) / n), 150 - 115 * Math.cos((2 * Math.PI * i) / n)];
  const draw = () => {
    status.textContent = `${'❤️'.repeat(lives)}  Order: ${order.map(i => 'ABCDEFGHI'[i]).join(' ')}`;
    const lines = adj.flatMap((list, a) => list.filter(b => b > a).map(b => svg('line', { x1: at(a)[0], y1: at(a)[1], x2: at(b)[0], y2: at(b)[1], class: 'edge' })));
    const nodes = adj.map((_, i) => {
      const [x, y] = at(i);
      const node = svg('g', { class: `node${order.includes(i) ? ' seen' : ''}`, role: 'button', 'aria-label': `Node ${'ABCDEFGHI'[i]}`, 'data-i': i },
        svg('circle', { cx: x, cy: y, r: 22 }), svg('text', { x, y: y + 6 }, 'ABCDEFGHI'[i]));
      node.addEventListener('click', () => {
        if (done() || order.includes(i)) return;
        if (g.bfsNext(adj, order).includes(i)) order.push(i);
        else { lives--; buzz(false, ctx.state.sound); }
        draw();
        if (order.length === n) finish(true, `Perfect BFS: ${order.map(k => 'ABCDEFGHI'[k]).join(' ')}`);
        else if (!lives) finish(false, 'Finish the neighbours of the oldest visited node first.');
      });
      return node;
    });
    board.replaceChildren(svg('svg', { viewBox: '0 0 300 300', class: 'graph' }, ...lines, ...nodes));
  };
  draw();
}
