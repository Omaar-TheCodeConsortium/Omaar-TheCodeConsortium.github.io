import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import FilmControls from './FilmControls.jsx';
import { give, hasTurn, isWaiting, join, settle } from './filmTurns.js';

// TCC OS at work. This is the product's own front end running with sample data, in a frame:
// a GSAP script inside it (tools/tccos-demo/overlay/tour.ts) moves the pointer and presses the real buttons.
// This side holds the camera, the controls and the still picture shown until it is ready.

const SCENES = [
  { title: 'Approve leave', line: 'Dilini asks for two days off. The manager sees who can cover for her, and approves.' },
  { title: 'Fix the rota', line: 'Her days are already marked on the rota. Sahan takes the Thursday shift, and the week is saved.' },
  { title: 'Plan the vans', line: 'Eleven people need a lift to work. One press sorts them into three vans, each with its stops in order.' },
  { title: 'Check the pay', line: 'At the end of the month each payslip is worked out: basic pay, allowances, EPF, ETF and what reaches the bank.' },
];

const WIDE = { w: 1360, h: 889 }; // the same shape as the Spear film
const PHONE = { w: 640, h: 704 }; // the app's own small-screen layout
const PHONE_QUERY = '(max-width: 639px)';

const still = (index, phone) => `/wall/tccos-film-${index + 1}${phone ? '-phone' : ''}.webp`;

