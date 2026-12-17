// Exports every live mark as its own PNG, for the editor's records: the mark in the hand's red on a faint outline of
// where it sits (the plate's lanes and years, or the statement page), with its words, author and date beneath.
// Reads the public list of marks from the live site (the same one the page reads – hidden and erased marks are not in
// it) and writes to exports/marks/, which is never committed or deployed.
// Run:  npm run export-marks            (or: node scripts/export-marks.mjs http://localhost:8888 for the local store)
//       npm run export-marks:bare       – the red marks alone: no plate, no statement, no words; cropped to each
//                                         mark, on a transparent ground, into exports/marks-only/
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BARE = process.argv.includes('--bare');
const base = (process.argv.slice(2).find((a) => !a.startsWith('--')) || 'https://interference-figure.netlify.app').replace(/\/$/, '');
const out = join(root, 'exports', BARE ? 'marks-only' : 'marks');
const data = JSON.parse(readFileSync(join(root, 'site', 'timeline.json'), 'utf8'));
const HAND = '#7A1F1F', SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wrap = (t, n) => { const lines = []; String(t || '').split(/\n/).forEach((para) => { let cur = ''; para.split(/\s+/).forEach((w) => { if (cur && (cur + ' ' + w).length > n) { lines.push(cur); cur = w; } else cur = (cur ? cur + ' ' : '') + w; }); lines.push(cur); }); return lines; };
const dateWords = (t) => { const d = new Date(typeof t === 'number' ? t : Date.parse(t)); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
const dayKey = (t) => { const d = new Date(typeof t === 'number' ? t : Date.parse(t)); return isNaN(d) ? 'undated' : d.toISOString().slice(0, 10); };

// ---- the plate's outline: lanes 9 units apart (5 = the top lane), years 1874–2031
const X0 = 1874, X1 = 2031, K = 9, PL = 130, PT = 24;
const strands = data.strands.map((s, i) => ({ name: s.name, lane: 5 + i * 9 }));
const H = 10 + 9 * (strands.length - 1);
const PW = (X1 - X0) * K, PH = H * K;
const px = (x) => PL + (x - X0) * K, py = (y) => PT + y * K;
const byId = Object.fromEntries(data.entries.map((e) => [e.id, e]));
function plateOutline() {
  let o = `<rect x="${PL}" y="${PT}" width="${PW}" height="${PH}" fill="none" stroke="#bbb" stroke-width="1"/>`;
  strands.forEach((s) => { o += `<line x1="${PL}" y1="${py(s.lane)}" x2="${PL + PW}" y2="${py(s.lane)}" stroke="#ddd" stroke-width="1"/><text x="${PL - 8}" y="${py(s.lane) + 4}" text-anchor="end" font-family="${SANS}" font-size="12" fill="#999">${esc(s.name)}</text>`; });
  for (let y = 1880; y <= 2030; y += 10) o += `<line x1="${px(y)}" y1="${PT + PH}" x2="${px(y)}" y2="${PT + PH + 5}" stroke="#bbb"/><text x="${px(y)}" y="${PT + PH + 18}" text-anchor="middle" font-family="${SANS}" font-size="11" fill="#999">${y}</text>`;
  data.entries.forEach((e) => { const s = strands.find((x) => x.name === e.strand); if (s) o += `<circle cx="${px(e.year)}" cy="${py(s.lane)}" r="2.5" fill="#ccc"/>`; });
  return { svg: o, w: PL + PW + 20, h: PT + PH + 30 };
}

// ---- the statement page's outline, from the page's own text (desktop: 600 wide, 94 characters a line, 20 px lines;
//      phone: 400 wide, 50 characters, 24 px lines) – close enough to show which words a mark sits on
function pageOutline(phone) {
  const html = readFileSync(join(root, 'site', 'index.html'), 'utf8');
  const st = html.slice(html.indexOf('<div class="statement" id="statement">'), html.indexOf('</div>', html.indexOf('<div class="statement" id="statement">')));
  const paras = [...st.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)].map((m) => ({ sign: /signoff/.test(m[1]), t: m[2].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim() }));
  const W = phone ? 400 : 600, CH = phone ? 50 : 94, LH = phone ? 24 : 20, GAP = phone ? 16 : 11, FS = phone ? 16 : 12.5, OX = 30, OY = 24;
  let y = 0, o = '';
  paras.forEach((p) => { (p.sign ? [p.t] : wrap(p.t, CH)).forEach((ln) => { o += `<text x="${OX + (p.sign ? W : 0)}" y="${OY + y + LH * 0.72}"${p.sign ? ' text-anchor="end"' : ''} font-family="${SANS}" font-size="${FS}" fill="#aaa">${esc(ln)}</text>`; y += LH; }); y += GAP; });
  return { svg: o, w: W + 2 * OX, h: OY + y + 10, map: (q) => [OX + q[0], OY + q[1]] };
}

