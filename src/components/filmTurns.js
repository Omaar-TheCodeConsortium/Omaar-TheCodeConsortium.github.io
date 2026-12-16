// Only one film on a page plays at a time. Films on screen take turns, in page order.
// A film joins with { visible, paused, top(), sync() }; sync is called whenever its turn starts or ends.
const line = [];
let current = null;

const inOrder = () => line.filter((film) => film.visible && !film.paused).sort((a, b) => a.top() - b.top());

export const hasTurn = (film) => current === film;
export const isWaiting = (film) => film.visible && current !== null && current !== film;

export function give(film) {
  if (current === film) return;
  const before = current;
  current = film;
  before?.sync();
  film?.sync();
}

// Call after a film comes into view, leaves it, or is paused.
export function settle() {
  if (!current || !line.includes(current) || !current.visible || current.paused) give(inOrder()[0] ?? null);
}

// At the end of a film, hand over to the next one on screen. False if it is the only one.
export function passOn(film) {
  const waiting = inOrder();
  if (waiting.length < 2) return false;
  give(waiting[(waiting.indexOf(film) + 1) % waiting.length]);
  return true;
}

export function join(film) {
  line.push(film);
  return () => {
    line.splice(line.indexOf(film), 1);
    if (current === film) current = null;
    settle();
  };
}
