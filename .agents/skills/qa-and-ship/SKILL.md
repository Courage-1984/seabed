---
name: qa-and-ship
description: Runs the v14 Two-Turn QA & Ship pipeline (Turn 1 pre-video verification + Veo/Flow dual video handoff; Turn 2 dual video install + 10-device QA + Extreme Visual Audit + check:ship -> qa:v2-pass).
---

# QA and ship (v14)

## Goal

Verify the new site across all clean routes (`/<slug>/home` and `/<slug>/<subpage>`), confirm WebP imagery (`8–12` bespoke photos) and **2** site-private videos, complete the digest-bound **Extreme Visual Audit**, and mark `"qa": "v2-pass"` only when `npm run check:ship -- <slug>` exits `0`.

## Turn 1 — Pre-Video Verification & Dual Video Handoff

1. `npm run check:contract -- <slug> --pre-video`
2. `npm run check:variety -- <slug>` (if any repeat fails, re-resolve via `npm run roll -- --for <slug>`)
3. `npm run check:copy-depth -- <slug>`
4. `npm run check:assets -- <slug>`
5. `npm run build`
6. `npm run qa -- <slug> --devices fast`
7. **Generate or hand off the 2 videos:**
   - If `GEMINI_API_KEY` is configured in `.env` or environment, run:
     `npm run generate:videos -- --slug <slug> --prompt1 "<prompt 1>" --prompt2 "<prompt 2>"`
     and proceed directly to Turn 2 below!
   - Otherwise leave `"qa"` unset (do **not** set `"v2-pass"`!) and emit **both** `VIDEO GENERATION PROMPT (1/2)` and `VIDEO GENERATION PROMPT (2/2)` blocks per `AGENTS.md` §11c so the operator can drop both downloads into `./videos_new/`.

## Turn 2 — Dual Video Install, Extreme Visual Audit & Ship Gate

1. Encode and install both clips from `./videos_new/` (if not already done by `generate:videos`):
   `npm run optimize:video -- --slug <slug> --both`
2. Wire both `<video>` elements (`.webm` + `.mp4` + `-poster.webp`, `muted loop playsinline preload="metadata"`, off-screen `IntersectionObserver` pause, and `@media (prefers-reduced-motion: reduce)` pause) into `meta.videoPlacement` and `meta.secondaryVideoPlacement`.
3. Run full static + runtime verification:
   - `npm run check:contract -- <slug>`
   - `npm run check:variety -- <slug>`
   - `npm run check:copy-depth -- <slug>`
   - `npm run check:assets -- <slug>`
   - `npm run build`
   - `npm run qa -- <slug>` (10 devices + Hub `index.html`)
   - `npm run qa:visual -- <slug>`
4. **Extreme Visual Audit (`AGENTS.md` §14):**
   - Run `node scripts/check-vision-review.js <slug> --write-stub`.
   - Inspect **every** contact sheet listed in `qa-screenshots/<slug>/INDEX.md` (`wall-*`, `detail-*`, `reduced-motion`, `interaction`, `walkthrough-*`). Verify both videos show live/poster frames (never black frames), contrast holds over bright frames, `<daily-build-hud>` pill sits cleanly in bottom-right, and `320px` mobile layouts have zero clipping.
   - Fill `audit/visual-reviews/<slug>.md` (`sheetsReviewed: N/N`, `verdict: PASS`) and confirm `npm run check:vision -- <slug>`.
5. Run `npm run check:ship -- <slug>` — verifies copy-depth + contract + variety + assets + `dist/build-digests.json` freshness + `qa-report.json` + `qa-visual-report.json` blockers + `check:vision`.
6. Set `"qa": "v2-pass"` in `sites/<YYYY-MM>/<slug>/meta.json`, then run `npm run build` once more so `public/sites.json` publishes the newly shipped site onto the Hub and `_current_site_brief_generation_prompt.md` updates its history!

## Do not

- Set `"qa": "v2-pass"` while either of the 2 videos or any image asset is missing or a placeholder.
- Set `"qa": "v2-pass"` before `npm run check:ship -- <slug>` exits `0`.
- Commit or push unless explicitly requested (@.agents/rules/03-repo-safety.md).
