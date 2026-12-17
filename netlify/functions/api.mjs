// One function for the whole API, so there is a single cold start and one place for the rules.
//
//   GET    /api/records                    list everything the public may see
//   POST   /api/records                    create a mark, entry, query or reply   {kind, id?, author, data, hp}
//                                           a reply may carry an action (admin: add / leave-open / withdraw; the proposer: withdraw)
//   PUT    /api/records/:kind/:id          update own record (admin: any)  {author?, data?, deleted?}
//   DELETE /api/records/:kind/:id          soft-delete own record (admin: any)
//
//   POST   /api/admin/check                check the passphrase
//   GET    /api/admin/overview             everything, plus contributions since the last visit
//   POST   /api/admin/hide                 {kind, id, hidden, by}   hide or unhide; logged
//   POST   /api/admin/erase                {kind, id, by}           remove completely; logged
//   POST   /api/admin/accept               {kind: 'entry'|'sheet', id, accepted, by}   accept a provisional date; logged
//   POST   /api/admin/import               {records: [...]}         merge by id
import {
  json, fail, records, meta, ownerHashOf, isAdmin, checkRate, countRate,
  allRecords, getRecord, publicView, cleanMark, cleanEntry, cleanQuery, cleanReply, nextNumber, acceptedStrands, cleanAuthor, validId, newId, LIM,
  logDecision, listDecisions, readBody, KINDS, readPublic, updatePublic, SHEET_PROVISIONAL,
} from '../lib/store.mjs';

export const config = { path: ['/api/*'] };

const nowIso = () => new Date().toISOString();
const CLEAN = { mark: cleanMark, entry: cleanEntry, query: cleanQuery, reply: cleanReply };
const STATUS = { add: 'added', 'leave-open': 'open', withdraw: 'withdrawn' };

// Applies a reply's action to its query and logs the decision publicly. Nothing is rejected silently:
// the reply carrying the action stays in the thread.
async function decideQuery(got, action, by, at, owner) {
  for (let i = 0; i < 4; i++) {
    const rec = got.data;
    const next = { ...rec, updated: at, data: { ...rec.data, status: STATUS[action], decided: { action, by, at } } };
    const res = await records().setJSON(`query/${rec.id}`, next, { onlyIfMatch: got.etag });
    if (!res || res.modified !== false) {
      await logDecision(action, { kind: 'query', id: rec.id }, by);
      return next;
    }
    got = await getRecord('query', rec.id);
    if (!got || !got.data) return null;
  }
  return null;
}

export default async (req, context) => {
  const url = new URL(req.url);
  // After a 403/404, Netlify's local dev proxy re-requests the path with ".html", ".htm",
  // "/index.html" and "/index.htm" added (imitating static pages). Ids never contain a dot,
  // so strip those suffixes and give every retry the same answer.
  const parts = url.pathname.replace(/^\/api\/?/, '').replace(/(\/index)?\.html?$/, '').split('/').filter(Boolean);
  try {
    if (parts[0] === 'records') return await recordsRoute(req, context, parts.slice(1));
    if (parts[0] === 'admin') return await adminRoute(req, context, parts.slice(1));
    if (parts[0] === 'count' && req.method === 'POST') return await countRoute(req);
    return fail(404, 'Not found.');
  } catch (err) {
    console.error('api error', err && err.message);
    return fail(500, 'The server could not complete this. Nothing was changed.');
  }
};

/* ---------- counting: three daily totals, nothing else ----------
   page opens, visits in which a mark was made, visits in which "More tools…" was opened.
   No identifiers, no IP address, no time beyond the date; never shown to visitors. */
