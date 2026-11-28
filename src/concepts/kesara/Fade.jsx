import { useRef } from 'react';
import { FADE } from './data.js';
import { gsap, reducedMotion, useGSAP } from './motion.js';

// A skin fade, drawn as six bands of grey from the skin up. As you scroll, the hard steps between the
// clipper guards blend into one smooth fade, which is the barber's job.
const GREYS = ['#9a9a9e', '#76767b', '#56565b', '#3a3a3e', '#242427', '#151517'];

function gradient(progress) {
  const band = 100 / GREYS.length;
  const half = (band * progress) / 2;
  const stops = [`${GREYS[0]} 0%`];
  for (let k = 1; k < GREYS.length; k += 1) {
    const edge = band * k;
    stops.push(`${GREYS[k - 1]} ${(edge - half).toFixed(2)}%`, `${GREYS[k]} ${(edge + half).toFixed(2)}%`);
  }
  stops.push(`${GREYS.at(-1)} 100%`);
  return `linear-gradient(to top, ${stops.join(', ')})`;
}

export default function Fade() {
  const root = useRef(null);
  const panel = useRef(null);

  useGSAP(
    () => {
      const paint = (progress) => {
        panel.current.style.backgroundImage = gradient(progress);
        root.current.style.setProperty('--blend', progress.toFixed(3));
      };
      if (reducedMotion()) {
        paint(1);
        return;
      }
      paint(0);
      const state = { progress: 0 };
      const mm = gsap.matchMedia();
      const tween = (pin) =>
        gsap.to(state, {
          progress: 1,
          ease: 'none',
          onUpdate: () => paint(state.progress),
          scrollTrigger: pin
            ? { trigger: root.current, start: 'top top', end: '+=110%', pin: true, scrub: 1 }
            : { trigger: panel.current, start: 'top 75%', end: 'bottom 35%', scrub: 1 },
        });
      mm.add('(min-width: 900px) and (min-height: 640px)', () => tween(true));
      mm.add('(max-width: 899px), (max-height: 639px)', () => tween(false));
    },
    { scope: root },
  );

  return (
    <section className="ks-fade" ref={root} aria-labelledby="ks-fade-title">
      <div className="ks-fade-copy">
        <p className="ks-eyebrow">The craft</p>
        <h2 id="ks-fade-title" className="ks-h2">
          A skin fade is six lengths, blended until you can’t see <em>where one ends</em>.
        </h2>
        <p className="ks-lede">
          Any barber can cut the steps. The blend is the hour: working each line out with the clipper lever, the comb and the edge of the blade, until it looks like it grew that
          way. Shehan checks every one in the back mirror before you do.
        </p>
        <p className="ks-fade-state" aria-hidden="true">
          <span>Six steps</span>
          <span>One fade</span>
        </p>
      </div>

      <figure className="ks-fade-figure">
        <div className="ks-fade-panel" ref={panel} role="img" aria-label="Six bands of grey, from the lightest at the skin to the darkest at the longest hair, blending into one smooth fade">
          <span className="ks-fade-guide" aria-hidden="true"></span>
        </div>
        <ol className="ks-fade-scale">
          {[...FADE].reverse().map((step) => (
            <li key={step.guard}>
              <span className="ks-fade-guard">{step.guard}</span>
              <span className="ks-fade-mm">{step.mm} mm</span>
            </li>
          ))}
        </ol>
        <figcaption>Clipper guard and the length it leaves, from the crown down to the skin.</figcaption>
      </figure>
    </section>
  );
}
