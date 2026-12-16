import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Wordmark } from './Media.jsx';
import { useNextFreeText, useShopStatus } from './hooks.js';
import { COMPANY, PATHS, PAGES } from './site.js';

const NAV = ['services', 'team', 'reviews', 'bookings'].map((key) => PAGES.find((page) => page.key === key));

function BookButton({ className = '' }) {
  const next = useNextFreeText();
  return (
    <Link to={PATHS.book} className={`kh-book ${className}`}>
      Book{next ? <span className="kh-book-next">· {next}</span> : null}
    </Link>
  );
}

// The header takes the colour of whatever section is under it: each section says its colour in data-tone.
const FIRST_TONE = { [PATHS.home]: 'red', [PATHS.team]: 'apricot', [PATHS.reviews]: 'grey' };

function useToneUnderHeader(pathname) {
  const [tone, setTone] = useState(FIRST_TONE[pathname] ?? 'white');
  useEffect(() => {
    const sections = [...document.querySelectorAll('main [data-tone], footer[data-tone]')];
    if (!sections.length) return undefined;
    const pick = () => {
      const y = 66; // just below the header, which is solid, so it should match what comes out from under it
      const hit = sections.find((section) => {
        const box = section.getBoundingClientRect();
        return box.top <= y && box.bottom > y;
      });
      setTone(hit?.dataset.tone ?? 'white');
    };
    const first = window.requestAnimationFrame(pick);
    window.addEventListener('scroll', pick, { passive: true });
    window.addEventListener('resize', pick);
    // Photos loading in move the sections without a scroll, so look again when the page changes size.
    const watch = new ResizeObserver(pick);
    watch.observe(document.body);
    return () => {
      watch.disconnect();
      window.cancelAnimationFrame(first);
      window.removeEventListener('scroll', pick);
      window.removeEventListener('resize', pick);
    };
  }, [pathname]);
  return tone;
}

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const status = useShopStatus();
  const tone = useToneUnderHeader(pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('concept-main')?.focus({ preventScroll: true });
  }, [pathname]);

  // The menu closes on navigation and on Escape.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenu(false);
  }
  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (event) => event.key === 'Escape' && setMenu(false);
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('kh-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('kh-locked');
    };
  }, [menu]);

  return (
    <div className="kh">
      <a className="kh-skip" href="#concept-main">
        Skip to content
      </a>
      <header className="kh-head" data-tone={menu ? 'black' : tone} data-header="">
        <Link to={PATHS.home} className="kh-head-logo" aria-label={`${COMPANY.name}, home`}>
          <Wordmark />
        </Link>
        <nav className="kh-nav" aria-label="Main">
          {NAV.map((page) => (
            <NavLink key={page.key} to={page.path}>
              {page.nav}
            </NavLink>
          ))}
        </nav>
        <BookButton />
        <button type="button" className="kh-menu-btn" aria-expanded={menu} aria-controls="kh-menu" onClick={() => setMenu(!menu)}>
          {menu ? 'Close' : 'Menu'}
        </button>
      </header>

      <div className="kh-menu" id="kh-menu" hidden={!menu}>
        <nav aria-label="Menu">
          <NavLink to={PATHS.home} end>
            Home
          </NavLink>
          {NAV.map((page) => (
            <NavLink key={page.key} to={page.path}>
              {page.nav}
            </NavLink>
          ))}
        </nav>
        <BookButton className="kh-book--big" />
        {status ? <p className="kh-menu-status">{status.text}</p> : null}
      </div>

      <main id="concept-main" tabIndex={-1}>
        {children}
      </main>

      <footer className="kh-foot" data-tone="black">
        <div className="kh-foot-top">
          <Wordmark className="kh-foot-logo" />
          <BookButton />
        </div>
        <div className="kh-foot-row">
          <p>
            <strong>{status ? status.text : 'Open every day except Poya'}</strong>
            <br />
            {COMPANY.street}, {COMPANY.city}
          </p>
          <p>
            WhatsApp {COMPANY.whatsapp}
            <br />
            Call {COMPANY.phone}
          </p>
          <nav aria-label="Footer">
            {NAV.map((page) => (
              <Link key={page.key} to={page.path}>
                {page.nav}
              </Link>
            ))}
          </nav>
        </div>
        <p className="kh-foot-small">Kesha is a demo salon, designed and built by The Code Consortium. The people, photographs, prices and reviews are samples, and bookings made here are not sent anywhere.</p>
      </footer>
    </div>
  );
}
