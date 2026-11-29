import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mark } from './Media.jsx';
import { formatMinutes, serviceById, stylistById } from './data.js';
import { downloadCalendar } from './calendar.js';
import { addDays, colombo, daysBetween, formatTime, shortDate } from './time.js';
import { gsap, reducedMotion, useGSAP } from './motion.js';
import { COMPANY, PATHS } from './site.js';

// A phone showing the messages a customer gets on WhatsApp for a booking: the confirmation straight away,
// a reminder the evening before, and a request for feedback afterwards. A demo of what the salon's
// WhatsApp Business account would send; nothing is sent from here.
//
// `stage` is how many of the three messages have arrived. `first` is the customer's first name.

function messageTimes(booking, createdAt) {
  const created = createdAt ? colombo(createdAt) : { date: addDays(booking.date, -3), minutes: 13 * 60 + 12 };
  const sameDay = created.date === booking.date;
  const dayBefore = daysBetween(created.date, booking.date) === 1;
  const reminder = sameDay
    ? { date: booking.date, minutes: Math.max(created.minutes + 5, booking.start - 120) }
    : { date: addDays(booking.date, -1), minutes: dayBefore ? Math.max(created.minutes + 5, 18 * 60) : 18 * 60 };
  const after = { date: booking.date, minutes: booking.start + booking.minutes + 90 };
  return { created, reminder, after, sameDay };
}

const dayLabel = (date, today) => (date === today ? 'Today' : shortDate(date));

