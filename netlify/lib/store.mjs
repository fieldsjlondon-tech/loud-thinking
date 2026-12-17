// Shared server code: storage, ownership, admin check, rate limiting, validation.
import { getStore } from '@netlify/blobs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import timeline from '../../data/timeline.json';

// All data is kept in the EU (Frankfurt). Netlify's default would be us-east-2 (Ohio).
// The region must be given on every call, or Blobs reads from the default region.
export const BLOBS_REGION = 'eu-central-1';
const open = (name) => getStore({ name, consistency: 'strong', region: BLOBS_REGION });
export const records = () => open('records');
export const limits = () => open('limits');
export const meta = () => open('meta');

/* ---------- limits ---------- */
export const LIM = {
  author: 60, reading: 400, note: 400, title: 300, entryNote: 600, eng: 40, reply: 1000, history: 30,
  points: 3000, body: 200_000,
  writesPer10Min: 40, writesPerEpoch: 400, adminFailsPerEpoch: 10,
};
export const EPOCH_MS = 12 * 3600 * 1000; // rate-limit salts and counters rotate every 12 h and are deleted within 24 h

export const KINDS = { mark: 'mark', entry: 'entry', query: 'query', reply: 'reply' };
export const STRANDS = timeline.strands.map((s) => s.name);
export const TYPES = ['Text', 'Event', 'Birth', 'Death'];
export const PENS = ['vermilion', 'blue', 'magenta', 'teal'];
export const X0 = 1874, X1 = 2031, H = 64, YEAR_END = 2026;
// Spreadsheet entries flagged provisional (see its Notes tab); the admin can accept their dates.
export const SHEET_PROVISIONAL = new Set(timeline.entries.filter((e) => e.provisional).map((e) => e.id));

/* ---------- responses ---------- */
export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });
}
export const fail = (status, error) => json({ ok: false, error }, status);

/* ---------- hashing ---------- */
export const sha256 = (s) => createHash('sha256').update(String(s)).digest('hex');
export const newId = (prefix) => prefix + Date.now().toString(36) + randomBytes(5).toString('hex');

export function ownerHashOf(req) {
  const t = req.headers.get('x-owner-token') || '';
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(t)) return null;
  return sha256('owner:' + t);
}

export function isAdmin(req) {
  const want = process.env.ADMIN_PASSPHRASE || '';
  const got = req.headers.get('x-admin-pass') || '';
  if (!want || !got) return false;
  const a = createHash('sha256').update(want).digest();
  const b = createHash('sha256').update(got).digest();
  return timingSafeEqual(a, b);
}

/* ---------- rate limiting (salted IP hash, salt rotates every 12 h, all deleted within 24 h) ---------- */
const epochOf = (t = Date.now()) => Math.floor(t / EPOCH_MS);

async function saltFor(epoch) {
  const s = limits();
  const key = `salt/${epoch}`;
  const got = await s.get(key, { type: 'json' });
  if (got && got.salt) return got.salt;
  const salt = randomBytes(32).toString('hex');
  await s.setJSON(key, { salt, created: Date.now() }, { onlyIfNew: true });
  const again = await s.get(key, { type: 'json' });
  return (again && again.salt) || salt;
}

export async function visitorKey(context) {
  const ip = (context && context.ip) || 'unknown';
  const epoch = epochOf();
  const salt = await saltFor(epoch);
  return { epoch, hash: sha256(salt + '|' + ip) };
}

// Returns null if allowed, or a message if the visitor is over the limit.
export async function checkRate(context, bucket = 'w') {
  const { epoch, hash } = await visitorKey(context);
  const s = limits();
  const key = `count/${epoch}/${bucket}/${hash}`;
  const now = Date.now();
  const rec = (await s.get(key, { type: 'json' })) || { t: [] };
  const recent = rec.t.filter((x) => now - x < 10 * 60 * 1000);
  const maxEpoch = bucket === 'admin' ? LIM.adminFailsPerEpoch : LIM.writesPerEpoch;
  if (bucket === 'w' && recent.length >= LIM.writesPer10Min) return 'Too many saves in a short time – please wait a few minutes.';
  if ((rec.n || 0) >= maxEpoch) return bucket === 'admin' ? 'Too many attempts – try again later.' : 'Too many saves today – please try again later.';
  return { key, rec: { t: [...recent, now].slice(-LIM.writesPer10Min), n: (rec.n || 0) + 1 } };
}
export async function countRate(ticket) {
  if (ticket && ticket.key) await limits().setJSON(ticket.key, ticket.rec);
}

