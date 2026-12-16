import { createRoot } from 'react-dom/client';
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

// Signed in as the sample HR manager. The token is not a credential: it holds only a far-off date.
const encode = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '');
localStorage.setItem('token', `${encode({ alg: 'none' })}.${encode({ exp: 4102444800 })}.demo`);
localStorage.setItem('theme', new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light');
localStorage.setItem('user', JSON.stringify({
  email: 'nadeesha@example.com', sub: ME, employeeId: ME, role: 'HR Manager', clientId: 2, departmentId: null, designationLevel: 4, employeeTier: 'MANAGEMENT',
  permissions: ['self.leaves', 'self.payslips', 'employee.view', 'employee.edit', 'orgchart.edit', 'settings.manage', 'attendance.view', 'attendance.edit', 'payroll.view', 'payroll.run', 'leave.approve'],
}));
document.documentElement.classList.toggle('dark', localStorage.getItem('theme') === 'dark');

const { default: App } = await import('../App.tsx');
createRoot(document.getElementById('root')!).render(<App />);
if (FILM) startTour();
