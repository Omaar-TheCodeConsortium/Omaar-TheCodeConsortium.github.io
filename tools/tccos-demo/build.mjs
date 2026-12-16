// Builds the TCC OS demo: the product's real front end, with sample data in place of its server.
//
//   node tools/tccos-demo/build.mjs /path/to/The-code-consortium-HRIS
//
// The product's source stays private. It is copied to a temporary folder, the files in overlay/ are
// added, and only the finished, minified build is written to public/demo/tccos.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const repo = process.argv[2] && resolve(process.argv[2]);
if (!repo || !existsSync(join(repo, 'frontend/src'))) throw new Error('Say where the HRIS repository is.');
const work = process.env.DEMO_WORK ? resolve(process.env.DEMO_WORK) : join(tmpdir(), 'tccos-demo');
const out = resolve(here, '../../public/demo/tccos');

// Copy the front end, but never its .env files.
rmSync(join(work, 'src'), { recursive: true, force: true });
mkdirSync(work, { recursive: true });
for (const item of ['src', 'package.json', 'package-lock.json', 'postcss.config.js', 'tailwind.config.js', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json']) {
  cpSync(join(repo, 'frontend', item), join(work, item), { recursive: true });
}
cpSync(join(here, 'overlay'), join(work, 'src/demo'), { recursive: true });
for (const file of ['index.html', 'vite.config.ts']) cpSync(join(here, 'overlay', file), join(work, file));

const edit = (file, changes) => {
  const path = join(work, 'src', file);
  let text = readFileSync(path, 'utf8');
  for (const [from, to] of changes) {
    const next = text.replace(from, to);
    if (next === text) throw new Error(`${file} has changed: could not find ${from}`);
    text = next;
  }
  writeFileSync(path, text);
};

// Screens that are in the demo. Everything else is left out of the build altogether.
const PAGES = ['Layout', 'Dashboard', 'EmployeeList', 'EmployeeProfile', 'AddEmployee', 'ClientManagement', 'StatutoryHolidays', 'ShiftManager', 'TimeAttendanceHub', 'MasterRota', 'LeaveManagement', 'LeaveApprovalDashboard', 'AttendanceUpload', 'AttendanceReconciliation', 'AttendanceReports', 'PayrollHub', 'CompensationGrid', 'GlobalSettings', 'RunPayroll', 'PayslipsDashboard', 'LoanDashboard', 'MyLeaves', 'MyPayslips', 'HierarchyBlueprint', 'TransportDashboard', 'FleetManagement'];
const HIDDEN = ['/my-cv', '/accounting', '/utilities', '/utilities/id-studio', '/admin', '/admin/addons', '/my-transport', '/driver-pwa', '/transport/settings'];

edit('App.tsx', [
  ['BrowserRouter as Router', 'MemoryRouter as Router'],
  ['<Router>', '<Router><DemoBridge />'],
  ["import { AuthProvider }", "import DemoBridge from './demo/bridge';\nimport { AuthProvider }"],
  [/^import (\w+) from '(\.\/(?:pages|components)\/\w+)';.*$/gm, (line, name, path) =>
    name === 'ProtectedRoute' || name === 'AddonGatekeeper' || name === 'Layout' ? line
      : PAGES.includes(name) ? `const ${name} = lazy(() => import('${path}')) as any;` : `const ${name} = (() => <Navigate to="/" replace />) as any;`],
  [/^const (\w+) = safeLazy\(\(\) => import\('[^']+'\)\);.*$/gm, (line, name) => (PAGES.includes(name) ? line : `const ${name} = (() => <Navigate to="/" replace />) as any;`)],
]);
// The lazy() calls above are used before React is imported lower down, so move that import to the top.
const appPath = join(work, 'src/App.tsx');
let appText = readFileSync(appPath, 'utf8');
appText = `import React, { lazy, Suspense } from 'react';\n${appText.replace(/^import React, \{ lazy, Suspense \} from 'react';.*$/m, '')}`;
writeFileSync(appPath, appText);

edit('components/Layout.tsx', [
  // The film has the side menu folded, to give the screens more room.
  [/window\.innerWidth < 1280/g, "window.innerWidth < 1280 || window.location.search.includes('film')"],
  ['const visibleItems = group.items.filter(item => {', `const visibleItems = group.items.filter(item => {\n        if (${JSON.stringify(HIDDEN)}.includes(item.href)) return false;`],
]);
// Links to screens that are left out.
const GONE = [...HIDDEN, '/account', '/my-tickets', '/recruitment', '/offboarding', '/utilities/id-generator', '/utilities/cv'];
edit('components/Layout.tsx', [
  [/<button\s+onClick=\{\(\) => navigate\('\/account'\)\}/, "<button hidden style={{ display: 'none' }} onClick={() => navigate('/account')}"],
  [/<button\s+onClick=\{\(\) => navigate\('\/my-tickets'\)\}/, "<button hidden style={{ display: 'none' }} onClick={() => navigate('/my-tickets')}"],
]);
edit('components/SearchPalette.tsx', [['const localActions = ACTIONS.filter(a => {', `const localActions = ACTIONS.filter(a => {\n      if (${JSON.stringify(GONE)}.includes(a.url)) return false;`]]);
edit('context/AuthContext.tsx', [["window.location.href = '/login'", 'window.location.reload()']]);
edit('components/ProtectedRoute.tsx', [["window.location.href = '/'", 'window.location.reload()']]);
edit('index.css', [[/^@import url\(['"]https:\/\/fonts\.googleapis[^\n]*$/m, '']]); // fonts are served from this site instead
edit('utils/apiFetch.ts', [
  [/export const API_BASE = isLocal[\s\S]*?;/, "export const API_BASE = '';"],
  ["window.location.href = '/login'", 'window.location.reload()'],
  [/^const isLocal = .*$/m, ''],
]);
edit('config/companyProfile.ts', [
  [/name: "[^"]+"/, 'name: "Meridale Support (Pvt) Ltd"'],
  [/legalName: "[^"]+"/, 'legalName: "Meridale Support (Pvt) Ltd"'],
  [/systemName: "[^"]+"/, 'systemName: "TCC OS"'],
  [/addressLine1: "[^"]+"/, 'addressLine1: "28 Lake Road"'],
  [/addressLine2: "[^"]+"/, 'addressLine2: "Colombo"'],
  [/phone: "[^"]+"/, 'phone: "+94 00 000 0000"'],
  [/phoneSecondary: "[^"]+"/, 'phoneSecondary: "+94 00 000 0000"'],
  [/email: "[^"]+"/, 'email: "hr@example.com"'],
  [/hrManagerName: "[^"]+"/, 'hrManagerName: "Nadeesha Fernando"'],
  [/hrManagerTitle: "[^"]+"/, 'hrManagerTitle: "HR Manager"'],
]);

const run = (command, args) => execFileSync(command, args, { cwd: work, stdio: 'inherit' });
if (!existsSync(join(work, 'node_modules/gsap'))) {
  run('npm', ['ci', '--legacy-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund']);
  run('npm', ['i', '--no-save', '--legacy-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund', 'gsap@3.15.1', '@fontsource/inter', '@fontsource/poppins']);
}
rmSync(out, { recursive: true, force: true });
run('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir']);

// Nothing from the real system may end up in the public build.
const FORBIDDEN = [/fonts\.googleapis/, /api\.thecodeconsortium\.com/, /localhost:3000/, /AIza[0-9A-Za-z_-]{20,}/, /Omaar/, /BEGIN [A-Z ]*PRIVATE KEY/];
for (const file of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || !/\.(js|css|html)$/.test(file.name)) continue;
  const text = readFileSync(join(file.parentPath, file.name), 'utf8');
  for (const pattern of FORBIDDEN) {
    if (pattern.test(text)) { rmSync(out, { recursive: true }); throw new Error(`${file.name} contains ${pattern}; build removed.`); }
  }
}
console.log(`TCC OS demo built into ${out}`);
