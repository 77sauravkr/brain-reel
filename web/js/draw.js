// SVG and box pictures of data structures.
import { h } from './ui.js';
import { parentOf, height } from './structures.js';

export const svg = (tag, attrs, ...children) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...children);
  return el;
};

export function circle(x, y, label, { cls = '', onclick, name } = {}) {
  const node = svg('g', { class: `node ${cls}` }, svg('circle', { cx: x, cy: y, r: 19 }), svg('text', { x, y: y + 5 }, String(label)));
  if (onclick) {
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', name || String(label));
    node.addEventListener('click', onclick);
  }
  return node;
}

const line = (a, b, cls = 'edge') => svg('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: cls });
const canvas = (w, hgt, parts) => svg('svg', { viewBox: `0 0 ${w} ${hgt}`, class: 'graph' }, ...parts);

// Binary tree, laid out left to right in inorder. `slot` adds a tappable dashed circle on every empty child.
export function tree(root, { mark = () => '', onclick, slot } = {}) {
  const spots = [], edges = [];
  const place = (t, depth, parent, side) => {
    const spot = { t, depth, parent, side };
    if (!t) { if (slot) spots.push(spot); return slot ? spot : null; }
    const left = place(t.left, depth + 1, t, 'left');
    spots.push(spot);
    const right = place(t.right, depth + 1, t, 'right');
    for (const child of [left, right]) if (child) edges.push([spot, child]);
    return spot;
  };
  place(root, 0);
  spots.forEach((p, i) => { p.x = ((i + 0.5) / spots.length) * 340; p.y = 25 + p.depth * 62; });
  const lines = edges.map(([a, b]) => line([a.x, a.y], [b.x, b.y], b.t ? 'edge' : 'edge ghost'));
  const nodes = spots.map(p => (p.t
    ? circle(p.x, p.y, p.t.v, { cls: mark(p.t.v), onclick: onclick && (() => onclick(p.t.v)) })
    : circle(p.x, p.y, '?', { cls: 'slot', name: `${p.side} of ${p.parent.v}`, onclick: () => slot(p) })));
  return canvas(340, (height(root) + (slot ? 1 : 0)) * 62, [...lines, ...nodes]);
}

// Array shown as a complete binary tree.
export function heap(items, { onclick, mark = () => '' } = {}) {
  const at = i => {
    const depth = Math.floor(Math.log2(i + 1)), inRow = i + 1 - 2 ** depth;
    return [((inRow + 0.5) / 2 ** depth) * 340, 25 + depth * 62];
  };
  const lines = items.slice(1).map((_, k) => line(at(parentOf(k + 1)), at(k + 1)));
  const nodes = items.map((v, i) => circle(...at(i), v, { cls: mark(i), onclick: onclick && (() => onclick(i)) }));
  return canvas(340, (Math.floor(Math.log2(items.length)) + 1) * 62, [...lines, ...nodes]);
}

// Nodes on a circle; edges may carry a weight and be tappable.
export function graph(n, edges, { mark = () => '', edgeMark = () => '', onclick, onedge, directed } = {}) {
  const at = i => [170 + 125 * Math.sin((2 * Math.PI * i) / n), 150 - 120 * Math.cos((2 * Math.PI * i) / n)];
  const lines = edges.map((e, i) => line(at(e.a), at(e.b), `edge ${edgeMark(i)}`));
  const labels = edges.flatMap((e, i) => {
    if (e.w === undefined) return [];
    // Off centre, so labels on crossing diagonals stay apart.
    const [ax, ay] = at(e.a), [bx, by] = at(e.b);
    const x = ax + (bx - ax) * 0.38, y = ay + (by - ay) * 0.38;
    const tag = svg('g', { class: `weight ${edgeMark(i)}`, role: 'button', 'aria-label': `Edge ${'ABCDEFGHI'[e.a]}${'ABCDEFGHI'[e.b]} cost ${e.w}` },
      svg('circle', { cx: x, cy: y, r: 13 }), svg('text', { x, y: y + 4 }, String(e.w)));
    if (onedge) tag.addEventListener('click', () => onedge(i));
    return [tag];
  });
  const nodes = Array.from({ length: n }, (_, i) => circle(...at(i), 'ABCDEFGHI'[i], { cls: mark(i), name: `Node ${'ABCDEFGHI'[i]}`, onclick: onclick && (() => onclick(i)) }));
  // Arrow heads stop just short of the target node.
  const arrows = !directed ? [] : edges.map(e => {
    const [ax, ay] = at(e.a), [bx, by] = at(e.b), angle = Math.atan2(by - ay, bx - ax);
    const point = (len, turn) => `${bx - len * Math.cos(angle + turn)},${by - len * Math.sin(angle + turn)}`;
    return svg('polygon', { points: `${point(20, 0)} ${point(33, 0.22)} ${point(33, -0.22)}`, class: 'arrow' });
  });
  return canvas(340, 300, [...lines, ...arrows, ...nodes, ...labels]);
}

export const boxes = (items, cls = '') => h('div', { class: `boxes ${cls}` }, ...items.map(v => h('span', {}, String(v))));

export function picture(p) {
  if (p.type === 'tree') return tree(p.tree);
  if (p.type === 'heap') return heap(p.items);
  if (p.type === 'graph') return graph(p.n, p.edges);
  if (p.type === 'array') return boxes(p.items);
  if (p.type === 'list') return boxes(p.items, 'linked');
  const label = p.type === 'stack' ? 'bottom → top' : 'front → back';
  return h('div', {}, boxes(p.items), h('p', { class: 'muted centre' }, label));
}
