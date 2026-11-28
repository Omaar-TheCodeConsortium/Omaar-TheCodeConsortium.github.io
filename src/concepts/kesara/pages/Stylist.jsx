import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Photo } from '../Media.jsx';
import { LEVELS, REVIEWS, SERVICES, formatMinutes, formatPrice, priceFor, serviceById, initialsOf } from '../data.js';
import { dayWithBookings, freeStarts } from '../diary.js';
import { useKesara } from '../store.js';
import { addDays, dayShort, dayNumber, formatTime } from '../time.js';
import { gsap, reducedMotion, SplitText, useGSAP } from '../motion.js';
import { PATHS, bookPath } from '../site.js';

const FROM = 8 * 60 + 30;
const TO = 20 * 60;
const x = (t) => `${(((t - FROM) / (TO - FROM)) * 100).toFixed(2)}%`;
const w = (m) => `${((m / (TO - FROM)) * 100).toFixed(2)}%`;

// A week of one person's diary: each day a bar, with booked time blocked out.
function Week({ person }) {
  const { nowInfo, bookings } = useKesara();
  const root = useRef(null);
  useGSAP(
    () => {
      if (reducedMotion() || !nowInfo) return;
      gsap.from(root.current.querySelectorAll('.ks-blk'), { scaleX: 0, transformOrigin: '0% 50%', duration: 1, ease: 'expo.out', stagger: 0.01, scrollTrigger: { trigger: root.current, start: 'top 80%' } });
    },
    { scope: root, dependencies: [Boolean(nowInfo)] },
  );
  if (!nowInfo) return <div className="ks-week ks-week--waiting" aria-hidden="true"></div>;

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(nowInfo.date, i);
    const day = dayWithBookings(person.id, date, nowInfo.date, bookings);
    const starts = freeStarts(day, 45, date, nowInfo);
    return { date, day, starts };
  });

  return (
    <div className="ks-week" ref={root}>
      <div className="ks-week-scale" aria-hidden="true">
        {[9, 12, 15, 18].map((h) => (
          <span key={h} style={{ left: x(h * 60) }}>
            {formatTime(h * 60).replace(':00', '')}
          </span>
        ))}
      </div>
      <ol>
        {days.map(({ date, day, starts }, i) => (
          <li key={date}>
            <Link to={bookPath({ stylist: person.id })} className="ks-week-row" aria-label={`${i === 0 ? 'Today' : dayShort(date)} ${dayNumber(date)}: ${day.working ? `${starts.length ? `free from ${formatTime(starts[0])}` : 'fully booked'}` : day.reason}. Book with ${person.first}.`}>
              <span className="ks-week-day">
                {i === 0 ? 'Today' : dayShort(date)} <small>{dayNumber(date)}</small>
              </span>
              <span className="ks-week-track" data-off={day.working ? undefined : ''} aria-hidden="true">
                {day.working ? (
                  <>
                    {day.busy.map((block) => (
                      <span key={block.start} className={`ks-blk ks-blk--${block.kind}`} style={{ left: x(block.start), width: w(block.end - block.start) }}></span>
                    ))}
                    {i === 0 && nowInfo.minutes > FROM ? <span className="ks-blk ks-blk--past" style={{ left: 0, width: w(Math.min(nowInfo.minutes, TO) - FROM) }}></span> : null}
                  </>
                ) : (
                  <em>{day.reason}</em>
                )}
              </span>
              <span className="ks-week-free" aria-hidden="true">
                {day.working ? (starts.length ? `from ${formatTime(starts[0])}` : 'Full') : '—'}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Stylist({ person }) {
  const root = useRef(null);
  const services = SERVICES.filter((service) => service.who.includes(person.id));
  const reviews = REVIEWS.filter((review) => review.stylist === person.id);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const split = SplitText.create(root.current.querySelector('.ks-stylist-name'), { type: 'words,chars', mask: 'chars' });
      gsap.from(split.chars, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.025, delay: 0.1 });
      gsap.from('.ks-stylist-photo', { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.inOut' });
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <div className="ks-page ks-stylist" ref={root}>
      <header className="ks-stylist-head">
        <div className="ks-stylist-photo ks-person">
          <span className="ks-person-photo">
            <Photo name={`team-${person.id}`} alt={`${person.name}, ${person.role.toLowerCase()}`} shape="portrait" eager initials={initialsOf(person.name)} label="" />
          </span>
        </div>
        <div className="ks-stylist-copy">
          <p className="ks-eyebrow">
            <Link to={PATHS.team}>The team</Link> · {LEVELS[person.level].label} · {person.years} years cutting
          </p>
          <h1 className="ks-h1 ks-stylist-name">{person.name}</h1>
          <p className="ks-team-role">{person.role}</p>
          <blockquote className="ks-stylist-quote">“{person.quote}”</blockquote>
          <p className="ks-lede">{person.bio}</p>
          <ul className="ks-tags" aria-label="Best at">
            {person.specialties.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="ks-row">
            <Link to={bookPath({ stylist: person.id })} className="ks-btn ks-btn--red ks-btn--big">
              Book with {person.first}
            </Link>
          </div>
        </div>
      </header>

      <section className="ks-band" aria-labelledby="ks-week-title">
        <div className="ks-section-head">
          <p className="ks-eyebrow">The next seven days</p>
          <h2 id="ks-week-title" className="ks-h2">
            {person.first}’s week, <em>as booked.</em>
          </h2>
        </div>
        <Week person={person} />
      </section>

      <section className="ks-band" aria-labelledby="ks-their-services">
        <div className="ks-section-head">
          <p className="ks-eyebrow">With {person.first}</p>
          <h2 id="ks-their-services" className="ks-h2">
            What {person.first} does, <em>at {person.first}’s prices.</em>
          </h2>
        </div>
        <ul className="ks-menu-list ks-menu-list--compact">
          {services.map((service) => (
            <li key={service.id} className="ks-menu-item">
              <div className="ks-menu-main">
                <h3>{service.name}</h3>
                <p>{service.line}</p>
              </div>
              <div className="ks-menu-time">
                <span>{formatMinutes(service.minutes)}</span>
              </div>
              <p className="ks-menu-price">
                {service.from ? 'from ' : ''}
                {formatPrice(priceFor(service, person))}
              </p>
              <Link to={bookPath({ service: service.id, stylist: person.id })} className="ks-btn ks-btn--line ks-btn--small">
                Book<span className="sr-only"> {service.name} with {person.first}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {reviews.length ? (
        <section className="ks-band" aria-labelledby="ks-their-reviews">
          <div className="ks-section-head">
            <p className="ks-eyebrow">Reviews</p>
            <h2 id="ks-their-reviews" className="ks-h2">
              What people say about {person.first}.
            </h2>
          </div>
          <ul className="ks-review-list">
            {reviews.map((review) => (
              <li key={review.id} className="ks-review">
                <p className="ks-stars" aria-label={`${review.rating} out of 5`}>
                  {'★'.repeat(review.rating)}
                  <span aria-hidden="true">{'★'.repeat(5 - review.rating)}</span>
                </p>
                <blockquote>{review.text}</blockquote>
                <p className="ks-review-by">
                  {review.name} · {serviceById(review.service).name}
                </p>
                {review.reply ? (
                  <p className="ks-reply">
                    <strong>Our reply</strong> {review.reply}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
