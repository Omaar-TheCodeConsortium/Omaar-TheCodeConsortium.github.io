import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Wordmark } from './Media.jsx';
import { HOURS } from './diary.js';
import { useShopStatus, useSoonest } from './hooks.js';
import { useKesara } from './store.js';
import { formatTime, whenWord } from './time.js';
import { gsap, reducedMotion, useGSAP } from './motion.js';
import { COMPANY, PATHS, PAGES } from './site.js';

const NAV = ['services', 'team', 'studio', 'reviews', 'bookings'].map((key) => PAGES.find((page) => page.key === key));
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const SCALE = { from: 8 * 60, to: 21 * 60 };
const pct = (minutes) => `${(((minutes - SCALE.from) / (SCALE.to - SCALE.from)) * 100).toFixed(2)}%`;

function BookButton({ className = '' }) {
  const soonest = useSoonest();
  const { nowInfo } = useKesara();
  return (
    <Link to={PATHS.book} className={`ks-btn ks-btn--red ${className}`}>
      <span>Book a chair</span>
      {soonest ? (
        <span className="ks-btn-meta">
          next free {whenWord(soonest.date, nowInfo.date) === 'today' ? '' : `${whenWord(soonest.date, nowInfo.date).replace(/^on /, '')} `}
          {formatTime(soonest.start)}
        </span>
      ) : null}
    </Link>
  );
}

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const status = useShopStatus();
  const sheet = useRef(null);
  const main = useRef(null);

  // Each page starts at the top with focus on its content, as a full page load would.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('concept-main')?.focus({ preventScroll: true });
  }, [pathname]);

  // The menu closes itself on navigation and on Escape.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenu(false);
  }
  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (event) => event.key === 'Escape' && setMenu(false);
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('ks-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('ks-locked');
    };
  }, [menu]);

  // A new page rises gently into place.
  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.fromTo(main.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity' });
    },
    { dependencies: [pathname], scope: main },
  );

  useGSAP(
    () => {
      if (!menu || reducedMotion()) return;
      gsap.from(sheet.current.querySelectorAll('[data-menu-item]'), { yPercent: 110, duration: 1, stagger: 0.05, ease: 'expo.out' });
    },
    { dependencies: [menu], scope: sheet },
  );

  return (
    <div className="ks">
      <a href="#concept-main" className="ks-skip">
        Skip to content
      </a>

      <header className="ks-top">
        <Link to={PATHS.home} className="ks-top-brand" aria-label={`${COMPANY.name} home`}>
          <Wordmark />
        </Link>
        <p className="ks-top-status" aria-live="polite">
          {status ? (
            <>
              <span className="ks-dot" data-open={status.open ? '' : undefined} aria-hidden="true"></span>
              {status.text}
            </>
          ) : (
            <span>
              {COMPANY.street}, {COMPANY.city}
            </span>
          )}
        </p>
        <div className="ks-top-actions">
          <Link to={PATHS.book} className="ks-btn ks-btn--red ks-btn--small">
            Book
          </Link>
          <button type="button" className="ks-menu-button" aria-expanded={menu} aria-controls="ks-menu" onClick={() => setMenu((open) => !open)}>
            <span className="ks-menu-icon" aria-hidden="true"></span>
            <span className="sr-only">{menu ? 'Close menu' : 'Menu'}</span>
          </button>
        </div>
      </header>

      {/* On wide screens the navigation sits in a dock at the bottom right, where the thumb and eye end up. */}
      <nav className="ks-dock" aria-label="Main">
        {NAV.map((page) => (
          <NavLink key={page.key} to={page.path} className="ks-dock-link">
            {page.nav}
          </NavLink>
        ))}
        <BookButton className="ks-dock-book" />
      </nav>

      <div id="ks-menu" ref={sheet} className="ks-sheet" hidden={!menu}>
        <nav aria-label="Menu">
          <ul>
            {[{ key: 'home', path: PATHS.home, nav: 'Home' }, ...NAV, PAGES.find((page) => page.key === 'book')].map((page) => (
              <li key={page.key}>
                <span className="ks-sheet-mask">
                  <Link to={page.path} data-menu-item aria-current={pathname === page.path ? 'page' : undefined}>
                    {page.nav}
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </nav>
        <p className="ks-sheet-foot">
          {COMPANY.street}, {COMPANY.city}
          <br />
          WhatsApp {COMPANY.whatsapp}
        </p>
      </div>

      <main id="concept-main" ref={main} tabIndex={-1}>
        {children}
      </main>

      <Footer />
    </div>
  );
}

function Footer() {
  const { nowInfo } = useKesara();
  const soonest = useSoonest();
  const todayWeekday = nowInfo?.weekday;

  return (
    <footer className="ks-foot">
      <div className="ks-foot-call">
        <p className="ks-foot-big">
          {soonest && nowInfo ? (
            <>
              A chair is free {whenWord(soonest.date, nowInfo.date)} at{' '}
              <em>{formatTime(soonest.start)}</em>.
            </>
          ) : (
            <>
              Six chairs, booked <em>to the minute</em>.
            </>
          )}
        </p>
        <Link to={PATHS.book} className="ks-btn ks-btn--red">
          Book it
        </Link>
      </div>

      <div className="ks-foot-grid">
        <section aria-labelledby="ks-hours-title" className="ks-hours">
          <h2 id="ks-hours-title" className="ks-eyebrow">
            Opening hours
          </h2>
          <ol className="ks-hours-list">
            {WEEK.map((weekday) => {
              const { open, close } = HOURS[weekday];
              const today = weekday === todayWeekday;
              return (
                <li key={weekday} data-today={today ? '' : undefined}>
                  <span className="ks-hours-day">{['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday]}</span>
                  <span className="ks-hours-bar" aria-hidden="true">
                    <span style={{ left: pct(open), right: `calc(100% - ${pct(close)})` }}></span>
                    {today && nowInfo && nowInfo.minutes > SCALE.from && nowInfo.minutes < SCALE.to ? <i style={{ left: pct(nowInfo.minutes) }}></i> : null}
                  </span>
                  <span className="ks-hours-time">
                    {formatTime(open)}–{formatTime(close)}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="ks-foot-note">Closed on Poya days. Open on all other public holidays, 9:00 am–6:00 pm.</p>
        </section>

        <section aria-labelledby="ks-visit-title" className="ks-visit">
          <h2 id="ks-visit-title" className="ks-eyebrow">
            Find us
          </h2>
          <address>
            {COMPANY.street}
            <br />
            {COMPANY.city}, {COMPANY.country}
          </address>
          <p>
            Two parking spaces in front, kept for appointments.
            <br />
            Step-free entrance. Private room upstairs.
          </p>
          <p>
            Call {COMPANY.phone}
            <br />
            WhatsApp {COMPANY.whatsapp}
          </p>
        </section>

        <nav aria-label="Footer" className="ks-foot-nav">
          <h2 className="ks-eyebrow">The site</h2>
          {PAGES.filter((page) => page.nav).map((page) => (
            <Link key={page.key} to={page.path}>
              {page.nav}
            </Link>
          ))}
        </nav>
      </div>

      <p className="ks-foot-legal">
        <strong>{COMPANY.legalName}</strong>, {COMPANY.registration}. Kesara is a fictional business, created by The Code Consortium as a concept build. Its people, prices,
        reviews and bookings are invented. Nothing booked here is sent anywhere: it stays in this browser.
      </p>

      <div className="ks-foot-mark" aria-hidden="true">
        <Wordmark />
      </div>
    </footer>
  );
}