// `bare` is the film alone, for a screen drawn around it: no controls, always the wide layout. It plays
// while `play` is true, calls onDone when a scene ends, and rests there until it plays again.
export default function TccosFilm({ className = '', play = true, bare = false, onProgress, onDone }) {
  const box = useRef(null);
  const frame = useRef(null);
  const bars = useRef([]);
  const [size, setSize] = useState(null); // null until the film may load, and always with reduced motion
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [waiting, setWaiting] = useState(false); // another film on the page has the turn
  const turn = useRef(null);
  const state = useRef({ visible: false, paused: false, play, ready: false, scene: null });
  const calls = useRef({});

  const tell = useCallback((message) => frame.current?.contentWindow?.postMessage({ to: 'tccos-demo', ...message }, window.location.origin), []);
  const sync = useCallback(() => {
    const s = state.current;
    if (s.ready) tell({ type: (bare || (s.visible && hasTurn(turn.current))) && s.play && !s.paused ? 'play' : 'pause' });
  }, [tell, bare]);

  useEffect(() => {
    calls.current = { onProgress, onDone };
  }, [onProgress, onDone]);

  // Give up the turn if the app is still loading after a few seconds, rather than hold up the others.
  useEffect(() => {
    if (!bare || !play || ready) return undefined;
    const timer = setTimeout(() => calls.current.onDone?.(), 6000);
    return () => clearTimeout(timer);
  }, [bare, play, ready]);

  useEffect(() => {
    state.current.play = play;
    sync();
  }, [play, sync]);

  // Share the page with the other films. The bare one is run by the home page instead.
  useEffect(() => {
    if (bare) return undefined;
    turn.current = {
      visible: false,
      paused: false,
      top: () => box.current?.getBoundingClientRect().top ?? 0,
      sync: () => {
        setWaiting(isWaiting(turn.current));
        sync();
      },
    };
    return join(turn.current);
  }, [bare, sync]);

  // Load when the film comes near the screen; play only while it is on it.
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phone = window.matchMedia(PHONE_QUERY);
    let near = false;
    let wait;
    const choose = () => {
      setReduced(motion.matches);
      state.current.ready = false;
      setReady(false);
      setSize(near && !motion.matches ? (phone.matches && !bare ? PHONE : WIDE) : null);
    };
    const load = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near = true;
      load.disconnect();
      // At the top of the home page, let the page itself finish loading first.
      wait = setTimeout(choose, bare ? 2000 : 0);
    }, { rootMargin: '400px' });
    const watch = new IntersectionObserver(([entry]) => {
      state.current.visible = entry.intersectionRatio >= 0.3;
      if (turn.current) {
        turn.current.visible = state.current.visible && !motion.matches;
        settle();
        turn.current.sync();
      } else sync();
    }, { threshold: [0, 0.3] });
    load.observe(box.current);
    watch.observe(box.current);
    motion.addEventListener('change', choose);
    phone.addEventListener('change', choose);
    return () => {
      clearTimeout(wait);
      load.disconnect();
      watch.disconnect();
      motion.removeEventListener('change', choose);
      phone.removeEventListener('change', choose);
    };
  }, [sync, bare]);

  // The camera: which part of the app fills the box.
  useLayoutEffect(() => {
    if (!size) return undefined;
    const shot = { x: size.w / 2, y: size.h / 2, w: size.w };
    const draw = () => {
      if (!frame.current) return;
      const scale = box.current.clientWidth / shot.w;
      const h = box.current.clientHeight / scale;
      const left = Math.min(size.w - shot.w, Math.max(0, shot.x - shot.w / 2));
      const top = Math.min(Math.max(0, size.h - h), Math.max(0, shot.y - h / 2));
      frame.current.style.transform = `scale(${scale}) translate(${-left}px, ${-top}px)`;
    };
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(box.current);
    const hear = (event) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== window.location.origin || event.data?.from !== 'tccos-demo') return;
      const { type, index, p, x, y, w, seconds } = event.data;
      if (type === 'ready' && !state.current.ready) {
        state.current.ready = true;
        sync();
      }
      if (type === 'scene') {
        if (bare && state.current.scene !== null && state.current.scene !== index) {
          tell({ type: 'pause' });
          calls.current.onDone?.();
        }
        state.current.scene = index;
        setReady(true);
        setActive(index);
        bars.current.forEach((bar, i) => bar && (bar.style.transform = `scaleX(${i < index ? 1 : 0})`));
      }
      if (type === 'progress' && bare) calls.current.onProgress?.(p);
      if (type === 'progress' && bars.current[index]) bars.current[index].style.transform = `scaleX(${p})`;
      // On phones the app's own layout is already close up, so the camera stays still.
      if (type === 'camera' && size === WIDE) gsap.to(shot, { x, y, w: Math.min(size.w, w), duration: seconds, ease: 'power2.inOut', overwrite: true, onUpdate: draw });
    };
    window.addEventListener('message', hear);
    return () => {
      window.removeEventListener('message', hear);
      resize.disconnect();
      gsap.killTweensOf(shot);
    };
  }, [size, sync, tell, bare]);

  const toggle = () => {
    state.current.paused = !state.current.paused && !waiting;
    setPaused(state.current.paused);
    turn.current.paused = state.current.paused;
    if (!state.current.paused) give(turn.current);
    else settle();
    sync();
  };
  const jump = (index) => {
    setActive(index);
    if (reduced || !state.current.ready) return;
    state.current.paused = false;
    setPaused(false);
    turn.current.paused = false;
    give(turn.current);
    sync();
    tell({ type: 'scene', index });
  };

  return (
    <div className={`w-full ${className}`}>
      <div
        ref={box}
        role="img"
        aria-label="TCC OS at work, with sample data: a manager approves two days of leave, finds cover on the rota, plans eleven staff pick-ups into three vans, and opens a finished payslip."
        className={`relative aspect-[1040/680] w-full overflow-hidden bg-[#f8fafc] ${bare ? '' : 'rounded-xl shadow-[0_30px_60px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/10 max-sm:aspect-[1/1.1]'}`}
      >
        {size ? (
          <iframe
            key={size.w}
            ref={frame}
            src="/demo/tccos/index.html?film"
            title="TCC OS demo film"
            tabIndex={-1}
            aria-hidden="true"
            inert
            scrolling="no"
            className="pointer-events-none absolute left-0 top-0 max-w-none origin-top-left border-0"
            style={{ width: size.w, height: size.h }}
          />
        ) : null}
        <picture className={`absolute inset-0 transition-opacity duration-500 ${ready ? 'opacity-0' : ''}`}>
          {bare ? null : <source media={PHONE_QUERY} srcSet={still(reduced ? active : 0, true)} />}
          <img src={still(reduced ? active : 0, false)} alt="" width="1360" height="889" loading="lazy" className="h-full w-full object-cover object-top" />
        </picture>
      </div>
      {bare ? null : <FilmControls scenes={SCENES} active={active} paused={paused || waiting} still={reduced} bars={bars} onToggle={toggle} onJump={jump} />}
    </div>
  );
}