// Delete salts and counters from earlier epochs. Run hourly by the scheduled function.
export async function purgeLimits() {
  const s = limits();
  const current = epochOf();
  const { blobs } = await s.list();
  let n = 0;
  for (const b of blobs) {
    const m = b.key.match(/^(?:salt|count)\/(\d+)/);
    if (!m || +m[1] < current) { await s.delete(b.key); n++; }
  }
  return n;
}

/* ---------- reading records (list + cached snapshot, self-healing) ---------- */
// Each record is its own blob ("mark/<id>", "entry/<id>"), so saves never overwrite each other.
// A snapshot blob caches their contents; every read compares it with the live list of etags
// and refetches only what changed, so a stale snapshot can never hide a record.
const SNAP = 'snapshot';

export async function allRecords() {
  const s = records();
  const m = meta();
  const [listed, snap] = await Promise.all([s.list(), m.get(SNAP, { type: 'json' })]);
  const cache = (snap && snap.v === 1 && snap.items) || {};
  const items = {};
  let changed = !snap;
  const toFetch = [];
  for (const b of listed.blobs) {
    if (!/^(mark|entry|query|reply)\//.test(b.key)) continue;
    const c = cache[b.key];
    if (c && c.etag === b.etag) items[b.key] = c;
    else toFetch.push(b);
  }
  const live = new Set(listed.blobs.map((b) => b.key));
  if (Object.keys(cache).some((k) => !live.has(k))) changed = true; // a record was erased
  if (toFetch.length) {
    changed = true;
    const got = await Promise.all(toFetch.map((b) => s.getWithMetadata(b.key, { type: 'json' })));
    got.forEach((g, i) => { if (g && g.data) items[toFetch[i].key] = { etag: g.etag, rec: g.data }; });
  }
  if (changed) await m.setJSON(SNAP, { v: 1, at: Date.now(), items });
  return Object.values(items).map((x) => x.rec);
}

export async function getRecord(kind, id) {
  return records().getWithMetadata(`${kind}/${id}`, { type: 'json' });
}

// What the public may see of a record.
export function publicView(rec, ownerHash) {
  const base = { id: rec.id, kind: rec.kind, updated: rec.updated };
  if (rec.hidden) return { ...base, hidden: true };
  if (rec.deleted) {
    return { ...base, deleted: true };
  }
  return {
    ...base, created: rec.created, author: rec.author, deleted: false, hidden: false,
    data: rec.data, mine: !!(ownerHash && rec.ownerHash === ownerHash),
  };
}

/* ---------- validation ---------- */
const str = (v, max) => (typeof v === 'string' ? v : v == null ? '' : String(v)).replace(/\u0000/g, '').trim().slice(0, max);
const nodeId = (v) => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(v) ? v : null);
const year = (v) => { const n = Number(v); return Number.isInteger(n) && n >= X0 && n <= YEAR_END ? n : null; };

export function validId(id) { return typeof id === 'string' && /^[A-Za-z0-9_-]{4,64}$/.test(id); }

export function cleanAuthor(v) {
  const a = str(v, LIM.author);
  return a || null;
}

