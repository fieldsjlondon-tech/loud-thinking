// Converts the master spreadsheet into data/timeline.json (and a copy the site serves).
// Re-run whenever the spreadsheet changes:  npm run data
// No extra packages: an .xlsx is a zip of XML files, read here with Node's own zlib.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'data');

// Find the spreadsheet: the newest-named timeline .xlsx in data/ (ignoring macOS ._ files).
const xlsxName = readdirSync(dataDir)
  .filter((n) => /\.xlsx$/i.test(n) && !n.startsWith('._') && !n.startsWith('~$'))
  .sort()
  .pop();
if (!xlsxName) {
  console.error('No .xlsx spreadsheet found in data/. Put the timeline spreadsheet there and re-run.');
  process.exit(1);
}

/* ---------- minimal zip reader ---------- */
function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Not a zip/xlsx file');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Bad zip directory');
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const lNameLen = buf.readUInt16LE(local + 26), lExtraLen = buf.readUInt16LE(local + 28);
    const start = local + 30 + lNameLen + lExtraLen;
    const raw = buf.subarray(start, start + csize);
    files[name] = () => (method === 0 ? raw : inflateRawSync(raw)).toString('utf8');
    p += 46 + nameLen + extraLen + commLen;
  }
  return files;
}

/* ---------- minimal sheet reader ---------- */
const decode = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&amp;/g, '&');

