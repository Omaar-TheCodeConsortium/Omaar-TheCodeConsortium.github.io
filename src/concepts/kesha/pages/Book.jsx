import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ChatPhone from '../ChatPhone.jsx';
import SlotPicker from '../SlotPicker.jsx';
import { Photo } from '../Media.jsx';
import { GROUPS, SERVICES, formatMinutes, formatPrice, formatRange, priceFor, serviceById, stylistById, whoDoesAll } from '../data.js';
import { bookingMinutes, formatPhone, freeOnDate, newReference, nextFree, normalisePhone, validPhone } from '../diary.js';
import { useKesha } from '../store.js';
import { dayPhrase, formatSpan, formatTime, longDate, relativeDay, shortDate } from '../time.js';
import { EASE, gsap, reducedMotion, useGSAP } from '../motion.js';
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

// The running summary beside the steps.
function Summary({ services, stylistIds, slot, minutes, nowInfo, done }) {
  return (
    <aside className="kh-summary" aria-label="Your booking so far" data-done={done ? '' : undefined}>
      <p className="kh-summary-head">{done ? 'Booked' : 'Your booking'}</p>
      <dl>
        <div>
          <dt>What</dt>
          <dd>{services.length ? services.map((id) => serviceById(id).name).join(', ') : <span className="kh-muted">Choose a service</span>}</dd>
        </div>
        <div>
          <dt>With</dt>
          <dd>{slot ? stylistById(slot.stylist).name : stylistIds.length === 1 ? stylistById(stylistIds[0]).name : <span className="kh-muted">Whoever is free</span>}</dd>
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
              <span className="kh-muted">Pick a time</span>
            )}
          </dd>
        </div>
      </dl>
      <p className="kh-summary-total">
        <span>{minutes ? formatMinutes(minutes) : 'Total'}</span>
        <strong>{slot ? priceText(services, [slot.stylist]) : priceText(services, stylistIds)}</strong>
      </p>
      <p className="kh-summary-note">Pay at the salon, by card or cash. Free to move or cancel up to 2 hours before.</p>
    </aside>
  );
}

function Step({ number, title, done, summary, onEdit, children, id, open }) {
  return (
    <section className="kh-step" id={id} aria-labelledby={`${id}-title`} data-done={done ? '' : undefined} data-open={open ? '' : undefined}>
      <header className="kh-step-head">
        <span className="kh-step-num" aria-hidden="true">
          {number}
        </span>
        <h2 id={`${id}-title`} className="kh-step-title">
          {title}
        </h2>
        {done && !open ? (
          <>
            <p className="kh-step-summary">{summary}</p>
            <button type="button" className="kh-link" onClick={onEdit}>
              Change<span className="kh-sr"> {title.toLowerCase()}</span>
            </button>
          </>
        ) : null}
      </header>
      {open ? <div className="kh-step-body">{children}</div> : null}
    </section>
  );
}

