import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ChatPhone from '../ChatPhone.jsx';
import SlotPicker from '../SlotPicker.jsx';
import { downloadCalendar } from '../calendar.js';
import { formatMinutes, formatPrice, priceFor, serviceById, stylistById } from '../data.js';
import { DEMO_PHONE, formatPhone, isPast, normalisePhone } from '../diary.js';
import { useKesara } from '../store.js';
import { formatSpan, formatTime, longDate, relativeDay, dayPhrase } from '../time.js';
import { PATHS } from '../site.js';

const priceOf = (booking) => booking.price ?? booking.services.reduce((sum, id) => sum + priceFor(serviceById(id), stylistById(booking.stylist)), 0);

function Feedback({ booking, onSave }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  return (
    <form
      className="ks-feedback"
      onSubmit={(event) => {
        event.preventDefault();
        if (rating) onSave({ rating, text: text.trim() });
      }}
    >
      <fieldset>
        <legend>How did it go with {stylistById(booking.stylist).first}?</legend>
        <div className="ks-rate" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((stars) => (
            <button key={stars} type="button" role="radio" aria-checked={rating === stars} aria-label={`${stars} ${stars === 1 ? 'star' : 'stars'}`} data-on={stars <= rating ? '' : undefined} onClick={() => setRating(stars)}>
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <label className="ks-field">
        <span>A line about it, if you like</span>
        <textarea rows={2} value={text} onChange={(event) => setText(event.target.value)}></textarea>
      </label>
      <button type="submit" className="ks-btn ks-btn--red ks-btn--small" disabled={!rating}>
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
  const what = booking.services.map((id) => serviceById(id).name).join(' and ');
  const stylists = useMemo(() => [booking.stylist], [booking.stylist]);
  const late = !past && nowInfo && booking.date === nowInfo.date && booking.start - nowInfo.minutes < 120;
  const status = cancelled ? 'Cancelled' : past ? (booking.feedback ? 'Done · rated' : 'Done · how was it?') : 'Booked';

  return (
    <li className="ks-bk" data-state={cancelled ? 'cancelled' : past ? 'past' : 'upcoming'}>
      <div className="ks-bk-date" aria-hidden="true">
        <span>{relativeDay(booking.date, nowInfo?.date)}</span>
        <strong>{formatTime(booking.start)}</strong>
      </div>
      <div className="ks-bk-body">
        <p className="ks-bk-status">
          <span>{status}</span> · {booking.ref}
          {moved ? <span className="ks-bk-flash"> · Moved</span> : null}
        </p>
        <h3>
          {what} with {person.first}
        </h3>
        <p className="ks-bk-meta">
          {longDate(booking.date)}, {formatSpan(booking.start, booking.minutes)} · {formatMinutes(booking.minutes)} · {formatPrice(priceOf(booking))}
        </p>
        {booking.feedback ? (
          <p className="ks-bk-feedback">
            You rated it <span className="ks-stars">{'★'.repeat(booking.feedback.rating)}</span>
            {booking.feedback.text ? ` · “${booking.feedback.text}”` : ''}
          </p>
        ) : null}

        {!cancelled ? (
          <div className="ks-bk-actions">
            {!past ? (
              <>
                <button type="button" className="ks-btn ks-btn--line ks-btn--small" aria-expanded={mode === 'move'} onClick={() => setMode(mode === 'move' ? null : 'move')} disabled={late}>
                  Move it
                </button>
                <button type="button" className="ks-btn ks-btn--line ks-btn--small" aria-expanded={mode === 'cancel'} onClick={() => setMode(mode === 'cancel' ? null : 'cancel')} disabled={late}>
                  Cancel
                </button>
                <button type="button" className="ks-btn ks-btn--line ks-btn--small" onClick={() => downloadCalendar(booking)}>
                  Add to calendar
                </button>
              </>
            ) : null}
            <button type="button" className="ks-link" aria-expanded={mode === 'chat'} onClick={() => setMode(mode === 'chat' ? null : 'chat')}>
              {mode === 'chat' ? 'Hide' : 'Show'} the WhatsApp messages
            </button>
          </div>
        ) : null}
        {late ? <p className="ks-hint">Less than two hours to go, so it can’t be moved here. Call or WhatsApp the salon and we’ll sort it.</p> : null}

        {mode === 'cancel' ? (
          <div className="ks-bk-panel" role="group" aria-label="Cancel this booking">
            <p>
              Cancel {what.toLowerCase()} on {longDate(booking.date)} at {formatTime(booking.start)}? The time goes back on the board for someone else.
            </p>
            <div className="ks-row">
              <button
                type="button"
                className="ks-btn ks-btn--red ks-btn--small"
                onClick={() => {
                  update(booking.ref, { status: 'cancelled' });
                  setMode(null);
                }}
              >
                Yes, cancel it
              </button>
              <button type="button" className="ks-link" onClick={() => setMode(null)}>
                Keep it
              </button>
            </div>
          </div>
        ) : null}

        {mode === 'move' ? (
          <div className="ks-bk-panel">
            <p>Pick a new time with {person.first}. Your current time counts as free while you choose, and goes back on the board once you move.</p>
            <SlotPicker stylists={stylists} stylistChoice={booking.stylist} minutes={booking.minutes} nowInfo={nowInfo} own={bookings} ignore={booking.ref} value={slot} onChange={setSlot} />
            <div className="ks-row">
              <button
                type="button"
                className="ks-btn ks-btn--red"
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
          <div className="ks-bk-chat">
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
  const { bookings, nowInfo, update, addReview, resetDemo } = useKesara();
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
    <div className="ks-page ks-bookings">
      <header className="ks-page-head">
        <p className="ks-eyebrow">My booking</p>
        <h1 className="ks-h1">
          Your appointments, <em>found by your number.</em>
        </h1>
        <p className="ks-lede">Enter the mobile number you booked with, or the reference from your WhatsApp confirmation. Move a booking, cancel it, or tell us how it went.</p>
      </header>

      <form
        className="ks-lookup"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(query);
        }}
      >
        <label htmlFor="ks-lookup">Mobile number or booking reference</label>
        <div className="ks-lookup-row">
          <input id="ks-lookup" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="077 123 4567 or KS-4821T" autoComplete="tel" />
          <button type="submit" className="ks-btn ks-btn--red">
            Find my bookings
          </button>
        </div>
        <p className="ks-hint">
          Trying the demo?{' '}
          <button
            type="button"
            className="ks-link"
            onClick={() => {
              setQuery(formatPhone(DEMO_PHONE));
              setSubmitted(DEMO_PHONE);
            }}
          >
            Use the demo number {formatPhone(DEMO_PHONE)}
          </button>
          , a regular with one visit coming up and three behind them.
        </p>
      </form>

      {results === null ? null : !nowInfo ? (
        <p className="ks-times-empty">Reading the diary…</p>
      ) : results.length === 0 ? (
        <div className="ks-empty" role="status">
          <p>Nothing booked under {submitted}. Check the number, or the reference in your confirmation.</p>
          <Link to={PATHS.book} className="ks-btn ks-btn--red">
            Book a chair
          </Link>
        </div>
      ) : (
        <div className="ks-results" role="status">
          <p className="ks-results-head">
            <span>
              {results[0].name}, {formatPhone(results[0].phone)}
            </span>
            {isDemo ? (
              <button type="button" className="ks-link" onClick={resetDemo}>
                Reset the demo
              </button>
            ) : null}
          </p>
          {upcoming.length ? (
            <section aria-labelledby="ks-up-title">
              <h2 id="ks-up-title" className="ks-eyebrow">
                Coming up
              </h2>
              <ul className="ks-bk-list">
                {upcoming.map((booking) => (
                  <BookingCard key={booking.ref} booking={booking} nowInfo={nowInfo} bookings={bookings} update={update} addReview={addReview} first={first} />
                ))}
              </ul>
            </section>
          ) : (
            <p className="ks-hint">
              Nothing coming up. <Link to={PATHS.book}>Book your next visit</Link>.
            </p>
          )}
          {rest.length ? (
            <section aria-labelledby="ks-past-title">
              <h2 id="ks-past-title" className="ks-eyebrow">
                Before
              </h2>
              <ul className="ks-bk-list">
                {rest.map((booking) => (
                  <BookingCard key={booking.ref} booking={booking} nowInfo={nowInfo} bookings={bookings} update={update} addReview={addReview} first={first} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