const COUNTS = { open: 'opens', mark: 'marked', more: 'moreTools' };
async function countRoute(req) {
  const body = await readBody(req, 200);
  const field = !body.error && COUNTS[body.value && body.value.e];
  if (!field) return json({ ok: false }, 400);
  const key = `count/${nowIso().slice(0, 10)}`, m = meta();
  for (let i = 0; i < 6; i++) {
    const got = await m.getWithMetadata(key, { type: 'json' });
    const cur = (got && got.data) || { opens: 0, marked: 0, moreTools: 0 };
    cur[field] = (cur[field] || 0) + 1;
    const res = got && got.data ? await m.setJSON(key, cur, { onlyIfMatch: got.etag }) : await m.setJSON(key, cur, { onlyIfNew: true });
    if (!res || res.modified !== false) return json({ ok: true });
  }
  return json({ ok: false }, 503);
}
async function readCounts() {
  const m = meta(); const { blobs } = await m.list({ prefix: 'count/' });
  const rows = await Promise.all(blobs.map(async (b) => ({ date: b.key.slice(6), ...((await m.get(b.key, { type: 'json' })) || {}) })));
  return rows.sort((a, b) => (a.date < b.date ? 1 : -1));
}

/* ---------- public ---------- */
async function recordsRoute(req, context, rest) {
  const owner = ownerHashOf(req);
  const admin = isAdmin(req);

  if (req.method === 'GET' && rest.length === 0) {
    const [all, pub] = await Promise.all([allRecords(), readPublic()]);
    return json({ ok: true, now: nowIso(), records: all.map((r) => publicView(r, owner)), accepted: pub.accepted || {}, decisions: pub.decisions || [] });
  }

  if (req.method === 'POST' && rest.length === 0) {
    const body = await readBody(req);
    if (body.error) return fail(400, body.error);
    const b = body.value;
    if (b.hp) return json({ ok: true, ignored: true }, 202); // honeypot filled: quietly drop
    if (!owner && !admin) return fail(400, 'This browser has no ownership token, so the record could not be saved.');
    const kind = KINDS[b.kind];
    if (!kind) return fail(400, 'Unknown record kind.');
    // a dot may be suggested on a suggested strand once the editor has added it
    const extra = kind === 'query' ? acceptedStrands(await allRecords()) : [];
    const clean = kind === 'query' ? cleanQuery(b.data, extra) : CLEAN[kind](b.data);
    if (clean.error) return fail(400, clean.error);
    // a name is always optional: a blank one is saved as "Anonymous"
    const author = cleanAuthor(b.author) || 'Anonymous';
    if (b.id != null && !validId(b.id)) return fail(400, 'Bad id.');

    // a reply goes into an existing query's thread: only its proposer and the admin may write there
    let parent = null;
    if (kind === 'reply') {
      parent = await getRecord('query', clean.value.query);
      if (!parent || !parent.data || parent.data.deleted) return fail(404, 'That query no longer exists.');
      if (parent.data.hidden && !admin) return fail(403, 'This query has been hidden.');
      if (!admin && !(owner && parent.data.ownerHash === owner)) return fail(403, 'Only the person who proposed this query, and the editor, can reply in its thread.');
      const a = clean.value.action;
      if (a && !admin && a !== 'withdraw') return fail(403, 'Only the editor can add a suggestion or leave it open.');
      // an action already applied cannot be applied again
      const pd = parent.data.data || {};
      if (a && (STATUS[a] === pd.status) && (a !== 'leave-open' || (pd.decided && pd.decided.action === 'leave-open')))
        return fail(409, a === 'add' ? 'This has already been added.' : a === 'withdraw' ? 'This has already been withdrawn.' : 'This has already been left open.');
    }

    const ticket = admin ? null : await checkRate(context);
    if (typeof ticket === 'string') return fail(429, ticket);

    const id = b.id || newId({ mark: 's', entry: 'c', query: 'q', reply: 'r' }[kind]);
    const t = nowIso();
    let data = clean.value;
    if (kind === 'query') data = { ...data, n: await nextNumber(data.strand ? 'query' : 'strand'), status: 'open', history: [], decided: null };
    const rec = {
      id, kind, author, created: t, updated: t, deleted: false, hidden: false,
      ownerHash: owner || null, data,
    };
    const res = await records().setJSON(`${kind}/${id}`, rec, { onlyIfNew: true });
    if (res && res.modified === false) return fail(409, 'A record with this id already exists.');
    await countRate(ticket);
    let query = null;
    if (kind === 'reply' && data.action) query = await decideQuery(parent, data.action, author, t, owner);
    return json({ ok: true, record: publicView(rec, owner), query: query && publicView(query, owner) }, 201);
  }

  if ((req.method === 'PUT' || req.method === 'DELETE') && rest.length === 2) {
    const [kindRaw, id] = rest;
    const kind = KINDS[kindRaw];
    if (!kind || !validId(id)) return fail(400, 'Bad record address.');
    const got = await getRecord(kind, id);
    if (!got || !got.data) return fail(404, 'That record no longer exists.');
    const rec = got.data;
    if (!admin && !(owner && rec.ownerHash === owner)) return fail(403, 'Only the person who made this can change it.');
    if (rec.hidden && !admin) return fail(403, 'This record has been hidden and cannot be changed.');
    // queries and replies are never deleted by a visitor: corrections are kept, struck through (Erase is for erasure requests)
    if (!admin && kind === 'reply') return fail(403, 'Replies stay in the thread. To have one removed, ask for erasure.');
    if (!admin && kind === 'query' && req.method === 'DELETE') return fail(403, 'Queries stay on the figure – withdraw it instead, and it is struck through. To have it removed, ask for erasure.');
    if (!admin && kind === 'query' && rec.data.status !== 'open') return fail(403, 'This query has been decided; reply in its thread instead.');

    let body = { value: {} };
    if (req.method === 'PUT') { body = await readBody(req); if (body.error) return fail(400, body.error); }
    const b = body.value;
    if (b.hp) return json({ ok: true, ignored: true }, 202);

    const ticket = admin ? null : await checkRate(context);
    if (typeof ticket === 'string') return fail(429, ticket);

    const next = { ...rec, updated: nowIso() };
    if (req.method === 'DELETE') next.deleted = true;
    else {
      if (b.author !== undefined) {
        next.author = cleanAuthor(b.author) || 'Anonymous';
      }
      if (b.data !== undefined) {
        const clean = kind === 'query' ? cleanQuery(b.data, acceptedStrands(await allRecords())) : CLEAN[kind](b.data);
        if (clean.error) return fail(400, clean.error);
        // a suggestion keeps its kind: a dot query stays a dot query, a strand suggestion stays a strand suggestion
        if (kind === 'query' && !!clean.value.strand !== !!rec.data.strand) return fail(400, 'A dot query cannot become a strand suggestion, or the other way round.');
        // a corrected query keeps its old year and title, struck through beside the new
        if (kind === 'query') {
          const old = rec.data, changed = old.year !== clean.value.year || old.title !== clean.value.title || old.strand !== clean.value.strand;
          const history = (old.history || []).slice();
          if (changed) history.push({ year: old.year, title: old.title, strand: old.strand, type: old.type || null, at: nowIso() });
          clean.value = { ...clean.value, n: old.n, status: old.status, decided: old.decided || null, history: history.slice(-LIM.history) };
        }
        if (kind === 'reply') clean.value = { ...clean.value, query: rec.data.query };
        // acceptance is the admin's decision, never the contributor's; changing the dates makes it provisional again
        if (kind === 'entry') {
          const redated = clean.value.year !== rec.data.year || clean.value.end !== rec.data.end;
          clean.value.provisional = redated && !admin ? true : rec.data.provisional;
          clean.value.accepted = redated && !admin ? null : rec.data.accepted;
        }
        next.data = clean.value;
      }
      if (admin || (kind !== 'query' && kind !== 'reply')) {
        if (b.deleted === false) next.deleted = false; // undo a delete
        if (b.deleted === true) next.deleted = true;
      }
    }
    const res = await records().setJSON(`${kind}/${id}`, next, { onlyIfMatch: got.etag });
    if (res && res.modified === false) return fail(409, 'Someone changed this at the same moment – reload and try again.');
    await countRate(ticket);
    return json({ ok: true, record: publicView(next, owner) });
  }

  return fail(405, 'Method not allowed.');
}

