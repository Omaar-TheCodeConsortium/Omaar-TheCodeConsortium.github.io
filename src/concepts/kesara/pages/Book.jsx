import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ChatPhone from '../ChatPhone.jsx';
import SlotPicker from '../SlotPicker.jsx';
import { Photo } from '../Media.jsx';
import { GROUPS, LEVELS, SERVICES, formatMinutes, formatPrice, formatRange, priceFor, serviceById, stylistById, whoDoesAll, initialsOf } from '../data.js';
import { bookingMinutes, formatPhone, newReference, nextFree, normalisePhone, validPhone } from '../diary.js';
import { useKesara } from '../store.js';
import { formatSpan, formatTime, longDate, relativeDay, shortDate, dayPhrase } from '../time.js';
import { gsap, reducedMotion, useGSAP } from '../motion.js';
import { PATHS } from '../site.js';

// The moment of booking, read in the event handler.
const stampNow = () => Date.now();

const total = (serviceIds, stylistId) => serviceIds.reduce((sum, id) => sum + priceFor(serviceById(id), stylistById(stylistId)), 0);

function priceText(serviceIds, stylistIds) {
  if (!serviceIds.length || !stylistIds.length) return '—';
  const prices = stylistIds.map((id) => total(serviceIds, id));
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const from = serviceIds.some((id) => serviceById(id).from) ? 'from ' : '';
  return low === high ? `${from}${formatPrice(low)}` : `${from}${formatPrice(low)} to ${high.toLocaleString('en-US')}`;
}

