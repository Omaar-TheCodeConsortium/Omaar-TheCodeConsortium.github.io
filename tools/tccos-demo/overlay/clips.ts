// The short films under the demo, one per feature. Like the main film, they press the real app's real buttons.
// Each tells the page which step it is on, so the list beside it can follow along.
import { gsap } from 'gsap';
import { app } from './bridge';
import { CVS, cvPage, gate } from './cvs';
import type { Stage } from './tour';

const small = () => window.innerWidth < 1024;
const setValue = (el: HTMLInputElement, value: string) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
};
const type = async (s: Stage, el: Element, words: string, seconds = words.length * 0.045) => {
  const n = { at: 0 };
  await s.play(gsap.to(n, { at: words.length, duration: seconds, ease: `steps(${words.length})`, onUpdate: () => setValue(el as HTMLInputElement, words.slice(0, Math.round(n.at))) }));
};
const layer = (className: string, html = '') => {
  const el = document.createElement('div');
  el.className = `demo-layer ${className}`;
  el.innerHTML = html;
  document.documentElement.append(el);
  return el;
};

// ---------------------------------------------------------------- A CV goes in, and comes out as an applicant

async function cv(s: Stage) {
  const who = CVS[0];
  app.go!('/recruitment');
  const add = await s.find(s.text('button', 'Add Applicant'), 'the add button');
  s.step(0);
  await s.wait(0.5);
  await s.click(add);
  const slot = await s.find(() => document.querySelector('[data-cv-slot] button'), 'the sample CVs');
  await s.wait(0.5);
  const form = slot.closest('form')!;
  await s.bringInto(slot, small() ? 0.3 : 0.4);

  const paper = layer('demo-paper', `<div class="demo-beam"></div>${cvPage(who)}`);
  const beam = paper.querySelector('.demo-beam')!;
  const size = { w: paper.offsetWidth, h: paper.offsetHeight };
  const middle = { x: window.innerWidth * (small() ? 0.5 : 0.6) - size.w / 2, y: Math.max(16, (window.innerHeight - size.h) / 2) };
  await s.play(gsap.fromTo(paper, { x: window.innerWidth + 40, y: middle.y + 160, rotation: 16, opacity: 1 }, { ...middle, rotation: -2, duration: 1, ease: 'power3.out' }));
  await s.wait(0.7);
  const to = slot.getBoundingClientRect();
  await Promise.all([
    s.moveTo(slot, 0.9, 0.5, 0.5),
    s.play(gsap.to(paper, { x: to.left + to.width / 2 - size.w / 2, y: to.top + to.height / 2 - size.h / 2, rotation: 0, scale: 0.1, opacity: 0.9, duration: 0.9, ease: 'power3.in' })),
  ]);
  let release = () => {};
  gate.cv = new Promise<void>((done) => { release = done; });
  await s.press(slot);

  // While the app shows that it is reading, the page opens up and a beam runs down it.
  s.step(1);
  await s.play(gsap.to(paper, { ...middle, rotation: 0, scale: 1, opacity: 1, duration: 0.8, ease: 'power3.out' }));
  const parts = [...paper.querySelectorAll('[data-cv]')] as HTMLElement[];
  const read = gsap.timeline();
  read.fromTo(beam, { top: 0, opacity: 1 }, { top: size.h, duration: 2.4, ease: 'none' });
  parts.forEach((part) => read.to(part, { backgroundColor: 'rgba(59,130,246,0.18)', boxShadow: '0 0 0 4px rgba(59,130,246,0.18)', duration: 0.25 }, (part.offsetTop / size.h) * 2.4));
  read.to(beam, { opacity: 0, duration: 0.2 });
  await s.play(read);

  // The parts it found travel to the boxes they belong in.
  s.step(2);
  const name = paper.querySelector('[data-cv=name]')!.getBoundingClientRect();
  const from = (key: string) => (key.endsWith('Name') ? name : paper.querySelector(`[data-cv=${key}]`)!.getBoundingClientRect());
  const fields: [string, string, string][] = [['firstName', who.firstName, 'firstName'], ['lastName', who.lastName, 'lastName'], ['emailAddress', who.email, 'email'], ['contactNumber', who.phone, 'phone']];
  const starts = fields.map(([, , key]) => from(key));
  release();
  gate.cv = null;
  const first = await s.find(() => (form.querySelector('input[name=firstName]') as HTMLInputElement)?.value && form.querySelector('input[name=firstName]'), 'the filled form');
  await s.wait(0.05);
  const chips = fields.map(([field, words], i) => {
    const input = form.querySelector(`input[name=${field}]`) as HTMLInputElement;
    input.style.color = 'transparent';
    const chip = layer('demo-chip');
    chip.textContent = words;
    const r = input.getBoundingClientRect();
    gsap.set(chip, { x: starts[i].left + (field === 'lastName' ? starts[i].width * 0.35 : 0), y: starts[i].top, opacity: 0 });
    return { chip, input, x: r.left + 8, y: r.top + r.height / 2 - 17 };
  });
  const fly = gsap.timeline();
  fly.to(paper, { x: window.innerWidth + 60, rotation: 8, duration: 1.1, ease: 'power3.in' }, 0.25);
  chips.forEach(({ chip, input, x, y }, i) => fly
    .to(chip, { opacity: 1, duration: 0.15 }, i * 0.12)
    .to(chip, { x, y, duration: 0.85, ease: 'power3.inOut' }, 0.2 + i * 0.14)
    .add(() => { input.style.color = ''; })
    .to(chip, { opacity: 0, duration: 0.25 }, '>'));
  s.focusOn(form, small() ? 640 : 1040, 1.4);
  await s.play(fly);
  chips.forEach(({ chip }) => chip.remove());
  paper.remove();

  const nic = form.querySelector('input[name=nicNumber]')!;
  await s.bringInto(first, 0.4);
  await s.click(nic, 0.3);
  await type(s, nic, 'SAMPLE-210', 0.5);
  const role = [...form.querySelectorAll('[role=combobox]')].pop()!;
  await s.bringInto(role, 0.45);
  await s.click(role, 0.4);
  const option = await s.find(() => [...document.querySelectorAll('[role=option]')].find((o) => o.textContent === who.role), 'the role');
  await s.wait(0.3);
  await s.click(option, 0.35);
  await s.wait(0.4);
  const save = await s.find(s.text('button', 'Authorize Entry', () => form), 'the save button');
  await s.bringInto(save, 0.6);
  await s.click(save);

  s.step(3);
  s.wide(1);
  const card = await s.find(() => [...document.querySelectorAll('.cursor-pointer')].filter((el) => el.textContent?.includes('Maya') && el.textContent.length < 120).pop(), 'Maya on the board');
  await s.wait(0.8);
  if (!small()) await s.bringInto(card, 0.45);
  s.highlight(card, 0.9);
  await s.wait(0.9);
  await s.click(card, 0.5, 0.4);
  const history = await s.find(s.text('h3', 'Career History'), 'the career history');
  await s.wait(0.7);
  await s.bringInto(history, 0.35);
  s.focusOn(history.parentElement!, small() ? 640 : 1060, 1.3, 0, 60);
  await s.wait(3);
}

