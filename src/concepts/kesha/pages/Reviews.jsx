import { useState } from 'react';
import { REVIEWS, REVIEW_TOTALS, SERVICES, TEAM, serviceById, stylistById } from '../data.js';
import { useKesha } from '../store.js';

// Share of all reviews at each rating, for the bars. Invented, like the reviews.
const SPREAD = { 5: 81, 4: 12, 3: 4, 2: 2, 1: 1 };

function agoText(days) {
  if (days === 0) return 'Just now';
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  if (days < 30) return `${Math.round(days / 7)} ${Math.round(days / 7) === 1 ? 'week' : 'weeks'} ago`;
  return `${Math.round(days / 30)} ${Math.round(days / 30) === 1 ? 'month' : 'months'} ago`;
}

function LeaveReview({ onSave }) {
  const [form, setForm] = useState({ name: '', stylist: '', service: '', rating: 0, text: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const services = form.stylist ? SERVICES.filter((service) => service.who.includes(form.stylist)) : SERVICES;

  if (sent) {
    return (
      <div className="kh-leave kh-leave--sent" role="status">
        <p className="kh-h3">Thank you. It’s at the top of the list.</p>
        <p>Tharushi reads every review, and anything under four stars gets a reply within a day.</p>
      </div>
    );
  }

  return (
    <form
      className="kh-leave"
      onSubmit={(event) => {
        event.preventDefault();
        if (!form.rating || !form.stylist || !form.text.trim() || !form.name.trim()) {
          setError('A star rating, who you saw, your name and a few words, please.');
          return;
        }
        onSave({ id: `own-${Date.now()}`, ...form, name: form.name.trim(), text: form.text.trim(), service: form.service || services[0].id, ago: 0, own: true });
        setSent(true);
      }}
      noValidate
    >
      <h2 className="kh-h3">Leave a review</h2>
      <div className="kh-rate kh-rate--big" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((stars) => (
          <button key={stars} type="button" role="radio" aria-checked={form.rating === stars} aria-label={`${stars} ${stars === 1 ? 'star' : 'stars'}`} data-on={stars <= form.rating ? '' : undefined} onClick={() => setForm({ ...form, rating: stars })}>
            ★
          </button>
        ))}
      </div>
      <label className="kh-field">
        <span>Who did you see?</span>
        <select value={form.stylist} onChange={(event) => setForm({ ...form, stylist: event.target.value, service: '' })}>
          <option value="">Choose</option>
          {TEAM.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
      </label>
      <label className="kh-field">
        <span>For what?</span>
        <select value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })}>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </select>
      </label>
      <label className="kh-field">
        <span>How was it?</span>
        <textarea rows={4} value={form.text} onChange={(event) => setForm({ ...form, text: event.target.value })}></textarea>
      </label>
      <label className="kh-field">
        <span>Your name, as it should appear</span>
        <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="name" />
      </label>
      {error ? <p className="kh-error">{error}</p> : null}
      <button type="submit" className="kh-btn kh-btn--red">
        Post the review
      </button>
      <p className="kh-muted">On this demo your review stays in your browser.</p>
    </form>
  );
}

export default function Reviews() {
  const { reviews: own, addReview } = useKesha();
  const [stylist, setStylist] = useState('all');
  const [low, setLow] = useState(false);
  const all = [...own, ...REVIEWS];
  const shown = all.filter((review) => (stylist === 'all' || review.stylist === stylist) && (!low || review.rating <= 3));

  return (
    <div className="kh-reviews">
      <header className="kh-page-head" data-tone="grey">
        <div className="kh-wrap">
          <p className="kh-kicker">Reviews</p>
          <h1 className="kh-h1">{REVIEW_TOTALS.average} out of 5, from {REVIEW_TOTALS.count.toLocaleString('en-US')} visits.</h1>
          <p className="kh-lede">Every client gets a WhatsApp after their visit asking how it went. Here are the latest, complaints included, with our replies.</p>
        </div>
      </header>

      <div className="kh-wrap kh-reviews-grid" data-tone="white">
        <aside className="kh-reviews-side">
          <div className="kh-spread" aria-label="How the ratings are spread">
            {[5, 4, 3, 2, 1].map((stars) => (
              <p key={stars}>
                <span>{stars} ★</span>
                <span className="kh-spread-bar" aria-hidden="true">
                  <span style={{ width: `${SPREAD[stars]}%` }}></span>
                </span>
                <span>{SPREAD[stars]}%</span>
              </p>
            ))}
          </div>
          <LeaveReview onSave={addReview} />
        </aside>

        <section aria-label="Reviews">
          <div className="kh-filters" role="group" aria-label="Filter reviews">
            <label className="kh-field kh-field--inline">
              <span>About</span>
              <select value={stylist} onChange={(event) => setStylist(event.target.value)}>
                <option value="all">Everyone</option>
                {TEAM.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.first}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="kh-chip" aria-pressed={low} onClick={() => setLow(!low)}>
              Only three stars and under
            </button>
            <span className="kh-filters-count">{shown.length} shown</span>
          </div>
          <ul className="kh-review-list">
            {shown.map((review) => (
              <li key={review.id} className="kh-review" data-own={review.own ? '' : undefined}>
                <p className="kh-stars" aria-label={`${review.rating} out of 5`}>
                  {'★'.repeat(review.rating)}
                  <span aria-hidden="true">{'★'.repeat(5 - review.rating)}</span>
                </p>
                <blockquote>{review.text || 'No comment left.'}</blockquote>
                <p className="kh-review-by">
                  {review.name} · {serviceById(review.service).name} with {stylistById(review.stylist).first} · {agoText(review.ago)}
                </p>
                {review.reply ? (
                  <p className="kh-reply">
                    <strong>Our reply</strong> {review.reply}
                  </p>
                ) : review.own ? (
                  <p className="kh-reply kh-reply--waiting">
                    <strong>Waiting for a reply</strong> Tharushi reads every review, usually the same day.
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
