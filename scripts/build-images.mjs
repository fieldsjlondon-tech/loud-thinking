// Converts the images you drop into images/plate/ (any of jpg, jpeg, png, tif, tiff, heic, webp, gif) into web-ready
// WebP files in site/images/plate/ – at most 2400 px on the long edge (23 November 2026, was 1200: the large view
// shows up to 1200 px, so sharp-screen computers need twice that; handwriting looked soft) – and records their sizes in
// site/images/plate/sizes.json, so the figure can lay out a pop-up before the picture has loaded.
// Originals stay in images/plate/, which is never deployed (Netlify publishes site/ only).
// Run:  npm run images   (also runs as part of npm run deploy)
import { readdirSync, statSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'images', 'plate'), out = join(root, 'site', 'images', 'plate');
mkdirSync(src, { recursive: true }); mkdirSync(out, { recursive: true });
const OK = /\.(jpe?g|png|tiff?|heic|heif|webp|gif)$/i;
const sizes = {};
/* a small copy of every image for the front cover (17 December 2026), where pictures sit at their places on the plate at a
   few hundred pixels at most – so the cover never fetches a 2400-pixel picture. For a GIF it is a copy of its still: the
   animation itself is fetched only after the cover has opened (figure.js, LT_traces). */
async function coverCopy(from, name) {
  const c = name + '-cover.webp', cp = join(out, c);
  if (!existsSync(cp) || statSync(cp).mtimeMs < statSync(from).mtimeMs) await sharp(from).resize({ width: 600, height: 600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toFile(cp);
  return c;
}
let made = 0, kept = 0;
for (const f of readdirSync(src)) {
  if (f.startsWith('.') || f.startsWith('._') || !OK.test(f)) continue;
  /* An animated GIF is copied exactly as supplied – never re-encoded, compressed or resized (6 December 2026: the low
     quality is deliberate) – with one still of its first frame beside it, for visitors who ask for less motion. */
  if (/\.gif$/i.test(f)) {
    const gIn = join(src, f), gName = basename(f, extname(f)).replace(/[^A-Za-z0-9_-]+/g, '-'), gOut = join(out, gName + '.gif'), still = gName + '-still.webp';
    if (!existsSync(gOut) || statSync(gOut).mtimeMs < statSync(gIn).mtimeMs) { copyFileSync(gIn, gOut); await sharp(gIn, { page: 0 }).webp({ quality: 85 }).toFile(join(out, still)); made++; } else kept++;
    const gm = await sharp(gIn, { pages: 1 }).metadata();
    sizes[gName + '.gif'] = { w: gm.width, h: gm.pageHeight || gm.height, from: f, still, cover: await coverCopy(join(out, still), gName) };
    continue;
  }
  const inP = join(src, f), name = basename(f, extname(f)).replace(/[^A-Za-z0-9_-]+/g, '-') + '.webp', outP = join(out, name);
  if (!existsSync(outP) || statSync(outP).mtimeMs < statSync(inP).mtimeMs) {
    await sharp(inP).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(outP);
    made++;
  } else kept++;
  const m = await sharp(outP).metadata();
  sizes[name] = { w: m.width, h: m.height, from: f, cover: await coverCopy(outP, name.replace(/\.webp$/, '')) };
}
writeFileSync(join(out, 'sizes.json'), JSON.stringify(sizes, null, 1) + '\n');
console.log(`images: ${made} converted, ${kept} already up to date → site/images/plate/ (${Object.keys(sizes).join(', ') || 'none'})`);
