// The appointment diary: who is working when, what is already booked, and which start times are free.
// The other customers' bookings are invented, from a fixed seed per person per day, so the diary looks
// lived-in, is the same on every visit and always starts from today. Bookings made on this site are
// added on top (see ./store.js) and block their time like any other.
import { SERVICES, TEAM, serviceById, stylistById } from './data.js';
import { addDays, colombo, daysBetween, poyaName, weekdayOf } from './time.js';

export const STEP = 15; // start times fall on the quarter hour
export const LUNCH = 45;
export const LEAD = 30; // the soonest you can book today is half an hour from now
export const WINDOW = 14; // days ahead you can book

// The shop's hours by weekday (0 = Sunday), in minutes from midnight.
export const HOURS = [
  { open: 9 * 60, close: 18 * 60 },
  { open: 9 * 60, close: 20 * 60 },
  { open: 9 * 60, close: 20 * 60 },
  { open: 9 * 60, close: 20 * 60 },
  { open: 9 * 60, close: 20 * 60 },
  { open: 9 * 60, close: 20 * 60 },
  { open: 8 * 60 + 30, close: 20 * 60 },
];

// How full the invented diary is on each weekday: Fridays and Saturdays go first.
const BUSY = [0.5, 0.32, 0.36, 0.4, 0.44, 0.56, 0.62];

// ---------------------------------------------------------------- Seeded randomness
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- One person's day
const cache = new Map();

// Whether the shop is open on a date, and why not.
export function shopDay(date) {
  const poya = poyaName(date);
  if (poya) return { open: false, reason: `Closed for ${poya}` };
  return { open: true, ...HOURS[weekdayOf(date)] };
}

// A stylist's day as the other customers have booked it: hours, lunch and the invented bookings.
// `today` makes the diary fuller close to the day, as a real one is.
export function stylistDay(stylistId, date, today) {
  const key = `${stylistId}|${date}|${today}`;
  if (cache.has(key)) return cache.get(key);
  const person = stylistById(stylistId);
  const shop = shopDay(date);
  const weekday = weekdayOf(date);
  let day;
  if (!shop.open) day = { working: false, reason: shop.reason, busy: [] };
  else if (person.off === weekday) day = { working: false, reason: `${person.first}’s day off`, busy: [] };
  else {
    const rand = random(hash(key.slice(0, key.lastIndexOf('|'))));
    const ahead = today ? Math.max(0, daysBetween(today, date)) : 3;
    const fill = BUSY[weekday] * (1.12 - Math.min(ahead, 13) * 0.04);
    const lunch = { start: person.lunch, end: person.lunch + LUNCH, kind: 'lunch' };
    const lengths = SERVICES.filter((service) => service.who.includes(stylistId)).map((service) => service.minutes);
    const busy = [lunch];
    let t = shop.open;
    while (t < shop.close) {
      if (t >= lunch.start && t < lunch.end) {
        t = lunch.end;
        continue;
      }
      if (rand() < fill) {
        let length = lengths[Math.floor(rand() * lengths.length)];
        // Long appointments are rarer than short ones.
        if (length > 120 && rand() < 0.6) length = lengths[0];
        const end = Math.min(t + length, shop.close);
        const clash = end > lunch.start && t < lunch.start;
        const finish = clash ? lunch.start : end;
        if (finish - t >= STEP) busy.push({ start: t, end: finish, kind: 'booked' });
        t = finish;
      } else {
        t += STEP * (2 + Math.floor(rand() * 3));
      }
    }
    busy.sort((a, b) => a.start - b.start);
    day = { working: true, start: shop.open, end: shop.close, busy };
  }
  cache.set(key, day);
  return day;
}

// ---------------------------------------------------------------- Free times
const overlaps = (start, end, block) => start < block.end && end > block.start;

// The day with this site's bookings added. `own` is the list from the store; `ignore` leaves one
// booking out, so a booking being moved doesn't block itself.
export function dayWithBookings(stylistId, date, today, own = [], ignore = null) {
  const base = stylistDay(stylistId, date, today);
  if (!base.working) return base;
  const extra = own
    .filter((booking) => booking.status === 'booked' && booking.stylist === stylistId && booking.date === date && booking.ref !== ignore)
    .map((booking) => ({ start: booking.start, end: booking.start + booking.minutes, kind: 'yours', ref: booking.ref }));
  return { ...base, busy: [...base.busy, ...extra].sort((a, b) => a.start - b.start) };
}

// Start times when a stylist has `minutes` free in a row. `nowInfo` is Colombo's date and time now.
export function freeStarts(day, minutes, date, nowInfo) {
  if (!day.working) return [];
  const starts = [];
  const earliest = nowInfo && nowInfo.date === date ? Math.ceil((nowInfo.minutes + LEAD) / STEP) * STEP : 0;
  if (nowInfo && date < nowInfo.date) return [];
  for (let t = day.start; t + minutes <= day.end; t += STEP) {
    if (t < earliest) continue;
    if (day.busy.some((block) => overlaps(t, t + minutes, block))) continue;
    starts.push(t);
  }
  return starts;
}

// The free start times on a date for any of `stylistIds`: [{ start, who: [ids] }].
export function freeOnDate(stylistIds, date, minutes, nowInfo, own, ignore) {
  const byStart = new Map();
  for (const id of stylistIds) {
    const day = dayWithBookings(id, date, nowInfo?.date, own, ignore);
    for (const start of freeStarts(day, minutes, date, nowInfo)) {
      if (!byStart.has(start)) byStart.set(start, []);
      byStart.get(start).push(id);
    }
  }
  return [...byStart.entries()].sort((a, b) => a[0] - b[0]).map(([start, who]) => ({ start, who }));
}

