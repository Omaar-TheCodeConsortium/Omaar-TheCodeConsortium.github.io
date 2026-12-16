import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { BUTTON_DARK, LABEL, TEXT_LINK } from '../components/ProductBits.jsx';

const FRAME = 'max-w-screen-2xl mx-auto w-full border-l border-r border-gray-300 bg-white';

// The places in the app worth opening first, and something to try in each.
const PLACES = [
  { path: '/recruitment', name: 'Recruitment', try: 'Press Add Applicant, choose a sample CV and watch the form fill in.' },
  { path: '/kpi', name: 'Performance', try: 'Compare results on one chart, or open the AI Analyst and ask who handled the most calls.' },
  { path: '/time/approvals', name: 'Leave approvals', try: 'Approve Dilini’s request, then open the rota: her days are marked as leave.' },
  { path: '/time/rota', name: 'Master rota', try: 'Change anyone’s shift and save. Pick another client to see their team.' },
  { path: '/transport', name: 'Staff transport', try: 'Press Auto-Cluster to sort eleven pick-ups into three vans, then click a trip to see its stops.' },
  { path: '/payroll/reports', name: 'Payslips', try: 'Choose a name to open that month’s payslip. The compensation grid is where the figures come from.' },
  { path: '/accounting', name: 'Finance reports', try: 'Press Generate Ledger for the month’s EPF, ETF and tax, and the cost of each client’s team.' },
  { path: '/inventory/items', name: 'Equipment', try: 'Issue a headset to someone, then open its profile to see who has had it.' },
  { path: '/it-desk', name: 'IT help desk', try: 'Claim the headset ticket, reply to it and mark it solved.' },
  { path: '/utilities/id-studio', name: 'Staff card studio', try: 'Change the colours and publish, then print cards for the whole team.' },
  { path: '/personnel/hierarchy', name: 'Organisation chart', try: 'Drag a line from one manager to another person to move them to a new team.' },
  { path: '/employees/14', name: 'Staff records', try: 'One person’s documents, job history and disciplinary notes, on one page.' },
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
    // The films on the About page link here with the screen they were showing.
    let first = new URLSearchParams(window.location.search).get('screen');
    const hear = (event) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== window.location.origin) return;
      if (event.data?.type === 'path') setPath(event.data.path);
      if (event.data?.type === 'ready' && /^\/[\w/-]+$/.test(first ?? '')) {
        frame.current.contentWindow.postMessage({ to: 'tccos-demo', type: 'go', path: first }, window.location.origin);
        first = null;
      }
    };
    window.addEventListener('message', hear);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('message', hear);
    };
  }, []);

  const tell = (message) => frame.current?.contentWindow?.postMessage({ to: 'tccos-demo', ...message }, window.location.origin);
  const open = (to) => {
    tell({ type: 'go', path: to });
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
            <p className="flex flex-wrap items-center gap-x-4 text-sm sm:gap-x-6">
              <a href="#try" className={`${TEXT_LINK} inline-flex min-h-11 items-center`}>
                What to try <span aria-hidden="true">&nbsp;↓</span>
              </a>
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

        <section id="try" aria-labelledby="try-title" className={`${FRAME} scroll-mt-20 border-b border-gray-300`}>
          <div className="grid gap-x-16 gap-y-6 p-6 md:p-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
            <h2 id="try-title" className="text-balance text-4xl font-bold tracking-tight md:text-6xl">
              Twelve things to try
            </h2>
            <div className="flex flex-col items-start gap-6">
              <p className="max-w-md text-gray-600 md:text-lg">
                You are signed in as an HR manager who can see everything. Press a name and the demo above opens on that screen. The menu inside the demo has the rest.
              </p>
              <Link className={BUTTON_DARK} to="/#contact">
                Talk to us about TCC OS
              </Link>
            </div>
          </div>
          <ul className="-mb-px grid border-t border-gray-300 sm:grid-cols-2 lg:grid-cols-3">
            {PLACES.map((place) => (
              <li key={place.path} className="border-b border-gray-300 sm:max-lg:odd:border-r lg:[&:not(:nth-child(3n))]:border-r">
                <button
                  type="button"
                  onClick={() => open(place.path)}
                  className="group flex h-full w-full flex-col gap-2 p-6 text-left transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-black md:px-8 md:py-9"
                >
                  <span className="text-xl font-bold tracking-tight">
                    {place.name} <span aria-hidden="true" className="inline-block transition-transform group-hover:-translate-y-0.5">↑</span>
                  </span>
                  <span className="text-gray-600">{place.try}</span>
                  {path === place.path ? <span className={LABEL}>Open now</span> : null}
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
