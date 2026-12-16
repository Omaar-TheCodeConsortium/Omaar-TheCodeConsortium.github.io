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

// Screens with nothing to show in a demo. Everything else in the product is in.
const OUT = ['Login', 'ForgotPassword', 'ResetPassword'];

edit('App.tsx', [
  ['BrowserRouter as Router', 'MemoryRouter as Router'],
  ['<Router>', '<Router><DemoBridge />'],
  ["import { AuthProvider }", "import DemoBridge from './demo/bridge';\nimport { AuthProvider }"],
  [/^import (\w+) from '(\.\/(?:pages|components)\/\w+)';.*$/gm, (line, name, path) =>
    name === 'ProtectedRoute' || name === 'AddonGatekeeper' || name === 'Layout' ? line
      : OUT.includes(name) ? `const ${name} = (() => <Navigate to="/" replace />) as any;` : `const ${name} = lazy(() => import('${path}')) as any;`],
]);
// The lazy() calls above are used before React is imported lower down, so move that import to the top.
const appPath = join(work, 'src/App.tsx');
let appText = readFileSync(appPath, 'utf8');
appText = `import React, { lazy, Suspense } from 'react';\n${appText.replace(/^import React, \{ lazy, Suspense \} from 'react';.*$/m, '')}`;
writeFileSync(appPath, appText);

edit('components/Layout.tsx', [
  // The film has the side menu folded, to give the screens more room.
  [/window\.innerWidth < 1280/g, "window.innerWidth < 1280 || window.location.search.includes('film')"],
]);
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
  [/website: "[^"]+"/, 'website: "www.example.com"'],
  [/websiteUrl: "[^"]+"/, 'websiteUrl: "https://www.example.com"'],
  [/email: "[^"]+"/, 'email: "hr@example.com"'],
  [/hrManagerName: "[^"]+"/, 'hrManagerName: "Nadeesha Fernando"'],
  [/hrManagerTitle: "[^"]+"/, 'hrManagerTitle: "HR Manager"'],
]);

