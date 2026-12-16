// Lets the page around the demo (and the film) move the app to another screen.
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { resetData } from './server';

const FILM = window.location.search.includes('film');
const BACK = [['/tv', '/kpi'], ['/driver-pwa', '/transport'], ['/kiosk', '/recruitment']];

export const app: { go?: (path: string) => void; reset?: () => void; path: string } = { path: '/' };

export default function Bridge() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const { pathname } = useLocation();

  useEffect(() => {
    app.path = pathname;
    window.parent.postMessage({ from: 'tccos-demo', type: 'path', path: pathname }, window.location.origin);
  }, [pathname]);

  useEffect(() => {
    app.go = (path) => navigate(path);
    app.reset = () => { resetData(); client.resetQueries(); };
    const hear = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.to !== 'tccos-demo') return;
      if (e.data.type === 'go') navigate(e.data.path);
      if (e.data.type === 'reset') { app.reset!(); navigate('/'); }
    };
    window.addEventListener('message', hear);
    window.parent.postMessage({ from: 'tccos-demo', type: 'ready' }, window.location.origin);
    return () => window.removeEventListener('message', hear);
  }, [navigate, client]);
  // The wallboard, the driver's phone and the lobby tablet are separate screens with no menu, so give them a way back.
  const alone = !FILM && BACK.find(([start]) => pathname.startsWith(start));
  useEffect(() => {
    if (!pathname.startsWith('/tv')) document.documentElement.classList.toggle('dark', localStorage.getItem('theme') === 'dark');
  }, [pathname]);

  return (
    <>
      <Toaster position="top-center" richColors duration={2400} />
      {alone ? <button type="button" className="demo-back" onClick={() => navigate(alone[1])}>Back to the main app</button> : null}
    </>
  );
}
