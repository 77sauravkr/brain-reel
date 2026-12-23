// Robot Warehouse. '#' wall, '.' floor, 'R' robot (starts facing east), 'B' box, 'G' goal.
// Win: every goal holds a box; with no boxes, the robot stands on the goal.
const l = (id, name, tip, map, ops, par, solution) => ({ id, name, tip, map, ops, par, solution });
export const LEVELS = [
  l('r1', 'First steps', 'Walk to the green pad.', ['R..G'], ['F'], 3, { main: 'F F F' }),
  l('r2', 'Turn', 'Turn right to face south.', ['R..', '##.', '##G'], ['F', 'L', 'R'], 5, { main: 'F F R F F' }),
  l('r3', 'Long hall', 'A repeat block saves space.', ['R.......G'], ['F', 'x'], 2, { main: '8(F)' }),
  l('r4', 'Delivery', 'Pick the box, drop it on the pad.', ['RB..G'], ['F', 'P', 'D', 'x'], 6, { main: 'F P 3(F) D' }),
  l('r5', 'Staircase', 'Find the pattern that repeats.', ['R.###', '#..##', '##..#', '###.G'], ['F', 'L', 'R', 'x'], 6, { main: '3(F R F L) F' }),
  l('r6', 'Around the block', 'Same moves, four sides.', ['R....', '.###.', '.###.', 'G....'], ['F', 'L', 'R', 'x'], 8, { main: 'R 3(F) L' }),
  l('r7', 'Until the wall', 'W repeats until the robot faces a wall.', ['R.....', '#####.', '#####.', '#####G'], ['F', 'L', 'R', 'W'], 5, { main: 'W(F) R W(F)' }),
  l('r8', 'Two parcels', 'Teach the robot one trip, then reuse it with f.', ['RBG', '.##', '.BG'], ['F', 'L', 'R', 'P', 'D', 'f'], 14, { main: 'f R R F F L F F L f', fn: 'F P F D' }),
  l('r9', 'Zig zag', 'Put the repeating part in f.', ['R..####', '##.####', '##...##', '####.##', '####..G'], ['F', 'L', 'R', 'x', 'f'], 10, { main: '2(f) 2(F)', fn: '2(F) R 2(F) L' }),
  l('r10', 'Big loop', 'One idea, repeated.', ['R...', '###.', '###.', 'G...'], ['F', 'R', 'W', 'x'], 4, { main: '3(W(F) R)' }),
];
