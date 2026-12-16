// Stands in for Google Maps on the transport screens, which need a paid key.
// A simplified map of greater Colombo, with the same components the app already asks for.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

type Point = { lat: number; lng: number };
type Pair = [number, number];

const COAST: Pair[] = [[7.35, 79.81], [7.21, 79.828], [7.08, 79.852], [7.02, 79.862], [6.977, 79.867], [6.962, 79.852], [6.955, 79.842], [6.943, 79.839], [6.935, 79.8405], [6.925, 79.843], [6.912, 79.848], [6.895, 79.852], [6.875, 79.856], [6.852, 79.861], [6.833, 79.8625], [6.8, 79.871], [6.775, 79.879], [6.71, 79.901], [6.58, 79.958], [6.45, 79.99]];
const RIVER: Pair[] = [[6.977, 79.867], [6.968, 79.882], [6.958, 79.893], [6.953, 79.91], [6.948, 79.93], [6.938, 79.95], [6.947, 79.975], [6.932, 80.005], [6.915, 80.05], [6.92, 80.12]];
const LAKES: Pair[][] = [
  [[6.934, 79.851], [6.929, 79.856], [6.922, 79.857], [6.919, 79.853], [6.926, 79.851]],
  [[6.9, 79.912], [6.893, 79.922], [6.882, 79.921], [6.884, 79.914], [6.892, 79.91]],
  [[6.81, 79.892], [6.795, 79.905], [6.77, 79.905], [6.75, 79.915], [6.755, 79.9], [6.78, 79.893]],
];
const MAIN_ROADS: Pair[][] = [
  [[6.934, 79.846], [6.912, 79.851], [6.895, 79.8555], [6.875, 79.8595], [6.852, 79.865], [6.833, 79.8665], [6.8, 79.876], [6.775, 79.884], [6.71, 79.907], [6.58, 79.963]],
  [[6.958, 79.877], [6.93, 79.8795], [6.914, 79.878], [6.892, 79.877], [6.872, 79.872], [6.858, 79.866]],
  [[6.958, 79.877], [6.968, 79.899], [6.985, 79.925], [7.001, 79.953], [7.03, 79.99], [7.09, 80.03]],
  [[6.958, 79.877], [6.989, 79.892], [7.03, 79.899], [7.074, 79.892], [7.2, 79.858]],
  [[6.886, 79.863], [6.878, 79.877], [6.872, 79.889], [6.858, 79.907], [6.8475, 79.9265], [6.846, 79.948], [6.841, 79.966], [6.843, 80.003], [6.88, 80.08]],
  [[6.917, 79.863], [6.914, 79.878], [6.909, 79.894], [6.902, 79.918], [6.905, 79.94], [6.904, 79.955], [6.912, 79.985], [6.93, 80.03]],
  [[6.934, 79.852], [6.943, 79.872], [6.958, 79.877]],
  [[6.934, 79.879], [6.935, 79.9], [6.932, 79.93], [6.93, 79.96], [6.932, 80.0]],
];
const SIDE_ROADS: Pair[][] = [
  [[6.872, 79.889], [6.885, 79.897], [6.909, 79.894]],
  [[6.851, 79.866], [6.852, 79.88], [6.841, 79.901], [6.82, 79.915], [6.802, 79.923], [6.78, 79.94]],
  [[6.8475, 79.9265], [6.87, 79.925], [6.902, 79.918]],
  [[6.841, 79.966], [6.87, 79.962], [6.904, 79.955], [6.93, 79.957]],
  [[6.955, 79.922], [6.985, 79.925], [7.03, 79.917], [7.074, 79.92]],
  [[6.867, 79.885], [6.852, 79.88]],
  [[6.775, 79.884], [6.79, 79.905], [6.802, 79.923], [6.8475, 79.9265]],
  [[6.917, 79.863], [6.905, 79.865], [6.892, 79.8665], [6.878, 79.877]],
  [[6.914, 79.878], [6.923, 79.872], [6.934, 79.866], [6.943, 79.862]],
];
const PLACES: [string, number, number, number][] = [
  ['Colombo', 6.925, 79.8655, 0], ['Dehiwala', 6.846, 79.874, 1], ['Nugegoda', 6.866, 79.896, 1], ['Maharagama', 6.841, 79.93, 1], ['Battaramulla', 6.897, 79.927, 1], ['Malabe', 6.91, 79.962, 1],
  ['Kelaniya', 6.96, 79.916, 1], ['Wattala', 6.995, 79.888, 1], ['Kadawatha', 7.008, 79.955, 1], ['Moratuwa', 6.782, 79.888, 1], ['Homagama', 6.836, 80.01, 1], ['Ja-Ela', 7.081, 79.9, 1], ['Piliyandala', 6.796, 79.93, 1],
];

