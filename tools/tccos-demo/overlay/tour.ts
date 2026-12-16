// The film: GSAP moves a pointer round the real app and presses its real buttons.
// The page around it holds the camera and the controls, and hears about both by message.
import { gsap } from 'gsap';
import { app } from './bridge';
import { CLIPS, tidy } from './clips';

const wanted = new URLSearchParams(window.location.search);
export const FILM = wanted.has('film');
const CLIP = CLIPS[wanted.get('film') ?? '']; // one of the short films, or none for the main one

const say = (message: object) => window.parent.postMessage({ from: 'tccos-demo', ...message }, window.location.origin);
class Cut extends Error {}

let run = 0;
let cursor: HTMLElement;
let ripple: HTMLElement;
let ring: HTMLElement;
let veil: HTMLElement;
const at = { x: 900, y: 620 };

// ---------------------------------------------------------------- Moves. Each stops dead if another scene has been asked for.

const guard = (mine: number) => { if (mine !== run) throw new Cut(); };

const scrollBox = (el: Element): Element => {
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  }
  return document.scrollingElement!;
};

export type Stage = ReturnType<typeof stage>;
function stage(mine: number) {
  const play = (tween: gsap.core.Animation) => new Promise<void>((done) => { tween.eventCallback('onComplete', () => done()); }).then(() => guard(mine));
  const wait = (seconds: number) => play(gsap.to({}, { duration: seconds }));

  const find = async (pick: () => Element | null | undefined, name: string) => {
    for (let i = 0; i < 60; i += 1) {
      const el = pick();
      if (el && el.getBoundingClientRect().width > 0) return el as HTMLElement;
      await wait(0.1);
    }
    throw new Error(`film: could not find ${name}`);
  };
  const text = (selector: string, words: string, within?: () => Element | null | undefined) => () =>
    [...((within ? within() : document) ?? document).querySelectorAll(selector)].filter((el) => el.textContent?.includes(words)).sort((a, b) => a.textContent!.length - b.textContent!.length)[0];

  const camera = (x: number, y: number, w: number, seconds = 1.1) => say({ type: 'camera', x, y, w, seconds });
  const wide = (seconds = 1.1) => camera(window.innerWidth / 2, window.innerHeight / 2, window.innerWidth, seconds);
  const focusOn = (el: Element, w: number, seconds = 1.1, dx = 0, dy = 0) => {
    const r = el.getBoundingClientRect();
    camera(r.left + r.width / 2 + dx, r.top + r.height / 2 + dy, w, seconds);
  };

  // `page` scrolls the whole screen rather than the nearest list.
  const bringInto = async (el: Element, where = 0.45, page = false) => {
    let box = scrollBox(el);
    if (page) for (let p: Element | null = box; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) box = p as typeof box;
    const r = el.getBoundingClientRect();
    const by = r.top + r.height / 2 - window.innerHeight * where;
    const to = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, box.scrollTop + by));
    // Sideways too, for wide tables on small screens.
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (p.scrollWidth > p.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(p).overflowX)) {
        const frame = p.getBoundingClientRect();
        const side = r.left + r.width / 2 - (frame.left + frame.width * 0.62);
        if (r.right > frame.right || r.left < frame.left) gsap.to(p, { scrollLeft: p.scrollLeft + side, duration: 0.7, ease: 'power2.inOut' });
        break;
      }
    }
    if (Math.abs(to - box.scrollTop) > 8) await play(gsap.to(box, { scrollTop: to, duration: 0.8, ease: 'power2.inOut' }));
  };

  const moveTo = async (el: Element, seconds?: number, fx = 0.5, fy = 0.55) => {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width * fx;
    const y = r.top + r.height * fy;
    const far = Math.hypot(x - at.x, y - at.y);
    await play(gsap.to(at, { x, y, duration: seconds ?? gsap.utils.clamp(0.45, 1.15, far / 780), ease: 'power3.inOut', onUpdate: () => { gsap.set(cursor, { x: at.x, y: at.y }); } }));
  };
  const press = async (el: Element) => {
    gsap.fromTo(ripple, { x: at.x, y: at.y, scale: 0.25, opacity: 0.9 }, { scale: 1.25, opacity: 0, duration: 0.55, ease: 'power2.out' });
    await play(gsap.fromTo(cursor, { scale: 1 }, { scale: 0.82, duration: 0.11, yoyo: true, repeat: 1, ease: 'power1.inOut' }));
    const options = { bubbles: true, cancelable: true, button: 0, pointerId: 1, pointerType: 'mouse', clientX: at.x, clientY: at.y, view: window };
    el.dispatchEvent(new PointerEvent('pointermove', options));
    el.dispatchEvent(new PointerEvent('pointerdown', options));
    el.dispatchEvent(new MouseEvent('mousedown', options));
    el.dispatchEvent(new PointerEvent('pointerup', options));
    el.dispatchEvent(new MouseEvent('mouseup', options));
    (el as HTMLElement).click();
  };
  const click = async (el: Element, fx = 0.5, fy = 0.55) => { await moveTo(el, undefined, fx, fy); await press(el); };
  const highlight = (el: Element, seconds = 1.6) => {
    const r = el.getBoundingClientRect();
    gsap.set(ring, { left: r.left - 5, top: r.top - 5, width: r.width + 10, height: r.height + 10 });
    gsap.timeline().fromTo(ring, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' }).to(ring, { opacity: 0, duration: 0.4 }, seconds);
  };
  const step = (index: number) => say({ type: 'step', index });
  const place = (x: number, y: number) => { at.x = x; at.y = y; gsap.set(cursor, { x, y }); };
  return { step, place, play, wait, find, text, camera, wide, focusOn, bringInto, moveTo, press, click, highlight };
}

