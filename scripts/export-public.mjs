// Makes the public copy of the project for GitHub (17 December 2026): the committed files, minus the working notes
// (CLAUDE.md, reference/, .claude/) and the plate images (some show other people's work), with public-repo/README.md
// and public-repo/LICENSE at its top. The plate images are also taken out of both timeline.json files (books stay).
// Run:  npm run export-public            → ../loud-thinking-public (next to this folder)
//       node scripts/export-public.mjs <folder>
// The target keeps its own .git, so re-running it and committing there updates the GitHub copy.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] || join(root, '..', 'loud-thinking-public'));
if (out === root || out.startsWith(root + '/')) { console.error('The public copy must be outside the project folder.'); process.exit(1); }

const LEAVE_OUT = [/^CLAUDE\.md$/, /^reference\//, /^\.claude\//, /^public-repo\//, /^site\/images\/plate\/(?!README)/, /^README\.md$/];
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root }).toString().split('\0').filter(Boolean)
  .filter((f) => !LEAVE_OUT.some((re) => re.test(f)));

mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (f !== '.git') rmSync(join(out, f), { recursive: true, force: true });

for (const f of files) { mkdirSync(dirname(join(out, f)), { recursive: true }); copyFileSync(join(root, f), join(out, f)); }
copyFileSync(join(root, 'public-repo', 'README.md'), join(out, 'README.md'));
copyFileSync(join(root, 'public-repo', 'LICENSE'), join(out, 'LICENSE'));

// the plate images are not here, so the data doesn't point at them (books have no picture and stay)
for (const t of ['site/timeline.json', 'data/timeline.json']) {
  const p = join(out, t); if (!existsSync(p)) continue;
  const d = JSON.parse(readFileSync(p, 'utf8')); d.images = (d.images || []).filter((im) => im.book);
  writeFileSync(p, JSON.stringify(d, null, 2) + '\n');
}
mkdirSync(join(out, 'site', 'images', 'plate'), { recursive: true });
writeFileSync(join(out, 'site', 'images', 'plate', 'sizes.json'), '{}\n');
writeFileSync(join(out, 'site', 'images', 'plate', 'README.txt'), 'Plate images go here, made by npm run images from originals in images/plate/ – see the README.\n');
mkdirSync(join(out, 'images', 'plate'), { recursive: true });
writeFileSync(join(out, 'images', 'plate', 'README.txt'), 'Put the original plate images here (not committed) – see the README, "Images on the plate".\n');

// package.json: no longer marked private-only, with the licence named
const pk = JSON.parse(readFileSync(join(out, 'package.json'), 'utf8'));
pk.name = 'loud-thinking'; pk.description = 'Loud Thinking – an interference figure that anyone can mark (static site, Netlify Functions + Blobs)';
pk.license = 'SEE LICENSE IN LICENSE'; delete pk.scripts['export-public'];
writeFileSync(join(out, 'package.json'), JSON.stringify(pk, null, 2) + '\n');

console.log(`public copy: ${files.length} files → ${out}`);
