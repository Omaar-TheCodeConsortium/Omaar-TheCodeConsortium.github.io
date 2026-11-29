import { useMemo } from 'react';
import { TEAM } from './data.js';
import { nextFree, nextOpening, shopDay } from './diary.js';
import { useKesha } from './store.js';
import { formatTime, whenWord } from './time.js';

// Open or closed now, in a few words.
export function useShopStatus() {
  const { nowInfo } = useKesha();
  if (!nowInfo) return null;
  const shop = shopDay(nowInfo.date);
  if (shop.open && nowInfo.minutes >= shop.open && nowInfo.minutes < shop.close) return { open: true, text: `Open now, until ${formatTime(shop.close)}` };
  const next = nextOpening(nowInfo);
  const reason = !shop.open ? `${shop.reason}. ` : 'Closed now. ';
  return { open: false, text: next ? `${reason}Opens ${whenWord(next.date, nowInfo.date).replace(/^on /, '')} at ${formatTime(next.start)}` : reason };
}

// The soonest half-hour anyone has free.
export function useSoonest() {
  const { nowInfo, bookings } = useKesha();
  return useMemo(() => {
    if (!nowInfo) return null;
    const found = TEAM.map((person) => nextFree(person.id, 30, nowInfo, bookings)).filter(Boolean);
    found.sort((a, b) => (a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1));
    return found[0] ?? null;
  }, [nowInfo, bookings]);
}


// "3:15 pm today", "tomorrow 9:00 am", or nothing until the diary has loaded in the browser.
export function useNextFreeText() {
  const soonest = useSoonest();
  const { nowInfo } = useKesha();
  if (!soonest || !nowInfo) return null;
  const when = whenWord(soonest.date, nowInfo.date).replace(/^on /, '');
  return when === 'today' ? `${formatTime(soonest.start)} today` : `${when} ${formatTime(soonest.start)}`;
}
