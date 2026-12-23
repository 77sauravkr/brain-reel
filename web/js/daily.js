// The daily 100: the same questions for a date on every device.
import { GENERATORS, seeded } from './gen.js';
import { dayNumber } from './core.js';

export const DAILY = 100;
const WRITTEN = 10; // hand-written questions per day, the rest are generated

const shuffled = (list, r) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Hand-written questions cycle through the whole pool before they repeat.
function written(cards, date) {
  let n = dayNumber(date) * WRITTEN;
  const picked = [];
  for (; picked.length < WRITTEN; n++) {
    const card = shuffled(cards, seeded(`cycle-${Math.floor(n / cards.length)}`))[n % cards.length];
    if (!picked.includes(card)) picked.push(card);
  }
  return picked;
}

export function generated(date, slot) {
  const n = dayNumber(date) * (DAILY - WRITTEN) + slot;
  const g = GENERATORS[n % GENERATORS.length];
  return { ...g(seeded(`g:${date}:${slot}`)), id: `g:${date}:${slot}` };
}

export function dailySet(cards, date) {
  const made = Array.from({ length: DAILY - WRITTEN }, (_, i) => generated(date, i));
  const set = shuffled([...written(cards, date), ...made], seeded(`order-${date}`));
  return set;
}

// A saved mistake is either a hand-written card or rebuilt from its id.
export function byId(cards, id) {
  if (!id.startsWith('g:')) return cards.find(c => c.id === id);
  const [, date, slot] = id.split(':');
  return generated(date, Number(slot));
}
