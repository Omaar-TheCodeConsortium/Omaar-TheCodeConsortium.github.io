// Runs after `vite build`. Turns each concept route into a complete HTML file so that
// search engines and AI crawlers get real content and a normal "200 OK" response,
// then writes sitemap.xml and llms.txt.
//
// Routes and head tags come from src/concepts/registry.js and src/seo/meta.js.

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const server = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const { render, prerenderRoutes, getMeta, isIndexable, LIBRARY_PATH, MAIN_ROUTES, SITE_URL, SITE_NAME, SHARE_HOST, SHARE_IMAGE, FORMS_CONNECTED, ANALYTICS_TOKEN, IS_PREVIEW } = server;

let template = await readFile(path.join(dist, 'index.html'), 'utf8');
if (!IS_PREVIEW && ANALYTICS_TOKEN) {
  const beacon = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: ANALYTICS_TOKEN })}'></script>`;
  template = template.replace('</body>', `  ${beacon}\n  </body>`);
}

// Vite's manifest maps each source file to the hashed CSS and JS it was built into.
const manifestPath = path.join(dist, '.vite', 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

// A lazily loaded route keeps its styles and fonts in its own files. Without these links a
// pre-rendered page would appear unstyled until the main script had fetched them.
function routeAssets(route) {
  // The company's own pages are part of the main bundle, which the template already loads.
  if (MAIN_ROUTES.includes(route)) return '';
  const segment = route.split('/').filter(Boolean)[1];
  const key = segment ? `src/concepts/${segment}/index.jsx` : 'src/pages/ConceptLibrary.jsx';
  if (!manifest[key]) throw new Error(`prerender: ${key} is missing from the build manifest`);

  const css = new Set();
  const js = new Set();
  const visit = (name) => {
    const chunk = manifest[name];
    if (!chunk || chunk.isEntry || js.has(chunk.file)) return;
    js.add(chunk.file);
    (chunk.css ?? []).forEach((file) => css.add(file));
    (chunk.imports ?? []).forEach(visit);
  };
  visit(key);

  return [
    ...[...css].map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...[...js].map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`),
  ].join('\n    ');
}

const ROOT_MARKER = '<div id="root"></div>';
const TITLE_PATTERN = /<title>[\s\S]*?<\/title>/;
const HTML_CLASS_MARKER = '<html class="scroll-smooth"';

for (const [label, found] of [
  ['root element', template.includes(ROOT_MARKER)],
  ['title tag', TITLE_PATTERN.test(template)],
  ['html class', template.includes(HTML_CLASS_MARKER)],
]) {
  if (!found) throw new Error(`prerender: could not find the ${label} in dist/index.html`);
}

const escapeAttr = (value) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// data-seo marks the tags that src/seo/useSeo.js takes over in the browser.
function headTags(meta) {
  const jsonLd = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
  return [
    `<meta name="description" content="${escapeAttr(meta.description)}" data-seo>`,
    `<meta name="robots" content="${meta.robots}" data-seo>`,
    `<link rel="canonical" href="${meta.canonical}" data-seo>`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" data-seo>`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" data-seo>`,
    `<meta property="og:url" content="${meta.canonical}" data-seo>`,
    `<meta property="og:type" content="${meta.ogType}" data-seo>`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" data-seo>`,
    `<meta property="og:image" content="${SHARE_HOST}${SHARE_IMAGE.path}">`,
    `<meta property="og:image:width" content="${SHARE_IMAGE.width}">`,
    `<meta property="og:image:height" content="${SHARE_IMAGE.height}">`,
    `<meta property="og:image:alt" content="${escapeAttr(SHARE_IMAGE.alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json" data-seo>${jsonLd}</script>`,
  ].join('\n    ');
}

// With Cloudflare's test key the live contact form would refuse every message.
if (!IS_PREVIEW && !FORMS_CONNECTED) {
  throw new Error('prerender: the contact form is not connected. Set TURNSTILE_SITE_KEY in src/forms/config.js (see worker/README.md).');
}

let written = 0;

for (const route of prerenderRoutes) {
  const meta = getMeta(route);
  if (!meta) throw new Error(`prerender: no head tags defined for ${route}`);

  const body = await render(route);
  if (!body.includes('<h1')) throw new Error(`prerender: ${route} rendered without an H1`);
  // data-todo marks something unfinished. The preview may show it; the live site may not.
  if (!IS_PREVIEW && body.includes('data-todo')) {
    throw new Error(`prerender: ${route} still has unfinished parts marked data-todo.`);
  }

  let html = template
    .replace(TITLE_PATTERN, `<title>${escapeAttr(meta.title)}</title>`)
    .replace('</head>', `  ${headTags(meta)}\n    ${routeAssets(route)}\n  </head>`)
    .replace(ROOT_MARKER, `<div id="root" data-prerendered="${route}">${body}</div>`);

  // Concept sites run without the main site's page zoom; setting the class here avoids a jump on load.
  if (route !== LIBRARY_PATH && !MAIN_ROUTES.includes(route)) {
    html = html.replace(HTML_CLASS_MARKER, '<html class="scroll-smooth concept-root"');
  }

  const outDir = path.join(dist, route);
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, 'index.html'), html);
  written += 1;
}

