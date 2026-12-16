import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import '@fontsource-variable/manrope';

gsap.registerPlugin(useGSAP);

// Spear Tea OS at work, made from three real screens of the app: open Kasun's tab, take the
// payment, close it. Drawn at the size of the first screenshot so every tap lands on a real button.

const W = 434;
const H = 940;
const HOME = '/products/tea-os-home.webp';
const TAB = '/products/tea-os-tab.webp';
const CLOSE = '/products/tea-os-close.webp';

// The open tabs on the home screen: where each card sits, cut with room for its shadow.
const CARD = { w: 205, h: 156 };
const SLOTS = [[11, 270], [217, 270], [11, 427], [217, 427], [11, 583]];
const NAMES = ['Kasun', 'Dilini', 'Sahan', 'Ayesha', 'Ruwan'];

const SHEET_TOP = 334; // where the payment sheet starts on the third screen
const FONT = "'Manrope Variable', sans-serif";

export default function TeaFilm({ live = false, onProgress, onDone }) {
  const root = useRef(null);
  const film = useRef(null);
  const calls = useRef({});

  useEffect(() => {
    calls.current = { onProgress, onDone };
  }, [onProgress, onDone]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.inOut' },
        onUpdate: () => calls.current.onProgress?.(tl.progress()),
        onComplete: () => calls.current.onDone?.(),
      });
      // The phone's status bar and home bar take the colour of the screen under them.
      const edges = (bar, foot, time) => tl.to(root.current.closest('[data-phone-screen]'), { '--bar': bar, '--foot': foot, duration: 0.35, ease: 'none' }, time);
      const tap = (x, y, time) =>
        tl
          .set(q('[data-tap]'), { attr: { cx: x, cy: y } }, time)
          .fromTo(q('[data-tap]'), { opacity: 0, attr: { r: 34 } }, { opacity: 0.32, attr: { r: 20 }, duration: 0.28, ease: 'power2.out', immediateRender: false }, time)
          .to(q('[data-tap]'), { opacity: 0, attr: { r: 40 }, duration: 0.4, ease: 'power1.out' }, time + 0.32);

      gsap.set(q('[data-tab]'), { x: W });
      gsap.set(q('[data-sheet]'), { y: H - SHEET_TOP });
      gsap.set(q('[data-shade], [data-after]'), { opacity: 0 });

      // Put back the first evening's tabs, for every round after the first.
      tl.to(q('[data-after]'), { opacity: 0, duration: 0.3 }, 0);
      SLOTS.forEach((slot, i) => tl.to(q(`[data-card="${i}"]`), { x: 0, y: 0, duration: 0.4 }, 0));
      tl.to(q('[data-card="0"]'), { opacity: 1, scale: 1, duration: 0.3 }, 0.3);

      tap(112, 350, 1.1);
      tl.to(q('[data-tab]'), { x: 0, duration: 0.55, ease: 'power3.out' }, 1.5);
      edges('#fefefe', '#f5f2ea', 1.5);
      tap(355, 884, 3.2);
      tl.to(q('[data-shade]'), { opacity: 1, duration: 0.4 }, 3.6).to(q('[data-sheet]'), { y: 0, duration: 0.6, ease: 'power3.out' }, 3.6);
      edges('#9a9a9c', '#ffffff', 3.6);
      tap(217, 888, 5.3);
      tl.to(q('[data-sheet]'), { y: H - SHEET_TOP, duration: 0.45, ease: 'power2.in' }, 5.7)
        .to(q('[data-shade]'), { opacity: 0, duration: 0.4 }, 5.8)
        .to(q('[data-tab]'), { x: W, duration: 0.5, ease: 'power3.in' }, 6.15);

      edges('#f5f2ea', '#ffffff', 6.1);

      // His tab is gone, the others move up, and the money moves to tonight's takings.
      tl.to(q('[data-card="0"]'), { opacity: 0, scale: 0.9, transformOrigin: '50% 50%', duration: 0.3 }, 6.8);
      [1, 2, 3, 4].forEach((i) =>
        tl.to(q(`[data-card="${i}"]`), { x: SLOTS[i - 1][0] - SLOTS[i][0], y: SLOTS[i - 1][1] - SLOTS[i][1], duration: 0.6, ease: 'power3.inOut' }, 7 + i * 0.05),
      );
      tl.to(q('[data-after]'), { opacity: 1, duration: 0.35 }, 7.3);
      tl.to({}, { duration: 1 }, 8);
      film.current = tl;
    },
    { scope: root },
  );

  useEffect(() => {
    const tl = film.current;
    if (!tl) return;
    if (live && tl.progress() === 1) tl.restart();
    else tl.paused(!live);
  }, [live]);

  return (
    <svg ref={root} viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" style={{ fontFamily: FONT }} aria-hidden="true">
      <defs>
        {SLOTS.map(([x, y], i) => (
          <clipPath key={NAMES[i]} id={`tea-card-${i}`}>
            <rect x={x} y={y} width={CARD.w} height={CARD.h} />
          </clipPath>
        ))}
        <clipPath id="tea-sheet">
          <path d={`M0 ${H + 10}V${SHEET_TOP + 36}Q0 ${SHEET_TOP} 36 ${SHEET_TOP}H${W - 36}Q${W} ${SHEET_TOP} ${W} ${SHEET_TOP + 36}V${H + 10}Z`} />
        </clipPath>
      </defs>

      <image href={HOME} width={W} height={H} />
      <rect x="0" y="268" width={W} height="474" fill="#f5f2ea" />
      {SLOTS.map((slot, i) => (
        <g key={NAMES[i]} data-card={i}>
          <image href={HOME} width={W} height={H} clipPath={`url(#tea-card-${i})`} />
        </g>
      ))}
      <g data-after="" fontWeight="800">
        <rect x="30" y="136" width="170" height="60" fill="#216f43" />
        <text x="35.5" y="163" fontSize="27" fill="#fff">Rs 15,590</text>
        <text x="35.5" y="187" fontSize="13.5" fontWeight="500" fill="#fff" fillOpacity="0.85">17 tabs closed</text>
        <rect x="236" y="136" width="170" height="60" fill="#fff" />
        <text x="241.5" y="163" fontSize="27" fill="#1d1a17">Rs 5,470</text>
        <text x="241.5" y="187" fontSize="13.5" fontWeight="500" fill="#6f685f">4 open</text>
        <circle cx="68" cy="878" r="10.5" fill="#216f43" />
        <text x="68" y="882.5" fontSize="12.5" fill="#fff" textAnchor="middle">4</text>
      </g>

      <g data-tab="">
        <image href={TAB} width={W} height={H} preserveAspectRatio="none" />
      </g>
      <image data-shade="" href={CLOSE} width={W} height={H} preserveAspectRatio="none" />
      <g data-sheet="">
        <image href={CLOSE} width={W} height={H} preserveAspectRatio="none" clipPath="url(#tea-sheet)" />
      </g>
      <circle data-tap="" r="20" fill="#0f172a" opacity="0" />
    </svg>
  );
}
