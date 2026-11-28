import { useSyncExternalStore } from 'react';

// Kesara keeps Colombo time (UTC+5:30) whatever the visitor's own clock says.
// Dates are 'YYYY-MM-DD' strings and times are minutes from midnight, both in Colombo.
const OFFSET = 330 * 60000;
const DAY = 86400000;

// ---------------------------------------------------------------- The clock
// Read only in the browser: a pre-rendered page has no "now", so anything that needs it waits for it.
const listeners = new Set();
let timer = null;
let current = null;
const read = () => Math.floor(Date.now() / 60000) * 60000;

function subscribe(listener) {
  listeners.add(listener);
  if (current === null) current = read();
  if (!timer) {
    timer = window.setInterval(() => {
      current = read();
      listeners.forEach((each) => each());
    }, 15000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.clearInterval(timer);
      timer = null;
    }
  };
}

// Milliseconds since 1970, to the minute, or null before the page runs in a browser.
export const useNow = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );

// Colombo's date and time at a moment.
export function colombo(ms) {
  const d = new Date(ms + OFFSET);
  return {
    date: d.toISOString().slice(0, 10),
    minutes: d.getUTCHours() * 60 + d.getUTCMinutes(),
    weekday: d.getUTCDay(),
  };
}

// ---------------------------------------------------------------- Dates
const parse = (date) => Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10));
export const addDays = (date, n) => new Date(parse(date) + n * DAY).toISOString().slice(0, 10);
export const weekdayOf = (date) => new Date(parse(date)).getUTCDay();
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / DAY);

const fmt = (date, options) => new Date(parse(date)).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
export const dayName = (date) => fmt(date, { weekday: 'long' });
export const dayShort = (date) => fmt(date, { weekday: 'short' });
export const dayNumber = (date) => fmt(date, { day: 'numeric' });
export const monthShort = (date) => fmt(date, { month: 'short' });
export const longDate = (date) => fmt(date, { weekday: 'long', day: 'numeric', month: 'long' });
export const shortDate = (date) => fmt(date, { weekday: 'short', day: 'numeric', month: 'short' });

// "4:30 pm", as times are written in Sri Lanka.
export function formatTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
export const formatSpan = (start, minutes) => `${formatTime(start)}–${formatTime(start + minutes)}`;

// "Today", "Tomorrow" or the weekday and date.
export function relativeDay(date, today) {
  if (!today) return shortDate(date);
  const gap = daysBetween(today, date);
  if (gap === 0) return 'Today';
  if (gap === 1) return 'Tomorrow';
  if (gap === -1) return 'Yesterday';
  return shortDate(date);
}

// ---------------------------------------------------------------- Poya days
// The salon closes on Poya, the full-moon holiday. Dates confirmed in the government calendar are listed;
// any other month falls back to the astronomical full moon in Colombo, which can be a day out.
const KNOWN_POYA = {
  '2026-12-23': 'Unduvap Poya',
  '2027-01-22': 'Duruthu Poya',
};
const REFERENCE_FULL_MOON = Date.UTC(2000, 0, 21, 4, 41);
const SYNODIC = 29.530588853 * DAY;

function poyaDatesNear(date) {
  const at = parse(date);
  const k = Math.round((at - REFERENCE_FULL_MOON) / SYNODIC);
  return [k - 1, k, k + 1].map((n) => new Date(REFERENCE_FULL_MOON + n * SYNODIC + OFFSET).toISOString().slice(0, 10));
}

export function poyaName(date) {
  if (KNOWN_POYA[date]) return KNOWN_POYA[date];
  const month = date.slice(0, 7);
  // A month with a confirmed date uses only that one.
  if (Object.keys(KNOWN_POYA).some((known) => known.startsWith(month))) return null;
  return poyaDatesNear(date).includes(date) ? 'Poya day' : null;
}

// "today", "tomorrow" or "on Monday", to finish a sentence.
export function whenWord(date, today) {
  const gap = today ? daysBetween(today, date) : null;
  if (gap === 0) return 'today';
  if (gap === 1) return 'tomorrow';
  return `on ${dayName(date)}`;
}

// "today", "tomorrow" or "Mon 1 Dec", for "Next free …" lines.
export function dayPhrase(date, today) {
  const gap = today ? daysBetween(today, date) : null;
  if (gap === 0) return 'today';
  if (gap === 1) return 'tomorrow';
  return shortDate(date);
}
