import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/poppins/latin-800.css';
import '../index.css';
import './demo.css';
import { answer, ME } from './server';
import { FILM, startTour } from './tour';

window.fetch = answer as typeof fetch;

// The driver's screen opens Google Maps and follows the phone. Here both are stand-ins: no new windows, and no asking where you are.
window.open = () => { toast('The real app opens the route in Google Maps here.'); return null; };
let drive: ReturnType<typeof setInterval>;
const position = (step: number) => ({ coords: { latitude: 6.9171 - step * 0.0009, longitude: 79.8556 + step * 0.0012, accuracy: 5 }, timestamp: Date.now() }) as GeolocationPosition;
Object.defineProperty(navigator, 'geolocation', {
  value: {
    getCurrentPosition: (found: PositionCallback) => found(position(0)),
    watchPosition: (found: PositionCallback) => { let step = 0; clearInterval(drive); found(position(0)); drive = setInterval(() => found(position((step += 1) % 60)), 1500); return 1; },
    clearWatch: () => clearInterval(drive),
  },
});

// Signed in as the sample HR manager. The token is not a credential: it holds only a far-off date.
const encode = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '');
localStorage.setItem('token', `${encode({ alg: 'none' })}.${encode({ exp: 4102444800 })}.demo`);
localStorage.setItem('theme', new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light');
localStorage.setItem('user', JSON.stringify({
  email: 'nadeesha@example.com', sub: ME, employeeId: ME, role: 'HR Manager', clientId: 2, departmentId: null, designationLevel: 4, employeeTier: 'MANAGEMENT',
  permissions: ['self.leaves', 'self.payslips', 'self.tickets', 'self.transport', 'recruitment.manage', 'employee.terminate', 'it.tickets.manage', 'it.reports.view', 'inventory.view', 'inventory.manage', 'procurement.manage', 'transport.view', 'transport.manage', 'kpi.view', 'kpi.manage', 'employee.view', 'employee.edit', 'orgchart.edit', 'settings.manage', 'attendance.view', 'attendance.edit', 'payroll.view', 'payroll.run', 'leave.approve'],
}));
document.documentElement.classList.toggle('dark', localStorage.getItem('theme') === 'dark');

const { default: App } = await import('../App.tsx');
createRoot(document.getElementById('root')!).render(<App />);
if (FILM) startTour();