function sharedStrings(xml) {
  if (!xml) return [];
  return [...xml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    decode([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')));
}
function colIndex(ref) {
  const letters = ref.replace(/\d+/g, '');
  let n = 0; for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}
function readSheet(xml, ss) {
  const rows = [];
  for (const r of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row = [];
    for (const c of r[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = c[1], body = c[2] || '';
      const ref = (attrs.match(/\br="([A-Z]+\d+)"/) || [])[1];
      const type = (attrs.match(/\bt="(\w+)"/) || [])[1];
      const v = (body.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
      let val = null;
      if (type === 's' && v != null) val = ss[+v];
      else if (type === 'inlineStr') val = decode([...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(''));
      else if (type === 'str' && v != null) val = decode(v);
      else if (type === 'b' && v != null) val = v === '1';
      else if (v != null) val = Number(v);
      if (ref) row[colIndex(ref)] = val;
    }
    rows.push(row);
  }
  return rows;
}

const files = unzip(readFileSync(join(dataDir, xlsxName)));
const ss = sharedStrings(files['xl/sharedStrings.xml'] && files['xl/sharedStrings.xml']());
const wbXml = files['xl/workbook.xml']();
const relsXml = files['xl/_rels/workbook.xml.rels']();
const rels = Object.fromEntries([...relsXml.matchAll(/<Relationship\b[^>]*>/g)].map((m) => [
  (m[0].match(/Id="([^"]+)"/) || [])[1], (m[0].match(/Target="([^"]+)"/) || [])[1]]));
const sheets = {};
for (const m of wbXml.matchAll(/<sheet\b[^>]*>/g)) {
  const name = decode((m[0].match(/name="([^"]+)"/) || [])[1]);
  const rid = (m[0].match(/r:id="([^"]+)"/) || [])[1];
  const target = rels[rid].replace(/^\/?(xl\/)?/, 'xl/');
  sheets[name] = readSheet(files[target](), ss);
}

/* ---------- interpret ---------- */
const clean = (v) => {
  if (v == null) return null;
  if (typeof v === 'number') return v;
  const s = String(v).trim();
  return s === '' ? null : s;
};
const asYear = (v) => {
  const c = clean(v); if (c == null) return null;
  const n = typeof c === 'number' ? c : parseInt(c, 10);
  return Number.isFinite(n) ? Math.round(n) : null;
};

const tl = sheets['Timeline'];
if (!tl) { console.error('Spreadsheet has no "Timeline" tab.'); process.exit(1); }
const head = tl[0].map((h) => String(h || '').trim().toLowerCase());
const col = (label) => head.findIndex((h) => h === label.toLowerCase());
const C = {
  year: col('Year'), end: col('End year'), strand: col('Strand'), type: col('Type'),
  event: col('Event / text'), orig: col('Original title'), eng: col('English translation'), note: col('Note'),
};
// Optional: "Returns to" – earlier entries this one returns to, separated by ; or , – each written as "Thinker year"
// (e.g. "Derrida 1967") or as an entry id (e.g. "derrid-1967"). Used by the Depth view's re-entry.
const RET = col('Returns to');
// Optional: "Read" – yes (or y, x, ✓) beside a text Sarah-Jane has read; it is drawn as a book instead of a square (17 December 2026).
const READ = col('Read') >= 0 ? col('Read') : col('Read or not');
for (const [k, i] of Object.entries(C)) if (i < 0) { console.error(`Timeline tab is missing the column for "${k}".`); process.exit(1); }

// Dates the spreadsheet itself flags as uncertain (see its Notes tab, "Confidence").
const PROVISIONAL = /\b(check|unconfirmed)\b/i;

const seen = {};
const entries = [];
const problems = [];
tl.slice(1).forEach((r, i) => {
  const year = asYear(r[C.year]);
  const strand = clean(r[C.strand]);
  if (year == null && !strand && !clean(r[C.event])) return; // blank row
  if (year == null || !strand) { problems.push(`row ${i + 2}: missing year or strand`); return; }
  const key = strand + '|' + year; const k = seen[key] || 0; seen[key] = k + 1;
  // Same id scheme as the earlier figure, so older exported marks still attach to the right nodes.
  const id = strand.replace(/[^A-Za-z]/g, '').slice(0, 6).toLowerCase() + '-' + year + (k ? '-' + (k + 1) : '');
  const eng = clean(r[C.eng]);
  const note = clean(r[C.note]);
  entries.push({
    id, year, end: asYear(r[C.end]), strand, type: clean(r[C.type]),
    event: clean(r[C.event]), orig: clean(r[C.orig]), eng: eng == null ? null : String(eng), note: note == null ? null : String(note),
    provisional: !!(note && PROVISIONAL.test(String(note))),
    ...(RET >= 0 && clean(r[RET]) != null ? { returnsRaw: String(clean(r[RET])) } : {}),
    ...(READ >= 0 && /^(y|yes|x|✓|✔|true|read)$/i.test(String(clean(r[READ]) || '').trim()) ? { read: true } : {}),
  });
});

// "Returns to": resolve each item to an entry id ("Thinker year" or an id); anything unmatched is reported, not guessed.
const byId = new Set(entries.map((e) => e.id));
entries.forEach((e) => {
  if (!e.returnsRaw) return;
  const out = [];
  e.returnsRaw.split(/[;,]/).map((x) => x.trim()).filter(Boolean).forEach((item) => {
    let id = byId.has(item) ? item : null;
    const m = !id && item.match(/^(.+?)\s+(\d{4})$/);
    if (m) { const hit = entries.find((x) => x.strand.toLowerCase().startsWith(m[1].toLowerCase()) && x.year === +m[2]); if (hit) id = hit.id; }
    if (id && id !== e.id) out.push(id); else problems.push(`${e.id}: "Returns to" could not find "${item}"`);
  });
  delete e.returnsRaw;
  if (out.length) e.returns = out;
});

// Strand order: as listed on the Strands tab; first/last always recalculated from the timeline.
const strandOrder = [];
const noLine = new Set(); // Strands tab, "Line" column: "no" = the thinker's points and waves, with no line drawn
const st = sheets['Strands'];
const lineCol = st ? (st[0] || []).findIndex((h) => String(h || '').trim().toLowerCase() === 'line') : -1;
if (st) st.slice(1).forEach((r) => { const n = clean(r[0]); if (n && !strandOrder.includes(n)) strandOrder.push(String(n));
  if (n && lineCol >= 0 && /^no$/i.test(String(clean(r[lineCol]) || ''))) noLine.add(String(n)); });
entries.forEach((e) => { if (!strandOrder.includes(e.strand)) strandOrder.push(e.strand); });
const strands = strandOrder.filter((n) => entries.some((e) => e.strand === n)).map((name) => {
  const ys = entries.filter((e) => e.strand === name).map((e) => e.year);
  return { name, first: Math.min(...ys), last: Math.max(...ys), ...(noLine.has(name) ? { line: false } : {}) };
});

const notes = [];
const nt = sheets['Notes'];
if (nt) nt.slice(1).forEach((r) => { const item = clean(r[0]), note = clean(r[1]); if (item || note) notes.push({ item, note }); });

// Images on the plate (the editor's own; visitors can't add them): the Images tab. Optional "Link" (a web address)
// and "Link text" (the words shown for it, so a long address isn't shown in full – 23 November 2026). Alt text is required – a row
// without it is refused, not built. The file is the original's name in images/plate/; npm run images makes the
// web copy (site/images/plate/<name>.webp) and records its size.
const images = [];
const im = sheets['Images'];
if (im) {
  const ih = (im[0] || []).map((h) => String(h || '').trim().toLowerCase());
  const ic = (l) => ih.indexOf(l.toLowerCase());
  const I = { year: ic('Year'), strand: ic('Thinker'), height: ic('Height'), file: ic('File'), alt: ic('Alt text'), caption: ic('Caption'), credit: ic('Credit'), links: ic('Links to'), url: ic('Link'), urltext: ic('Link text'), read: ic('Read') >= 0 ? ic('Read') : ic('Read or not') };
  let sizes = {}; try { sizes = JSON.parse(readFileSync(join(root, 'site', 'images', 'plate', 'sizes.json'), 'utf8')); } catch {}
  const strandNames = strands.map((x) => x.name);
  im.slice(1).forEach((r, i) => {
    const row = i + 2, file = clean(r[I.file]);
    /* an image may sit at a day within its year (17 December 2026: Beuys died 23 January 1986 – 1986.06), so its year is not rounded */
    const yv = clean(r[I.year]), year = yv == null ? null : (Number.isFinite(+yv) ? Math.round(+yv * 100) / 100 : asYear(yv));
    if (year == null && !file) return; // blank row or a note
    const alt = clean(r[I.alt]);
    if (!alt) { problems.push(`Images row ${row}: no alt text – not built (alt text is required)`); return; }
    if (year == null) { problems.push(`Images row ${row}: needs a year`); return; }
    /* a row with no file is a book (or other text) of the editor's, placed like an image (17 December 2026): a small black
       book marker that opens the caption, note and link – Sander Verhaegh's Logical Positivism the first */
    if (!file) {
      let bs = clean(r[I.strand]); const bh = clean(r[I.height]);
      if (bs != null) { bs = strands.map((x) => x.name).find((n) => n.toLowerCase() === String(bs).toLowerCase()) || null; }
      if (bs == null && (bh == null || !isFinite(+bh))) { problems.push(`Images row ${row}: a book needs a thinker or a height`); return; }
      /* Read: "no" (or "not yet") beside a book not yet read – an outline book; any other book is read – filled (17 December 2026) */
      const unread = I.read >= 0 && /^(n|no|not yet)$/i.test(String(clean(r[I.read]) || '').trim());
      images.push({ id: 'book-' + String(alt).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/-$/, ''), book: true, ...(unread ? { unread: true } : {}), year, ...(bs ? { strand: bs } : { y: +bh }), alt: String(alt),
        ...(clean(r[I.caption]) ? { caption: String(clean(r[I.caption])) } : {}), ...(clean(r[I.credit]) ? { credit: String(clean(r[I.credit])) } : {}),
        ...(/^https?:\/\/\S+$/i.test(String(clean(r[I.url]) || '')) ? { url: String(clean(r[I.url])), ...(clean(r[I.urltext]) ? { urltext: String(clean(r[I.urltext])) } : {}) } : {}) });
      return;
    }
    const web = String(file).replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9_-]+/g, '-') + (/\.gif$/i.test(String(file)) ? '.gif' : '.webp'); // GIFs stay GIFs (6 December 2026)
    if (!sizes[web]) { problems.push(`Images row ${row}: images/plate/${file} not converted yet – put it in images/plate/ and run npm run images`); return; }
    let strand = clean(r[I.strand]); const height = clean(r[I.height]);
    if (strand != null) { strand = strandNames.find((n) => n.toLowerCase() === String(strand).toLowerCase()) || null; if (!strand) { problems.push(`Images row ${row}: thinker "${clean(r[I.strand])}" not found`); return; } }
    if (strand == null && (height == null || !isFinite(+height))) { problems.push(`Images row ${row}: needs a thinker or a height`); return; }
    const links = [];
    String(clean(r[I.links]) || '').split(/[;,]/).map((x) => x.trim()).filter(Boolean).forEach((item) => {
      let id = byId.has(item) ? item : null; const m = !id && item.match(/^(.+?)\s+(\d{4})$/);
      if (m) { const hit = entries.find((x) => x.strand.toLowerCase().startsWith(m[1].toLowerCase()) && x.year === +m[2]); if (hit) id = hit.id; }
      if (id) links.push(id); else problems.push(`Images row ${row}: "Links to" could not find "${item}"`);
    });
    images.push({ id: 'img-' + web.replace(/\.(webp|gif)$/, ''), ...(sizes[web].still ? { still: 'images/plate/' + sizes[web].still } : {}), year, ...(strand ? { strand } : { y: +height }), src: 'images/plate/' + web, ...(sizes[web].cover ? { cover: 'images/plate/' + sizes[web].cover } : {}), w: sizes[web].w, h: sizes[web].h,
      alt: String(alt), ...(clean(r[I.caption]) ? { caption: String(clean(r[I.caption])) } : {}), ...(clean(r[I.credit]) ? { credit: String(clean(r[I.credit])) } : {}), ...(links.length ? { links } : {}),
      ...(/^https?:\/\/\S+$/i.test(String(clean(r[I.url]) || '')) ? { url: String(clean(r[I.url])), ...(clean(r[I.urltext]) ? { urltext: String(clean(r[I.urltext])) } : {}) } : {}) });
  });
}

const out = {
  source: xlsxName,
  generated: new Date().toISOString(),
  entries, strands, notes, images,
};
const json = JSON.stringify(out, null, 1) + '\n';
writeFileSync(join(dataDir, 'timeline.json'), json);
mkdirSync(join(root, 'site'), { recursive: true });
writeFileSync(join(root, 'site', 'timeline.json'), json);

console.log(`timeline: ${entries.length} entries, ${strands.length} strands (${strands.map((s) => s.name).join(', ')}), ${notes.length} notes`);
console.log(`images on the plate: ${images.map((x) => x.id).join(', ') || 'none'}`);
console.log(`provisional (flagged in notes): ${entries.filter((e) => e.provisional).map((e) => e.id).join(', ') || 'none'}`);
if (problems.length) { console.warn('Skipped rows:\n  ' + problems.join('\n  ')); }
