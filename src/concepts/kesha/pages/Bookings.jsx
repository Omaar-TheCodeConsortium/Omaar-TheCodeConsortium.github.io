import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ChatPhone from '../ChatPhone.jsx';
import SlotPicker from '../SlotPicker.jsx';
import { downloadCalendar } from '../calendar.js';
import { formatMinutes, formatPrice, priceFor, serviceById, stylistById } from '../data.js';
import { DEMO_PHONE, formatPhone, isPast, normalisePhone } from '../diary.js';
import { useKesha } from '../store.js';
import { formatSpan, formatTime, longDate, relativeDay, dayPhrase } from '../time.js';
import { PATHS } from '../site.js';

const priceOf = (booking) => booking.price ?? booking.services.reduce((sum, id) => sum + priceFor(serviceById(id), stylistById(booking.stylist)), 0);

function Feedback({ booking, onSave }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  return (
    <form
      className="kh-feedback"
      onSubmit={(event) => {
        event.preventDefault();
        if (rating) onSave({ rating, text: text.trim() });
      }}
    >
      <fieldset>
        <legend>How did it go with {stylistById(booking.stylist).first}?</legend>
        <div className="kh-rate" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((stars) => (
            <button key={stars} type="button" role="radio" aria-checked={rating === stars} aria-label={`${stars} ${stars === 1 ? 'star' : 'stars'}`} data-on={stars <= rating ? '' : undefined} onClick={() => setRating(stars)}>
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <label className="kh-field">
        <span>A line about it, if you like</span>
        <textarea rows={2} value={text} onChange={(event) => setText(event.target.value)}></textarea>
      </label>
      <button type="submit" className="kh-btn kh-btn--red kh-btn--small" disabled={!rating}>
        Send feedback
      </button>
    </form>
  );
}

function BookingCard({ booking, nowInfo, bookings, update, addReview, first }) {
  const [mode, setMode] = useState(null); // 'move' | 'cancel' | 'chat'
  const [slot, setSlot] = useState(null);
  const [moved, setMoved] = useState(false);
  const past = isPast(booking, nowInfo);
  const cancelled = booking.status === 'cancelled';
  const person = stylistById(booking.stylist);
  const what = booking.services.map((id, i) => (i ? serviceById(id).name.toLowerCase() : serviceById(id).name)).join(' and ');
  const stylists = useMemo(() => [booking.stylist], [booking.stylist]);
  const late = !past && nowInfo && booking.date === nowInfo.date && booking.start - nowInfo.minutes < 120;
  const status = cancelled ? 'Cancelled' : past ? (booking.feedback ? 'Done · rated' : 'Done · how was it?') : 'Booked';

  return (
    <li className="kh-bk" data-state={cancelled ? 'cancelled' : past ? 'past' : 'upcoming'}>
      <div className="kh-bk-date" aria-hidden="true">
        <span>{relativeDay(booking.date, nowInfo?.date)}</span>
        <strong>{formatTime(booking.start)}</strong>
      </div>
      <div className="kh-bk-body">
        <p className="kh-bk-status">
          <span>{status}</span> · {booking.ref}
          {moved ? <span className="kh-bk-flash"> · Moved</span> : null}
        </p>
        <h3>
          {what} with {person.first}
        </h3>
        <p className="kh-bk-meta">
          {longDate(booking.date)}, {formatSpan(booking.start, booking.minutes)} · {formatMinutes(booking.minutes)} · {formatPrice(priceOf(booking))}
        </p>
        {booking.feedback ? (
          <p className="kh-bk-feedback">
            You rated it <span className="kh-stars">{'★'.repeat(booking.feedback.rating)}</span>
            {booking.feedback.text ? ` · “${booking.feedback.text}”` : ''}
          </p>
        ) : null}

        {!cancelled ? (
          <div className="kh-bk-actions">
            {!past ? (
              <>
                <button type="button" className="kh-btn kh-btn--line kh-btn--small" aria-expanded={mode === 'move'} onClick={() => setMode(mode === 'move' ? null : 'move')} disabled={late}>
                  Move it
                </button>
                <button type="button" className="kh-btn kh-btn--line kh-btn--small" aria-expanded={mode === 'cancel'} onClick={() => setMode(mode === 'cancel' ? null : 'cancel')} disabled={late}>
                  Cancel
                </button>
                <button type="button" className="kh-btn kh-btn--line kh-btn--small" onClick={() => downloadCalendar(booking)}>
                  Add to calendar
                </button>
              </>
            ) : null}
            <button type="button" className="kh-link" aria-expanded={mode === 'chat'} onClick={() => setMode(mode === 'chat' ? null : 'chat')}>
              {mode === 'chat' ? 'Hide' : 'Show'} the WhatsApp messages
            </button>
          </div>
        ) : null}
        {late ? <p className="kh-muted">Less than two hours to go, so it can’t be moved here. Call or WhatsApp the salon and we’ll sort it.</p> : null}

        {mode === 'cancel' ? (
          <div className="kh-bk-panel" role="group" aria-label="Cancel this booking">
            <p>
              Cancel {what.toLowerCase()} on {longDate(booking.date)} at {formatTime(booking.start)}? The time goes back on the board for someone else.
            </p>
            <div className="kh-row">
              <button
                type="button"
                className="kh-btn kh-btn--red kh-btn--small"
                onClick={() => {
                  update(booking.ref, { status: 'cancelled' });
                  setMode(null);
                }}
              >
                Yes, cancel it
              </button>
              <button type="button" className="kh-link" onClick={() => setMode(null)}>
                Keep it
              </button>
            </div>
          </div>
        ) : null}

        {mode === 'move' ? (
          <div className="kh-bk-panel">
            <p>Pick a new time with {person.first}. Your current time counts as free while you choose, and goes back on the board once you move.</p>
            <SlotPicker stylists={stylists} stylistChoice={booking.stylist} minutes={booking.minutes} nowInfo={nowInfo} own={bookings} ignore={booking.ref} value={slot} onChange={setSlot} />
            <div className="kh-row">
              <button
                type="button"
                className="kh-btn kh-btn--red"
                disabled={!slot}
                onClick={() => {
                  update(booking.ref, { date: slot.date, start: slot.start });
                  setMode(null);
                  setSlot(null);
                  setMoved(true);
                }}
              >
                {slot ? `Move to ${dayPhrase(slot.date, nowInfo.date)}, ${formatTime(slot.start)}` : 'Pick a new time'}
              </button>
            </div>
          </div>
        ) : null}

        {past && !booking.feedback && !cancelled ? (
          <Feedback
            booking={booking}
            onSave={(feedback) => {
              update(booking.ref, { feedback });
              addReview({ id: `own-${booking.ref}`, name: booking.name, rating: feedback.rating, text: feedback.text, stylist: booking.stylist, service: booking.services[0], ago: 0, own: true });
            }}
          />
        ) : null}

        {mode === 'chat' ? (
          <div className="kh-bk-chat">
            <ChatPhone
              booking={booking}
              first={first}
              stage={past ? 3 : 1}
              createdAt={booking.created ?? null}
              today={nowInfo?.date}
              nowMinutes={nowInfo?.minutes ?? null}
              rating={booking.feedback?.rating ?? null}
              onRate={(rating) => update(booking.ref, { feedback: { rating, text: '' } })}
            />
          </div>
        ) : null}
      </div>
    </li>
  );
}

export default function Bookings() {
  const [params] = useSearchParams();
  const { bookings, nowInfo, update, addReview, resetDemo } = useKesha();
  const [query, setQuery] = useState(params.get('phone') ? formatPhone(normalisePhone(params.get('phone'))) : params.get('ref') ?? '');
  const [submitted, setSubmitted] = useState(params.get('phone') || params.get('ref') ? query : '');

  const results = useMemo(() => {
    const text = submitted.trim();
    if (!text) return null;
    const asRef = text.toUpperCase().replace(/\s/g, '');
    const byRef = bookings.find((booking) => booking.ref === asRef);
    const phone = byRef ? byRef.phone : normalisePhone(text);
    if (!byRef && phone.length < 9) return [];
    return bookings
      .filter((booking) => booking.phone === phone)
      .sort((a, b) => (a.date === b.date ? b.start - a.start : a.date < b.date ? 1 : -1));
  }, [submitted, bookings]);

  const upcoming = results?.filter((booking) => !isPast(booking, nowInfo) && booking.status !== 'cancelled').reverse() ?? [];
  const rest = results?.filter((booking) => !upcoming.includes(booking)) ?? [];
  const isDemo = results?.some((booking) => booking.demo);
  const first = results?.[0]?.name.split(' ')[0] ?? '';

  return (
    <div className="kh-bookings">
      <header className="kh-page-head" data-tone="white">
        <div className="kh-wrap">
          <p className="kh-kicker">My booking</p>
          <h1 className="kh-h1">Find your booking.</h1>
          <p className="kh-lede">Enter the mobile number you booked with, or the reference on your WhatsApp confirmation.</p>
        </div>
      </header>
      <div className="kh-wrap kh-bookings-body" data-tone="white">

      <form
        className="kh-lookup"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(query);
        }}
      >
        <label htmlFor="kh-lookup">Mobile number or booking reference</label>
        <div className="kh-lookup-row">
          <input id="kh-lookup" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="077 123 4567 or KH-4821T" autoComplete="tel" />
          <button type="submit" className="kh-btn kh-btn--red">
            Find my bookings
          </button>
        </div>
        <p className="kh-muted">
          Trying the demo?{' '}
          <button
            type="button"
            className="kh-link"
            onClick={() => {
              setQuery(formatPhone(DEMO_PHONE));
              setSubmitted(DEMO_PHONE);
            }}
          >
            Use the demo number {formatPhone(DEMO_PHONE)}
          </button>
          , a regular client with one visit coming up.
        </p>
      </form>

      {results === null ? null : !nowInfo ? (
        <p className="kh-muted">Reading the diary…</p>
      ) : results.length === 0 ? (
        <div className="kh-empty" role="status">
          <p>Nothing booked under {submitted}. Check the number, or the reference in your confirmation.</p>
          <Link to={PATHS.book} className="kh-btn kh-btn--red">
            Book a time
          </Link>
        </div>
      ) : (
        <div className="kh-results" role="status">
          <p className="kh-results-head">
            <span>
              {results[0].name}, {formatPhone(results[0].phone)}
            </span>
            {isDemo ? (
              <button type="button" className="kh-link" onClick={resetDemo}>
                Reset the demo
              </button>
            ) : null}
          </p>
          {upcoming.length ? (
            <section aria-labelledby="kh-up-title">
              <h2 id="kh-up-title" className="kh-kicker">
                Coming up
              </h2>
              <ul className="kh-bk-list">
                {upcoming.map((booking) => (
                  <BookingCard key={booking.ref} booking={booking} nowInfo={nowInfo} bookings={bookings} update={update} addReview={addReview} first={first} />
                ))}
              </ul>
            </section>
          ) : (
            <p className="kh-muted">
              Nothing coming up. <Link to={PATHS.book}>Book your next visit</Link>.
            </p>
          )}
          {rest.length ? (
            <section aria-labelledby="kh-past-title">
              <h2 id="kh-past-title" className="kh-kicker">
                Before
              </h2>
              <ul className="kh-bk-list">
                {rest.map((booking) => (
                  <BookingCard key={booking.ref} booking={booking} nowInfo={nowInfo} bookings={bookings} update={update} addReview={addReview} first={first} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
      </div>
    </div>
  );
}
