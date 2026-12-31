# Agent Instructions — illegal-automation (v14)

Static Vite 8 MPA hub of curated fictional brand websites, deployed to GitHub Pages.
- **Source folders:** `sites/<YYYY-MM>/<kebab-slug>/` (chronological buckets; all CLI scripts accept bare `<kebab-slug>`).
- **Published clean URLs:** Vite automatically serves and builds every site at `/<slug>/home` (from `index.html`) and `/<slug>/<subpage>` (from `<subpage>.html`), with `/<slug>/` redirecting to `/<slug>/home`.
- **Auto-injected per-site HUD:** Vite automatically injects the Shadow-DOM `<daily-build-hud>` collapsed stats pill (bottom-right) into every site page from `public/sites.json` — **do NOT hand-code a duplicate build-stats badge** inside individual sites.
- **Hub gating:** `scripts/build-sites-json.js` only publishes sites carrying `"qa": "v2-pass"` to `public/sites.json`, so unfinished drafts never leak onto the live hub.

## Brief auto-detection (mandatory)

If the user message looks like a **website brief** (`# Website Build Brief — …`, brand name, concept, audience, tone, pages, visual direction, CTAs) — **immediately** run the v14 build pipeline below. Do not wait for “build this” or a slash command.

Only pause to ask **one** clarifying question when critical fields are missing (brand name or core concept). Otherwise proceed autonomously.

## Full v14 Two-Turn Pipeline (ordered)

### Turn 1 — Build Poster-First Site + Images + Pre-Video QA + Video Handoff
1. Load skill `parse-brief` — extract structured v14 checklist (`architecture` + `pageCount` [1–5 pages], `layoutFamily` [24 pool], `styleFamily` [20 pool] + font pair, **both** video slots `videoPlacement` + `secondaryVideoPlacement`, `signatureEffect`, `8–12` image briefs).
2. Load skill `research-and-plan` — execute §10 handoff research/planning (bounded).
3. Load skill `scaffold-site` — create `sites/<YYYY-MM>/<slug>/` tree (`meta.json`, `:root` palette tokens, Google Fonts link, and all `meta.pageCount` HTML files), then immediately run:
   - `npm run check:variety -- <slug>` (§16). If any dimension fails, re-resolve with `npm run roll -- --for <slug>` **now**, before designing.
4. Load skill `design-and-build` — implement all `meta.pageCount` HTML pages (`index.html` → `/<slug>/home`, `<subpage>.html` → `/<slug>/<subpage>`), CSS, and JS; author §4b directed copy; implement the layout family's structural signature and **both** video slots poster-first (working completely with no `<video>` yet).
5. Load skill `acquire-images` — generate/source **8–12 bespoke site-private WebP photos** + custom `assets/favicon.svg` (linked in `<head>` AND integrated in `<header>`/`<nav>`).
6. Optimize assets (slug-scoped):
   - `npm run optimize:webp -- --slug <slug>`
   - `npm run optimize:html -- --slug <slug>`
7. Run Turn 1 Pre-Video Checks:
   - `npm run check:contract -- <slug> --pre-video`
   - `npm run check:variety -- <slug>`
   - `npm run check:copy-depth -- <slug>`
   - `npm run check:assets -- <slug>`
   - `npm run build`
   - `npm run qa -- <slug> --devices fast`
8. **Dual Video Generation / Handoff (§11):**
   - **Automated Veo API path (when `GEMINI_API_KEY` is configured in `.env` or environment):** Run `npm run generate:videos -- --slug <slug> --prompt1 "<prompt 1>" --prompt2 "<prompt 2>"` — this generates both clips via Google's Veo API, encodes them via `optimize-video.js --both`, and lets you proceed straight into Turn 2 in the same session!
   - **Manual Google Flow path (always supported, and always emitted at the end of Turn 1 when awaiting operator videos):** Leave `"qa"` unset (or `"awaiting-video"` — **NEVER `"v2-pass"`** before both videos are installed and audited!) and end your response with **BOTH** fenced `VIDEO GENERATION PROMPT (1/2)` and `VIDEO GENERATION PROMPT (2/2)` blocks (§11c).

### Turn 2 — Wire Both Videos + Extreme Visual Audit + Ship Gate
1. Encode and install both clips from `./videos_new/`:
   - `npm run optimize:video -- --slug <slug> --both` (or `--index 1` and `--index 2`)