/* ---------- admin ---------- */
async function adminRoute(req, context, rest) {
  if (!isAdmin(req)) {
    // count failed attempts per visitor so the passphrase cannot be guessed quickly
    const ticket = await checkRate(context, 'admin');
    if (typeof ticket === 'string') return fail(429, ticket);
    await countRate(ticket);
    if (!process.env.ADMIN_PASSPHRASE) return fail(503, 'No admin passphrase is set on the server (ADMIN_PASSPHRASE).');
    return fail(401, 'Wrong passphrase.');
  }
  const what = rest[0];

  if (what === 'check') return json({ ok: true });

  if (what === 'overview' && req.method === 'GET') {
    // "Since my last visit": the visit marker only moves on after 30 minutes away,
    // so reloading the admin view keeps the same list.
    const m = meta();
    const v = (await m.get('admin/visit', { type: 'json' })) || { since: null, seen: null };
    const now = Date.now();
    let since = v.since;
    if (!v.seen || now - Date.parse(v.seen) > 30 * 60 * 1000) { since = v.seen; }
    await m.setJSON('admin/visit', { since, seen: new Date(now).toISOString() });
    const [all, decisions] = await Promise.all([allRecords(), listDecisions()]);
    const list = all.map(({ ownerHash, ...r }) => r).sort((a, b) => (a.created < b.created ? 1 : -1));
    const pub = await readPublic();
    return json({ ok: true, since, records: list, decisions, accepted: pub.accepted || {}, counts: await readCounts() });
  }

  if (req.method !== 'POST') return fail(405, 'Method not allowed.');
  const body = await readBody(req, what === 'import' ? 5_000_000 : undefined);
  if (body.error) return fail(400, body.error);
  const b = body.value;

  if (what === 'hide' || what === 'erase') {
    const kind = KINDS[b.kind];
    if (!kind || !validId(b.id)) return fail(400, 'Bad record address.');
    const got = await getRecord(kind, b.id);
    if (!got || !got.data) return fail(404, 'That record no longer exists.');
    if (what === 'erase') {
      await records().delete(`${kind}/${b.id}`);
      if (kind === 'query') { // every version goes, and the thread with it
        const replies = (await allRecords()).filter((r) => r.kind === 'reply' && r.data && r.data.query === b.id);
        for (const r of replies) await records().delete(`reply/${r.id}`);
      }
      await logDecision('erase', { kind, id: b.id }, b.by);
      return json({ ok: true, erased: b.id });
    }
    const hidden = b.hidden !== false;
    const next = { ...got.data, hidden, updated: nowIso() };
    if (hidden) { next.hiddenAt = next.updated; next.hiddenBy = cleanAuthor(b.by) || 'Admin'; } else { delete next.hiddenAt; delete next.hiddenBy; }
    await records().setJSON(`${kind}/${b.id}`, next);
    await logDecision(hidden ? 'hide' : 'unhide', { kind, id: b.id }, b.by);
    const { ownerHash, ...out } = next;
    return json({ ok: true, record: out });
  }

  if (what === 'accept') {
    // Accept turns a spread (provisional) source into a point, and records who accepted it and when.
    const accepted = b.accepted !== false;
    const by = cleanAuthor(b.by) || 'Admin';
    const at = nowIso();
    if (b.kind === 'sheet') {
      if (!SHEET_PROVISIONAL.has(b.id)) return fail(400, 'That spreadsheet entry is not marked provisional.');
      await updatePublic((p) => { if (accepted) p.accepted[b.id] = { by, at }; else delete p.accepted[b.id]; });
      await logDecision(accepted ? 'accept' : 'unaccept', { kind: 'sheet', id: b.id }, by);
      return json({ ok: true });
    }
    if (b.kind !== 'entry' || !validId(b.id)) return fail(400, 'Bad record address.');
    const got = await getRecord('entry', b.id);
    if (!got || !got.data) return fail(404, 'That record no longer exists.');
    const next = { ...got.data, updated: at, data: { ...got.data.data, provisional: !accepted, accepted: accepted ? { by, at } : null } };
    const res = await records().setJSON(`entry/${b.id}`, next, { onlyIfMatch: got.etag });
    if (res && res.modified === false) return fail(409, 'The entry changed at the same moment – reload and try again.');
    await logDecision(accepted ? 'accept' : 'unaccept', { kind: 'entry', id: b.id }, by);
    const { ownerHash, ...out } = next;
    return json({ ok: true, record: out });
  }

  if (what === 'renumber') {
    const qs = (await allRecords()).filter((r) => r.kind === 'query').sort((a, b) => (a.created < b.created ? -1 : 1));
    let q = 0, st = 0, changed = 0;
    for (const r of qs) {
      const n = r.data && r.data.strand ? ++q : ++st;
      if (r.data.n !== n) {
        const got = await getRecord('query', r.id);
        if (got && got.data) { await records().setJSON(`query/${r.id}`, { ...got.data, data: { ...got.data.data, n } }); changed++; }
      }
    }
    await meta().setJSON('counter/query', { n: q }); await meta().setJSON('counter/strand', { n: st });
    await logDecision('renumber', { kind: 'query', id: 'all' }, b.by);
    return json({ ok: true, queries: q, strands: st, changed });
  }

  if (what === 'counters-reset') {
    const m = meta(); const { blobs } = await m.list({ prefix: 'count/' });
    for (const x of blobs) await m.delete(x.key);
    await logDecision('reset-counters', { kind: 'counters', id: 'all' }, b.by);
    return json({ ok: true, removed: blobs.length });
  }

  if (what === 'import') {
    // Merge an exported archive by id: new ids are created, existing ones are replaced only by a newer copy.
    if (!Array.isArray(b.records)) return fail(400, 'Expected {records: [...]}.');
    let created = 0, updated = 0, skipped = 0;
    const importExtra = acceptedStrands(await allRecords()).concat(b.records.filter((r) => r && r.kind === 'query' && r.data && !r.data.strand && r.data.status === 'added').map((r) => String(r.data.title || '')));
    for (const r of b.records.slice(0, 5000)) {
      const kind = KINDS[r && r.kind];
      if (!kind || !validId(r.id)) { skipped++; continue; }
      const author = cleanAuthor(r.author);
      const clean = kind === 'query' ? cleanQuery(r.data, importExtra) : CLEAN[kind](r.data);
      if (!author || clean.error) { skipped++; continue; }
      if (kind === 'query') { const d = r.data; clean.value = { ...clean.value, n: Number.isInteger(d.n) ? d.n : 0, status: Object.values(STATUS).includes(d.status) ? d.status : 'open', decided: d.decided || null, history: Array.isArray(d.history) ? d.history.slice(-LIM.history) : [] }; }
      if (kind === 'entry' && r.data) { clean.value.provisional = r.data.provisional !== false; clean.value.accepted = r.data.accepted || null; }
      const got = await getRecord(kind, r.id);
      const t = nowIso();
      const base = got && got.data;
      if (base && !(r.updated && r.updated > base.updated)) { skipped++; continue; }
      const rec = {
        id: r.id, kind, author,
        created: (base && base.created) || r.created || t, updated: r.updated || t,
        deleted: !!r.deleted, hidden: base ? !!base.hidden : false,
        ownerHash: base ? base.ownerHash : null, data: clean.value,
      };
      if (base && base.hidden) { rec.hiddenAt = base.hiddenAt; rec.hiddenBy = base.hiddenBy; }
      await records().setJSON(`${kind}/${r.id}`, rec);
      if (base) updated++; else created++;
    }
    return json({ ok: true, created, updated, skipped });
  }

  return fail(404, 'Not found.');
}
