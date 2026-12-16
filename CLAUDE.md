# The Code Consortium website

Vite + React single-page site, hosted on Cloudflare (www.thecodeconsortium.com). A commit on `main` is checked, built and published by `.github/workflows/deploy.yml`; pull requests run lint and build only. `hosting/README.md` has the details and how to roll back. The preview is still on GitHub Pages.

## Commands

- `npm run dev`: local development
- `npm run lint`: must pass, CI runs it
- `npm run build`: client build, then pre-renders the concept pages into `dist/`
- `npm run preview`: serve the built site, including the pre-rendered pages
- `npm run check:contrast`: check every concept palette for readable contrast
- `node tools/tccos-demo/build.mjs <path to the HRIS repository>`: rebuild the TCC OS demo

## Facts and things left out

- `src/company.js` holds every fact about the company and its products. A value of `null` is left off the page and appears by itself once filled in.
- `docs/after-launch.md` lists what was left out of the launch. Tick an item off when it is back. The build prints how many are open.
- Founders' portraits must be real photographs. Until then the site shows silhouettes.
- `scripts/share-image.html` is the source of the picture shown when a link is shared (`public/share.png`).

## Concept builds (`/concepts/`)

Demo sites for sample Chinese export brands, used as sales material. The full plan, brand list and build order are in `docs/showcase-plan.md`. Read it before working on a concept.

### Rules

- **Concept sites do not carry the main site's look.** Each one is for a different kind of customer and gets its own typefaces, colours, layout and motion, chosen to suit its industry. Never reuse the main site's Inter / JetBrains Mono / black-and-white grid styling inside a concept. Only the library page (`src/pages/ConceptLibrary.jsx`) and the small return tab match the main site.
- **Each concept should look different from the others.** Show range.
- **Change the skeleton, not just the paint.** The first Grandstar Precision build was judged too close to the main site (and has since been rebuilt) because it kept the same structure: a centred max-width column with empty side margins, a logo-left top bar, a column footer, hairline-ruled tables and small monospace labels. For every other concept use the full width of the screen, give navigation and footer a different shape, scale type to the viewport and lead with one strong visual idea. The bar is "stunning", not "tidy".
- **No purple** unless there is a specific reason.
- **Nothing that reads as AI-generated.** No stock names, no gradient headline text, glowing orbs, sparkle icons, decorative glass panels, three identical feature cards, generic three-tier pricing, badges above headlines, or everything fading in on scroll. Buttons say what they do. Claims carry a number or proof.
- **Colour:** two quiet colours and one loud one per concept. Run `npm run check:contrast` after changing a palette.
- **Brand names** are formal exporter-style names (see the plan). Do not rename them without asking.
- **SEO on every page:** exactly one H1, ordered headings, semantic regions, a unique title and description, descriptive alt text. Do not add review or rating structured data: the reviews are invented.
- **Interaction quality:** use the `apple-hig-designer` skill in `.claude/skills/` for behaviour only (press feedback, 44px touch targets, easing, focus rings, reduced motion). Do not use its colours, fonts or iOS-style components.

- **Call them demos, not fictional.** In anything a visitor reads, say "demo" and "sample". Never "fictional", "made-up" or "invented". Every page must still say it is a demo.

### How it fits together

- `src/concepts/registry.js`: the one list of concepts. Routes, the library page, the transition, head tags and pre-rendering all read from it. Set `status: 'live'` when a concept is finished. Concept pages are never indexed or listed in the sitemap, only the library page is.
- `src/concepts/<brand>/index.jsx`: the entry for each concept, loaded on demand. Import that brand's fonts here (self-hosted through `@fontsource`), so they are only downloaded for that concept.
- `src/concepts/ConceptShell.jsx`: wraps every concept. Sets the palette variables, switches off the main site's 92% page zoom, and provides the way back to the library.
- `src/concepts/portal/`: the full-screen transition between the library and a concept.
- `src/seo/meta.js`: titles, descriptions, canonical addresses and structured data.
- `scripts/prerender.mjs`: runs after the build and writes each concept route as a complete HTML file, plus `sitemap.xml` and `llms.txt`.
- Internal links to concept pages end with a slash (`/concepts/grandstar/`), matching how the host serves them.
- Code that runs during rendering must not touch `window` or `document`; pre-rendering runs it in Node. Use effects.

## TCC OS demo (`/products/tccos/demo/` and the film on `/products/tccos/`)

Both run the product's real front end, not a copy drawn for the website. `tools/tccos-demo/build.mjs` takes a checkout of the private HRIS repository, adds the files in `tools/tccos-demo/overlay/`, and writes a minified build to `public/demo/tccos`. Do not edit that folder by hand.

- **The HRIS source stays private.** Never commit it here: this repository is public. The build fails if the real API address, a key or a founder's name ends up in the output.
- `overlay/data.ts` and `overlay/server.ts` answer every request the app makes from sample data held in memory. Nothing goes to a network.
- `overlay/modules.ts` holds the sample data and replies for recruitment, purchasing, performance, finance reports and the rest of the added modules. The AI replies (CV reader, ask your data) are simulated there.
- `overlay/cvs.ts` holds the three sample CVs; `overlay/scanner.ts` stands in for the barcode camera.
- `overlay/map.tsx` replaces Google Maps, which needs a paid key.
- `overlay/tour.ts` is the GSAP film: it presses the app's real buttons, found by their text. If a label changes in the product, the film needs the same change.
- `overlay/clips.ts` holds the six short films on the product page (`/products/tccos/`), between the hero and "What it does" (`?film=cv`, `ask`, `trends`, `buy`, `money`, `cards`). `src/components/TccosClip.jsx` plays them; `src/components/filmTurns.js` makes sure only one film on a page plays at a time, the hero film included; the words beside them are in `src/components/TccosWorkflows.jsx`. Their still pictures are `public/wall/tccos-clip-*.webp`.
- Smart Roster AI, Shift Bidding and birthday greetings are not built in the product, so the demo build leaves them out. Do not list them.
- `src/components/TccosFilm.jsx` holds the camera and controls; `src/pages/TccosDemo.jsx` is the page visitors can use.
