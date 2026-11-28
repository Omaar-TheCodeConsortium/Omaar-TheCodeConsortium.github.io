import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ChatPhone from '../ChatPhone.jsx';
import Fade from '../Fade.jsx';
import Kit from '../Kit.jsx';
import { Photo } from '../Media.jsx';
import { GROUPS, REVIEWS, REVIEW_TOTALS, SERVICES, TEAM, formatPrice, priceRange, serviceById, stylistById, initialsOf } from '../data.js';
import { DEMO_NAME, DEMO_PHONE, chairsNow, demoBookings, formatPhone, nextFree, nextOpening } from '../diary.js';
import { useKesara } from '../store.js';
import { formatTime, whenWord, dayPhrase } from '../time.js';
import { gsap, reducedMotion, ScrollTrigger, SplitText, useGSAP } from '../motion.js';
import { PATHS, stylistPath } from '../site.js';

// The red line: the line a razor leaves at a parting. It draws itself across the hero.
export function RazorLine({ className = '' }) {
  return (
    <svg className={`ks-razor ${className}`} viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 26 C 240 26, 420 12, 640 14 S 1020 24, 1200 18" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Chairs() {
  const { nowInfo, bookings } = useKesara();
  const state = useMemo(() => (nowInfo ? chairsNow(nowInfo, bookings) : null), [nowInfo, bookings]);
  const opening = nowInfo && state && !state.open ? nextOpening(nowInfo) : null;

  return (
    <section className="ks-chairs" aria-labelledby="ks-chairs-title">
      <p className="ks-chairs-head">
        <span id="ks-chairs-title">The chairs right now</span>
        <span>{nowInfo ? formatTime(nowInfo.minutes) : '—'}</span>
      </p>
      <ul>
        {TEAM.map((person) => {
          const chair = state?.chairs.find((each) => each.id === person.id);
          const text = !chair
            ? '…'
            : chair.state === 'free'
              ? 'Free now'
              : chair.state === 'busy'
                ? `With a client until ${formatTime(chair.until)}`
                : chair.state === 'break'
                  ? `On a break until ${formatTime(chair.until)}`
                  : 'Not in now';
          return (
            <li key={person.id} data-state={chair?.state ?? 'unknown'}>
              <span className="ks-chairs-dot" aria-hidden="true"></span>
              <span className="ks-chairs-name">{person.first}</span>
              <span className="ks-chairs-state">{text}</span>
            </li>
          );
        })}
      </ul>
      <p className="ks-chairs-foot">
        {!state
          ? 'Reading the diary…'
          : state.open
            ? state.wait === null
              ? 'Fully booked for the rest of today. Book ahead below.'
              : state.wait <= 5
                ? 'Walk in now: a chair is free.'
                : `Walking in? About ${Math.ceil(state.wait / 5) * 5} minutes’ wait.`
            : `${state.shop.open ? 'Closed now.' : `${state.shop.reason}.`}${opening ? ` Opens ${whenWord(opening.date, nowInfo.date).replace(/^on /, '')} at ${formatTime(opening.start)}.` : ''}`}
      </p>
    </section>
  );
}

function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const split = SplitText.create(root.current.querySelector('.ks-hero-title'), { type: 'lines', mask: 'lines', linesClass: 'ks-line' });
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from(split.lines, { yPercent: 110, duration: 1.4, stagger: 0.09 }, 0.15)
        .from('.ks-razor path', { drawSVG: 0, duration: 1.8, ease: 'power2.inOut' }, 0.5)
        .from('.ks-hero-photo', { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.inOut' }, 0)
        .from('.ks-hero-photo .ks-photo', { scale: 1.18, duration: 2.2 }, 0)
        .from('.ks-hero-meta > *, .ks-hero .ks-row > *', { y: 18, opacity: 0, duration: 1, stagger: 0.07 }, 0.9)
        .from('.ks-chairs li', { x: -14, opacity: 0, duration: 0.8, stagger: 0.06 }, 1.1);
      gsap.to('.ks-hero-photo .ks-photo', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section className="ks-hero" ref={root}>
      <div className="ks-hero-copy">
        <p className="ks-eyebrow">Barbers and hair studio · Horton Place, Colombo 07</p>
        <h1 className="ks-hero-title">
          The cut you asked for, <em>at the time you booked.</em>
        </h1>
        <RazorLine />
        <div className="ks-row">
          <Link to={PATHS.book} className="ks-btn ks-btn--red ks-btn--big">
            Book a chair
          </Link>
          <Link to={PATHS.services} className="ks-btn ks-btn--line">
            Services and prices
          </Link>
        </div>
        <dl className="ks-hero-meta">
          <div>
            <dt>{REVIEW_TOTALS.average}</dt>
            <dd>from {REVIEW_TOTALS.count.toLocaleString('en-US')} reviews left after appointments</dd>
          </div>
          <div>
            <dt>{REVIEW_TOTALS.onTime}%</dt>
            <dd>of appointments started on time last month</dd>
          </div>
          <div>
            <dt>6</dt>
            <dd>chairs, barbering and hair under one roof</dd>
          </div>
        </dl>
      </div>
      <div className="ks-hero-side">
        <div className="ks-hero-photo">
          <Photo name="hero-chair" alt="An empty barber chair under a single light, the rest of the room in darkness" shape="tall" eager label="Photograph: the chair, under one light" />
        </div>
        <Chairs />
      </div>
    </section>
  );
}

function ServiceIndex() {
  const root = useRef(null);
  useGSAP(
    () => {
      if (reducedMotion()) return;
      root.current.querySelectorAll('.ks-index-row').forEach((row) => {
        gsap.from(row.querySelector('.ks-index-rule'), { scaleX: 0, transformOrigin: '0% 50%', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 88%' } });
      });
    },
    { scope: root },
  );
  return (
    <section className="ks-index" ref={root} aria-labelledby="ks-index-title">
      <div className="ks-section-head">
        <p className="ks-eyebrow">The menu</p>
        <h2 id="ks-index-title" className="ks-h2">
          Twenty-three things we do well, <em>and nothing we don’t.</em>
        </h2>
      </div>
      <ol className="ks-index-list">
        {GROUPS.map((group, index) => {
          const items = SERVICES.filter((service) => service.group === group.id);
          const from = Math.min(...items.map((service) => priceRange(service)[0]));
          return (
            <li key={group.id} className="ks-index-row">
              <span className="ks-index-rule" aria-hidden="true"></span>
              <Link to={`${PATHS.services}#${group.id}`} className="ks-index-link">
                <span className="ks-index-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="ks-index-name">{group.name}</span>
                <span className="ks-index-items">{items.map((service) => service.name).join(' · ')}</span>
                <span className="ks-index-from">from {formatPrice(from)}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function TeamStrip() {
  const { nowInfo, bookings } = useKesara();
  return (
    <section className="ks-strip" aria-labelledby="ks-strip-title">
      <div className="ks-section-head ks-section-head--row">
        <div>
          <p className="ks-eyebrow">The team</p>
          <h2 id="ks-strip-title" className="ks-h2">
            Six people. <em>Pick yours.</em>
          </h2>
        </div>
        <Link to={PATHS.team} className="ks-link">
          Everyone, and what they’re best at
        </Link>
      </div>
      <ul className="ks-strip-list">
        {TEAM.map((person) => {
          const next = nextFree(person.id, 30, nowInfo, bookings);
          return (
            <li key={person.id}>
              <Link to={stylistPath(person.id)} className="ks-person">
                <span className="ks-person-photo">
                  <Photo name={`team-${person.id}`} alt={`${person.name}, ${person.role.toLowerCase()}`} shape="portrait" initials={initialsOf(person.name)} label="" />
                </span>
                <span className="ks-person-name">{person.name}</span>
                <span className="ks-person-role">{person.role}</span>
                <span className="ks-person-next">{next && nowInfo ? `Next free ${dayPhrase(next.date, nowInfo.date)}, ${formatTime(next.start)}` : ' '}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const STEPS = [
  { title: 'The confirmation, straight away', text: 'What, who, when and where, with the reference. Buttons to add it to a calendar, move it or cancel it.' },
  { title: 'A reminder, the evening before', text: 'Fewer no-shows: most people who can’t make it say so here, and the slot goes back on the board.' },
  { title: 'A request for feedback, after', text: 'One tap for a star rating. Anything under four goes to Shehan, who calls the same day.' },
];

function WhatsApp() {
  const root = useRef(null);
  const { nowInfo } = useKesara();
  const [stage, setStage] = useState(1);
  const [playing, setPlaying] = useState(false);
  const sample = useMemo(() => (nowInfo ? demoBookings(nowInfo)[0] : null), [nowInfo]);

  // The thread plays once when it scrolls into view; the steps beside it replay any message.
  useGSAP(
    () => {
      ScrollTrigger.create({ trigger: root.current, start: 'top 60%', once: true, onEnter: () => setPlaying(true) });
    },
    { scope: root },
  );
  useEffect(() => {
    if (!playing || stage >= 3) return undefined;
    const timer = window.setTimeout(() => setStage((current) => Math.min(3, current + 1)), 3800);
    return () => window.clearTimeout(timer);
  }, [playing, stage]);

  return (
    <section className="ks-wa" ref={root} aria-labelledby="ks-wa-title">
      <div className="ks-wa-copy">
        <p className="ks-eyebrow">After you book</p>
        <h2 id="ks-wa-title" className="ks-h2">
          Booked here. <em>Confirmed on WhatsApp.</em>
        </h2>
        <p className="ks-lede">Three messages, each at the moment it’s useful, from the salon’s business account. Reply to any of them and a person answers.</p>
        <ol className="ks-wa-steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <button type="button" aria-pressed={stage === i + 1} onClick={() => setStage(i + 1)}>
                <span className="ks-wa-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="ks-wa-title">{step.title}</span>
                <span className="ks-wa-text">{step.text}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="ks-wa-try">
          Try it: open <Link to={`${PATHS.bookings}?phone=${DEMO_PHONE}`}>My booking</Link> with the demo number <strong>{formatPhone(DEMO_PHONE)}</strong>.
        </p>
      </div>
      <div className="ks-wa-phone">
        {sample ? (
          <ChatPhone booking={sample} first={DEMO_NAME.split(' ')[0]} stage={playing ? stage : 1} today={nowInfo.date} nowMinutes={nowInfo.minutes} interactive={false} />
        ) : (
          <div className="ks-phone ks-phone--waiting" aria-hidden="true"></div>
        )}
      </div>
    </section>
  );
}

function ReviewHighlights() {
  const picks = ['r4', 'r3', 'r15'].map((id) => REVIEWS.find((review) => review.id === id));
  return (
    <section className="ks-quotes" aria-labelledby="ks-quotes-title">
      <div className="ks-section-head ks-section-head--row">
        <div>
          <p className="ks-eyebrow">Reviews</p>
          <h2 id="ks-quotes-title" className="ks-h2">
            {REVIEW_TOTALS.average} from {REVIEW_TOTALS.count.toLocaleString('en-US')}. <em>Including the bad ones.</em>
          </h2>
        </div>
        <Link to={PATHS.reviews} className="ks-link">
          Read them all, and leave one
        </Link>
      </div>
      <div className="ks-quotes-grid">
        {picks.map((review, i) => (
          <figure key={review.id} className={`ks-quote ${i === 0 ? 'ks-quote--big' : ''}`}>
            <p className="ks-stars" aria-label={`${review.rating} out of 5`}>
              {'★'.repeat(review.rating)}
              <span aria-hidden="true">{'★'.repeat(5 - review.rating)}</span>
            </p>
            <blockquote>{review.text}</blockquote>
            <figcaption>
              {review.name} · {serviceById(review.service).name} with {stylistById(review.stylist).first}
            </figcaption>
            {review.reply ? (
              <p className="ks-reply">
                <strong>Our reply</strong> {review.reply}
              </p>
            ) : null}
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="ks-home">
      <Hero />
      <Fade />
      <ServiceIndex />
      <TeamStrip />
      <Kit />
      <WhatsApp />
      <ReviewHighlights />
    </div>
  );
}