// sitemap.xml: every pre-rendered page that search engines may index.
const today = new Date().toISOString().slice(0, 10);
const indexable = [...new Set(['/', ...prerenderRoutes.filter((route) => isIndexable(route))])];
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...indexable.map((route) => `  <url><loc>${SITE_URL}${route}</loc><lastmod>${today}</lastmod></url>`),
  '</urlset>',
  '',
].join('\n');
await writeFile(path.join(dist, 'sitemap.xml'), sitemap);

// llms.txt: a plain-text guide for AI assistants. A convention, not a standard.
// Like the sitemap, it lists the concept library but not the demo sites inside it.
const llms = [
  `# ${SITE_NAME}`,
  '',
  `> ${SITE_NAME} is a software company that builds, owns and runs its own products, each made for the industry it serves.`,
  '',
  '## Products',
  '',
  ...MAIN_ROUTES.filter((route) => route.startsWith('/products/')).map((route) => `- [${getMeta(route).title}](${SITE_URL}${route}): ${getMeta(route).description}`),
  '',
  `- [Lab](${SITE_URL}/lab/): Working demos built to test ideas.`,
  '',
  '## Concept builds',
  '',
  `- [Concept Builds](${SITE_URL}${LIBRARY_PATH}): Demo websites, from export brands to a local salon, that show the range of work. The brands and their products are samples, not customers.`,
  '',
].join('\n');
await writeFile(path.join(dist, 'llms.txt'), llms);

// A preview build is shared by link only: keep every page of it out of search engines.
if (IS_PREVIEW) {
  const noindex = '<meta name="robots" content="noindex,nofollow">';
  for (const file of ['index.html', '404.html']) {
    const target = path.join(dist, file);
    const page = await readFile(target, 'utf8');
    if (!page.includes('name="robots"')) await writeFile(target, page.replace('<head>', `<head>\n    ${noindex}`));
  }
  await writeFile(path.join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  await rm(path.join(dist, 'sitemap.xml'), { force: true });
  await rm(path.join(dist, 'llms.txt'), { force: true });
  // Stops GitHub Pages from running the files through Jekyll.
  await writeFile(path.join(dist, '.nojekyll'), '');
}

// Build leftovers that should not be published.
await rm(ssrDir, { recursive: true, force: true });
await rm(path.join(dist, '.vite'), { recursive: true, force: true });

console.log(`prerender: wrote ${written} pages, sitemap.xml (${indexable.length} addresses) and llms.txt`);

// What was left out of the launch, so that it is not forgotten.
const later = await readFile(path.join(root, 'docs', 'after-launch.md'), 'utf8');
const open = later.split('\n').filter((line) => line.startsWith('- [ ]')).length;
if (!IS_PREVIEW && !ANALYTICS_TOKEN) console.log('Page visits are not being counted: set ANALYTICS_TOKEN in src/analytics.js');
if (open) console.log(`Still to bring back: ${open} items in docs/after-launch.md`);
