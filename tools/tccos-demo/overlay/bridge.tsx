// Lets the page around the demo (and the film) move the app to another screen.
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { resetData } from './server';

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
  // The app sends its "saved" messages here.
  return <Toaster position="top-center" richColors duration={2400} />;
}
