# Loud Thinking – an interference figure

*Loud Thinking* is Sarah-Jane Field's research, performed: notes for a talk, drawn as an interference
figure of sources from 1879 to now, which anyone can mark – join things up, add ideas, correct, doodle.
Live at **https://interference-figure.netlify.app**, with four non-linear versions of the same sources and
marks (Relations, Spiral, Flow and Order of marking).

The code is offered so that anyone can download it and make a version of their own. It was coded in
conversation with an LLM agent.

## Rights

The **code** is MIT-licensed. The **drawings, handwriting fonts and writing** are all rights reserved:
they are here so that the site runs, and a version of your own should replace them. See [LICENSE](LICENSE).

The **plate images** (photographs, GIFs and studies) are not in this repository – some show other people's
work. `site/timeline.json` and the spreadsheet's Images tab still describe them; add your own as set out
under *Images on the plate*, or leave the Images tab empty.

**Visitors' marks** are not in the repository either: they live only on the live site.

## How it works

Static HTML, CSS and JavaScript – no framework – with Netlify Functions and Netlify Blobs for the shared marks.

- `site/` – what gets published
  - `index.html` – the figure and its cover; `large.html` – the large view (same script)
  - `figure.js`, `figure.css`, `cover.js` – shared by both pages
  - `nonlinear.html` – the four non-linear versions: `relations.*`, `spiral.*`, `flow.*`, `order.*`, with `nl-*` shared parts
  - `admin.html`, `admin.js`, `admin.css` – the admin view (unlinked; the passphrase is checked on the server)
  - `timeline.json` – generated from the spreadsheet; don't edit it
- `data/` – the master spreadsheet (Timeline, Strands, Notes and Images tabs) and the generated `timeline.json`
- `netlify/functions/api.mjs` – the API; `purge-limits.mjs` – hourly clean-up of rate-limit hashes
- `netlify/lib/store.mjs` – storage, ownership, validation, rate limiting
- `scripts/` – spreadsheet → `timeline.json`; image conversion; per-mark exports

## Running it

Node 20 or later.

```bash
npm install
npm run data      # after changing the spreadsheet: regenerate timeline.json
npm run dev       # run locally at http://localhost:8888 (functions and Blobs emulated)
npm run deploy    # publish to your own Netlify site
```

On Netlify, set the environment variable `ADMIN_PASSPHRASE` (Site configuration → Environment
variables). It is never in the code.

## Privacy, as built

No analytics, no cookies, no third-party requests: fonts are self-hosted.

Per record: the content, the name given (or "Anonymous"), timestamps, the deleted/hidden flags, and the
SHA-256 hash of the visitor's ownership token. No email addresses, IP addresses or other identifiers.
Rate limiting keeps a salted hash of the IP address; the salt changes every 12 hours, and nothing is kept
longer than 24 hours. Three daily totals are counted – page opens, visits with a mark, visits that open
"More tools…" – with nothing about who visited.

In the visitor's browser: only the ownership token, and whether "More tools…" was left open.

Admin **Hide** keeps a record but stops it being shown; **Erase** deletes it completely, for erasure requests.

Data is stored in Netlify Blobs in the EU (Frankfurt); see `BLOBS_REGION` in `netlify/lib/store.mjs`.

## Images on the plate

Images are the editor's own; visitors can't upload them. Each sits at a point on the plate as a small
corner-frame marker that opens a pop-up, and a larger view on click. Every plate image also appears on the
cover, at its place on the plate.

1. Put the original (jpg, png, tiff, heic, webp or gif) in `images/plate/`. Originals are not committed.
2. Run `npm run images`: WebP copies at most 2400 px, a small copy for the cover, and the sizes. GIFs are
   copied untouched, with a still of the first frame.
3. On the spreadsheet's **Images** tab, add a row: **Year** (a fraction is fine – 1986.06), **Thinker** or
   **Height**, **File**, **Alt text** (required), and optionally **Caption** (titles between asterisks
   become italics), **Credit**, **Links to**, **Link** and **Link text**. A row with no File is a book:
   a small black book marker that opens its caption and link.
4. Run `npm run data`; it reports any row it couldn't build.

## Embedding

```html
<iframe src="https://interference-figure.netlify.app/" title="Loud Thinking"
        style="width:100%;height:1100px;border:0" loading="lazy"></iframe>
```

Which sites may embed it is set by `frame-ancestors` in `netlify.toml`.