2. Wire both `<video>` elements (`.webm` + `.mp4` + `-poster.webp`, `muted loop playsinline preload="metadata"`, off-screen `IntersectionObserver` pause, and `@media (prefers-reduced-motion: reduce)` pause) into their two rolled placement slots.
3. Load skill `qa-and-ship` and run the full digest-bound ship sequence:
   - `npm run check:contract -- <slug>`
   - `npm run check:variety -- <slug>`
   - `npm run check:copy-depth -- <slug>`
   - `npm run check:assets -- <slug>`
   - `npm run build`
   - `npm run qa -- <slug>` (all 10 devices across clean `/<slug>/home` and `/<slug>/<subpage>` routes)
   - `npm run qa:visual -- <slug>`
   - **Extreme Visual Audit (§14):** Inspect **every** contact sheet in `qa-screenshots/<slug>/INDEX.md`, write `audit/visual-reviews/<slug>.md` (`node scripts/check-vision-review.js <slug> --write-stub`), and confirm `npm run check:vision -- <slug>`.
   - `npm run check:ship -- <slug>`
4. Only after `SHIP_PASS`, set `"qa": "v2-pass"` in `meta.json` and run `npm run build` once more so `public/sites.json` and `_current_site_brief_generation_prompt.md` include the newly shipped site.

## 11. Dual Video Handoff (v14 canonical)

Every v14 site (`created >= 2027-01-01`) ships **exactly TWO distinct videos**, generated specifically for that site. (Pre-2027 archive sites ship 1 video.)

### 11a. Two compatible, non-clashing slots per site
Source of truth: `scripts/lib/video-placements.js` (12 slots across 24 layout families).
- `meta.videoPlacement` (Video 1 — primary) and `meta.secondaryVideoPlacement` (Video 2 — secondary) are both compatible with `meta.layoutFamily`, never identical, and never both hero-region slots (`hero background` / `hero inset frame`).
- On multi-page sites, Video 1 lives on `index.html` (`/<slug>/home`) and Video 2 lives either lower on `index.html` or as the centrepiece of a key subpage.

### 11b. Poster-first architecture
Both slots must look and function **perfectly with no video present** (Turn 1). Videos layer into working poster frames.

### 11c. Emitting the two Google Flow prompts (Turn 1 tail)
At the very end of Turn 1 (unless `npm run generate:videos` already generated and wired both clips), emit **both** fenced blocks:

```text
VIDEO GENERATION PROMPT (1/2) — <slug>  |  placement: <slot 1>  |  target: sites/<YYYY-MM>/<slug>/assets/<slug>-<slot1-slug>.webm

<Subject and setting specific to THIS brand's niche>
<Camera: lens, movement, framing>
<Lighting and time of day in the style family's imagery register>
<Colour palette named in prose ONLY — NEVER #rrggbb / hsl() / rgb()>
<Motion pace and seamless loop action>
<Negatives: no on-screen text, no colour codes or hex values, no lettering, no UI chrome, no logos, no recognisable faces, no watermarks>
Duration: 5-8s, seamless loop. Resolution: 720p. Aspect ratio: 16:9.
```

```text
VIDEO GENERATION PROMPT (2/2) — <slug>  |  placement: <slot 2>  |  target: sites/<YYYY-MM>/<slug>/assets/<slug>-<slot2-slug>.webm

<Distinct second subject/process specific to THIS brand's second slot>
<Camera: lens, movement, framing>
<Lighting and time of day in the style family's imagery register>
<Colour palette named in prose ONLY — NEVER #rrggbb / hsl() / rgb()>
<Motion pace and seamless loop action>
<Negatives: no on-screen text, no colour codes or hex values, no lettering, no UI chrome, no logos, no recognisable faces, no watermarks>
Duration: 5-8s, seamless loop. Resolution: 720p. Aspect ratio: 16:9.
```

Then one line telling the operator to drop both downloads in `./videos_new/` and notify you (or run `npm run generate:videos` if `GEMINI_API_KEY` is configured).

## 12. Asset isolation & image density (mandatory)

- **8–12 bespoke WebP photos** per v14 site (`check:contract` enforces `>= 7` non-poster `.webp` files in `assets/`), plus `assets/favicon.svg` and the 2 video poster `.webp` files.
- **Site-private:** Never copy, reuse, or reference an image or video across sites; never hotlink. Every filename must be descriptive and unique repo-wide (`<slug>-<subject>.webp`; generic `hero.webp`, `image1.webp`, `photo.webp` are hard-rejected by `check:assets` on v14 sites).
- `check:ship` runs `check:assets` **without** `--defer-duplicates` — any cross-site byte-identical asset blocks shipping.

## 13. Motion budget (mandatory)

- One `IntersectionObserver` staggered scroll-reveal system (fires once, never re-triggers).
- Rolled `meta.signatureEffect` (`scripts/lib/signature-effects.js`) + layout family signature motion.
- 2–3 supporting motions + 2 micro-interactions (`:hover`, `:focus-visible`, `:active`).
- Transitions `120–400ms` with explicit custom `cubic-bezier(...)`.
- **Animate `transform` and `opacity` only** (`check:contract` fails v14 CSS transitioning `width`, `height`, `top`, `left`, or `margin`).
- `@media (prefers-reduced-motion: reduce)` neutralises all motion and pauses both videos on their posters.