export function cleanMark(d) {
  if (!d || typeof d !== 'object') return { error: 'Missing mark data.' };
  const isNote = d.form === 'note', isWonder = d.form === 'wonder';
  // A connection between any two things – dots, marks, notes, washes, images, on the plate or the writing (23 November
  // 2026): only the two ids, optional words each way and the arrows; the things themselves are not touched.
  if (d.form === 'link') {
    const from = nodeId(d.from), to = nodeId(d.to);
    if (!from || !to || from === to) return { error: 'A connection joins two different things.' };
    if (d.fwd && String(d.fwd).length > LIM.reading + 20) return { error: `Readings are limited to ${LIM.reading} characters.` };
    if (d.back && String(d.back).length > LIM.reading + 20) return { error: `Readings are limited to ${LIM.reading} characters.` };
    return { value: { form: 'link', pts: [], arrows: ['both', 'end', 'none'].includes(d.arrows) ? d.arrows : 'both', fwd: str(d.fwd, LIM.reading), back: str(d.back, LIM.reading), note: '', from, to, cut: null } };
  }
  if (d.surface === 'text') return cleanTextMark(d, isNote, isWonder);
  if (isWonder && d.free) {
    // A free wondering mark (6 December 2026): a broad pale brush anywhere on the plate, points like a line's; no ripples.
    if (!Array.isArray(d.pts) || d.pts.length < 2) return { error: 'A wondering mark needs at least two points.' };
    if (d.pts.length > LIM.points) return { error: 'This mark is too long to save.' };
    const wpts = [];
    for (const p of d.pts) { const x = Number(p && p[0]), y = Number(p && p[1]); if (!Number.isFinite(x) || !Number.isFinite(y) || x < X0 - 50 || x > X1 + 50 || y < -50 || y > H + 50 + 9 * 8) return { error: 'Point outside the figure.' }; wpts.push([Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]); }
    return { value: { form: 'wonder', free: true, strand: null, pts: wpts, arrows: 'none', fwd: '', back: '', note: str(d.note, LIM.note), from: null, to: null, cut: d.cut && typeof d.cut === 'object' ? JSON.parse(JSON.stringify(d.cut).slice(0, 2000)) : null } };
  }
  if (isWonder) {
    // A wondering mark: a wash over a span of years on one strand. No ripples, no note required.
    if (!STRANDS.includes(d.strand)) return { error: 'A wondering mark lies along one of the seven strands.' };
    const a = Number(d.pts && d.pts[0] && d.pts[0][0]), b = Number(d.pts && d.pts[1] && d.pts[1][0]);
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.min(a, b) < X0 || Math.max(a, b) > X1) return { error: 'A wondering mark must span years inside the figure.' };
    const lo = Math.round(Math.min(a, b) * 100) / 100, hi = Math.round(Math.max(a, b) * 100) / 100;
    return { value: { form: 'wonder', strand: d.strand, pts: [[lo, 0], [hi, 0]], arrows: 'none', fwd: '', back: '', note: str(d.note, LIM.note), from: null, to: null, cut: d.cut && typeof d.cut === 'object' ? JSON.parse(JSON.stringify(d.cut).slice(0, 2000)) : null } };
  }
  if (!Array.isArray(d.pts) || (isNote ? d.pts.length !== 1 : d.pts.length < 2)) return { error: isNote ? 'A note is placed at one point.' : 'A mark needs at least two points.' };
  if (d.pts.length > LIM.points) return { error: 'This mark is too long to save.' };
  const pts = [];
  for (const p of d.pts) {
    if (!Array.isArray(p)) return { error: 'Bad point.' };
    const x = Number(p[0]), y = Number(p[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < X0 - 50 || x > X1 + 50 || y < -50 || y > H + 50 + 9 * 8) /* room for lanes of added strands */ return { error: 'Point outside the figure.' };
    pts.push([Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]);
  }
  const fwd = str(d.fwd, LIM.reading), back = str(d.back, LIM.reading), note = str(d.note, LIM.note);
  if (d.fwd && String(d.fwd).length > LIM.reading + 20) return { error: `Readings are limited to ${LIM.reading} characters.` };
  if (d.back && String(d.back).length > LIM.reading + 20) return { error: `Readings are limited to ${LIM.reading} characters.` };
  if (isNote && !note) return { error: 'A note needs some text.' };
  // a note may belong to one dot (placed on or beside it, or moved onto it) – 20 November 2026
  if (isNote) return { value: { form: 'note', pts, arrows: 'none', fwd: '', back: '', note, from: nodeId(d.from), to: null, cut: d.cut && typeof d.cut === 'object' ? JSON.parse(JSON.stringify(d.cut).slice(0, 2000)) : null } };
  return {
    value: {
      form: 'line',
      pts,
      arrows: ['both', 'end', 'none'].includes(d.arrows) ? d.arrows : 'both',
      fwd, back, note,
      from: nodeId(d.from), to: nodeId(d.to),
      cut: d.cut && typeof d.cut === 'object' ? JSON.parse(JSON.stringify(d.cut).slice(0, 2000)) : null,
    },
  };
}

