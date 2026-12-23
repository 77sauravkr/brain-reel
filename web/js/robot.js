// Program = list of nodes: 'F' 'L' 'R' 'P' 'D' 'f', or {op:'x', n, body} / {op:'W', body}.
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export function parse(text = '') {
  const tokens = text.match(/\d+\(|W\(|\)|[FLRPDf]/g) || [];
  const root = [];
  const stack = [root];
  for (const t of tokens) {
    const top = stack[stack.length - 1];
    if (t === ')') stack.pop();
    else if (t.endsWith('(')) {
      const node = t === 'W(' ? { op: 'W', body: [] } : { op: 'x', n: parseInt(t, 10), body: [] };
      top.push(node);
      stack.push(node.body);
    } else top.push(t);
  }
  return root;
}
export const size = list => list.reduce((n, x) => n + 1 + (x.body ? size(x.body) : 0), 0);

export function load(map) {
  const state = { w: Math.max(...map.map(r => r.length)), h: map.length, walls: new Set(), boxes: new Set(), goals: new Set(), x: 0, y: 0, dir: 1, held: false };
  map.forEach((row, y) => [...row].forEach((c, x) => {
    const at = `${x},${y}`;
    if (c === '#') state.walls.add(at);
    if (c === 'B') state.boxes.add(at);
    if (c === 'G') state.goals.add(at);
    if (c === 'R') { state.x = x; state.y = y; }
  }));
  return state;
}
const ahead = s => {
  const [dx, dy] = DIRS[s.dir];
  const x = s.x + dx, y = s.y + dy;
  return { x, y, blocked: x < 0 || y < 0 || x >= s.w || y >= s.h || s.walls.has(`${x},${y}`) };
};
export const won = s => (s.hadBoxes ? !s.held && [...s.goals].every(g => s.boxes.has(g)) : s.goals.has(`${s.x},${s.y}`));

// Returns every frame for animation; stops after `limit` steps so loops cannot hang.
export function run(level, main, fn = [], limit = 300) {
  const s = load(level.map);
  s.hadBoxes = s.boxes.size > 0;
  const snap = () => ({ x: s.x, y: s.y, dir: s.dir, held: s.held, boxes: [...s.boxes] });
  const frames = [snap()];
  let steps = 0, depth = 0, error = '';
  const act = op => {
    const here = `${s.x},${s.y}`;
    if (op === 'L') s.dir = (s.dir + 3) % 4;
    if (op === 'R') s.dir = (s.dir + 1) % 4;
    if (op === 'F') {
      const n = ahead(s);
      if (n.blocked) error = 'Bumped into a wall';
      else { s.x = n.x; s.y = n.y; }
    }
    if (op === 'P') {
      if (s.held || !s.boxes.has(here)) error = s.held ? 'Already carrying a box' : 'No box here';
      else { s.boxes.delete(here); s.held = true; }
    }
    if (op === 'D') {
      if (!s.held || s.boxes.has(here)) error = s.held ? 'There is a box here already' : 'Nothing to drop';
      else { s.boxes.add(here); s.held = false; }
    }
    frames.push(snap());
  };
  const exec = list => {
    for (const node of list) {
      if (error || ++steps > limit) { error ||= 'Too many steps: is something looping forever?'; return; }
      if (node === 'f') {
        if (++depth > 20) error = 'f calls itself too deeply';
        else exec(fn);
        depth--;
      } else if (typeof node === 'string') act(node);
      else if (node.op === 'x') for (let i = 0; i < node.n && !error; i++) exec(node.body);
      else while (!error && !ahead(s).blocked) {
        if (++steps > limit || !node.body.length) { error = 'W loop never reaches a wall'; break; }
        exec(node.body);
      }
    }
  };
  exec(main);
  return { frames, error, win: !error && won(s), used: size(main) + size(fn) };
}