## 14. Extreme Visual Audit (digest-bound gate)

`npm run build` → `npm run qa -- <slug>` → `npm run qa:visual -- <slug>` → inspect **every** sheet in `qa-screenshots/<slug>/INDEX.md` (`wall-*`, `detail-*`, `reduced-motion`, `interaction`, `walkthrough-*`) → record findings in `audit/visual-reviews/<slug>.md` (`node scripts/check-vision-review.js <slug> --write-stub`) with `sheetsReviewed: N/N` and `verdict: PASS` → verify `npm run check:vision -- <slug>`.

`qa_sweep.js`, `visual_qa.js`, and `ship-gate.js` also verify `dist/build-digests.json` against `siteSourceDigest` so testing a stale `dist/` after editing source files fails immediately.

## 15. Image generation quota

If image-gen quota runs out: finish non-blocked work, use verified PD/open photos where genuinely fitting, **do not** set `"qa": "v2-pass"`, and emit the bold `**IMAGE GENERATION QUOTA REACHED**` block **after** both video prompt blocks, absolutely last.

## 16. Rotation & Variety Engine (v14)

- **Engine:** `scripts/lib/rotation.js`
  - **24 Layout Families** (`scripts/lib/layout-families.js`) — 10-site ban, max 5 in 25.
  - **20 Visual Style / Design Families** (`scripts/lib/style-families.js`) — equal cycles of 20 (every family used once per 20 sites, min 8-site gap across cycle seams), 60 disjoint verified Google Font pairs (3 per family).
  - **6 Page Architectures (1–5 pages)** (`scripts/lib/brief-axes.js`) — `focused one-pager` (1p, 700w), `dense flagship one-pager` (1p, 1200w), `paired two-pager` (2p, 1500w), `triad multi-page` (3p, 2000w), `quad suite` (4p, 2500w), `five-page flagship portal` (5p, 3000w); constrained by layout compatibility and capped at max 2 single-pagers in a row.
  - **Dual Video Placements** (`scripts/lib/video-placements.js`) — 2 compatible non-clashing slots per site.
  - **12 Signature Effects** (`scripts/lib/signature-effects.js`) — 9-site ban.
  - **OKLab Palette Fingerprinting** (`scripts/lib/site-fingerprint.js`) — `:root` must declare `--color-bg`, `--color-text`, `--color-primary`, `--color-accent`.
- **Single-file v14 Prompt Build:** `npm run prompt:build` (also triggered by `npm run sites:index` and `npm run build`) auto-generates all STEP 0 tables from `scripts/lib/*.js`, avoids same-day phantom schedule rows, and writes the 1-click ready-to-paste prompt to `_current_site_brief_generation_prompt.md`.

## Commands

| Task | Command |
|---|---|
| Dev server (`/<slug>/home` + Hub) | `npm run dev` |
| Production build (clean URLs + HUD + prompt sync) | `npm run build` |
| Preview build | `npm run preview` |
| PNG/JPEG → WebP + SVGO | `npm run optimize:webp -- --slug <slug>` |
| Lazy-load / image dimensions | `npm run optimize:html -- --slug <slug>` |
| Generate both videos via Google Veo API | `npm run generate:videos -- --slug <slug> --prompt1 "..." --prompt2 "..."` |
| Encode + install both videos from `./videos_new/` | `npm run optimize:video -- --slug <slug> --both` |
| Encode + install single video (`1` or `2`) | `npm run optimize:video -- --slug <slug> --index 1` |
| Static site contract (`--pre-video` for Turn 1) | `npm run check:contract -- <slug\|--all> [--pre-video]` |
| Rotation variety gate | `npm run check:variety -- <slug>` |
| Copy depth & AI-tell gate | `npm run check:copy-depth -- <slug> [floor]` |
| Per-site asset isolation | `npm run check:assets -- <slug\|--all>` |
| Puppeteer QA sweep (10 devices) | `npm run qa -- <slug> [--devices core\|fast]` |
| Visual QA (tiles + contact sheets + walkthrough) | `npm run qa:visual -- <slug>` |
| Digest-bound visual review check | `npm run check:vision -- <slug>` |
| Full ship gate | `npm run check:ship -- <slug> [--floor N]` |
| Rebuild `_sites-index.md` + 1-click v14 prompt | `npm run prompt:build` (alias `npm run sites:index`) |
| Generate today's v14 brief via Gemini API | `npm run brief:generate` |
| Roll Variety Engine from live history | `npm run roll -- [--date D] [--days N] [--for <slug>] [--json]` |