// The first free time for a stylist, searching forward from now: { date, start } or null.
export function nextFree(stylistId, minutes, nowInfo, own = []) {
  if (!nowInfo) return null;
  for (let i = 0; i < WINDOW; i += 1) {
    const date = addDays(nowInfo.date, i);
    const starts = freeStarts(dayWithBookings(stylistId, date, nowInfo.date, own), minutes, date, nowInfo);
    if (starts.length) return { date, start: starts[0] };
  }
  return null;
}

// What the chairs are doing right now, for the home page.
export function chairsNow(nowInfo, own = []) {
  const shop = shopDay(nowInfo.date);
  const chairs = TEAM.map((person) => {
    const day = dayWithBookings(person.id, nowInfo.date, nowInfo.date, own);
    const t = nowInfo.minutes;
    if (!day.working || t < day.start || t >= day.end) return { id: person.id, state: 'off' };
    const block = day.busy.find((each) => t >= each.start && t < each.end);
    if (!block) return { id: person.id, state: 'free' };
    return { id: person.id, state: block.kind === 'lunch' ? 'break' : 'busy', until: block.end };
  });
  const open = shop.open && nowInfo.minutes >= shop.open && nowInfo.minutes < shop.close;
  // A walk-in waits until the first chair has half an hour free.
  let wait = null;
  if (open) {
    const soonest = TEAM.map((person) => freeStarts(dayWithBookings(person.id, nowInfo.date, nowInfo.date, own), 30, nowInfo.date, { ...nowInfo, minutes: nowInfo.minutes - LEAD })[0]).filter(
      (start) => start !== undefined,
    );
    if (soonest.length) wait = Math.max(0, Math.min(...soonest) - nowInfo.minutes);
  }
  return { open, shop, chairs, wait };
}

// The shop's next opening, for when it is closed now.
export function nextOpening(nowInfo) {
  for (let i = 0; i < 10; i += 1) {
    const date = addDays(nowInfo.date, i);
    const shop = shopDay(date);
    if (!shop.open) continue;
    if (i === 0 && nowInfo.minutes >= shop.open) continue;
    return { date, start: shop.open };
  }
  return null;
}

// ---------------------------------------------------------------- Bookings
export const bookingMinutes = (serviceIds) => serviceIds.reduce((sum, id) => sum + serviceById(id).minutes, 0);

export function newReference() {
  const letters = 'ACDEFHJKMNPRTVWXY';
  const pick = () => letters[Math.floor(Math.random() * letters.length)];
  return `KH-${Math.floor(1000 + Math.random() * 9000)}${pick()}`;
}

// Phone numbers compared by their digits, with +94 or 94 read as a leading 0.
export function normalisePhone(text) {
  let digits = String(text).replace(/\D/g, '');
  if (digits.startsWith('94') && digits.length === 11) digits = `0${digits.slice(2)}`;
  if (digits.length === 9 && digits.startsWith('7')) digits = `0${digits}`;
  return digits;
}
export const formatPhone = (digits) => (digits.length === 10 ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}` : digits);
export const validPhone = (text) => /^0\d{9}$/.test(normalisePhone(text));

// ---------------------------------------------------------------- The demo customer
// Anyone can look up this number to see what a regular customer sees: one visit coming up and three
// behind them, one still waiting for feedback. The dates follow today.
export const DEMO_PHONE = '0700000000';
export const DEMO_NAME = 'Sachini Wijesinghe';

export function demoBookings(nowInfo) {
  if (!nowInfo) return [];
  const today = nowInfo.date;
  const make = (ref, stylist, services, offset, prefer, extra = {}) => {
    const date = addDays(today, offset);
    const minutes = bookingMinutes(services);
    const day = stylistDay(stylist, date, today);
    // The first free time from the preferred hour, so the demo visit never sits on top of another booking.
    let start = prefer;
    if (day.working) {
      const free = freeStarts(day, minutes, date, null).filter((t) => t >= prefer);
      start = free[0] ?? freeStarts(day, minutes, date, null).at(-1) ?? prefer;
    }
    return { ref, phone: DEMO_PHONE, name: DEMO_NAME, email: '', note: '', stylist, services, date, start, minutes, status: 'booked', demo: true, ...extra };
  };
  // The upcoming visit avoids Tharushi's day off and Poya by moving a day at a time.
  let ahead = 3;
  while (!stylistDay('tharushi', addDays(today, ahead), today).working && ahead < 10) ahead += 1;
  return [
    make('KH-4821T', 'tharushi', ['root-colour', 'toner'], ahead, 16 * 60),
    make('KH-3907M', 'kavitha', ['ladies-cut'], -9, 11 * 60, { feedback: null }),
    make('KH-2265C', 'nadeeka', ['blow-dry'], -41, 17 * 60, { feedback: { rating: 4, text: 'Lovely blow-dry. It lasted two days in the humidity.' } }),
    make('KH-1480P', 'tharushi', ['balayage'], -78, 10 * 60, { feedback: { rating: 5, text: '' } }),
  ];
}

// Whether an appointment is over, by Colombo's clock.
export function isPast(booking, nowInfo) {
  if (!nowInfo) return false;
  if (booking.date !== nowInfo.date) return booking.date < nowInfo.date;
  return booking.start + booking.minutes <= nowInfo.minutes;
}

export const nowInColombo = (ms) => (ms === null ? null : colombo(ms));
