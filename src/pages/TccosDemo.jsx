import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { BUTTON_DARK, LABEL, TEXT_LINK } from '../components/ProductBits.jsx';

const FRAME = 'max-w-screen-2xl mx-auto w-full border-l border-r border-gray-300 bg-white';

// The places in the app worth opening first, and something to try in each.
const PLACES = [
  { path: '/time/approvals', name: 'Leave approvals', try: 'Approve Dilini’s request, then open the rota: her days are marked as leave.' },
  { path: '/time/rota', name: 'Master rota', try: 'Change anyone’s shift and save. Pick another client to see their team.' },
  { path: '/transport', name: 'Staff transport', try: 'Press Auto-Cluster to sort eleven pick-ups into three vans, then click a trip to see its stops.' },
  { path: '/payroll/reports', name: 'Payslips', try: 'Choose a name to open that month’s payslip. The compensation grid is where the figures come from.' },
  { path: '/personnel/hierarchy', name: 'Organisation chart', try: 'Drag a line from one manager to another person to move them to a new team.' },
  { path: '/employees', name: 'Staff records', try: 'Open a profile for their documents, job history and bank details.' },
];

// The product's own front end, running in the page with sample data (built by tools/tccos-demo).
export default function TccosDemo() {
  const frame = useRef(null);
  const app = useRef(null);
  const [path, setPath] = useState('/');
  // Loaded after the page has drawn, so the pre-rendered page does not hold up a frame nobody can use yet.
  const [src, setSrc] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const frameId = requestAnimationFrame(() => setSrc('/demo/tccos/index.html'));
    const hear = (event) => {
      if (event.source === frame.current?.contentWindow && event.origin === window.location.origin && event.data?.type === 'path') setPath(event.data.path);
    };
    window.addEventListener('message', hear);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('message', hear);
    };
  }, []);

  const tell = (message) => frame.current?.contentWindow?.postMessage({ to: 'tccos-demo', ...message }, window.location.origin);
  const open = (place) => {
    tell({ type: 'go', path: place.path });
    app.current.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-gray-50 font-sans text-black antialiased selection:bg-black selection:text-white">
      <Navbar />
      <main className="flex-grow pt-20">
        <section ref={app} aria-labelledby="demo-title" className="scroll-mt-20 border-b border-gray-300 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-b border-gray-300 px-4 py-3 md:px-6">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 id="demo-title" className="text-xl font-bold tracking-tight">
                TCC OS demo
              </h1>
              <p className="text-sm text-gray-600">The real product with sample data. Nothing you change is saved or sent.</p>
            </div>
            <p className="flex items-center gap-6 text-sm">
              <button type="button" onClick={() => tell({ type: 'reset' })} className={`${TEXT_LINK} min-h-11`}>
                Start again
              </button>
              <Link to="/products/tccos/" className={`${TEXT_LINK} inline-flex min-h-11 items-center`}>
                About TCC OS
              </Link>
            </p>
          </div>
          <div className="relative h-[calc(100svh-9.5rem)] min-h-[600px] bg-[#f8fafc] max-sm:h-[calc(100svh-13rem)] max-sm:min-h-[520px]">
            <p className="absolute inset-0 flex items-center justify-center text-sm text-gray-600">{src ? 'Opening TCC OS…' : 'The demo needs JavaScript to run.'}</p>
            {src ? <iframe ref={frame} src={src} title="TCC OS, running with sample data" className="relative h-full w-full border-0" /> : null}
          </div>
        </section>

        <section aria-labelledby="try-title" className={`${FRAME} grid grid-cols-1 border-b border-gray-300 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]`}>
          <div className="flex flex-col gap-6 border-b border-gray-300 p-6 md:p-16 lg:border-b-0 lg:border-r">
            <h2 id="try-title" className="text-4xl font-bold tracking-tight md:text-5xl">
              Six things to try
            </h2>
            <p className="max-w-md text-gray-600 md:text-lg">
              You are signed in as an HR manager. Press a name and the demo above opens on that screen. TCC OS is still being built, so some screens are left out here.
            </p>
            <p>
              <Link className={BUTTON_DARK} to="/#contact">
                Talk to us about TCC OS
              </Link>
            </p>
          </div>
          <ul>
            {PLACES.map((place) => (
              <li key={place.path} className="border-b border-gray-300 last:border-b-0">
                <button
                  type="button"
                  onClick={() => open(place)}
                  className="group grid w-full grid-cols-1 gap-x-8 gap-y-1 p-6 text-left transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-black md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:px-12 md:py-8"
                >
                  <span className="text-xl font-bold tracking-tight">
                    {place.name} <span aria-hidden="true" className="inline-block transition-transform group-hover:-translate-y-0.5">↑</span>
                    {path === place.path ? <span className={`${LABEL} block pt-1`}>Open now</span> : null}
                  </span>
                  <span className="text-gray-600">{place.try}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
