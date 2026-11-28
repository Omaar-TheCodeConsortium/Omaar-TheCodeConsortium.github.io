import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { demoBookings, nowInColombo } from './diary.js';
import { useNow } from './time.js';

// Bookings and reviews made on this site, kept in the browser so they survive a reload and block
// their time in the diary. Nothing leaves the visitor's computer.
const KEY = 'kesara-v1';
const EMPTY = { bookings: [], demo: {}, reviews: [] };
const listeners = new Set();
let state = null;

function load() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    return saved ? { ...EMPTY, ...saved } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function save(next) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private windows can refuse storage; the booking still works until the page is closed.
  }
  listeners.forEach((each) => each());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key !== KEY) return;
    state = load();
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

const snapshot = () => {
  if (state === null) state = load();
  return state;
};

export function useKesara() {
  const saved = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const now = useNow();
  const nowInfo = useMemo(() => nowInColombo(now), [now]);
  const today = nowInfo?.date;

  // The demo customer's visits, with any changes made to them while trying the site.
  const bookings = useMemo(() => {
    const demo = demoBookings(today ? nowInfo : null).map((booking) => ({ ...booking, ...saved.demo[booking.ref] }));
    return [...saved.bookings, ...demo];
    // Recomputed per day, not per minute.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved, today]);

  const add = useCallback((booking) => save({ ...snapshot(), bookings: [booking, ...snapshot().bookings] }), []);

  const update = useCallback((ref, patch) => {
    const current = snapshot();
    if (current.bookings.some((booking) => booking.ref === ref)) {
      save({ ...current, bookings: current.bookings.map((booking) => (booking.ref === ref ? { ...booking, ...patch } : booking)) });
    } else {
      save({ ...current, demo: { ...current.demo, [ref]: { ...current.demo[ref], ...patch } } });
    }
  }, []);

  const addReview = useCallback((review) => save({ ...snapshot(), reviews: [review, ...snapshot().reviews] }), []);
  const resetDemo = useCallback(() => save({ ...snapshot(), demo: {} }), []);

  return { bookings, reviews: saved.reviews, nowInfo, add, update, addReview, resetDemo };
}
