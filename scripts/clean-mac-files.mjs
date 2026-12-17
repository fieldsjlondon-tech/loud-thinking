// Removes macOS hidden files (._* and .DS_Store) from the project before a deploy or dev run.
// The project sits on an external drive, where macOS can leave these beside every file.
import { readdirSync, rmSync, lstatSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['.git', 'node_modules']); // node_modules is never deployed as files
let removed = 0;

function walk(dir) {
  let names;
  try { names = readdirSync(dir); } catch { return; }
  for (const name of names) {
    const p = join(dir, name);
    if (name.startsWith('._') || name === '.DS_Store') {
      try { rmSync(p, { force: true }); removed++; } catch {}
      continue;
    }
    if (SKIP.has(name)) continue;
    let st;
    try { st = lstatSync(p); } catch { continue; }
    if (st.isDirectory()) walk(p);
  }
}

walk(root);
console.log(`clean: removed ${removed} macOS hidden file${removed === 1 ? '' : 's'}`);

// Local preview data (e.g. site/_live-sample.json, a copy of the live marks for previewing relations.html) is never
// deployed: it is removed here, before every deploy.
for (const f of ['_live-sample.json']) { try { rmSync(join(root, 'site', f), { force: true }); } catch {} }
