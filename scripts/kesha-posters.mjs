// Makes the two-tone poster prints for Kesha's hero from the hero photographs, so each print lines up
// exactly with its photo. Shadows go black, mid-tones go red and highlights go white, like a screen print.
// Reads photo-originals/kesha/hero-N.jpg, writes photo-originals/kesha/poster-N.jpg next to it.
// Run before process-photos: node scripts/kesha-posters.mjs && node scripts/process-photos.mjs kesha
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const DIR = 'photo-originals/kesha';
const INK = [18, 18, 18];
const RED = [217, 54, 31];
const PAPER = [250, 250, 248];

// Brightness cut-offs, as shares of the subject's own range, so every photo splits the same way.
const DARK = 0.3;
const LIGHT = 0.78;

for (const file of (await readdir(DIR)).filter((name) => /^hero-\d+\.jpg$/.test(name))) {
  const { data, info } = await sharp(path.join(DIR, file)).greyscale().blur(1.6).raw().toBuffer({ resolveWithObject: true });
  // The range is measured on everything darker than the backdrop, which is near white.
  const sorted = Uint8Array.from(data).filter((v) => v < 225).sort();
  const low = sorted[Math.floor(sorted.length * 0.02)];
  const high = sorted[Math.floor(sorted.length * 0.98)];
  const dark = low + (high - low) * DARK;
  const light = low + (high - low) * LIGHT;
  const out = Buffer.alloc(info.width * info.height * 3);
  for (let i = 0; i < data.length; i += 1) {
    const tone = data[i] < dark ? INK : data[i] < light ? RED : PAPER;
    out[i * 3] = tone[0];
    out[i * 3 + 1] = tone[1];
    out[i * 3 + 2] = tone[2];
  }
  const name = file.replace('hero-', 'poster-');
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).median(5).jpeg({ quality: 92 }).toFile(path.join(DIR, name));
  console.log(`${name}: dark < ${Math.round(dark)}, light >= ${Math.round(light)}`);
}
