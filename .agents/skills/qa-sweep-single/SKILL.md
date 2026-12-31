---
name: qa-sweep-single
description: Runs the Puppeteer QA sweep for a single site and visually verifies the responsive display on mobile and desktop using generated screenshots.
---

# QA Sweep Single

## Goal

Run the QA sweep for one site slug, check `qa-report.json` `summary` and page entries, and visually verify mobile/desktop screenshots.

## Preconditions

- The site must exist under `sites/<slug>/`.
- Built: `npm run build`.

## Procedure

1. **Run Sweep:** `npm run qa -- <slug>` (includes hub; use `-- --no-hub` to skip hub). Renders all 10 devices in `scripts/lib/device-matrix.js` (`phone-320` through `wide-1920`) across clean `/<slug>/home` and `/<slug>/<subpage>` URLs.
2. **Technical Check:** Read `qa-report.json`:
   - Prefer top-level `summary.pass` and `summary.counts`
   - For `pages` under `sites/<YYYY-MM>/<slug>/`: fail on `overflowingElements`, `brokenImages`, `nonWebpPhotos`, `missingAltTags`, console/page/network/brokenLinks, `videoIssues`, or `error`
3. **Visual Verification:** Run `npm run qa:visual -- <slug>` and inspect the generated contact sheets under `qa-screenshots/<slug>/sheets/` (`wall-*`, `detail-*`, `walkthrough-*`).
4. **Assessment:** Confirm no visual artifacts or improper styling.

## Next

If clean, finish via @.agents/skills/qa-and-ship/SKILL.md (`check:ship` + meta gates) before `"qa": "v2-pass"`.