function Ticks() {
  return (
    <svg viewBox="0 0 18 11" width="16" height="10" aria-label="Read" className="kh-chat-ticks">
      <path d="M1 6l3 3 6-7M7 9l1 1 6-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Verified() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-label="Verified business" className="kh-chat-verified">
      <path d="M8 0l2 2.2 3-.4.5 3 2.5 1.7L14.6 9l.4 3-3 .5L10.3 15 8 13.6 5.7 15l-1.7-2.5-3-.5.4-3L0 6.5 2.5 4.8l.5-3 3 .4z" fill="currentColor" />
      <path d="M5 8.2l2 2 4-4.4" fill="none" stroke="#0d0d0e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ChatPhone({ booking, first, stage = 1, createdAt = null, today = null, nowMinutes = null, onRate, rating: givenRating = null, interactive = true }) {
  const root = useRef(null);
  const body = useRef(null);
  const [rating, setRating] = useState(givenRating);
  // A message counts as arrived a moment after its stage is reached; until then the other side is "typing".
  const [arrived, setArrived] = useState(stage);
  if (stage < arrived) setArrived(stage);
  const typing = stage > arrived;
  const times = messageTimes(booking, createdAt);
  const person = stylistById(booking.stylist);
  const what = booking.services.map((id, i) => (i ? serviceById(id).name.toLowerCase() : serviceById(id).name)).join(' and ');
  const lower = what.charAt(0).toLowerCase() + what.slice(1);
  const clock = nowMinutes === null ? '1:12' : formatTime(nowMinutes).replace(/ [ap]m$/, '');

  // Each new message is preceded by a moment of "typing…", then slides up into place.
  useEffect(() => {
    if (stage <= arrived) return undefined;
    const timer = window.setTimeout(() => setArrived(stage), reducedMotion() ? 0 : 900);
    return () => window.clearTimeout(timer);
  }, [stage, arrived]);

  useGSAP(
    () => {
      if (typing || reducedMotion()) return;
      const last = body.current.querySelector(`[data-message="${stage}"]`);
      if (last) gsap.from(last, { y: 26, opacity: 0, scale: 0.96, transformOrigin: '0% 100%', duration: 0.7, ease: 'expo.out' });
      body.current.scrollTo({ top: body.current.scrollHeight, behavior: 'smooth' });
    },
    { dependencies: [typing, stage], scope: root },
  );

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight, behavior: 'smooth' });
  }, [rating]);

  const rate = (stars) => {
    if (!interactive) return;
    setRating(stars);
    onRate?.(stars);
  };

  const visible = typing ? stage - 1 : stage;
  // A date line above a message whose day differs from the one before it.
  const dates = [times.created.date, times.reminder.date, times.after.date];
  const day = (index) =>
    index > 0 && dates[index] === dates[index - 1] ? null : (
      <p className="kh-chat-day">
        <span>{dayLabel(dates[index], today)}</span>
      </p>
    );

  return (
    <figure className="kh-phone" ref={root}>
      <div className="kh-phone-frame">
        <div className="kh-phone-status" aria-hidden="true">
          <span>{clock}</span>
          <span className="kh-phone-icons">
            <i></i>
            <i></i>
            <i></i>
          </span>
        </div>
        <div className="kh-chat-head">
          <span className="kh-chat-back" aria-hidden="true">
            ‹
          </span>
          <Mark size={34} />
          <span className="kh-chat-who">
            <strong>
              {COMPANY.name} <Verified />
            </strong>
            <span>Business account</span>
          </span>
        </div>

        <div className="kh-chat-body" ref={body} aria-live="polite">
          {visible >= 1 ? (
            <>
              {day(0)}
              <div className="kh-msg" data-message="1">
                <p className="kh-msg-title">Booking confirmed</p>
                <p>Hi {first}, you’re booked at Kesha.</p>
                <ul className="kh-msg-list">
                  <li>
                    <span aria-hidden="true">✂️</span> {what}, {formatMinutes(booking.minutes)}
                  </li>
                  <li>
                    <span aria-hidden="true">👤</span> with {person.first}
                  </li>
                  <li>
                    <span aria-hidden="true">📅</span> {shortDate(booking.date)}, {formatTime(booking.start)}
                  </li>
                  <li>
                    <span aria-hidden="true">📍</span> {COMPANY.street}, {COMPANY.city}
                  </li>
                </ul>
                <p className="kh-msg-small">
                  Ref {booking.ref}. Running late? Reply here and we’ll hold your chair for 10 minutes.
                </p>
                <span className="kh-msg-time">{formatTime(times.created.minutes)}</span>
                <div className="kh-msg-buttons">
                  <button type="button" onClick={() => interactive && downloadCalendar(booking)}>
                    Add to calendar
                  </button>
                  <Link to={`${PATHS.bookings}?ref=${booking.ref}`} tabIndex={interactive ? undefined : -1}>
                    Change time
                  </Link>
                  <Link to={`${PATHS.bookings}?ref=${booking.ref}`} tabIndex={interactive ? undefined : -1}>
                    Cancel booking
                  </Link>
                </div>
              </div>
            </>
          ) : null}

          {visible >= 2 ? (
            <>
              {day(1)}
              <div className="kh-msg" data-message="2">
                <p className="kh-msg-title">{times.sameDay ? 'See you soon' : 'See you tomorrow'}</p>
                <p>
                  {times.sameDay ? 'Today' : 'Tomorrow'} at {formatTime(booking.start)}, {lower} with {person.first}. The two spaces in front are kept for
                  appointments.
                </p>
                <span className="kh-msg-time">{formatTime(times.reminder.minutes)}</span>
                <div className="kh-msg-buttons">
                  <span>I’ll be there</span>
                  <Link to={`${PATHS.bookings}?ref=${booking.ref}`} tabIndex={interactive ? undefined : -1}>
                    Change time
                  </Link>
                </div>
              </div>
            </>
          ) : null}

          {visible >= 3 ? (
            <>
              {day(2)}
              <div className="kh-msg" data-message="3">
                <p>
                  Thanks for coming in, {first}. How was your {lower} with {person.first}?
                </p>
                <div className="kh-msg-stars" role="group" aria-label="Rate your visit">
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      key={stars}
                      type="button"
                      aria-label={`${stars} ${stars === 1 ? 'star' : 'stars'}`}
                      aria-pressed={rating === stars}
                      data-on={rating && stars <= rating ? '' : undefined}
                      onClick={() => rate(stars)}
                      tabIndex={interactive ? undefined : -1}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <span className="kh-msg-time">{formatTime(Math.min(times.after.minutes, 23 * 60))}</span>
              </div>
              {rating ? (
                <>
                  <div className="kh-msg kh-msg--out">
                    <p>{'★'.repeat(rating)}</p>
                    <span className="kh-msg-time">
                      {formatTime(Math.min(times.after.minutes + 4, 23 * 60 + 30))} <Ticks />
                    </span>
                  </div>
                  <div className="kh-msg">
                    <p>
                      {rating >= 4
                        ? `Thank you! ${person.first} will see this. If you have a minute, a line on what you liked helps other people choose.`
                        : `Thank you for telling us. ${person.first === 'Tharushi' ? 'I' : 'Tharushi'} will call you today to put it right.`}
                    </p>
                    <span className="kh-msg-time">{formatTime(Math.min(times.after.minutes + 6, 23 * 60 + 32))}</span>
                  </div>
                </>
              ) : null}
            </>
          ) : null}

          {typing ? (
            <p className="kh-chat-typing" aria-label="Kesha is typing">
              <i></i>
              <i></i>
              <i></i>
            </p>
          ) : null}
        </div>

        <div className="kh-chat-input" aria-hidden="true">
          <span>Message</span>
          <i></i>
        </div>
      </div>
    </figure>
  );
}
