import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { photoUrl } from './photos.js';
import { gsap, reducedMotion, useGSAP } from './motion.js';
import { PATHS } from './site.js';

// The one scroll moment on the site. The hero holds still while you scroll, and a curved cut with a
// thin white edge sweeps across the whole screen, taking the page from one person and colour to the
// next: red, then black, then apricot. The people are cut out of their studio backdrop
// (scripts/kesha-cutouts.mjs), so they stand straight on the page. The first scene is complete on
// its own, so the page looks finished before anyone scrolls.

const SCENES = [
  { tone: 'red', photo: 'cut-3', word: 'Come in.', button: 'black', alt: 'A woman with full, defined dark curls with caramel highlights, smiling' },
  { tone: 'black', photo: 'cut-1', word: 'Change something.', button: 'red', alt: 'A woman with a sharp, glossy copper-red bob' },
  { tone: 'apricot', photo: 'cut-2', word: 'Leave sharp.', button: 'black', alt: 'A man with a skin fade and a full, sharply shaped black beard' },
];
const CUTS = SCENES.length - 1;
const HOLD = 0.12; // the last part of the scroll rests on the final scene
const clamp = (v) => Math.max(0, Math.min(1, v));

// The cut's edge: a gentle curve from top to bottom, `t` of the way across, from the right or left.
function edge(t, fromRight) {
  const points = [];
  for (let y = 0; y <= 100; y += 5) {
    const x = -18 + t * 136 + 10 * Math.sin((y / 100) * Math.PI);
    points.push([fromRight ? 100 - x : x, y]);
  }
  return points;
}
const clipFor = (t, fromRight) => {
  if (t <= 0) return 'polygon(0% 0%, 0% 0%, 0% 0%)';
  if (t >= 1) return 'none';
  const side = fromRight ? 100 : 0;
  const line = edge(t, fromRight).map(([x, y]) => `${x.toFixed(2)}% ${y}%`);
  return `polygon(${side}% 0%, ${line.join(', ')}, ${side}% 100%)`;
};

function Scene({ scene, index }) {
  const first = index === 0;
  return (
    <div className="kh-scene" data-tone={scene.tone} aria-hidden={first ? undefined : 'true'} inert={first ? undefined : true}>
      {photoUrl(scene.photo) ? (
        <img
          className="kh-scene-person"
          src={photoUrl(scene.photo)}
          alt={first ? scene.alt : ''}
          width="1200"
          height="1600"
          loading={first ? 'eager' : 'lazy'}
          fetchPriority={first ? 'high' : undefined}
          decoding="async"
        />
      ) : null}
      <div className="kh-scene-copy">
        <p className="kh-hero-step">
          0{index + 1} / 0{SCENES.length}
        </p>
        <p className="kh-hero-word">{scene.word}</p>
        {first ? (
          <h1 id="kh-hero-title" className="kh-hero-sub">
            Hair, colour, beards and bridal in Colombo 07.
          </h1>
        ) : (
          <p className="kh-hero-sub">Hair, colour, beards and bridal in Colombo 07.</p>
        )}
        <div className="kh-hero-actions">
          <Link to={PATHS.book} className={`kh-btn kh-btn--${scene.button}`}>
            Book a time
          </Link>
          <Link to={PATHS.services} className="kh-btn kh-btn--outline">
            See prices
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const scenes = gsap.utils.toArray('.kh-scene', root.current);
      const people = scenes.map((scene) => scene.querySelector('.kh-scene-person'));
      const copies = scenes.map((scene) => scene.querySelector('.kh-scene-copy'));
      const blade = root.current.querySelector('.kh-hero-blade path');

      const render = (p) => {
        const span = (1 - HOLD) / CUTS;
        let cutting = null;
        let top = 0;
        for (let k = 1; k <= CUTS; k += 1) {
          const t = clamp((p - (k - 1) * span) / span);
          scenes[k].style.clipPath = clipFor(t, k % 2 === 1);
          // The incoming person and words drift in a little behind the cut, so the move feels drawn.
          if (people[k]) people[k].style.transform = `translateX(${((1 - t) * (k % 2 ? 8 : -8)).toFixed(2)}%)`;
          copies[k].style.transform = `translateY(${((1 - t) * 40).toFixed(1)}px)`;
          if (t > 0 && t < 1) cutting = { t, k };
          if (t >= 0.5) top = k;
        }
        if (cutting) {
          blade.setAttribute('d', `M${edge(cutting.t, cutting.k % 2 === 1).map(([x, y]) => `${x.toFixed(2)} ${y}`).join(' L')}`);
          blade.style.opacity = 1;
        } else blade.style.opacity = 0;
        // The header reads this to take on the colour of the scene now showing.
        root.current.dataset.tone = SCENES[top].tone;
      };

      const state = { p: 0 };
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=220%', pin: true, scrub: 0.7, anticipatePin: 1 } })
        .to(state, { p: 1, ease: 'none', duration: 1, onUpdate: () => render(state.p) });

      // On arrival the first person and words settle into place: a quiet start, nothing missing.
      gsap.from(people[0], { xPercent: 6, opacity: 0, duration: 1.4, ease: 'expo.out' });
      gsap.from(copies[0].children, { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, delay: 0.1 });
    },
    { scope: root },
  );

  return (
    <section className="kh-hero" data-tone="red" ref={root} aria-labelledby="kh-hero-title">
      {SCENES.map((scene, i) => (
        <Scene key={scene.photo} scene={scene} index={i} />
      ))}
      <svg className="kh-hero-blade" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="kh-hero-hint" aria-hidden="true">
        Scroll
      </p>
    </section>
  );
}