// The running summary beside the steps, laid out like the ticket the front desk writes.
function Ticket({ services, stylistIds, slot, minutes, nowInfo, done }) {
  return (
    <aside className="ks-ticket" aria-label="Your booking so far" data-done={done ? '' : undefined}>
      <p className="ks-ticket-head">
        <span>Kesara</span>
        <span>{done ? 'Booked' : 'Booking'}</span>
      </p>
      <dl>
        <div>
          <dt>What</dt>
          <dd>
            {services.length ? (
              <ul>
                {services.map((id) => (
                  <li key={id}>
                    {serviceById(id).name} <small>{formatMinutes(serviceById(id).minutes)}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="ks-ticket-empty">Choose a service</span>
            )}
          </dd>
        </div>
        <div>
          <dt>With</dt>
          <dd>{slot ? stylistById(slot.stylist).name : stylistIds.length === 1 ? stylistById(stylistIds[0]).name : <span className="ks-ticket-empty">First available</span>}</dd>
        </div>
        <div>
          <dt>When</dt>
          <dd>
            {slot ? (
              <>
                {['Today', 'Tomorrow'].includes(relativeDay(slot.date, nowInfo?.date)) ? `${relativeDay(slot.date, nowInfo?.date)}, ` : ''}
                {longDate(slot.date)}
                <br />
                {formatSpan(slot.start, minutes)}
              </>
            ) : (
              <span className="ks-ticket-empty">Pick a time</span>
            )}
          </dd>
        </div>
      </dl>
      <p className="ks-ticket-total">
        <span>{minutes ? formatMinutes(minutes) : 'Total'}</span>
        <strong>{slot ? priceText(services, [slot.stylist]) : priceText(services, stylistIds)}</strong>
      </p>
      <p className="ks-ticket-note">Pay at the salon, by card or cash. Free to move or cancel up to 2 hours before.</p>
    </aside>
  );
}

function Step({ number, title, done, summary, onEdit, children, id, open }) {
  return (
    <section className="ks-step" id={id} aria-labelledby={`${id}-title`} data-done={done ? '' : undefined} data-open={open ? '' : undefined}>
      <header className="ks-step-head">
        <span className="ks-step-num" aria-hidden="true">
          {number}
        </span>
        <h2 id={`${id}-title`} className="ks-step-title">
          {title}
        </h2>
        {done && !open ? (
          <>
            <p className="ks-step-summary">{summary}</p>
            <button type="button" className="ks-link" onClick={onEdit}>
              Change<span className="sr-only"> {title.toLowerCase()}</span>
            </button>
          </>
        ) : null}
      </header>
      {open ? <div className="ks-step-body">{children}</div> : null}
    </section>
  );
}

export default function Book() {
  const [params] = useSearchParams();
  const { bookings, nowInfo, add } = useKesara();
  const preService = serviceById(params.get('service') ?? '') ? [params.get('service')] : [];
  const preStylist = stylistById(params.get('with') ?? '') ? params.get('with') : 'any';

  const [services, setServices] = useState(preService);
  const [choice, setChoice] = useState(preStylist);
  const [slot, setSlot] = useState(null);
  const [open, setOpen] = useState(preService.length ? (preStylist !== 'any' ? 3 : 2) : 1);
  const [details, setDetails] = useState({ name: '', phone: '', email: '', note: '' });
  const [errors, setErrors] = useState({});
  const [booked, setBooked] = useState(null);
  const [stage, setStage] = useState(1);
  const page = useRef(null);

  const minutes = bookingMinutes(services);
  const able = useMemo(() => whoDoesAll(services).map((person) => person.id), [services]);
  const stylists = useMemo(() => (choice === 'any' ? able : able.includes(choice) ? [choice] : []), [able, choice]);

  // A stylist chosen before the services may not do all of them; fall back to anyone who does.
  const choiceValid = choice === 'any' || able.includes(choice);

  const toggle = (id) => {
    setSlot(null);
    setServices((current) => (current.includes(id) ? current.filter((each) => each !== id) : [...current, id]));
  };

  const goTo = (step) => {
    setOpen(step);
    window.requestAnimationFrame(() => document.getElementById(`ks-step-${step}`)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }));
  };

  const confirm = (event) => {
    event.preventDefault();
    const problems = {};
    if (!details.name.trim()) problems.name = 'Your name, so we know who to expect.';
    if (!validPhone(details.phone)) problems.phone = 'A Sri Lankan mobile number, like 077 123 4567.';
    if (details.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(details.email)) problems.email = 'That email address doesn’t look complete.';
    setErrors(problems);
    if (Object.keys(problems).length) {
      document.getElementById(`ks-${Object.keys(problems)[0]}`)?.focus();
      return;
    }
    const booking = {
      ref: newReference(),
      phone: normalisePhone(details.phone),
      name: details.name.trim(),
      email: details.email.trim(),
      note: details.note.trim(),
      services,
      stylist: slot.stylist,
      date: slot.date,
      start: slot.start,
      minutes,
      price: total(services, slot.stylist),
      status: 'booked',
      created: stampNow(),
    };
    add(booking);
    setBooked(booking);
    setStage(1);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // The confirmation: the ticket stamps itself, and the phone receives the first message.
  useGSAP(
    () => {
      if (!booked || reducedMotion()) return;
      const tl = gsap.timeline();
      tl.from('.ks-done-title .ks-split', { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.06 })
        .from('.ks-done .ks-ticket', { y: 40, rotate: -2, opacity: 0, duration: 1, ease: 'expo.out' }, 0.2)
        .from('.ks-done .ks-stamp', { scale: 2.2, opacity: 0, rotate: -24, duration: 0.5, ease: 'power4.in' }, 0.9)
        .from('.ks-done .ks-phone', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0.4);
    },
    { dependencies: [booked], scope: page },
  );

  useEffect(() => {
    if (!booked) return undefined;
    // The reminder and the follow-up are shown in turn, a few seconds apart, unless the visitor steps through them.
    if (stage >= 3) return undefined;
    const timer = window.setTimeout(() => setStage((current) => Math.min(3, current + 1)), stage === 1 ? 4200 : 5200);
    return () => window.clearTimeout(timer);
  }, [booked, stage]);

  if (booked) {
    const first = booked.name.split(' ')[0];
    return (
      <div className="ks-page ks-done" ref={page}>
        <div className="ks-done-copy">
          <p className="ks-eyebrow">Booking {booked.ref}</p>
          <h1 className="ks-h1 ks-done-title">
            <span className="ks-mask">
              <span className="ks-split">You’re booked,</span>
            </span>{' '}
            <span className="ks-mask">
              <span className="ks-split">
                <em>{first}.</em>
              </span>
            </span>
          </h1>
          <p className="ks-lede">
            {relativeDay(booked.date, nowInfo?.date)} at {formatTime(booked.start)} with {stylistById(booked.stylist).first}. The confirmation has gone to WhatsApp on{' '}
            {formatPhone(booked.phone)}, with a reminder the evening before.
          </p>
          <div className="ks-done-ticket">
            <Ticket services={booked.services} stylistIds={[booked.stylist]} slot={booked} minutes={booked.minutes} nowInfo={nowInfo} done />
            <span className="ks-stamp" aria-hidden="true">
              Booked
            </span>
          </div>
          <div className="ks-row">
            <Link to={`${PATHS.bookings}?ref=${booked.ref}`} className="ks-btn ks-btn--line">
              See it in My booking
            </Link>
            <button
              type="button"
              className="ks-link"
              onClick={() => {
                setBooked(null);
                setSlot(null);
                setServices([]);
                setChoice('any');
                setOpen(1);
              }}
            >
              Book something else
            </button>
          </div>
        </div>

        <div className="ks-done-phone">
          <ChatPhone booking={booked} first={first} stage={stage} createdAt={booked.created} today={nowInfo?.date} nowMinutes={nowInfo?.minutes ?? null} />
          <div className="ks-phone-steps" role="group" aria-label="Messages this customer receives">
            {['The confirmation, now', 'The reminder, the evening before', 'The follow-up, after the visit'].map((label, i) => (
              <button key={label} type="button" aria-pressed={stage === i + 1} onClick={() => setStage(i + 1)}>
                <span>{String(i + 1).padStart(2, '0')}</span> {label}
              </button>
            ))}
          </div>
          <p className="ks-demo-note">A demo of the WhatsApp messages the salon sends. Nothing has been sent from this concept site.</p>
        </div>
      </div>
    );
  }

  const chosenNames = services.map((id) => serviceById(id).name).join(', ');

  return (
    <div className="ks-page ks-book" ref={page}>
      <header className="ks-page-head">
        <p className="ks-eyebrow">Book a chair</p>
        <h1 className="ks-h1">
          Three choices, <em>one minute.</em>
        </h1>
        <p className="ks-lede">What you want done, who you want, and a time that’s actually free. Booked time is blocked out, so what you see is what you can have.</p>
      </header>

      <div className="ks-book-grid">
        <div className="ks-steps">
          <Step
            number="1"
            id="ks-step-1"
            title="What would you like?"
            open={open === 1}
            done={services.length > 0}
            summary={`${chosenNames} · ${formatMinutes(minutes)}`}
            onEdit={() => goTo(1)}
          >
            <p className="ks-hint">Choose one or more. The times add up.</p>
            <div className="ks-svc-groups">
              {GROUPS.map((group) => (
                <fieldset key={group.id} className="ks-svc-group">
                  <legend>{group.name}</legend>
                  {SERVICES.filter((service) => service.group === group.id).map((service) => (
                    <label key={service.id} className="ks-svc" data-on={services.includes(service.id) ? '' : undefined}>
                      <input type="checkbox" checked={services.includes(service.id)} onChange={() => toggle(service.id)} />
                      <span className="ks-svc-name">{service.name}</span>
                      <span className="ks-svc-meta">
                        {formatMinutes(service.minutes)} · {formatRange(service)}
                      </span>
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
            <div className="ks-step-actions">
              <button type="button" className="ks-btn ks-btn--red" disabled={!services.length} onClick={() => goTo(2)}>
                {services.length ? `Next: who · ${formatMinutes(minutes)}` : 'Choose a service first'}
              </button>
            </div>
          </Step>

          <Step
            number="2"
            id="ks-step-2"
            title="Who would you like?"
            open={open === 2}
            done={open > 2 && choiceValid}
            summary={choice === 'any' ? 'First available' : stylistById(choice).name}
            onEdit={() => goTo(2)}
          >
            {able.length ? (
              <div className="ks-who" role="radiogroup" aria-label="Who">
                <button type="button" role="radio" aria-checked={choice === 'any'} className="ks-who-card ks-who-card--any" onClick={() => setChoice('any')}>
                  <span className="ks-who-any" aria-hidden="true">
                    {able.length}
                  </span>
                  <span className="ks-who-name">First available</span>
                  <span className="ks-who-meta">Anyone of the {able.length} who do this · {priceText(services, able)}</span>
                </button>
                {able.map((id) => {
                  const person = stylistById(id);
                  const next = nextFree(id, minutes, nowInfo, bookings);
                  return (
                    <button key={id} type="button" role="radio" aria-checked={choice === id} className="ks-who-card" onClick={() => setChoice(id)}>
                      <Photo name={`team-${id}`} alt="" shape="portrait" className="ks-who-photo" initials={initialsOf(person.name)} label="" />
                      <span className="ks-who-name">{person.name}</span>
                      <span className="ks-who-meta">
                        {LEVELS[person.level].label} · {priceText(services, [id])}
                      </span>
                      <span className="ks-who-next">{next ? `Next free ${dayPhrase(next.date, nowInfo.date)}, ${formatTime(next.start)}` : nowInfo ? 'Nothing free in two weeks' : ''}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="ks-times-empty">Nobody does all of these in one sitting. Book them separately, or take one off the list.</p>
            )}
            {!choiceValid && able.length ? <p className="ks-hint">{stylistById(choice).first} doesn’t do all of these. Choose someone who does, or first available.</p> : null}
            <div className="ks-step-actions">
              <button type="button" className="ks-btn ks-btn--red" disabled={!able.length || !choiceValid} onClick={() => goTo(3)}>
                Next: pick a time
              </button>
            </div>
          </Step>

          <Step
            number="3"
            id="ks-step-3"
            title="When suits you?"
            open={open === 3}
            done={Boolean(slot) && open > 3}
            summary={slot ? `${shortDate(slot.date)}, ${formatSpan(slot.start, minutes)} with ${stylistById(slot.stylist).first}` : ''}
            onEdit={() => goTo(3)}
          >
            {stylists.length ? (
              <SlotPicker stylists={stylists} stylistChoice={choice} minutes={minutes} nowInfo={nowInfo} own={bookings} value={slot} onChange={setSlot} />
            ) : (
              <p className="ks-times-empty">Choose what you’d like first.</p>
            )}
            <div className="ks-step-actions">
              <button type="button" className="ks-btn ks-btn--red" disabled={!slot} onClick={() => goTo(4)}>
                {slot ? `Next: your details · ${formatTime(slot.start)}` : 'Pick a time first'}
              </button>
            </div>
          </Step>

          <Step number="4" id="ks-step-4" title="Your details" open={open === 4} done={false} onEdit={() => goTo(4)}>
            <form className="ks-form" onSubmit={confirm} noValidate>
              <div className="ks-field">
                <label htmlFor="ks-name">Name</label>
                <input id="ks-name" autoComplete="name" value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? 'ks-name-error' : undefined} />
                {errors.name ? <p id="ks-name-error" className="ks-error">{errors.name}</p> : null}
              </div>
              <div className="ks-field">
                <label htmlFor="ks-phone">Mobile number, for WhatsApp</label>
                <input id="ks-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="077 123 4567" value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} aria-invalid={errors.phone ? true : undefined} aria-describedby={errors.phone ? 'ks-phone-error' : 'ks-phone-hint'} />
                {errors.phone ? <p id="ks-phone-error" className="ks-error">{errors.phone}</p> : <p id="ks-phone-hint" className="ks-hint">Any made-up number works on this demo. It’s how you’ll find the booking again.</p>}
              </div>
              <div className="ks-field">
                <label htmlFor="ks-email">
                  Email <span className="ks-optional">optional</span>
                </label>
                <input id="ks-email" type="email" autoComplete="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? 'ks-email-error' : undefined} />
                {errors.email ? <p id="ks-email-error" className="ks-error">{errors.email}</p> : null}
              </div>
              <div className="ks-field ks-field--wide">
                <label htmlFor="ks-note">
                  Anything we should know <span className="ks-optional">optional</span>
                </label>
                <textarea id="ks-note" rows={3} placeholder="First time with us, bringing a photo, need the private room…" value={details.note} onChange={(event) => setDetails({ ...details, note: event.target.value })}></textarea>
              </div>
              <div className="ks-step-actions ks-field--wide">
                <button type="submit" className="ks-btn ks-btn--red ks-btn--big" disabled={!slot}>
                  {slot ? `Confirm ${formatTime(slot.start)} with ${stylistById(slot.stylist).first}` : 'Pick a time first'}
                </button>
              </div>
            </form>
          </Step>
        </div>

        <Ticket services={services} stylistIds={stylists} slot={slot} minutes={minutes} nowInfo={nowInfo} />
      </div>
    </div>
  );
}
