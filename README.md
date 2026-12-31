# illegal-automation (v14)

Curated **Daily Builds** portfolio: a static Vite 8 multi-page app hosting high-craft fictional brand websites (`1` to `5` pages each) under `sites/<YYYY-MM>/<slug>/`, served at clean extensionless routes (`/<slug>/home` and `/<slug>/<subpage>`) with an automatic Shadow-DOM `<daily-build-hud>` mini-UI on every build, and deployed to GitHub Pages.

## How it works

1. **Daily Brief Generation (v14):**
   - **Google Gemini Scheduled Action:** Copy the auto-compiled single file [`_current_site_brief_generation_prompt.md`](_current_site_brief_generation_prompt.md) (rebuilt via `npm run prompt:build` ~weekly) straight into Gemini Scheduled Actions — all taxonomy tables and the 14-day rotation schedule are embedded automatically.
   - **Optional Repo-Native GitHub Action:** Add `GEMINI_API_KEY` to GitHub Secrets (or `.env`) to generate daily briefs directly from live `main` via [`.github/workflows/daily-brief.yml`](.github/workflows/daily-brief.yml) (`npm run brief:generate`).
2. **Paste Brief in Antigravity or Cursor:** Auto-detects `# Website Build Brief — …` and runs Turn 1: `parse-brief` → `research-and-plan` → `scaffold-site` (+ early `check:variety`) → `design-and-build` (1–5 pages, layout structural signature, style family, motion system, 2 poster-first video slots) → `acquire-images` (8–12 bespoke WebPs + `favicon.svg`) → `--pre-video` contract & fast QA.
3. **Dual Video Generation (Veo API or Google Flow):**
   - If `GEMINI_API_KEY` is in `.env`, `npm run generate:videos -- --slug <slug> --prompt1 "..." --prompt2 "..."` generates both clips via Google's Veo API and encodes them automatically.
   - Otherwise, run the **two** `VIDEO GENERATION PROMPT (1/2 & 2/2)` blocks emitted at the end of Turn 1 in Google Flow, drop both downloads in `./videos_new/`, and run `npm run optimize:video -- --slug <slug> --both`.
4. **Turn 2 — Extreme Visual Audit & Ship Gate:** Wire both `<video>` elements, run `npm run build` → 10-device `npm run qa -- <slug>` → `npm run qa:visual -- <slug>` → review all contact sheets in `audit/visual-reviews/<slug>.md` (`npm run check:vision -- <slug>`) → `npm run check:ship -- <slug>` → set `"qa": "v2-pass"`.
5. **Deploy:** Push to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) (gated on `check:contract -- --all` and `check:assets -- --all`).

## v14 Highlights

- **24 Layout Families** (`scripts/lib/layout-families.js`) with mandatory structural signatures and signature motions.
- **20 Visual Style / Design Families** (`scripts/lib/style-families.js`) rotating in equal cycles of 20 with **60 disjoint verified Google Font pairings**.
- **6 Page Architectures (1–5 Pages)** (`scripts/lib/brief-axes.js`): `focused one-pager` (1p), `dense flagship one-pager` (1p), `paired two-pager` (2p), `triad multi-page` (3p), `quad suite` (4p), and `five-page flagship portal` (5p).
- **2 Distinct Videos + 8–12 Bespoke WebP Images** per site, strictly site-private (`check:assets`).
- **Clean URLs & Per-Site Mini-UI:** Sites publish at `/<slug>/home` and `/<slug>/<subpage>` with a subtle collapsed bottom-right `No. XXX` pill expanding to show Date, Site No., Page Count & page switcher, Layout, Design Family, Typography, Motion/Videos, Tags, and Prev / Hub / Next navigation.
- **Upgraded Hub:** Filter by **By Pages** (`1 Page`, `All Multi-Page`, `3 Pages`, `4 Pages`, …), **By Layout**, **By Design**, **By Tag**, **Recent**, and instant **Search**.

## Commands

```bash
npm install
npm run dev                                        # local hub + clean /<slug>/home routes + HUD
npm run build                                      # compile sites.json + v14 prompt + dist/<slug>/home.html
npm run preview                                    # preview dist/ with clean extensionless URLs
npm run prompt:build                               # regenerate _sites-index.md + _current_site_brief_generation_prompt.md
npm run brief:generate                             # generate today's v14 brief via Gemini API (needs GEMINI_API_KEY)
npm run roll -- [--date D] [--days N] [--for <slug>]
npm run optimize:webp -- --slug <slug>             # PNG/JPEG -> WebP + SVGO
npm run optimize:html -- --slug <slug>             # lazy-load / width & height attributes
npm run generate:videos -- --slug <slug> --prompt1 "..." --prompt2 "..."  # automated Veo API dual video gen
npm run optimize:video -- --slug <slug> --both     # encode 2 videos from ./videos_new/ (VP9 + H.264 + posters)
npm run check:contract -- <slug|--all> [--pre-video]
npm run check:variety -- <slug>
npm run check:copy-depth -- <slug> [floor]
npm run check:assets -- <slug|--all>
npm run qa -- <slug> [--devices core|fast]
npm run qa:visual -- <slug>
npm run check:vision -- <slug>
npm run check:ship -- <slug>
```