// ---------------------------------------------------------------- A question in plain words, and the answer

async function ask(s: Stage) {
  app.go!('/kpi');
  const tab = await s.find(s.text('button', 'Executive AI Analyst'), 'the analyst tab');
  s.step(0);
  await s.wait(0.5);
  await s.bringInto(tab, 0.3);
  await s.click(tab);
  const put = async (question: string) => {
    const box = await s.find(() => document.querySelector('form input[placeholder^="Ask a question"]'), 'the question box');
    await s.bringInto(box, 0.82);
    s.focusOn(box, 980, 1, 0, -230);
    await s.click(box, 0.25);
    await type(s, box, question);
    await s.wait(0.25);
    await s.click(box.closest('form')!.querySelector('button[type=submit]')!);
  };
  const answers = () => [...document.querySelectorAll('main table')];
  await put('Who handled the most calls this month?');
  s.step(1);
  await s.wait(0.6);
  const table = await s.find(() => answers()[0], 'the answer');
  s.step(2);
  await s.wait(0.5);
  const rows = [...table.querySelectorAll('tbody tr')];
  await s.play(gsap.from(rows, { opacity: 0, x: -14, duration: 0.35, stagger: 0.09, ease: 'power2.out' }));
  s.highlight(rows[0], 1.5);
  await s.wait(2.2);
  await put('How did Dilini do this week?');
  const second = await s.find(() => answers()[1], 'the second answer');
  await s.wait(0.4);
  const chat = scrollParent(second);
  await s.play(gsap.to(chat, { scrollTop: chat.scrollHeight, duration: 0.6, ease: 'power2.inOut' }));
  await s.play(gsap.from([...second.querySelectorAll('tbody tr')], { opacity: 0, x: -14, duration: 0.35, stagger: 0.12, ease: 'power2.out' }));
  await s.wait(2.8);
}
const scrollParent = (el: Element): Element => {
  for (let p = el.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  return document.scrollingElement!;
};

// ---------------------------------------------------------------- Performance trends

async function trends(s: Stage) {
  app.go!('/kpi');
  let chart = await s.find(() => document.querySelector('.recharts-wrapper'), 'the chart');
  s.step(0);
  await s.wait(1.2);
  const third = await s.find(s.text('button', 'Callbacks Made'), 'the third measure');
  await s.bringInto(third, 0.45);
  await s.click(third);
  await s.wait(0.8);
  s.step(1);
  chart = await s.find(() => document.querySelector('.recharts-wrapper'), 'the new chart');
  await s.bringInto(chart, 0.52);
  s.focusOn(chart, small() ? 640 : 980, 1.2);
  await s.wait(1.1);
  // Run the pointer along the lines, so the day's figures show.
  const r = chart.getBoundingClientRect();
  await s.moveTo(chart, 0.7, 0.25, 0.45);
  const hover = (x: number, y: number) => chart.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x, clientY: y, view: window }));
  const run = { x: 0.25 };
  for (const stop of [0.38, 0.6, 0.82]) {
    const at = () => [r.left + r.width * run.x, r.top + r.height * 0.45] as const;
    await s.play(gsap.to(run, { x: stop, duration: 0.8, ease: 'sine.inOut', onUpdate: () => s.place(...at()) }));
    hover(...at());
    await s.wait(1);
  }
  s.wide(1);
  const floor = await s.find(s.text('button', 'Live Operations Floor'), 'the leaderboard tab');
  await s.bringInto(floor, 0.25);
  await s.click(floor);
  s.step(2);
  const lead = await s.find(() => [...document.querySelectorAll('h3')].find((h) => h.textContent === 'Calls Handled'), 'the leaderboard');
  await s.wait(0.5);
  await s.bringInto(lead, 0.2);
  const bars = [...document.querySelectorAll('main [style*="width:"]')].filter((b) => (b as HTMLElement).style.width.endsWith('%'));
  gsap.from(bars, { width: 0, duration: 1, stagger: 0.04, ease: 'power3.out' });
  await s.wait(2.8);
}

