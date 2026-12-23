// One hint at a time: idea by idea, then Hinglish, then (where possible) the next move.
import { h } from './ui.js';

export function hintBox(hints, { hinglish, next, nextLabel = '🎯 Show me the next move' } = {}) {
  const list = h('ol', { class: 'hints' });
  const all = [...hints, ...(hinglish ? [`🇮🇳 ${hinglish}`] : [])];
  let shown = 0;
  const label = () => (shown < all.length ? `💡 Hint ${shown + 1} of ${all.length + (next ? 1 : 0)}` : next ? nextLabel : '💡 No more hints');
  const button = h('button', { class: 'quiet hint', onclick: () => {
    if (shown < all.length) list.append(h('li', {}, all[shown++]));
    else if (next) next();
    button.textContent = label();
    button.disabled = shown >= all.length && !next;
  } }, label());
  return h('div', {}, button, list);
}

// For the older level games.
export const GAME_HINTS = {
  quiz: [['Read the question twice, then look at the picture.', 'Work through it on the picture, one node or item at a time.', 'Cross out options that start wrongly.'], 'Picture pe ek-ek step chalao, galat option hatate jao.'],
  walk: [['Say the order aloud: where does the root come?', 'Preorder: root first. Postorder: root last.', 'Inorder of a search tree is sorted order.', 'Level order goes row by row.'], 'Root kab aata hai, pehle wahi socho.'],
  bst: [['Start at the root every time.', 'Smaller goes left, bigger goes right.', 'Keep going until you reach an empty spot.'], 'Chhota left, bada right, jab tak khaali jagah na mile.'],
  heap: [['Look for a child bigger than its parent.', 'Of two siblings, move the bigger one.', 'Fix from the bottom up.'], 'Jo child parent se bada hai aur bhai se bhi bada, use upar karo.'],
  brackets: [['Opener: push.', 'Closer: compare with the top of the stack.', 'Mismatch or empty stack: invalid.', 'Anything left at the end: invalid.'], 'Kholne wala push, band karne wala top se match karo.'],
  list: [['Save the next node first, or you lose the list.', 'Then turn the arrow around.', 'Then move prev forward.', 'Then move curr forward.'], 'Pehle next bacha lo, phir arrow palto.'],
  mst: [['Find the smallest cost on the board.', 'Skip it if both ends are already connected.', 'Stop when every node is joined.'], 'Sabse sasta edge lo jo loop na banaye.'],
  sort: [['Compare neighbours.', 'Swap only if the left one is taller.', 'The tallest reaches the end first.'], 'Sirf tab swap karo jab left wala bada ho.'],
  search: [['Guess the middle of what is left.', 'Each answer removes half.', 'Never guess near an edge early.'], 'Hamesha beech ka number guess karo.'],
  hanoi: [['To move n discs, first move n−1 out of the way.', 'Odd number of discs: start by going to the right peg.', 'Never move the same disc twice in a row.'], 'Upar ke n-1 disc side me rakho, bada disc le jao, phir wapas lao.'],
  path: [['Cheapest next step is not always best.', 'Work out the best cost for each cell.', 'Cost = own number + smaller of top and left.'], 'Har cell ka sabse sasta total nikalo.'],
  bfs: [['Visit all neighbours of A first.', 'Then neighbours of the earliest visited node.', 'It is a queue: first in, first out.'], 'Pehle paas wale, phir door wale.'],
};