export default function Book() {
  const [params] = useSearchParams();
  const { bookings, nowInfo, add } = useKesha();
  const preService = serviceById(params.get('service') ?? '') ? [params.get('service')] : [];
  const preStylist = stylistById(params.get('with') ?? '') ? params.get('with') : 'any';
  // A time tapped on the home page, kept until the services are chosen and then held if it fits.
  const wish = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') ?? '') && /^\d+$/.test(params.get('at') ?? '') ? { date: params.get('date'), start: Number(params.get('at')) } : null;

  const [services, setServices] = useState(preService);
  const [choice, setChoice] = useState(preStylist);
  const [slot, setSlot] = useState(null);
  const [open, setOpen] = useState(preService.length ? (preStylist !== 'any' ? 3 : 2) : 1);
  const [details, setDetails] = useState({ name: '', phone: '', note: '' });
  const [errors, setErrors] = useState({});
  const [booked, setBooked] = useState(null);
  const [stage, setStage] = useState(1);
  const page = useRef(null);

  const minutes = bookingMinutes(services);
  const able = useMemo(() => whoDoesAll(services).map((person) => person.id), [services]);
  const stylists = useMemo(() => (choice === 'any' ? able : able.includes(choice) ? [choice] : []), [able, choice]);
  const choiceValid = choice === 'any' || able.includes(choice);

  const toggle = (id) => {
    setSlot(null);
    setServices((current) => (current.includes(id) ? current.filter((each) => each !== id) : [...current, id]));
  };

  const goTo = (step) => {
    // Hold the time picked on the home page, if someone who does the work is free then for long enough.
    if (step === 3 && !slot && wish && nowInfo) {
      const fit = freeOnDate(stylists, wish.date, minutes, nowInfo, bookings).find((each) => each.start === wish.start);
      if (fit) setSlot({ date: wish.date, start: wish.start, stylist: fit.who[0] });
    }
    setOpen(step);
    window.requestAnimationFrame(() => document.getElementById(`kh-step-${step}`)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }));
  };

  const confirm = (event) => {
    event.preventDefault();
    const problems = {};
    if (!details.name.trim()) problems.name = 'Your name, so we know who to expect.';
    if (!validPhone(details.phone)) problems.phone = 'A Sri Lankan mobile number, like 077 123 4567.';
    setErrors(problems);
    if (Object.keys(problems).length) {
      document.getElementById(`kh-${Object.keys(problems)[0]}`)?.focus();
      return;
    }
    const booking = {
      ref: newReference(),
      phone: normalisePhone(details.phone),
      name: details.name.trim(),
      email: '',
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

  // The confirmation arrives: the heading rises, then the phone slides up with the first message.
  useGSAP(
    () => {
      if (!booked || reducedMotion()) return;
      gsap
        .timeline()
        .from('.kh-done-title', { y: 30, opacity: 0, duration: 1, ease: EASE })
        .from('.kh-done .kh-summary', { y: 30, opacity: 0, duration: 1, ease: EASE }, 0.15)
        .from('.kh-done .kh-phone', { y: 80, opacity: 0, duration: 1.2, ease: EASE }, 0.3);
    },
    { dependencies: [booked], scope: page },
  );

  // The reminder and the follow-up arrive in turn, a few seconds apart, unless the visitor steps through them.
  useEffect(() => {
    if (!booked || stage >= 3) return undefined;
    const timer = window.setTimeout(() => setStage((current) => Math.min(3, current + 1)), stage === 1 ? 4200 : 5200);
    return () => window.clearTimeout(timer);
  }, [booked, stage]);

  if (booked) {
    const first = booked.name.split(' ')[0];
    return (
      <div className="kh-done" ref={page}>
        <section className="kh-band kh-done-band" data-tone="red" aria-labelledby="kh-done-title">
          <div className="kh-wrap kh-done-grid">
            <div className="kh-done-copy">
              <p className="kh-kicker">Booking {booked.ref}</p>
              <h1 id="kh-done-title" className="kh-h1 kh-done-title">
                You’re booked, {first}.
              </h1>
              <p className="kh-lede">
                {relativeDay(booked.date, nowInfo?.date)} at {formatTime(booked.start)} with {stylistById(booked.stylist).first}. Your confirmation is on WhatsApp at {formatPhone(booked.phone)}, and
                we’ll remind you the evening before.
              </p>
              <Summary services={booked.services} stylistIds={[booked.stylist]} slot={booked} minutes={booked.minutes} nowInfo={nowInfo} done />
              <div className="kh-row">
                <Link to={`${PATHS.bookings}?ref=${booked.ref}`} className="kh-btn kh-btn--black">
                  See it in My booking
                </Link>
                <button
                  type="button"
                  className="kh-link kh-link--white"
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
            <div className="kh-done-phone">
              <ChatPhone booking={booked} first={first} stage={stage} createdAt={booked.created} today={nowInfo?.date} nowMinutes={nowInfo?.minutes ?? null} />
              <div className="kh-phone-steps" role="group" aria-label="Messages the client receives">
                {['Confirmation, now', 'Reminder, the evening before', 'Follow-up, after the visit'].map((label, i) => (
                  <button key={label} type="button" aria-pressed={stage === i + 1} onClick={() => setStage(i + 1)}>
                    {label}
                  </button>
                ))}
              </div>
              <p className="kh-demo-note">A demo of the WhatsApp messages the salon sends. Nothing is sent from this concept site.</p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const chosenNames = services.map((id) => serviceById(id).name).join(', ');

  return (
    <div className="kh-book-page" ref={page}>
      <header className="kh-page-head" data-tone="white">
        <div className="kh-wrap">
          <p className="kh-kicker">Book a time</p>
          <h1 className="kh-h1">Three choices. One minute.</h1>
          <p className="kh-lede">
            {wish && nowInfo
              ? `You picked ${dayPhrase(wish.date, nowInfo.date)} at ${formatTime(wish.start)}. Choose what you’d like and we’ll hold that time if it fits.`
              : 'What you’d like, who you’d like, and a time that’s actually free. Taken times are greyed out.'}
          </p>
        </div>
      </header>

      <div className="kh-wrap kh-book-grid" data-tone="white">
        <div className="kh-steps">
          <Step number="1" id="kh-step-1" title="What would you like?" open={open === 1} done={services.length > 0} summary={`${chosenNames} · ${formatMinutes(minutes)}`} onEdit={() => goTo(1)}>
            <p className="kh-muted">Choose one or more.</p>
            <div className="kh-svc-groups">
              {GROUPS.map((group) => (
                <fieldset key={group.id} className="kh-svc-group">
                  <legend>{group.name}</legend>
                  {SERVICES.filter((service) => service.group === group.id).map((service) => (
                    <label key={service.id} className="kh-svc" data-on={services.includes(service.id) ? '' : undefined}>
                      <input type="checkbox" checked={services.includes(service.id)} onChange={() => toggle(service.id)} />
                      <span className="kh-svc-name">{service.name}</span>
                      <span className="kh-svc-meta">
                        {formatMinutes(service.minutes)} · {formatRange(service)}
                      </span>
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
            <div className="kh-step-actions">
              <button type="button" className="kh-btn kh-btn--red" disabled={!services.length} onClick={() => goTo(2)}>
                {services.length ? 'Next: who' : 'Choose a service first'}
              </button>
            </div>
          </Step>

          <Step
            number="2"
            id="kh-step-2"
            title="Who would you like?"
            open={open === 2}
            done={open > 2 && choiceValid}
            summary={choice === 'any' ? 'Whoever is free' : stylistById(choice).name}
            onEdit={() => goTo(2)}
          >
            {able.length ? (
              <div className="kh-who" role="radiogroup" aria-label="Who">
                <button type="button" role="radio" aria-checked={choice === 'any'} className="kh-who-card kh-who-card--any" onClick={() => setChoice('any')}>
                  <span className="kh-who-any" aria-hidden="true">
                    {able.length}
                  </span>
                  <span className="kh-who-name">Whoever is free</span>
                  <span className="kh-who-meta">{priceText(services, able)}</span>
                </button>
                {able.map((id) => {
                  const person = stylistById(id);
                  const next = nextFree(id, minutes, nowInfo, bookings);
                  return (
                    <button key={id} type="button" role="radio" aria-checked={choice === id} className="kh-who-card" onClick={() => setChoice(id)}>
                      <Photo name={`team-${id}`} alt="" className="kh-who-photo" />
                      <span className="kh-who-name">{person.first}</span>
                      <span className="kh-who-meta">{priceText(services, [id])}</span>
                      <span className="kh-who-next">{next ? `Free ${dayPhrase(next.date, nowInfo.date)}, ${formatTime(next.start)}` : nowInfo ? 'Fully booked for two weeks' : ''}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="kh-muted">No one does all of these in one visit. Book them separately, or take one off the list.</p>
            )}
            {!choiceValid && able.length ? <p className="kh-muted">{stylistById(choice).first} doesn’t do all of these. Choose someone who does, or whoever is free.</p> : null}
            <div className="kh-step-actions">
              <button type="button" className="kh-btn kh-btn--red" disabled={!able.length || !choiceValid} onClick={() => goTo(3)}>
                Next: pick a time
              </button>
            </div>
          </Step>

          <Step
            number="3"
            id="kh-step-3"
            title="When suits you?"
            open={open === 3}
            done={Boolean(slot) && open > 3}
            summary={slot ? `${shortDate(slot.date)}, ${formatSpan(slot.start, minutes)} with ${stylistById(slot.stylist).first}` : ''}
            onEdit={() => goTo(3)}
          >
            {stylists.length ? (
              <SlotPicker stylists={stylists} stylistChoice={choice} minutes={minutes} nowInfo={nowInfo} own={bookings} value={slot} onChange={setSlot} initialDate={wish?.date ?? null} />
            ) : (
              <p className="kh-muted">Choose what you’d like first.</p>
            )}
            <div className="kh-step-actions">
              <button type="button" className="kh-btn kh-btn--red" disabled={!slot} onClick={() => goTo(4)}>
                {slot ? `Next: your details` : 'Pick a time first'}
              </button>
            </div>
          </Step>

          <Step number="4" id="kh-step-4" title="Your details" open={open === 4} done={false} onEdit={() => goTo(4)}>
            <form className="kh-form" onSubmit={confirm} noValidate>
              <div className="kh-field">
                <label htmlFor="kh-name">Name</label>
                <input id="kh-name" autoComplete="name" value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? 'kh-name-error' : undefined} />
                {errors.name ? (
                  <p id="kh-name-error" className="kh-error">
                    {errors.name}
                  </p>
                ) : null}
              </div>
              <div className="kh-field">
                <label htmlFor="kh-phone">Mobile number, for WhatsApp</label>
                <input
                  id="kh-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="077 123 4567"
                  value={details.phone}
                  onChange={(event) => setDetails({ ...details, phone: event.target.value })}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? 'kh-phone-error' : 'kh-phone-hint'}
                />
                {errors.phone ? (
                  <p id="kh-phone-error" className="kh-error">
                    {errors.phone}
                  </p>
                ) : (
                  <p id="kh-phone-hint" className="kh-muted">
                    Any made-up number works on this demo.
                  </p>
                )}
              </div>
              <div className="kh-field kh-field--wide">
                <label htmlFor="kh-note">
                  Anything we should know <span className="kh-muted">(optional)</span>
                </label>
                <textarea id="kh-note" rows={3} placeholder="First visit, bringing a photo, need the private room…" value={details.note} onChange={(event) => setDetails({ ...details, note: event.target.value })}></textarea>
              </div>
              <div className="kh-step-actions kh-field--wide">
                <button type="submit" className="kh-btn kh-btn--red kh-btn--big" disabled={!slot}>
                  {slot ? `Book ${formatTime(slot.start)} with ${stylistById(slot.stylist).first}` : 'Pick a time first'}
                </button>
              </div>
            </form>
          </Step>
        </div>

        <Summary services={services} stylistIds={stylists} slot={slot} minutes={minutes} nowInfo={nowInfo} />
      </div>
    </div>
  );
}