// The CV reader and the data questions are simulated, so do not name the service the product would use.
edit('pages/RecruitmentPipeline.tsx', [
  ['Analyzing CV with NVIDIA NIM...', 'Reading the CV'],
  ['Extracting Identity & Experience Data', 'Simulated in this demo'],
  [/<Input type="file" accept="\.pdf,\.doc,\.docx" onChange=\{handleCvChange\}[^>]*\/>/, '<SampleCvs onPick={handleCvChange} disabled={isParsing} />'],
  ['CV Document', 'CV (choose a sample)'],
  [/<a href=\{`\$\{window\.location\.origin\}(\/kiosk\/\$\{selectedDossier\.kioskToken\})`\} target="_blank" rel="noreferrer"( className="flex-1")>([\s\S]*?)<\/a>/, '<Link to={`$1`}$2>$3</Link>'],
  ['`${API_BASE}/uploads/${selectedDossier.cvPath}`', 'cvLink(selectedDossier.cvPath)'],
  ["import { Link } from 'react-router-dom';", "import { Link } from 'react-router-dom';\nimport SampleCvs from '../demo/samples';\nimport { cvLink } from '../demo/cvs';"],
]);
edit('pages/CvGenerator.tsx', [
  ['Analyzing CV with NVIDIA NIM...', 'Reading the CV'],
  ['Extracting Experience & Formatting Dossier', 'Simulated in this demo'],
  ['onClick={() => fileInputRef.current?.click()}', 'onClick={() => handleAiUpload(pick(0))}'],
  ["import { Link } from 'react-router-dom';", "import { Link } from 'react-router-dom';\nimport { pick } from '../demo/samples';"],
]);
edit('addons/kpi/KpiDashboard.tsx', [
  ['Powered by NVIDIA NIM. Ask anything about the KPI ledger.', 'Ask about the sample team in plain English. Answers are simulated in this demo.'],
  ['Who has the highest outbound calls this month?', 'Who handled the most calls this month?'],
  [/ target="_blank"/g, ''],
  // Open on a team that has results, rather than an empty page.
  ['if (clients.length === 1 && !selectedClient) setSelectedClient(clients[0].id.toString());', "if (clients.length && !selectedClient) setSelectedClient('2');"],
  ['if (departments.length === 1 && !selectedDepartment)', 'if (departments.length && !selectedDepartment)'],
  ['if (selectedClient) setSelectedDepartment(\'\'); }, [selectedClient]', 'setSelectedPlotMetrics([]); if (selectedClient) setSelectedDepartment(departments[0]?.id?.toString() ?? \'\'); }, [selectedClient, departments[0]?.id]'],
  // The product's prompts have gaps to fill in. Fill them, so each one works with a press.
  ['top 5 employees for [Metric Name] this month', 'top 5 employees for Calls Handled this month'],
  ['average [Metric Name] across', 'average Calls Handled across'],
  ['How many [Metric Name] did the [Department Name] department', 'How many Chats Handled did the Live Chat department'],
  ['performing agent for [Metric Name]', 'performing agent for Issues Solved'],
  ["[Employee Name]'s KPIs", "Dilini's KPIs"],
]);
edit('addons/id-studio/IdStudio.tsx', [
  ["firstName: 'Sarah', lastName: 'Connor', fullName: 'Sarah Connor'", "firstName: 'Dilini', lastName: 'Rathnayake', fullName: 'Dilini Rathnayake'"],
  ['198512345V', 'SAMPLE-009'], ['+1 555-0198 (Jane)', '+94 00 111 0009'], [/SARAH <br\/> CONNOR/g, 'DILINI <br/> RATHNAYAKE'],
]);
// The add-on store: only the four add-ons that are built.
edit('pages/AddonManager.tsx', [
  [/const premiumAddons = \[[\s\S]*?\n {2}\];/, 'const premiumAddons: any[] = [];'],
  [/<h2 [^>]*>Premium Ecosystem Expansions<\/h2>/, ''],
]);
edit('pages/UtilitiesHub.tsx', [[/<Card(?=[\s>])(?:(?!<Card[\s>])[\s\S])*?Birthday Automation[\s\S]*?<\/Card>/, '']]);
for (const file of ['pages/RecruitmentPipeline.tsx', 'pages/EmployeeProfile.tsx']) edit(file, [['<strong>Commercial Bank</strong>', '<strong>Sample Bank</strong>']]);
// An old working name for the product.
for (const file of readdirSync(join(work, 'src'), { recursive: true }).filter((f) => /\.tsx?$/.test(f) && !f.startsWith('demo'))) {
  const path = join(work, 'src', file);
  const text = readFileSync(path, 'utf8');
  if (/CCMS|ccms/.test(text)) writeFileSync(path, text.replace(/CCMS HRIS/g, 'TCC OS').replace(/CCMS/g, 'TCC OS').replace(/admin@ccms\.local/g, 'name@example.com').replace(/ccms/g, 'tccos'));
}

const run = (command, args) => execFileSync(command, args, { cwd: work, stdio: 'inherit' });
if (!existsSync(join(work, 'node_modules/gsap'))) {
  run('npm', ['ci', '--legacy-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund']);
  run('npm', ['i', '--no-save', '--legacy-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund', 'gsap@3.15.1', '@fontsource/inter', '@fontsource/poppins']);
}
rmSync(out, { recursive: true, force: true });
run('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir']);

// Nothing from the real system may end up in the public build.
const FORBIDDEN = [/fonts\.googleapis/, /api\.thecodeconsortium\.com/, /localhost:3000/, /AIza[0-9A-Za-z_-]{20,}/, /Omaar/, /CCMS/i, /NVIDIA/i, /Llama/, /BEGIN [A-Z ]*PRIVATE KEY/];
for (const file of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || !/\.(js|css|html)$/.test(file.name)) continue;
  const text = readFileSync(join(file.parentPath, file.name), 'utf8');
  for (const pattern of FORBIDDEN) {
    if (pattern.test(text)) { rmSync(out, { recursive: true }); throw new Error(`${file.name} contains ${pattern}; build removed.`); }
  }
}
console.log(`TCC OS demo built into ${out}`);
