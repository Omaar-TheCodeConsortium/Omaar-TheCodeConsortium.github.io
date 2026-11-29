import { useMemo, useState } from 'react';
import { stylistById } from './data.js';
import { LEAD, WINDOW, freeOnDate, shopDay } from './diary.js';
import { addDays, dayNumber, dayShort, formatSpan, formatTime, longDate, monthShort } from './time.js';

// Picking a time: a row of days, then the day's start times. Free times can be tapped; times that are
// taken stay on the grid in grey, so you can see how the day is filling up. Only start times with room
// for the whole appointment count as free.
//
// value: { date, start, stylist } or null. stylists: the ids that can do the work. ignore: a booking
// being moved, which doesn't block itself. date / onDate: the day shown, when the page wants to choose it.

const GRID = 30;
const part = (start) => (start < 12 * 60 ? 'Morning' : start < 17 * 60 ? 'Afternoon' : 'Evening');

function useDays(stylists, minutes, nowInfo, own, ignore) {
  return useMemo(() => {
    if (!nowInfo || !minutes || !stylists.length) return [];
    return Array.from({ length: WINDOW }, (_, i) => {
      const date = addDays(nowInfo.date, i);
      const shop = shopDay(date);
      const free = shop.open ? freeOnDate(stylists, date, minutes, nowInfo, own, ignore) : [];
      return { date, shop, free };
    });
  }, [stylists, minutes, nowInfo, own, ignore]);
}

// The day's grid of half-hour starts, each free (with who) or taken.
function gridFor(day, minutes, nowInfo) {
  if (!day.shop.open) return [];
  const free = new Map(day.free.map((slot) => [slot.start, slot.who]));
  const earliest = day.date === nowInfo.date ? Math.ceil((nowInfo.minutes + LEAD) / GRID) * GRID : day.shop.open;
  const times = [];
  for (let t = Math.max(day.shop.open, earliest); t + minutes <= day.shop.close; t += GRID) times.push({ start: t, who: free.get(t) ?? [] });
  return times;
}

export default function SlotPicker({ stylists, stylistChoice, minutes, nowInfo, own, ignore = null, value, onChange, initialDate = null }) {
  const days = useDays(stylists, minutes, nowInfo, own, ignore);
  const firstOpen = days.find((day) => day.free.length)?.date ?? days[0]?.date;
  const [picked, setPicked] = useState(initialDate);
  const date = value?.date ?? (picked && days.some((day) => day.date === picked) ? picked : firstOpen);
  const day = days.find((each) => each.date === date);

  if (!nowInfo) return <p className="kh-muted">Loading the diary…</p>;
  if (!days.length || !day) return null;

  const times = gridFor(day, minutes, nowInfo);
  const groups = ['Morning', 'Afternoon', 'Evening'].map((name) => ({ name, items: times.filter((time) => part(time.start) === name) })).filter((group) => group.items.length);
  const chosen = value && value.date === date ? times.find((time) => time.start === value.start) : null;

  // Arrow keys move between the free times, as in any grid of choices.
  const onKeyDown = (event) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(event.key in keys)) return;
    const buttons = [...event.currentTarget.querySelectorAll('button.kh-slot')];
    const index = buttons.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    buttons[Math.max(0, Math.min(buttons.length - 1, index + keys[event.key]))].focus();
  };

  return (
    <div className="kh-picker">
      <div className="kh-days" role="radiogroup" aria-label="Day">
        {days.map((each, i) => {
          const empty = !each.free.length;
          const newMonth = i === 0 || each.date.slice(5, 7) !== days[i - 1].date.slice(5, 7);
          return (
            <button
              key={each.date}
              type="button"
              role="radio"
              aria-checked={each.date === date}
              className="kh-day"
              data-empty={empty ? '' : undefined}
              aria-label={`${longDate(each.date)}, ${!each.shop.open ? each.shop.reason : empty ? 'fully booked' : 'times free'}`}
              onClick={() => {
                setPicked(each.date);
                if (value) onChange(null);
              }}
            >
              <span className="kh-day-name">{i === 0 ? 'Today' : dayShort(each.date)}</span>
              <span className="kh-day-num">{dayNumber(each.date)}</span>
              <span className="kh-day-note">{!each.shop.open ? 'Closed' : empty ? 'Full' : newMonth ? monthShort(each.date) : ' '}</span>
            </button>
          );
        })}
      </div>

      <p className="kh-picker-day" aria-live="polite">
        <strong>{longDate(date)}</strong>
        {!day.shop.open ? ` · Closed for ${day.shop.reason}` : ''}
        {value ? ` · ${formatSpan(value.start, minutes)} with ${stylistById(value.stylist).first}` : ''}
      </p>

      {!day.shop.open ? (
        <p className="kh-muted">We close on Poya days. Pick another day.</p>
      ) : !times.some((time) => time.who.length) ? (
        <p className="kh-muted">Nothing free this day. Try another day.</p>
      ) : (
        <div className="kh-slots" onKeyDown={onKeyDown}>
          {groups.map((group) => (
            <fieldset key={group.name} className="kh-slot-group">
              <legend>{group.name}</legend>
              <div className="kh-slot-list">
                {group.items.map((time) =>
                  time.who.length ? (
                    <button
                      key={time.start}
                      type="button"
                      className="kh-slot"
                      aria-pressed={chosen?.start === time.start}
                      aria-label={`${formatTime(time.start)}, free`}
                      onClick={() => onChange({ date, start: time.start, stylist: chosen?.start === time.start ? value.stylist : time.who[0] })}
                    >
                      {formatTime(time.start)}
                    </button>
                  ) : (
                    <span key={time.start} className="kh-slot kh-slot--taken">
                      {formatTime(time.start)}
                      <span className="kh-sr">, taken</span>
                    </span>
                  ),
                )}
              </div>
            </fieldset>
          ))}
          <p className="kh-key">
            <i aria-hidden="true"></i> Taken
          </p>
        </div>
      )}

      {chosen && stylistChoice === 'any' && chosen.who.length > 1 ? (
        <div className="kh-who-pick" role="radiogroup" aria-label={`Who at ${formatTime(chosen.start)}`}>
          <span>At {formatTime(chosen.start)}, with</span>
          {chosen.who.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={value.stylist === id} onClick={() => onChange({ ...value, stylist: id })}>
              {stylistById(id).first}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