function markSVG(d, map, laneY) {
  const pts = (d.pts || []).map(map);
  if (d.form === 'note') { const [x, y] = pts[0] || [0, 0]; return `<path d="M${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}L${x - 8} ${y}Z" fill="#fff" stroke="${HAND}" stroke-width="2"/><path d="M${x - 3.5} ${y - 1.7}H${x + 3.5}M${x - 3.5} ${y + 1.7}H${x + 3.5}" stroke="${HAND}" stroke-width="1.2"/>`; }
  if (d.form === 'wonder') {
    if (laneY != null) { const a = map([d.pts[0][0], laneY]), b = map([d.pts[1][0], laneY]); return `<rect x="${Math.min(a[0], b[0])}" y="${a[1] - 7}" width="${Math.max(2, Math.abs(b[0] - a[0]))}" height="14" fill="${HAND}" fill-opacity="0.3"/>`; }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return `<rect x="${Math.min(...xs)}" y="${Math.min(...ys) - 7}" width="${Math.max(2, Math.max(...xs) - Math.min(...xs))}" height="${Math.max(14, Math.max(...ys) - Math.min(...ys) + 14)}" fill="${HAND}" fill-opacity="0.3"/>`;
  }
  if (pts.length < 2) return '';
  return `<path d="M${pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}" fill="none" stroke="${HAND}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const res = await fetch(base + '/api/records', { cache: 'no-store' });
if (!res.ok) { console.error('Could not read the marks from ' + base + ' (' + res.status + ')'); process.exit(1); }
const marks = ((await res.json()).records || []).filter((r) => r.kind === 'mark' && !r.deleted && !r.hidden && r.data && Array.isArray(r.data.pts) && r.data.pts.length); // connections (no points) are not pictures
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
let n = 0;
for (const r of marks.sort((a, b) => String(a.created).localeCompare(String(b.created)))) {
  const d = r.data, onText = d.surface === 'text';
  const ctx = onText ? pageOutline(d.page === 'phone') : plateOutline();
  const map = onText ? ctx.map : (q) => [px(q[0]), py(q[1])];
  const laneY = !onText && d.form === 'wonder' && !d.free ? (strands.find((s) => s.name === d.strand) || {}).lane : null; // a free wash draws as its own path
  const words = [];
  const kind = d.form === 'note' ? 'Note' : d.form === 'wonder' ? 'Wondering mark' : 'Mark';
  words.push({ t: `${kind}${onText ? ' on the writing' : ''} · ${r.author || 'Anonymous'} · ${dateWords(r.created)}`, b: true });
  const f = d.from && byId[d.from], t = d.to && byId[d.to];
  if (d.form === 'note' && f) words.push({ t: `On ${f.strand} ${f.year}` });
  else if (f || t) words.push({ t: (f ? `${f.strand} ${f.year}` : 'Start') + ' → ' + (t ? `${t.strand} ${t.year}` : 'End') });
  if (d.note) wrap(d.note, 110).forEach((l) => words.push({ t: l }));
  if (d.fwd) wrap('→ ' + d.fwd, 110).forEach((l) => words.push({ t: l }));
  if (d.back) wrap('← ' + d.back, 110).forEach((l) => words.push({ t: l }));
  if (BARE) { /* the mark alone: cropped to its own extent (plus a margin), transparent around it */
    const body = markSVG(d, map, laneY);
    const nums = [...body.matchAll(/-?\d+(?:\.\d+)?/g)].map(Number);
    let xs = [], ys = [];
    const P = (d.pts || []).map(map); P.forEach((p) => { xs.push(p[0]); ys.push(p[1]); });
    if (laneY != null) { const a = map([d.pts[0][0], laneY]), b = map([d.pts[1][0], laneY]); xs.push(a[0], b[0]); ys.push(a[1] - 7, a[1] + 7); }
    if (!xs.length) continue;
    const m = 14, x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m, w = Math.max(...xs) - Math.min(...xs) + 2 * m, h = Math.max(...ys) - Math.min(...ys) + 2 * m;
    const bare = `<svg xmlns="http://www.w3.org/2000/svg" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}">${body}</svg>`;
    const nm = `${dayKey(r.created)}_${String(r.author || 'Anonymous').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'Anonymous'}_${(onText ? 'writing-' : '') + (d.form || 'line')}_${r.id}.png`;
    await sharp(Buffer.from(bare), { density: 288 }).png().toFile(join(out, nm)); n++; continue;
  }
  const W = Math.max(ctx.w, 760), TH = 20 + words.length * 19 + 14, Ht = ctx.h + TH;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="#fff"/>${ctx.svg}${markSVG(d, map, laneY)}`;
  words.forEach((w, i) => { svg += `<text x="30" y="${ctx.h + 26 + i * 19}" font-family="${SANS}" font-size="${w.b ? 13 : 14}"${w.b ? ' font-weight="600"' : ''} fill="${w.b ? '#000' : '#222'}">${esc(w.t)}</text>`; });
  svg += '</svg>';
  const name = `${dayKey(r.created)}_${String(r.author || 'Anonymous').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'Anonymous'}_${(onText ? 'writing-' : '') + (d.form || 'line')}_${r.id}.png`;
  await sharp(Buffer.from(svg), { density: 144 }).png().toFile(join(out, name));
  n++;
}
writeFileSync(join(out, 'README.txt'), `Exported ${new Date().toISOString()} from ${base}: ${n} marks, one PNG each (${BARE ? 'the red marks alone, cropped to each mark, on a transparent ground' : 'plate marks on a faint outline of the plate; marks on the writing on a faint copy of the statement page'}). Hidden and erased marks are not included. Not committed or deployed.\n`);
console.log(`exported ${n} marks → exports/${BARE ? 'marks-only' : 'marks'}/`);
