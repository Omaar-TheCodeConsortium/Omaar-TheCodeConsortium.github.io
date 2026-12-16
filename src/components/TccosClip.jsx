import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

// One short film of TCC OS doing a job: the real front end in a frame, driven by tools/tccos-demo/overlay/clips.ts.
// `children` gets the step it is on, so the text beside it can follow along.

const WIDE = { w: 1360, h: 889 };
const PHONE = { w: 640, h: 704 }; // the app's own small-screen layout
const PHONE_QUERY = '(max-width: 639px)';

// Only one film plays at a time. Films on screen take turns, in page order.
const line = [];
let current = null;
const give = (clip) => {
  if (current === clip) return;
  const before = current;
  current = clip;
  before?.sync();
  clip?.sync();
};
const inOrder = () => line.filter((clip) => clip.visible && !clip.paused).sort((a, b) => a.top() - b.top());
const settle = () => {
  if (!current || !line.includes(current) || !current.visible || current.paused) give(inOrder()[0] ?? null);
};
const passOn = (clip) => {
  const waiting = inOrder();
  if (waiting.length < 2) return false;
  give(waiting[(waiting.indexOf(clip) + 1) % waiting.length]);
  return true;
};

export default function TccosClip({ id, alt, onStep, controls }) {
  const box = useRef(null);
  const frame = useRef(null);
  const [size, setSize] = useState(null); // null until the film may load, and always with reduced motion
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const self = useRef(null);
  const step = useRef(onStep);

  const tell = useCallback((type) => frame.current?.contentWindow?.postMessage({ to: 'tccos-demo', type }, window.location.origin), []);

  useEffect(() => {
    step.current = onStep;
  }, [onStep]);

  useEffect(() => {
    const el = box.current;
    const clip = {
      visible: false,
      paused: false,
      loaded: false,
      top: () => el.getBoundingClientRect().top * 4 + el.getBoundingClientRect().left / 100,
      sync: () => {
        const on = current === clip && !clip.paused;
        setPlaying(on);
        if (clip.loaded) tell(on ? 'play' : 'pause');
      },
    };
    self.current = clip;
    line.push(clip);

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phone = window.matchMedia(PHONE_QUERY);
    let near = false;
    const choose = () => {
      setReduced(motion.matches);
      clip.loaded = false;
      step.current?.(-1);
      setReady(false);
      setSize(near && !motion.matches ? (phone.matches ? PHONE : WIDE) : null);
    };
    // Loaded as it comes near and dropped when it is well past, so six copies of the app never run at once.
    const load = new IntersectionObserver(([entry]) => {
      if (near === entry.isIntersecting) return;
      near = entry.isIntersecting;
      choose();
    }, { rootMargin: '700px 0px' });
    const watch = new IntersectionObserver(([entry]) => {
      clip.visible = !motion.matches && entry.intersectionRatio >= 0.45;
      settle();
    }, { threshold: [0, 0.45] });
    load.observe(el);
    watch.observe(el);
    motion.addEventListener('change', choose);
    phone.addEventListener('change', choose);
    return () => {
      load.disconnect();
      watch.disconnect();
      motion.removeEventListener('change', choose);
      phone.removeEventListener('change', choose);
      line.splice(line.indexOf(clip), 1);
      if (current === clip) current = null;
      settle();
    };
  }, [tell]);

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
      const { type, index, x, y, w, seconds } = event.data;
      if (type === 'ready') {
        self.current.loaded = true;
        self.current.sync();
      }
      if (type === 'scene') setReady(true);
      if (type === 'step') step.current?.(index);
      if (type === 'done' && passOn(self.current)) {
        // Back to the still picture while another film has its turn.
        setReady(false);
        step.current?.(-1);
      }
      // On phones the app's own layout is already close up, so the camera stays still.
      if (type === 'camera' && size === WIDE) gsap.to(shot, { x, y, w: Math.min(size.w, w), duration: seconds, ease: 'power2.inOut', overwrite: true, onUpdate: draw });
    };
    window.addEventListener('message', hear);
    return () => {
      window.removeEventListener('message', hear);
      resize.disconnect();
      gsap.killTweensOf(shot);
    };
  }, [size]);

  const toggle = () => {
    const clip = self.current;
    clip.paused = playing;
    if (playing) {
      clip.sync();
      settle();
    } else give(clip);
  };

  return (
    <>
      <div ref={box} role="img" aria-label={alt} className="relative aspect-[1040/680] w-full overflow-hidden rounded-xl bg-[#f8fafc] shadow-[0_30px_60px_-34px_rgba(15,23,42,0.45)] ring-1 ring-black/10 max-sm:aspect-[1/1.1]">
        {size ? (
          <iframe
            key={size.w}
            ref={frame}
            src={`/demo/tccos/index.html?film=${id}`}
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
          <source media={PHONE_QUERY} srcSet={`/wall/tccos-clip-${id}-phone.webp`} />
          <img src={`/wall/tccos-clip-${id}.webp`} alt="" width="1360" height="889" loading="lazy" className="h-full w-full object-cover object-top" />
        </picture>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        {reduced ? null : (
          <button
            type="button"
            onClick={toggle}
            className="inline-flex min-h-11 items-center gap-2.5 text-sm font-semibold transition-transform duration-150 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d={playing ? 'M3 1.5h3v11H3zM8 1.5h3v11H8z' : 'M3 1.5v11L12.5 7z'} fill="currentColor" />
            </svg>
            {playing ? 'Pause' : 'Play'}
          </button>
        )}
        {controls}
      </div>
    </>
  );
}
