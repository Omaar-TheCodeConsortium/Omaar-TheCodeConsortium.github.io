// Makes the cut-out people for Kesha's hero, so they stand straight on the page with no backdrop.
// Input, in photo-originals/kesha/ (not committed): hero-N.jpg, the photograph, and cut-N.png, the
// same photograph with its backdrop removed by a background-removal model
// (@imgly/background-removal-node, run once by hand; not a dependency of this site).
// The model's soft edges still carry some of the off-white backdrop, which shows as a pale halo on
// red or black, and it keeps the backdrop seen through gaps in curly hair and between the arms and
// the body as if it were part of the person. So, outside the face, any pixel close to the backdrop's
// colour is made see-through wherever it is; each edge pixel has the backdrop colour taken back out
// of it; the faintest edge pixels are thinned; and the result is trimmed and written as a WebP with
// transparency. The face is left alone, because teeth and the whites of the eyes are as pale as
// the backdrop.
// Run: node scripts/kesha-cutouts.mjs
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const SRC = 'photo-originals/kesha';
const OUT = 'src/concepts/kesha/photos';
const HEIGHT = 1600;
const THIN = 1.5; // alpha is raised to this power, so half-transparent fringe pixels fade further
const NEAR = 70; // an edge pixel this close to the backdrop colour is mostly backdrop, whatever the model says
// Outside the face: closer than CLEAR to the backdrop colour is backdrop; from CLEAR to KEEP it fades in.
const CLEAR = 38;
const KEEP = 80;
// Each face, as fractions of the frame (left, top, right, bottom), measured on the originals.
const FACES = { 1: [0.36, 0.15, 0.64, 0.47], 2: [0.3, 0.09, 0.7, 0.55], 3: [0.385, 0.2, 0.625, 0.52] };

for (const n of [1, 2, 3]) {
  const photo = await sharp(`${SRC}/hero-${n}.jpg`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const mask = await sharp(`${SRC}/cut-${n}.png`).ensureAlpha().extractChannel(3).raw().toBuffer();
  const { width, height } = photo.info;
  // A blurred copy of the mask is high well inside the person, so the edge rule below never
  // touches teeth, eyes or highlights on the skin, which are as pale as the backdrop.
  // The model also leaves soft spots inside some faces, on highlights; anything well inside the
  // outline is made fully solid.
  const inside = await sharp(mask, { raw: { width, height, channels: 1 } }).blur(14).extractChannel(0).raw().toBuffer();
  const core = await sharp(mask, { raw: { width, height, channels: 1 } }).blur(30).extractChannel(0).raw().toBuffer();

  // The backdrop's colour, from the pixels the model marked as fully backdrop.
  const sum = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < width * height; i += 7) {
    if (mask[i] !== 0) continue;
    for (let c = 0; c < 3; c += 1) sum[c] += photo.data[i * 3 + c];
    count += 1;
  }
  const back = sum.map((v) => v / count);

  const [fx0, fy0, fx1, fy1] = FACES[n];
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    const x = (i % width) / width;
    const y = Math.floor(i / width) / height;
    const face = x > fx0 && x < fx1 && y > fy0 && y < fy1;
    const dist = Math.hypot(...[0, 1, 2].map((c) => photo.data[i * 3 + c] - back[c]));
    let a = core[i] > 215 ? 1 : mask[i] / 255;
    if (a < 1 && inside[i] < 235 && dist < NEAR) a *= (dist / NEAR) ** 2;
    if (!face && dist < KEEP) a *= Math.max(0, (dist - CLEAR) / (KEEP - CLEAR));
    for (let c = 0; c < 3; c += 1) {
      const seen = photo.data[i * 3 + c];
      // seen = a * person + (1 - a) * backdrop, so person = (seen - (1 - a) * backdrop) / a.
      const value = a > 0.02 && a < 1 ? (seen - (1 - a) * back[c]) / a : seen;
      out[i * 4 + c] = Math.max(0, Math.min(255, Math.round(value)));
    }
    out[i * 4 + 3] = Math.round(255 * a ** THIN);
  }

  const image = sharp(out, { raw: { width, height, channels: 4 } });
  const trimmed = await image.png().toBuffer().then((buf) => sharp(buf).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true }));
  const result = await sharp(trimmed.data).resize({ height: HEIGHT }).webp({ quality: 82, alphaQuality: 90 }).toBuffer({ resolveWithObject: true });
  await writeFile(`${OUT}/cut-${n}.webp`, result.data);
  console.log(`cut-${n}: backdrop rgb(${back.map(Math.round).join(', ')}), ${result.info.width}x${result.info.height}, ${Math.round(result.data.length / 1024)} KB`);
}