// ---------------------------------------------------------------- Scenes


// Approve Dilini's leave on the manager's page.
async function leave(s: Stage) {
  app.go!('/time/approvals');
  const button = await s.find(s.text('button', 'Approve Leave'), 'the approve button');
  await s.wait(0.6);
  // On a phone the card is taller than the gap, so keep the name in view above the button.
  await s.bringInto(button, window.innerWidth < 1024 ? 0.74 : 0.5);
  const card = button.closest('.bg-card, .rounded-2xl, .rounded-xl') ?? button;
  s.focusOn(card, 900, 1.2);
  await s.wait(1.2);
  await s.click(button);
  const sure = await s.find(() => [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Approve'), 'the confirm button');
  s.focusOn(sure, 820, 0.8, -90, -60);
  await s.wait(0.6);
  await s.click(sure);
  await s.wait(0.5);
  s.wide(1);
  await s.wait(1.9);
}

// Her days are already marked on the rota. Give one of them to Sahan and save.
async function rota(s: Stage) {
  app.go!('/time/rota');
  const row = await s.find(s.text('tr', 'Dilini'), 'Dilini’s row');
  await s.wait(0.5);
  const off = await s.find(s.text('td', 'On Leave', () => row), 'the leave days');
  await s.bringInto(off, 0.45);
  const line = off.getBoundingClientRect();
  s.camera(0.47 * window.innerWidth, line.top + 70, 0.8 * window.innerWidth, 1.2); // wide enough to keep the names in view
  await s.moveTo(off);
  s.highlight(off, 1.3);
  await s.wait(1.5);
  const cover = await s.find(s.text('tr', 'Sahan'), 'Sahan’s row');
  await s.click([...cover.querySelectorAll('td')][4].querySelector('[role=combobox]')!);
  const option = await s.find(s.text('[role=option]', 'UK Day'), 'the shift');
  await s.wait(0.45);
  await s.click(option, 0.35);
  await s.wait(0.5);
  const save = await s.find(s.text('button', 'Save 1'), 'the save button');
  s.wide(1);
  await s.bringInto(save, 0.4);
  await s.click(save);
  await s.wait(2);
}

// Plan the pick-ups, then look at one van's stops.
async function transport(s: Stage) {
  app.go!('/transport');
  const plan = await s.find(s.text('button', 'Auto-Cluster'), 'the planning button');
  await s.wait(1.1);
  await s.click(plan);
  const trip = await s.find(s.text('div', 'Trip #41', () => document.querySelector('main') ?? document.body), 'the first trip');
  await s.wait(1.1);
  const card = trip.closest('.cursor-pointer') ?? trip;
  await s.click(card, 0.5, 0.25);
  const map = await s.find(() => document.querySelector('[data-pin]')?.parentElement, 'the map');
  await s.wait(0.3);
  await s.bringInto(map, 0.52);
  // The app zooms in on the first stop. Step back until the whole route is in view.
  const back = await s.find(() => document.querySelector('[aria-label="Zoom out"]'), 'the zoom button');
  await s.click(back);
  await s.wait(0.25);
  await s.press(back);
  await s.wait(0.5);
  s.focusOn(map, 940, 1.4);
  await s.wait(2.4);
  s.wide(1);
  await s.wait(1);
}

// Open one person's payslip.
async function pay(s: Stage) {
  app.go!('/payroll/reports');
  const person = await s.find(s.text('div.cursor-pointer', 'Dilini'), 'Dilini in the list');
  await s.wait(0.6);
  await s.bringInto(person, 0.5);
  await s.click(person);
  const total = await s.find(s.text('p', 'Net Salary Remittance'), 'the payslip');
  await s.wait(0.5);
  const pdf = await s.find(s.text('button', 'PDF'), 'the payslip panel');
  await s.bringInto(pdf, 0.16);
  const r = pdf.getBoundingClientRect();
  const column = scrollBox(total).getBoundingClientRect();
  s.camera(column.left + column.width / 2, r.top + 285, 960, 1.3);
  await s.moveTo(pdf);
  await s.wait(0.9);
  await s.bringInto(total, 0.62);
  await s.moveTo(total, undefined, 0.9, 1.9);
  await s.wait(2);
  s.wide(1);
  await s.wait(0.9);
}

// Rough lengths, for the progress bars. The bar waits at the end if a scene runs over.
const SCENES = CLIP ? [CLIP] : [{ play: leave, length: 7.8 }, { play: rota, length: 10 }, { play: transport, length: 11 }, { play: pay, length: 11 }];

async function from(index: number) {
  run += 1;
  const mine = run;
  gsap.globalTimeline.getChildren(true, true, true).forEach((t) => t.kill());
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  const s = stage(mine);
  try {
    for (let i = index; ; i = (i + 1) % SCENES.length) {
      // The first scene starts a fresh week. Jumping ahead approves the leave the later scenes rely on.
      if (i === 0 || i === index) {
        if (CLIP) {
          // Start over from the first screen, behind a plain cover.
          tidy();
          gsap.set(cursor, { opacity: 0 });
          app.go!('/');
        }
        app.reset!();
        if (i > 0) await window.fetch('/leave/1/approve', { method: 'PATCH' });
        guard(mine);
      }
      if (CLIP) { await s.wait(0.5); gsap.to(veil, { opacity: 0, duration: 0.5, delay: 0.5 }); }
      say({ type: 'scene', index: i });
      const bar = { p: 0 };
      const clock = gsap.to(bar, { p: 1, duration: SCENES[i].length, ease: 'none', onUpdate: () => say({ type: 'progress', index: i, p: bar.p }) });
      gsap.to(cursor, { opacity: 1, duration: 0.3 });
      s.wide(0.9);
      const began = gsap.globalTimeline.time();
      await SCENES[i].play(s);
      console.debug(`film: scene ${i} took ${(gsap.globalTimeline.time() - began).toFixed(1)}s`);
      clock.kill();
      say({ type: 'progress', index: i, p: 1 });
      if (CLIP) { await s.play(gsap.to(veil, { opacity: 1, duration: 0.5 })); say({ type: 'done' }); }
    }
  } catch (error) {
    if (error instanceof Cut) return;
    console.warn(error);
    if (mine === run) setTimeout(() => { if (mine === run) from((index + 1) % SCENES.length); }, 1500);
  }
}

export function startTour() {
  // The film plays inside someone else's page: never take the keyboard or scroll that page.
  HTMLElement.prototype.focus = function () {};
  Element.prototype.scrollIntoView = function () {};
  document.documentElement.classList.add('demo-film');
  gsap.ticker.lagSmoothing(500, 33);

  const add = (className: string, html = '') => {
    const el = document.createElement('div');
    el.className = className;
    el.innerHTML = html;
    document.documentElement.append(el);
    return el;
  };
  cursor = add('demo-cursor', '<svg viewBox="0 0 34 34"><path d="M5 3l8.2 24.6 4.4-10.3 10.5-4.1z" fill="#0f172a" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg>');
  ripple = add('demo-ripple');
  ring = add('demo-ring');
  veil = add('demo-veil');
  gsap.set(veil, { opacity: CLIP ? 1 : 0 });
  gsap.set(cursor, { x: at.x, y: at.y, transformOrigin: '5px 3px' });

  gsap.globalTimeline.pause();
  let started = false;
  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin || e.data?.to !== 'tccos-demo') return;
    if (e.data.type === 'play') {
      gsap.globalTimeline.resume();
      if (!started) { started = true; from(e.data.index ?? 0); }
    }
    if (e.data.type === 'pause') gsap.globalTimeline.pause();
    if (e.data.type === 'scene') { started = true; gsap.globalTimeline.resume(); from(e.data.index); }
  });
}
