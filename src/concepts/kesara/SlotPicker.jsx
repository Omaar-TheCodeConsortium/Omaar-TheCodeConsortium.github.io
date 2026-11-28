import { useMemo, useRef, useState } from 'react';
import { stylistById } from './data.js';
import { WINDOW, dayWithBookings, freeOnDate, freeStarts, shopDay, STEP } from './diary.js';
import { addDays, dayNumber, dayShort, formatSpan, formatTime, longDate, monthShort } from './time.js';
import { gsap, reducedMotion, useGSAP } from './motion.js';

// Picking a time: a strip of days, a board of the chosen day with everyone's booked time blocked out,
// and the free start times as buttons. Only start times with room for the whole appointment are offered.
//
// value: { date, start, stylist } or null. stylists: the ids that can do the work. ignore: a booking
// being moved, which doesn't block itself.

const part = (start) => (start < 12 * 60 ? 'Morning' : start < 17 * 60 ? 'Afternoon' : 'Evening');

function useFreeDays(stylists, minutes, nowInfo, own, ignore) {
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

function DayStrip({ days, date, onPick }) {
  const most = Math.max(1, ...days.map((day) => day.free.length));
  return (
    <div className="ks-days" role="radiogroup" aria-label="Day">
      {days.map((day, i) => {
        const newMonth = i === 0 || day.date.slice(5, 7) !== days[i - 1].date.slice(5, 7);
        const empty = !day.free.length;
        const note = !day.shop.open ? 'Poya' : empty ? 'Full' : `${day.free.length} times`;
        return (
          <button
            key={day.date}
            type="button"
            role="radio"
            aria-checked={day.date === date}
            aria-label={`${longDate(day.date)}, ${!day.shop.open ? day.shop.reason : empty ? 'fully booked' : `${day.free.length} start times free`}`}
            className="ks-day"
            data-empty={empty ? '' : undefined}
            onClick={() => onPick(day.date)}
          >
            <span className="ks-day-name">{i === 0 ? 'Today' : dayShort(day.date)}</span>
            <span className="ks-day-num">{dayNumber(day.date)}</span>
            <span className="ks-day-month">{newMonth ? monthShort(day.date) : ' '}</span>
            <span className="ks-day-meter" aria-hidden="true">
              <span style={{ transform: `scaleX(${day.free.length / most})` }}></span>
            </span>
            <span className="ks-day-note">{note}</span>
          </button>
        );
      })}
    </div>
  );
}

function Board({ stylists, date, minutes, nowInfo, own, ignore, value, onPick }) {
  const root = useRef(null);
  const [ghost, setGhost] = useState(null);
  const rows = stylists.map((id) => {
    const day = dayWithBookings(id, date, nowInfo.date, own, ignore);
    return { id, day, starts: new Set(freeStarts(day, minutes, date, nowInfo)) };
  });
  const working = rows.filter((row) => row.day.working);
  const from = Math.min(...working.map((row) => row.day.start), 9 * 60);
  const to = Math.max(...working.map((row) => row.day.end), 18 * 60);
  const span = to - from;
  const x = (t) => `${(((t - from) / span) * 100).toFixed(3)}%`;
  const w = (m) => `${((m / span) * 100).toFixed(3)}%`;
  const hours = [];
  for (let h = Math.ceil(from / 60) * 60; h <= to; h += 60) hours.push(h);
  const nowLine = nowInfo.date === date && nowInfo.minutes > from && nowInfo.minutes < to ? nowInfo.minutes : null;

  // The day's bookings slide in from the left of the board when the day changes.
  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.from(root.current.querySelectorAll('.ks-blk'), {
        scaleX: 0,
        transformOrigin: '0% 50%',
        duration: 0.9,
        ease: 'expo.out',
        stagger: { each: 0.012, from: 'start' },
      });
    },
    { dependencies: [date, stylists.join()], scope: root },
  );

  const pointAt = (event, row) => {
    const box = event.currentTarget.getBoundingClientRect();
    const t = from + Math.floor((((event.clientX - box.left) / box.width) * span) / STEP) * STEP;
    // Snap back to the nearest start that fits, if the pointer is just past one.
    for (let back = 0; back <= 30; back += STEP) if (row.starts.has(t - back)) return t - back;
    return null;
  };

  return (
    <div className="ks-board" ref={root} data-single={stylists.length === 1 ? '' : undefined}>
      <div className="ks-board-scale" aria-hidden="true">
        {hours.map((h) => (
          <span key={h} style={{ left: x(h) }}>
            {formatTime(h).replace(':00', '')}
          </span>
        ))}
      </div>
      {rows.map((row) => {
        const person = stylistById(row.id);
        return (
          <div className="ks-board-row" key={row.id}>
            <span className="ks-board-name">
              {person.first}
              {!row.day.working ? <small>{row.day.reason.replace(`${person.first}’s `, '')}</small> : null}
            </span>
            {/* Pointer users can pick straight from the board; the same times are buttons below for everyone else. */}
            <div
              className="ks-board-track"
              aria-hidden="true"
              data-off={row.day.working ? undefined : ''}
              onPointerMove={(event) => {
                const t = pointAt(event, row);
                setGhost(t === null ? null : { id: row.id, start: t });
              }}
              onPointerLeave={() => setGhost(null)}
              onClick={(event) => {
                const t = pointAt(event, row);
                if (t !== null) onPick({ date, start: t, stylist: row.id });
              }}
            >
              {hours.map((h) => (
                <i key={h} className="ks-board-hour" style={{ left: x(h) }}></i>
              ))}
              {row.day.working && row.day.start > from ? <span className="ks-blk ks-blk--closed" style={{ left: 0, width: w(row.day.start - from) }}></span> : null}
              {row.day.working && row.day.end < to ? <span className="ks-blk ks-blk--closed" style={{ left: x(row.day.end), width: w(to - row.day.end) }}></span> : null}
              {nowLine !== null && row.day.working ? <span className="ks-blk ks-blk--past" style={{ left: 0, width: w(nowLine - from) }}></span> : null}
              {row.day.busy.map((block) => (
                <span key={`${block.start}-${block.kind}`} className={`ks-blk ks-blk--${block.kind}`} style={{ left: x(block.start), width: w(block.end - block.start) }}>
                  {block.kind === 'lunch' ? <em>Lunch</em> : block.kind === 'yours' ? <em>Yours</em> : null}
                </span>
              ))}
              {ghost && ghost.id === row.id && !(value && value.date === date && value.stylist === row.id && value.start === ghost.start) ? (
                <span className="ks-ghost" style={{ left: x(ghost.start), width: w(minutes) }}>
                  <em>{formatTime(ghost.start)}</em>
                </span>
              ) : null}
              {value && value.date === date && value.stylist === row.id ? (
                <span className="ks-pick" style={{ left: x(value.start), width: w(minutes) }}>
                  <em>{formatTime(value.start)}</em>
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
      {nowLine !== null ? (
        <span className="ks-board-now" style={{ '--now': ((nowLine - from) / span).toFixed(4) }} aria-hidden="true">
          <em>now</em>
        </span>
      ) : null}
      <p className="ks-board-key" aria-hidden="true">
        <span className="ks-key ks-key--booked">Booked</span>
        <span className="ks-key ks-key--free">Free</span>
        <span className="ks-key ks-key--pick">Your time</span>
      </p>
    </div>
  );
}

function Times({ free, date, value, onPick, stylistChoice }) {
  const groups = ['Morning', 'Afternoon', 'Evening'].map((name) => ({ name, items: free.filter((slot) => part(slot.start) === name) })).filter((group) => group.items.length);
  const chosen = value && value.date === date ? free.find((slot) => slot.start === value.start) : null;

  // Arrow keys move between the time buttons, as in any grid of choices.
  const onKeyDown = (event) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(event.key in keys)) return;
    const buttons = [...event.currentTarget.querySelectorAll('.ks-time')];
    const index = buttons.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    buttons[Math.max(0, Math.min(buttons.length - 1, index + keys[event.key]))].focus();
  };

  if (!free.length) return <p className="ks-times-empty">Nothing free this day. Try another day, or choose “First available”.</p>;

  return (
    <div className="ks-times" onKeyDown={onKeyDown}>
      {groups.map((group) => (
        <fieldset key={group.name} className="ks-times-group">
          <legend>{group.name}</legend>
          <div className="ks-times-list">
            {group.items.map((slot) => {
              const selected = chosen?.start === slot.start;
              const names = slot.who.map((id) => stylistById(id).first);
              return (
                <button
                  key={slot.start}
                  type="button"
                  className="ks-time"
                  aria-pressed={selected}
                  aria-label={`${longDate(date)}, ${formatTime(slot.start)}, with ${names.join(' or ')}, free`}
                  onClick={() => onPick({ date, start: slot.start, stylist: selected ? value.stylist : slot.who[0] })}
                >
                  {formatTime(slot.start)}
                  {stylistChoice === 'any' && slot.who.length > 1 ? <small aria-hidden="true">{slot.who.length}</small> : null}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      {chosen && stylistChoice === 'any' && chosen.who.length > 1 ? (
        <div className="ks-who-pick" role="radiogroup" aria-label={`Who at ${formatTime(chosen.start)}`}>
          <span>At {formatTime(chosen.start)}, with</span>
          {chosen.who.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={value.stylist === id} onClick={() => onPick({ ...value, stylist: id })}>
              {stylistById(id).first}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function SlotPicker({ stylists, stylistChoice, minutes, nowInfo, own, ignore = null, value, onChange }) {
  const days = useFreeDays(stylists, minutes, nowInfo, own, ignore);
  const firstOpen = days.find((day) => day.free.length)?.date ?? days[0]?.date;
  const [picked, setPicked] = useState(null);
  const date = value?.date ?? (picked && days.some((day) => day.date === picked) ? picked : firstOpen);
  const today = days.find((day) => day.date === date);

  if (!nowInfo) return <p className="ks-times-empty">Loading today’s diary…</p>;
  if (!days.length || !date) return null;

  return (
    <div className="ks-slots">
      <DayStrip
        days={days}
        date={date}
        onPick={(next) => {
          setPicked(next);
          if (value) onChange(null);
        }}
      />
      <p className="ks-slots-day" aria-live="polite">
        <strong>{longDate(date)}</strong>
        {today && !today.shop.open ? ` · ${today.shop.reason}` : today ? ` · ${today.free.length ? `${today.free.length} start times free for ${minutes} minutes` : 'fully booked'}` : ''}
        {value ? <span className="ks-slots-chosen"> · Chosen: {formatSpan(value.start, minutes)} with {stylistById(value.stylist).first}</span> : null}
      </p>
      {today?.shop.open ? (
        <>
          <Board stylists={stylists} date={date} minutes={minutes} nowInfo={nowInfo} own={own} ignore={ignore} value={value} onPick={onChange} />
          <Times free={today.free} date={date} value={value} onPick={onChange} stylistChoice={stylistChoice} />
        </>
      ) : (
        <p className="ks-times-empty">The shop is closed on Poya days. Pick another day.</p>
      )}
    </div>
  );
}