// A mark on the writing beneath the plate (the artist's statement, set as a fixed page): points are in the page's own
// units – TEXT_W wide, about TEXT_H deep – and it joins no entry, sends out no ripples and belongs to no cut.
// Marks made on a phone carry page: 'phone' – the phone's page is narrower (400 units) with its own line breaks.
// A line is freehand; a wondering mark is a wash over a block of lines [[x0,y0],[x1,y1]]; a note sits at one point.
const TEXT_W = 600, TEXT_H = 4000;
function cleanTextMark(d, isNote, isWonder) {
  if (!Array.isArray(d.pts) || (isNote ? d.pts.length !== 1 : isWonder ? d.pts.length !== 2 : d.pts.length < 2)) return { error: isNote ? 'A note is placed at one point.' : 'A mark needs at least two points.' };
  if (d.pts.length > LIM.points) return { error: 'This mark is too long to save.' };
  const pts = [];
  for (const p of d.pts) {
    if (!Array.isArray(p)) return { error: 'Bad point.' };
    const x = Number(p[0]), y = Number(p[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < -60 || x > TEXT_W + 60 || y < -60 || y > TEXT_H) return { error: 'Point outside the writing.' };
    pts.push([Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
  }
  const note = str(d.note, LIM.note);
  if (isNote && !note) return { error: 'A note needs some text.' };
  const form = isNote ? 'note' : isWonder ? 'wonder' : 'line';
  return { value: { surface: 'text', ...(d.page === 'phone' ? { page: 'phone' } : {}), form, pts, arrows: form === 'line' && ['both', 'end', 'none'].includes(d.arrows) ? d.arrows : 'none', fwd: '', back: '', note, from: null, to: null, cut: null } };
}

export function cleanEntry(d) {
  if (!d || typeof d !== 'object') return { error: 'Missing entry data.' };
  const y = year(d.year);
  if (y == null) return { error: `Year must be a whole year between ${X0} and ${YEAR_END}.` };
  const end = d.end == null || d.end === '' ? null : year(d.end);
  if (d.end != null && d.end !== '' && (end == null || end < y)) return { error: `End year must be a whole year from the start year to ${YEAR_END}.` };
  if (!STRANDS.includes(d.strand)) return { error: 'Choose one of the existing strands.' };
  if (!TYPES.includes(d.type)) return { error: 'Choose a type: Text, Event, Birth or Death.' };
  const title = str(d.title, LIM.title);
  if (!title) return { error: 'An entry needs a title.' };
  const eng = str(d.eng, LIM.eng);
  return {
    value: {
      year: y, end, strand: d.strand, type: d.type, title,
      orig: str(d.orig, LIM.title) || null, eng: eng || null, note: str(d.note, LIM.entryNote) || null,
      provisional: true, accepted: null,
    },
  };
}

// A query either suggests a dot on a strand – one of the seven, or a suggested strand the editor has added – or,
// with no strand, suggests a new strand (never a dot). Dot queries are numbered Q1, Q2…; strand suggestions S1, S2….
// Their number, status and correction history are kept by the server, never taken from the visitor.
export const QTYPES = ['Text', 'Event', 'Other'];
export function cleanQuery(d, extra = []) {
  if (!d || typeof d !== 'object') return { error: 'Missing query.' };
  const strand = d.strand == null || d.strand === '' ? null : d.strand;
  if (strand != null && !STRANDS.includes(strand) && !extra.includes(strand)) return { error: 'Choose one of the strands on the figure, or suggest a new strand in the box below the queries list.' };
  const title = str(d.title, LIM.title);
  if (!strand) { // a suggestion for a new strand
    if (!title) return { error: 'Give the new strand a name.' };
    const taken = STRANDS.concat(extra).some((n) => n.toLowerCase() === title.toLowerCase());
    if (taken) return { error: 'There is already a strand with that name.' };
    return { value: { strand: null, year: null, type: null, approx: false, title, orig: null, eng: null, note: str(d.note, LIM.entryNote) || null } };
  }
  const y = year(d.year);
  if (y == null) return { error: `Give a year between ${X0} and ${YEAR_END} – an approximate one is fine.` };
  if (!title) return { error: 'Say what it is.' };
  const type = QTYPES.includes(d.type) ? d.type : 'Other';
  return { value: { strand, year: y, type, approx: !!d.approx, title,
    orig: type === 'Text' ? (str(d.orig, LIM.title) || null) : null, eng: type === 'Text' ? (str(d.eng, LIM.eng) || null) : null,
    note: str(d.note, LIM.entryNote) || null } };
}
export function cleanReply(d) {
  if (!d || typeof d !== 'object') return { error: 'Missing reply.' };
  if (!validId(d.query)) return { error: 'Which query is this a reply to?' };
  const action = ['add', 'leave-open', 'withdraw'].includes(d.action) ? d.action : null;
  const text = str(d.text, LIM.reply);
  if (!text && !action) return { error: 'Write a reply first.' };
  return { value: { query: d.query, text, action } };
}
// Numbers: Q1, Q2… for dot queries and S1, S2… for strand suggestions, each given in order of arrival and never
// reused, even after an erasure (until the editor renumbers them).
export async function nextNumber(series = 'query') {
  const m = meta(), key = series === 'strand' ? 'counter/strand' : 'counter/query';
  for (let i = 0; i < 8; i++) {
    const got = await m.getWithMetadata(key, { type: 'json' });
    if (!got || !got.data) { const r = await m.setJSON(key, { n: 1 }, { onlyIfNew: true }); if (!r || r.modified !== false) return 1; continue; }
    const n = (got.data.n || 0) + 1;
    const r = await m.setJSON(key, { n }, { onlyIfMatch: got.etag });
    if (!r || r.modified !== false) return n;
  }
  throw new Error('counter busy');
}
// The names of suggested strands the editor has added: dots may then be suggested on them.
export function acceptedStrands(all) {
  return all.filter((r) => r.kind === 'query' && !r.deleted && !r.hidden && r.data && !r.data.strand && r.data.status === 'added')
    .sort((a, b) => (a.data.n || 0) - (b.data.n || 0)).map((r) => r.data.title);
}

/* ---------- decisions log (hide / unhide / erase / accept / unaccept) ---------- */
// Acceptance and hiding decisions are public (the figure's "Cuts" record lists them, without content).
// Erasures are logged for the admin only.
const PUBLIC_ACTIONS = ['hide', 'unhide', 'accept', 'unaccept', 'add', 'leave-open', 'withdraw', 'renumber'];
const PUB = 'public';
export async function logDecision(action, target, by) {
  const at = new Date().toISOString();
  const id = newId('d');
  const d = { id, action, target: { kind: target.kind, id: target.id }, by: str(by, LIM.author) || 'Admin', at };
  await meta().setJSON(`decision/${id}`, d);
  if (PUBLIC_ACTIONS.includes(action)) await updatePublic((p) => { p.decisions.unshift(d); p.decisions = p.decisions.slice(0, 2000); });
}
// One small blob with what every visitor needs besides the records: accepted spreadsheet dates and public decisions.
export async function readPublic() {
  const m = meta();
  const got = await m.get(PUB, { type: 'json' });
  if (got) return got;
  const all = await listDecisions();
  const p = { v: 1, accepted: {}, decisions: all.filter((d) => PUBLIC_ACTIONS.includes(d.action)) };
  await m.setJSON(PUB, p, { onlyIfNew: true });
  return (await m.get(PUB, { type: 'json' })) || p;
}
export async function updatePublic(fn) {
  await readPublic();
  const m = meta();
  for (let i = 0; i < 6; i++) {
    const got = await m.getWithMetadata(PUB, { type: 'json' });
    const p = got.data;
    fn(p);
    const res = await m.setJSON(PUB, p, { onlyIfMatch: got.etag });
    if (!res || res.modified !== false) return p;
  }
  throw new Error('public record busy');
}
export async function listDecisions() {
  const m = meta();
  const { blobs } = await m.list({ prefix: 'decision/' });
  const got = await Promise.all(blobs.map((b) => m.get(b.key, { type: 'json' })));
  return got.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1));
}

export async function readBody(req, max = LIM.body) {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > max) return { error: 'Request too large.' };
  let text;
  try { text = await req.text(); } catch { return { error: 'Could not read request.' }; }
  if (text.length > max) return { error: 'Request too large.' };
  try { return { value: JSON.parse(text || '{}') }; } catch { return { error: 'Request is not valid JSON.' }; }
}