const world = (zoom: number) => 256 * 2 ** zoom;
const project = ({ lat, lng }: Point, zoom: number) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return { x: ((lng + 180) / 360) * world(zoom), y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * world(zoom) };
};
const unproject = (x: number, y: number, zoom: number): Point => ({
  lng: (x / world(zoom)) * 360 - 180,
  lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / world(zoom)))) * 180) / Math.PI,
});

type Place = (p: Point) => { x: number; y: number };
const View = createContext<{ place: Place; zoom: number } | null>(null);

export const APIProvider = ({ children }: { children: ReactNode }) => <>{children}</>;
export const useMap = () => null;
export const useMapsLibrary = () => null;

const LAND = { '--land': '#eef1ee', '--sea': '#bcd7e8', '--road': '#ffffff', '--road-edge': '#d5dad6', '--ink': '#59645f' };
const NIGHT = { '--land': '#1d2733', '--sea': '#0f2234', '--road': '#3a4858', '--road-edge': '#2a3644', '--ink': '#93a4b5' };

export function Map({ center, zoom, defaultCenter, defaultZoom, onCameraChanged, onClick, children }: any) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 400 });
  const [own, setOwn] = useState({ center: center ?? defaultCenter, zoom: zoom ?? defaultZoom ?? 12 });
  const target = { center: center ?? own.center, zoom: zoom ?? own.zoom };
  // The app sets a new centre when a trip is picked: glide there rather than jump.
  const [shown, setShown] = useState(target);
  const shownRef = useRef(shown);
  const dragging = useRef(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  useLayoutEffect(() => {
    const fit = () => setSize({ w: box.current!.clientWidth, h: box.current!.clientHeight });
    fit();
    const sizes = new ResizeObserver(fit);
    sizes.observe(box.current!);
    const theme = new MutationObserver(() => setDark(document.documentElement.classList.contains('dark')));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => { sizes.disconnect(); theme.disconnect(); };
  }, []);

  const show = (next: typeof target) => { shownRef.current = next; setShown(next); };
  useEffect(() => {
    const from = shownRef.current;
    if (dragging.current) { show(target); return; }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      const e = 1 - (1 - t) ** 3;
      const mix = (a: number, b: number) => a + (b - a) * e;
      show({ center: { lat: mix(from.center.lat, target.center.lat), lng: mix(from.center.lng, target.center.lng) }, zoom: mix(from.zoom, target.zoom) });
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.center.lat, target.center.lng, target.zoom]);

  const move = (next: typeof target) => { setOwn(next); onCameraChanged?.({ detail: next }); };
  const zoomTo = (z: number) => move({ center: shownRef.current.center, zoom: Math.min(16, Math.max(9.5, z)) });

  useEffect(() => {
    const el = box.current!;
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoomTo(shownRef.current.zoom - Math.sign(e.deltaY) * 0.5); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });

  const drag = (e: React.PointerEvent) => {
    if ((e.target as Element).closest('[data-pin],button')) return;
    const begin = { x: e.clientX, y: e.clientY, at: project(shown.center, shown.zoom), zoom: shown.zoom };
    let moved = false;
    dragging.current = true;
    const go = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - begin.x, ev.clientY - begin.y) > 3) moved = true;
      if (moved) move({ center: unproject(begin.at.x - (ev.clientX - begin.x), begin.at.y - (ev.clientY - begin.y), begin.zoom), zoom: begin.zoom });
    };
    const stop = (ev: PointerEvent) => {
      dragging.current = false;
      window.removeEventListener('pointermove', go);
      window.removeEventListener('pointerup', stop);
      if (!moved && onClick) {
        const r = box.current!.getBoundingClientRect();
        const c = project(shown.center, shown.zoom);
        onClick({ detail: { latLng: unproject(c.x + ev.clientX - r.left - r.width / 2, c.y + ev.clientY - r.top - r.height / 2, shown.zoom) } });
      }
    };
    window.addEventListener('pointermove', go);
    window.addEventListener('pointerup', stop);
  };

  const c = project(shown.center, shown.zoom);
  const place: Place = (p) => { const q = project(p, shown.zoom); return { x: q.x - c.x + size.w / 2, y: q.y - c.y + size.h / 2 }; };
  const line = (pts: Pair[]) => pts.map(([lat, lng], i) => { const { x, y } = place({ lat, lng }); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');
  const k = 2 ** ((shown.zoom - 12) * 0.55);
  const road = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

  return (
    <div ref={box} onPointerDown={drag} className="relative h-full w-full min-h-[280px] cursor-grab touch-none select-none overflow-hidden active:cursor-grabbing" style={{ ...(dark ? NIGHT : LAND), background: 'var(--land)' } as any}>
      <svg width={size.w} height={size.h} className="absolute inset-0" aria-hidden="true">
        <path d={`${line(COAST)}L-4000 9000L-4000 -9000Z`} fill="var(--sea)" />
        <path d={line(RIVER)} {...road} stroke="var(--sea)" strokeWidth={7 * k} />
        {LAKES.map((l, i) => <path key={i} d={`${line(l)}Z`} fill="var(--sea)" stroke="var(--sea)" strokeWidth={3} strokeLinejoin="round" />)}
        {SIDE_ROADS.map((r, i) => <path key={i} d={line(r)} {...road} stroke="var(--road-edge)" strokeWidth={4 * k} />)}
        {SIDE_ROADS.map((r, i) => <path key={i} d={line(r)} {...road} stroke="var(--road)" strokeWidth={2.4 * k} />)}
        {MAIN_ROADS.map((r, i) => <path key={i} d={line(r)} {...road} stroke="var(--road-edge)" strokeWidth={7.5 * k} />)}
        {MAIN_ROADS.map((r, i) => <path key={i} d={line(r)} {...road} stroke="var(--road)" strokeWidth={5 * k} />)}
      </svg>
      {PLACES.filter((p) => !p[3] || shown.zoom > 10.6).map(([label, lat, lng, small]) => {
        const { x, y } = place({ lat, lng });
        return <span key={label} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-semibold" style={{ left: x, top: y, color: 'var(--ink)', fontSize: small ? 11 : 15 }}>{label}</span>;
      })}
      <View.Provider value={{ place, zoom: shown.zoom }}>{children}</View.Provider>
      <div className="absolute bottom-3 right-3 overflow-hidden rounded-lg border border-black/10 bg-white text-slate-700 shadow-md">
        <button type="button" aria-label="Zoom in" onClick={() => zoomTo(shown.zoom + 1)} className="block h-9 w-9 text-lg leading-none hover:bg-slate-100">+</button>
        <button type="button" aria-label="Zoom out" onClick={() => zoomTo(shown.zoom - 1)} className="block h-9 w-9 border-t border-black/10 text-lg leading-none hover:bg-slate-100">−</button>
      </div>
      <span className="pointer-events-none absolute bottom-1 left-2 text-[10px]" style={{ color: 'var(--ink)' }}>Simplified map for this demo</span>
    </div>
  );
}

export function Marker({ position, title, label, onClick }: any) {
  const view = useContext(View);
  if (!view || position?.lat == null) return null;
  const { x, y } = view.place(position);
  const office = /HQ|Home Base/.test(title ?? '');
  return (
    <button
      type="button" data-pin="" title={title} aria-label={title} onClick={onClick}
      className="absolute z-[2] -translate-x-1/2 -translate-y-full outline-none transition-transform hover:scale-110 focus-visible:scale-110"
      style={{ left: x, top: y, transformOrigin: '50% 100%', zIndex: office ? 4 : 3 }}
    >
      <svg width={office ? 34 : 27} height={office ? 44 : 35} viewBox="0 0 27 35" aria-hidden="true" className="drop-shadow-md">
        <path d="M13.5 34.2C12 29 1 22.5 1 13.2A12.5 12.5 0 0 1 26 13.2C26 22.5 15 29 13.5 34.2Z" fill={office ? '#0f172a' : '#ea4335'} stroke="#fff" strokeWidth="1.5" />
        {office ? <path d="M8.5 18.5v-9h6v9M14.5 12.5h4v6M7.5 18.5h12M10.5 12h2M10.5 15h2" stroke="#fff" strokeWidth="1.4" fill="none" /> : label ? (
          <text x="13.5" y="17.6" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{label}</text>
        ) : <circle cx="13.5" cy="13" r="4.4" fill="#8c1d13" />}
      </svg>
    </button>
  );
}
export const AdvancedMarker = Marker;

export function InfoWindow({ position, onCloseClick, children }: any) {
  const view = useContext(View);
  if (!view || !position) return null;
  const { x, y } = view.place(position);
  return (
    <div data-pin="" className="absolute z-10 -translate-x-1/2 rounded-lg bg-white shadow-xl" style={{ left: x, top: y - 42, transform: 'translate(-50%, -100%)' }}>
      <button type="button" aria-label="Close" onClick={onCloseClick} className="absolute right-1 top-1 h-6 w-6 rounded text-slate-500 hover:bg-slate-100">×</button>
      <div className="pr-6">{children}</div>
    </div>
  );
}

export function MapRadiusCircle({ center, radiusKm, strokeColor = '#3b82f6', fillColor = '#3b82f6' }: any) {
  const view = useContext(View);
  if (!view) return null;
  const { x, y } = view.place(center);
  const r = y - view.place({ lat: center.lat + radiusKm / 111.2, lng: center.lng }).y;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <circle cx={x} cy={y} r={r} fill={fillColor} fillOpacity="0.08" stroke={strokeColor} strokeOpacity="0.8" strokeWidth="2" />
    </svg>
  );
}
