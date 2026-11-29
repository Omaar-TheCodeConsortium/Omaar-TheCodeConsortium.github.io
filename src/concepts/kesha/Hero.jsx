import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { photoUrl } from './photos.js';
import { EASE, gsap, reducedMotion, useGSAP } from './motion.js';
import { PATHS } from './site.js';

// The one scroll moment on the site. The screen is red and holds still while you scroll. Each person
// starts as a two-tone poster print, and a curved cut sweeps across to show the photograph underneath,
// then the next person's print is cut in, and so on for three people. The big words change with them.
// The prints are made from the photographs by scripts/kesha-posters.mjs, so the two line up exactly.

const LAYERS = [
  { name: 'poster-1', alt: '' },
  { name: 'hero-1', alt: 'A woman with a sharp, glossy copper-red bob, smiling' },
  { name: 'poster-2', alt: '' },
  { name: 'hero-2', alt: 'A man with a skin fade and a full, sharply shaped black beard' },
  { name: 'poster-3', alt: '' },
  { name: 'hero-3', alt: 'A woman with full, defined dark curls with caramel highlights, laughing' },
];
const WORDS = ['Come in.', 'Change something.', 'Leave sharp.'];
const CUTS = LAYERS.length - 1;
const HOLD = 0.1; // the last tenth of the scroll rests on the final photograph
const clamp = (v) => Math.max(0, Math.min(1, v));

// The cut's edge: a gentle curve from top to bottom, at `t` of the way across, from the left or right.
function edge(t, fromLeft) {
  const points = [];
  for (let y = 0; y <= 100; y += 5) {
    const x = -24 + t * 148 + 12 * Math.sin((y / 100) * Math.PI);
    points.push([fromLeft ? x : 100 - x, y]);
  }
  return points;
}
const clipFor = (t, fromLeft) => {
  if (t <= 0) return 'polygon(0% 0%, 0% 0%, 0% 0%)';
  if (t >= 1) return 'none';
  const side = fromLeft ? 0 : 100;
  const line = edge(t, fromLeft).map(([x, y]) => `${x.toFixed(2)}% ${y}%`);
  return `polygon(${side}% 0%, ${line.join(', ')}, ${side}% 100%)`;
};

export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const layers = gsap.utils.toArray('.kh-hero-layer', root.current);
      const words = gsap.utils.toArray('.kh-hero-word', root.current);
      const blade = root.current.querySelector('.kh-hero-blade path');
      const step = root.current.querySelector('.kh-hero-step-num');
      let shown = 0;

      const render = (p) => {
        const span = (1 - HOLD) / CUTS;
        const ts = [1];
        for (let k = 1; k <= CUTS; k += 1) ts.push(clamp((p - (k - 1) * span) / (span * 0.78)));
        let cutting = null;
        let top = 0;
        for (let k = 1; k <= CUTS; k += 1) {
          layers[k].style.clipPath = clipFor(ts[k], k % 2 === 1);
          if (ts[k] > 0 && ts[k] < 1) cutting = k;
          if (ts[k] >= 0.5) top = k;
        }
        // A thin white line rides the edge of the cut while it moves.
        if (cutting) {
          blade.setAttribute('d', `M${edge(ts[cutting], cutting % 2 === 1).map(([x, y]) => `${x.toFixed(2)} ${y}`).join(' L')}`);
          blade.style.opacity = 1;
        } else blade.style.opacity = 0;
        step.textContent = `0${Math.floor(top / 2) + 1}`;

        const word = ts[5] >= 0.5 ? 2 : ts[3] >= 0.5 ? 1 : 0;
        if (word !== shown) {
          const dir = word > shown ? 1 : -1;
          gsap.to(words[shown], { yPercent: -110 * dir, duration: 0.6, ease: 'power3.inOut', overwrite: true });
          gsap.fromTo(words[word], { yPercent: 110 * dir }, { yPercent: 0, duration: 0.7, ease: 'power3.out', overwrite: true, delay: 0.08 });
          shown = word;
        }
      };

      gsap.set(words.slice(1), { yPercent: 110, visibility: 'visible' });
      const state = { p: 0 };
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=320%', pin: true, scrub: 0.7, anticipatePin: 1 } })
        .to(state, { p: 1, ease: 'none', duration: 1, onUpdate: () => render(state.p) });

      // On arrival: the first word rises into place and the picture settles.
      gsap.from(words[0], { yPercent: 110, duration: 1.2, ease: EASE, delay: 0.1 });
      gsap.from('.kh-hero-panel', { y: 40, opacity: 0, duration: 1.3, ease: EASE });
      gsap.from('.kh-hero-sub, .kh-hero-actions', { y: 16, opacity: 0, duration: 1, ease: EASE, delay: 0.35, stagger: 0.08 });
    },
    { scope: root },
  );

  return (
    <section className="kh-hero" data-tone="red" ref={root} aria-labelledby="kh-hero-title">
      <div className="kh-hero-copy">
        <p className="kh-hero-step" aria-hidden="true">
          <span className="kh-hero-step-num">01</span> / 03
        </p>
        <p className="kh-hero-words" aria-hidden="true">
          {WORDS.map((word) => (
            <span key={word} className="kh-hero-word">
              {word}
            </span>
          ))}
        </p>
        <h1 id="kh-hero-title" className="kh-hero-sub">
          Hair, colour, beards and bridal in Colombo 07.
        </h1>
        <div className="kh-hero-actions">
          <Link to={PATHS.book} className="kh-btn kh-btn--black">
            Book a time
          </Link>
          <Link to={PATHS.services} className="kh-btn kh-btn--white-line">
            See prices
          </Link>
        </div>
      </div>
      <div className="kh-hero-panel">
        {LAYERS.map((layer, i) =>
          photoUrl(layer.name) ? (
            <img
              key={layer.name}
              className="kh-hero-layer"
              src={photoUrl(layer.name)}
              alt={layer.alt}
              width="1200"
              height="1600"
              loading={i < 2 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : undefined}
              decoding="async"
            />
          ) : (
            <span key={layer.name} className="kh-hero-layer kh-photo--todo"></span>
          ),
        )}
        <svg className="kh-hero-blade" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <p className="kh-hero-hint" aria-hidden="true">
        Scroll
      </p>
    </section>
  );
}
