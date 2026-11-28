import { useRef } from 'react';
import { KIT } from './data.js';
import { gsap, reducedMotion, useGSAP } from './motion.js';

// The tools, drawn as single white lines that draw themselves as the roll unrolls.
const DRAWINGS = {
  clipper: (
    <>
      <path d="M72 44h56a12 12 0 0 1 12 12v104a22 22 0 0 1-22 22H82a22 22 0 0 1-22-22V56a12 12 0 0 1 12-12z" />
      <path d="M64 26h72v18H64z" />
      <path d="M68 26v-9M76 26v-9M84 26v-9M92 26v-9M100 26v-9M108 26v-9M116 26v-9M124 26v-9M132 26v-9" />
      <path d="M92 82h16v30H92z" />
      <path d="M80 140h40M80 150h40M80 160h40" />
    </>
  ),
  shears: (
    <>
      <path d="M104 106L178 34M104 106l70-80" />
      <path d="M178 34l-4-8" />
      <circle cx="104" cy="106" r="4" />
      <path d="M104 106L74 140M104 106L60 122" />
      <circle cx="62" cy="154" r="19" />
      <circle cx="40" cy="120" r="16" />
      <path d="M48 168l-14 14" />
    </>
  ),
  razor: (
    <>
      <path d="M28 122h112a9 9 0 0 1 0 18H28a9 9 0 0 1 0-18z" />
      <circle cx="138" cy="131" r="4" />
      <path d="M138 127c10-18 22-30 42-36V70h-66c-7 0-10 6-8 12z" />
      <path d="M118 80h58" />
    </>
  ),
  comb: (
    <>
      <path d="M30 58h140a8 8 0 0 1 8 8v12H22V66a8 8 0 0 1 8-8z" />
      <path d="M34 78v62M50 78v62M66 78v62M82 78v62M98 78v62M114 78v62M130 78v62M146 78v62M162 78v62" />
    </>
  ),
  towel: (
    <>
      <path d="M100 118m-6 0a6 6 0 1 1 12 0a12 12 0 1 1-24 0a18 18 0 1 1 36 0a24 24 0 1 1-48 0a30 30 0 1 1 60 0a36 36 0 1 1-72 0" />
      <path d="M84 52q8-9 0-18t0-18M104 52q8-9 0-18t0-18M124 52q8-9 0-18t0-18" />
    </>
  ),
  dryer: (
    <>
      <circle cx="104" cy="80" r="42" />
      <circle cx="104" cy="80" r="18" />
      <path d="M146 62h34v36h-34" />
      <path d="M94 120l-10 56a8 8 0 0 0 16 2l14-56" />
      <path d="M88 150h18" />
    </>
  ),
  chair: (
    <>
      <path d="M56 112h86v14H56z" />
      <path d="M58 112L46 52a8 8 0 0 1 16-2l14 62" />
      <ellipse cx="50" cy="38" rx="12" ry="8" />
      <path d="M68 96h70v16" />
      <path d="M140 126l18 26h22" />
      <path d="M98 126v36" />
      <path d="M58 170a40 8 0 1 0 80 0a40 8 0 1 0-80 0" />
    </>
  ),
};

export function ToolDrawing({ id }) {
  return (
    <svg viewBox="0 0 200 200" className="ks-tool" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        {DRAWINGS[id]}
      </g>
    </svg>
  );
}

// The tool roll: a pinned section that scrolls sideways on wide screens and swipes on phones.
export default function Kit({ heading = 'What touches your hair, and how it’s looked after.', id = 'kit' }) {
  const root = useRef(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const track = root.current.querySelector('.ks-kit-track');
      const lines = (pocket) => pocket.querySelectorAll('.ks-tool path, .ks-tool circle, .ks-tool ellipse');
      const mm = gsap.matchMedia();

      mm.add('(min-width: 900px)', () => {
        const distance = () => track.scrollWidth - window.innerWidth + 64;
        const roll = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        track.querySelectorAll('.ks-kit-pocket').forEach((pocket) => {
          gsap.from(lines(pocket), {
            drawSVG: 0,
            duration: 1.6,
            stagger: 0.08,
            ease: 'power2.inOut',
            scrollTrigger: { trigger: pocket, containerAnimation: roll, start: 'left 85%', toggleActions: 'play none none none' },
          });
        });
      });

      mm.add('(max-width: 899px)', () => {
        track.querySelectorAll('.ks-kit-pocket').forEach((pocket) => {
          gsap.from(lines(pocket), {
            drawSVG: 0,
            duration: 1.4,
            stagger: 0.08,
            ease: 'power2.inOut',
            scrollTrigger: { trigger: root.current, start: 'top 70%' },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="ks-kit" ref={root} aria-labelledby={`${id}-title`}>
      <div className="ks-kit-head">
        <p className="ks-eyebrow">The kit</p>
        <h2 id={`${id}-title`} className="ks-h2">
          {heading}
        </h2>
      </div>
      <ol className="ks-kit-track">
        {KIT.map((tool, index) => (
          <li key={tool.id} className="ks-kit-pocket">
            <span className="ks-kit-number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <ToolDrawing id={tool.id} />
            <h3>{tool.name}</h3>
            <p>{tool.line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