// ---------------------------------------------------------------- Three quotes to three headsets in stock

async function buy(s: Stage) {
  app.go!('/inventory/procurement');
  const tab = await s.find(s.text('button', 'RFQs'), 'the quotes tab');
  s.step(0);
  await s.wait(0.5);
  await s.click(tab);
  const cheapest = await s.find(s.text('tr', 'Quote from Bluepoint Audio'), 'the cheapest quote');
  await s.wait(0.5);
  await s.bringInto(cheapest, 0.45);
  s.focusOn(cheapest, 1000, 1.2);
  const quotes = [...document.querySelectorAll('tr')].filter((row) => row.textContent?.includes('Quote from') && row.textContent.includes('Approve & PO'));
  await s.play(gsap.from(quotes, { opacity: 0, y: 12, duration: 0.45, stagger: 0.16, ease: 'power2.out' }));
  s.highlight(cheapest, 1.3);
  await s.wait(1.6);
  const approve = await s.find(s.text('button', 'Approve', () => cheapest), 'the approve button');
  if (small()) { await s.bringInto(approve, 0.45); await s.wait(0.5); }
  await s.click(approve);
  const sure = await s.find(() => [...document.querySelectorAll('[role=dialog] button, [role=alertdialog] button, .fixed button')].find((b) => /confirm|approve|generate|yes/i.test(b.textContent ?? '')), 'the confirm button');
  await s.wait(0.5);
  await s.click(sure);

  s.step(1);
  s.wide(1);
  await s.wait(1.1);
  await s.click(await s.find(s.text('button', 'Purchase Orders'), 'the orders tab'));
  const receive = await s.find(() => [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Receive'), 'the receive button');
  await s.wait(0.6);
  const row = receive.closest('tr')!;
  s.highlight(row, 1.1);
  await s.wait(1.2);
  if (small()) { await s.bringInto(receive, 0.4); await s.wait(0.8); }
  await s.click(receive);
  s.step(2);
  const done = await s.find(s.text('button', 'Confirm & Receive'), 'the delivery form');
  await s.wait(1.5);
  await s.bringInto(done, 0.8);
  await s.click(done);
  await s.wait(1.1);

  s.step(3);
  app.go!('/inventory/items');
  // Table rows on a wide screen, cards on a small one.
  const tags = () => [...document.querySelectorAll('main *')].filter((el) => !el.childElementCount && /^AST-\d{4}-\d+$/.test(el.textContent?.trim() ?? '') && (el as HTMLElement).offsetParent);
  const lineOf = (el: Element) => el.closest('tr') ?? el.parentElement!.parentElement!.parentElement!;
  const first = await s.find(() => tags()[0] && lineOf(tags()[0]), 'the new headsets');
  const fresh = [...new Set(tags().map(lineOf))].slice(0, 3);
  await s.bringInto(first, 0.4);
  await s.play(gsap.fromTo(fresh, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.16, ease: 'power3.out', clearProps: 'all' }));
  s.highlight(first, 1.4);
  await s.wait(2.6);
}

// ---------------------------------------------------------------- Staff cards

async function cards(s: Stage) {
  app.go!('/utilities/id-studio');
  const colour = await s.find(() => document.querySelector('input[type=color]'), 'the card colour') as HTMLInputElement;
  s.step(0);
  await s.wait(0.7);
  await s.bringInto(colour, 0.4, small());
  await s.moveTo(colour); // pressing it would open the browser's own colour window
  const front = await s.find(() => document.querySelector('[class*="54mm"]'), 'the card');
  // On a phone the card is below the settings, so the film follows the card.
  if (small()) { await s.wait(0.3); await s.bringInto(front, 0.5, true); } else s.focusOn(front, 900, 1.2, 60);
  const paint = async (input: Element, from: string, to: string) => {
    const mix = { p: 0 };
    const a = gsap.utils.splitColor(from);
    const b = gsap.utils.splitColor(to);
    await s.play(gsap.to(mix, { p: 1, duration: 1, ease: 'sine.inOut', onUpdate: () => {
      setValue(input as HTMLInputElement, `#${a.map((n, i) => Math.round(n + (b[i] - n) * mix.p).toString(16).padStart(2, '0')).join('')}`);
    } }));
  };
  await paint(colour, '#0f172a', '#0f766e');
  await s.wait(0.5);
  await paint(colour, '#0f766e', '#b4381f');
  const title = [...document.querySelectorAll('input[type=color]')].find((el) => (el as HTMLInputElement).value === '#0ea5e9');
  if (title) { if (!small()) { await s.bringInto(title, 0.5); await s.moveTo(title); } await paint(title, '#0ea5e9', '#b4381f'); }
  s.step(1);
  s.wide(1);
  const line = await s.find(s.text('div', 'National ID'), 'the ID number switch');
  const toggle = line.querySelector('input') ?? line.parentElement!.querySelector('input')!;
  if (!small()) { await s.bringInto(line, 0.5); await s.moveTo(toggle.parentElement!); }
  await s.press(toggle);
  await s.wait(0.6);
  const publish = await s.find(s.text('button', 'Publish'), 'the publish button');
  await s.bringInto(publish, 0.3, small());
  await s.click(publish);
  await s.wait(1);

  s.step(2);
  app.go!('/utilities/id-generator');
  const all = await s.find(() => document.querySelector('thead [role=checkbox], thead input[type=checkbox], thead button'), 'the select-all box');
  await s.wait(0.6);
  await s.bringInto(all, 0.4);
  await s.click(all);
  const made = await s.find(() => document.querySelectorAll('[class*="54mm"]')[3], 'the finished cards');
  await s.bringInto(made, small() ? 0.75 : 0.5, small());
  const inView = [...document.querySelectorAll('[class*="54mm"]')].filter((c) => { const r = c.getBoundingClientRect(); return r.width > 0 && r.top < window.innerHeight && r.bottom > 0; });
  await s.play(gsap.from(inView, { opacity: 0, y: 60, rotation: 4, duration: 0.6, stagger: 0.08, ease: 'power3.out' }));
  const list = scrollParent(made);
  await s.play(gsap.to(list, { scrollTop: `+=${small() ? 500 : 700}`, duration: 2.6, ease: 'sine.inOut' }));
  await s.wait(1);
}

// ---------------------------------------------------------------- Month-end figures

async function money(s: Stage) {
  app.go!('/accounting');
  const go = await s.find(s.text('button', 'Generate Ledger'), 'the report button');
  s.step(0);
  await s.wait(0.7);
  await s.bringInto(go, 0.45);
  await s.click(go);
  const total = await s.find(s.text('h3', 'Total Cost to Company'), 'the totals');
  s.step(1);
  await s.bringInto(total, 0.35);
  const tiles = [total, ...document.querySelectorAll('h3')].filter((h) => /Total Cost|Statutory|Net Cash/.test(h.textContent ?? '')).map((h) => h.parentElement!.parentElement!);
  s.focusOn(tiles[2] ?? total, small() ? 640 : 1080, 1.2, small() ? 0 : -260, 40);
  // Count the totals up.
  [...new Set(tiles)].forEach((tile) => {
    const p = [...tile.querySelectorAll('p')].find((x) => /LKR/.test(x.textContent ?? '') && x.childElementCount === 0);
    if (!p?.firstChild) return;
    const end = Number(p.textContent!.replace(/[^\d.]/g, ''));
    const n = { v: 0 };
    const before = p.textContent!;
    gsap.to(n, { v: end, duration: 1.5, ease: 'power3.out', onUpdate: () => { p.firstChild!.nodeValue = `LKR ${n.v.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }, onComplete: () => { p.firstChild!.nodeValue = before; } });
  });
  await s.wait(2.6);
  const epf = await s.find(s.text('button', 'EPF Form C'), 'the EPF file');
  s.step(2);
  await s.bringInto(epf, 0.3);
  await s.moveTo(epf);
  s.highlight(epf, 1);
  await s.wait(1.4);
  const etf = await s.find(s.text('button', 'ETF'), 'the ETF file');
  await s.moveTo(etf);
  s.highlight(etf, 1);
  await s.wait(1.2);
  s.wide(1);
  if (small()) { await s.bringInto(tiles[2] ?? total, 0.5); await s.wait(2); return; }
  const row = await s.find(s.text('tbody tr', 'Dilini'), 'Dilini’s line');
  await s.bringInto(row, 0.5);
  await s.moveTo(row, undefined, 0.3);
  s.highlight(row, 1.4);
  await s.wait(2.4);
}

export const CLIPS: Record<string, { play: (s: Stage) => Promise<void>; length: number }> = {
  cv: { play: cv, length: 26 }, ask: { play: ask, length: 19 }, trends: { play: trends, length: 16 }, buy: { play: buy, length: 22 }, cards: { play: cards, length: 18 }, money: { play: money, length: 14 },
};
export const tidy = () => { gate.cv = null; document.querySelectorAll('.demo-layer').forEach((el) => el.remove()); };
