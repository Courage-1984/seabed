---
slug: n-17-reedworks
digest: 2c5450f1bcc5151efef353ed8b23184ebfd9e62aaebe331adec2c41f7910134c
sheetsReviewed: 40/40
verdict: PASS
date: 2026-12-27
---

# Visual review — n-17-reedworks

All 40 contact sheets across `index.html`, `outfalls.html`, `species.html`, reduced-motion, keyboard interaction, and the scroll/navigation walkthrough were inspected directly. First-pass QA + visual defects (`smallFonts`, `lowContrastText`, `iosZoomInputs`, `smallTapTargets`, `unbreakableText`, `tightLineHeight`, `focusOffscreen`) were fixed and re-verified on this build; remaining advisory `h2 (1.18)` display line-height is intentional for tight `Bricolage Grotesque` display headings with zero line-box collisions.

## Sheets

1. `qa-screenshots/n-17-reedworks/sheets/wall-2026-12__n-17-reedworks__index.png`
   sites/2026-12/n-17-reedworks/index.html — all 12 devices side by side. Look for overflow, uncollapsed grids and oversized media.
   - [x] reviewed — findings: Clean single-column collapse on phones, 2-col on tablet, 3-col specimen grid on laptop/desktop/wide. Diagonal-cut section transitions and bleeding hero plate align cleanly with zero horizontal overflow.
2. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-phone-320-01.png`
   sites/2026-12/n-17-reedworks/index.html @phone-320 — tiles 1/3 (9 of 20). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Brand header, Menu button, hero headline, CTAs, bleeding outfall plate, Three-Trade Chamber, and N-17 masked video frame all stack crisply with readable copy and high contrast at 320px.
3. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-phone-320-02.png`
   sites/2026-12/n-17-reedworks/index.html @phone-320 — tiles 2/3 (9 of 20). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Retrofit Anatomy SVG scales cleanly inside its border; all 4 callout cards and 3 featured specimen plates render with crisp riso duotone detail and zero text clipping.
4. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-phone-320-03.png`
   sites/2026-12/n-17-reedworks/index.html @phone-320 — tiles 3/3 (2 of 20). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Commission CTA button and federal-blue diagonal-cut footer with 44px-tall site index links render cleanly with clear contrast.
5. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-phone-393-01.png`
   sites/2026-12/n-17-reedworks/index.html @phone-393 — tiles 1/2 (9 of 13). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Hero, Three-Trade ledger, N-17 masked video stage (visible river footage inside letterforms), telemetry rows, anatomy SVG, and callout cards all align cleanly with zero overlap.
6. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-phone-393-02.png`
   sites/2026-12/n-17-reedworks/index.html @phone-393 — tiles 2/2 (4 of 13). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Specimen cards (Yellow Flag Iris, Osier Willow), Commission strip, and footer render cleanly with well-spaced 44px links.
7. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-phone-landscape-01.png`
   sites/2026-12/n-17-reedworks/index.html @phone-landscape — tiles 1/3 (9 of 24). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Compact landscape viewport handles hero plate without awkward vertical bleed (inset rule active <=600px height), Three-Trade Chamber and N-17 masked type frame read cleanly.
8. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-phone-landscape-02.png`
   sites/2026-12/n-17-reedworks/index.html @phone-landscape — tiles 2/3 (9 of 24). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: 2-column callout grid and 2-column specimen cards align evenly with crisp imagery and legible metrics.
9. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-phone-landscape-03.png`
   sites/2026-12/n-17-reedworks/index.html @phone-landscape — tiles 3/3 (6 of 24). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Remaining specimen card, Commission strip, and blue angled footer display cleanly with zero clipping.
10. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-tablet-768-01.png`
    sites/2026-12/n-17-reedworks/index.html @tablet-768 — tiles 1/1 (8 of 8). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Inline horizontal nav activates cleanly at 768px; hero, bleeding plate, Three-Trade section, masked N-17 video, 2x2 callout grid, 2-col specimens, and 3-col footer all hold balanced proportions.
11. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-laptop-1280-01.png`
    sites/2026-12/n-17-reedworks/index.html @laptop-1280 — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Full desktop composition shines: asymmetric Three-Trade 2-col layout, side-by-side N-17 masked video + telemetry legend, full-width anatomy SVG + 4-col callouts, 3-col specimens, clean footer.
12. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-desktop-1440-01.png`
    sites/2026-12/n-17-reedworks/index.html @desktop-1440 — tiles 1/1 (8 of 8). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Generous breathing room inside 1240px container; diagonal cuts, riso overprint frames, masked video fill, and 3-column botanical plates render cleanly with zero visual defects.
13. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-reduced-motion-01.png`
    sites/2026-12/n-17-reedworks/index.html @reduced-motion — tiles 1/1 (1 of 1). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Hero headline, copy, CTAs, and outfall plate render immediately at full opacity with zero blank/stuck elements under `prefers-reduced-motion: reduce`.
14. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__index-interaction-01.png`
    sites/2026-12/n-17-reedworks/index.html @interaction — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Skip link appears cleanly on first Tab; every nav link and CTA displays a crisp `#AD0F63` focus ring with zero offscreen/invisible focus stops.
15. `qa-screenshots/n-17-reedworks/sheets/wall-2026-12__n-17-reedworks__outfalls.png`
    sites/2026-12/n-17-reedworks/outfalls.html — all 12 devices side by side. Look for overflow, uncollapsed grids and oversized media.
    - [x] reviewed — findings: All 10 devices stack cleanly: 1-col KPIs on narrow phones → 2-col on tablet → 4-col on desktop; filterable table wraps inside `overflow-x: auto`; 2-col form grid collapses cleanly to 1-col on phones.
16. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-phone-320-01.png`
    sites/2026-12/n-17-reedworks/outfalls.html @phone-320 — tiles 1/2 (9 of 14). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Hero, KPI cells, status filter chips, horizontally scrollable register table with sticky node column, and limitations ledger all read clearly with zero overflow.
17. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-phone-320-02.png`
    sites/2026-12/n-17-reedworks/outfalls.html @phone-320 — tiles 2/2 (5 of 14). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Commission enquiry form inputs are full-width 16px (zero iOS zoom), clearly labelled, submit button fits cleanly with riso magenta border accent, footer links 44px tall.
18. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-phone-393-01.png`
    sites/2026-12/n-17-reedworks/outfalls.html @phone-393 — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Clean vertical rhythm across KPI strip, filter bar, outfall table, limitations panels, survey form, and angled footer.
19. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-phone-landscape-01.png`
    sites/2026-12/n-17-reedworks/outfalls.html @phone-landscape — tiles 1/2 (9 of 16). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: 2-column KPI grid and full-width outfall table columns read clearly in landscape phone orientation.
20. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-phone-landscape-02.png`
    sites/2026-12/n-17-reedworks/outfalls.html @phone-landscape — tiles 2/2 (7 of 16). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Handover list, survey form fields, submit button, and footer display cleanly with zero overlap.
21. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-tablet-768-01.png`
    sites/2026-12/n-17-reedworks/outfalls.html @tablet-768 — tiles 1/1 (5 of 5). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Balanced 2x2 KPIs, full 6-column outfall table visible without horizontal scroll, side-by-side limitations panels, and 2-column form grid.
22. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-laptop-1280-01.png`
    sites/2026-12/n-17-reedworks/outfalls.html @laptop-1280 — tiles 1/1 (6 of 6). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: 4-column KPI strip, crisp tabular register rows with status badges, balanced limitations ledger, and clean 2-col enquiry form.
23. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-desktop-1440-01.png`
    sites/2026-12/n-17-reedworks/outfalls.html @desktop-1440 — tiles 1/1 (5 of 5). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Crisp typography, strong visual hierarchy, clean diagonal-cut transitions between paper and halftone-stock bands.
24. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-reduced-motion-01.png`
    sites/2026-12/n-17-reedworks/outfalls.html @reduced-motion — tiles 1/1 (1 of 1). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Header, headline, intro, and KPI band render immediately visible with zero stuck opacity states.
25. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__outfalls-interaction-01.png`
    sites/2026-12/n-17-reedworks/outfalls.html @interaction — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Skip link, brand mark, nav links, and all four status filter tabs show crisp high-contrast focus outlines in logical DOM order.
26. `qa-screenshots/n-17-reedworks/sheets/wall-2026-12__n-17-reedworks__species.png`
    sites/2026-12/n-17-reedworks/species.html — all 12 devices side by side. Look for overflow, uncollapsed grids and oversized media.
    - [x] reviewed — findings: All 6 numbered botanical specimen plates flow 1-col (<640px) → 2-col (tablet/landscape) → 3-col (desktop/wide); hydraulic matrix and 4-quarter calendar scale cleanly with zero overflow.
27. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-phone-320-01.png`
    sites/2026-12/n-17-reedworks/species.html @phone-320 — tiles 1/3 (9 of 22). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Page header, filter chips (44px touch targets), live plate count, and FIG. 01–03 specimen plates render crisply with legible Latin binomials and telemetry grids.
28. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-phone-320-02.png`
    sites/2026-12/n-17-reedworks/species.html @phone-320 — tiles 2/3 (9 of 22). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: FIG. 04–06 specimen plates, Comparative Hydraulic Matrix (sticky species column inside `overflow-x: auto` wrapper), and Q1 maintenance block read cleanly.
29. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-phone-320-03.png`
    sites/2026-12/n-17-reedworks/species.html @phone-320 — tiles 3/3 (4 of 22). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Q2–Q4 lock-keeper maintenance cards and blue angled footer align cleanly with full readability.
30. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-phone-393-01.png`
    sites/2026-12/n-17-reedworks/species.html @phone-393 — tiles 1/2 (9 of 14). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: All 6 two-colour risograph specimen plates (including duotone PD Iris pseudacorus) harmonize visually with zero clipped borders or text.
31. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-phone-393-02.png`
    sites/2026-12/n-17-reedworks/species.html @phone-393 — tiles 2/2 (5 of 14). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Hydraulic matrix table, Q1–Q4 maintenance blocks, and footer render cleanly with consistent spacing.
32. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-phone-landscape-01.png`
    sites/2026-12/n-17-reedworks/species.html @phone-landscape — tiles 1/3 (9 of 21). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Filter bar and 2-column specimen plate pairs (FIG. 01–04) align neatly side-by-side.
33. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-phone-landscape-02.png`
    sites/2026-12/n-17-reedworks/species.html @phone-landscape — tiles 2/3 (9 of 21). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: FIG. 05–06 pair, full 5-column hydraulic matrix, and 2x2 maintenance calendar grid display crisply.
34. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-phone-landscape-03.png`
    sites/2026-12/n-17-reedworks/species.html @phone-landscape — tiles 3/3 (3 of 21). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Bottom of maintenance cards and diagonal-cut footer transition cleanly with zero clipping.
35. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-tablet-768-01.png`
    sites/2026-12/n-17-reedworks/species.html @tablet-768 — tiles 1/1 (7 of 7). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Clean 2-col specimen plate layout, complete 5-column table, 2x2 maintenance calendar, and 3-column footer.
36. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-laptop-1280-01.png`
    sites/2026-12/n-17-reedworks/species.html @laptop-1280 — tiles 1/1 (8 of 8). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Clean 3x2 herbarium specimen plate grid, crisp hydraulic matrix, and 4-column quarterly maintenance ledger.
37. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-desktop-1440-01.png`
    sites/2026-12/n-17-reedworks/species.html @desktop-1440 — tiles 1/1 (7 of 7). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Crisp specimen framing with diagonal corner cuts, generous legibility across all 6 plates, table, and 4-quarter row.
38. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-reduced-motion-01.png`
    sites/2026-12/n-17-reedworks/species.html @reduced-motion — tiles 1/1 (1 of 1). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Immediate static rendering at full opacity under reduced motion with filter bar visible at fold.
39. `qa-screenshots/n-17-reedworks/sheets/detail-2026-12__n-17-reedworks__species-interaction-01.png`
    sites/2026-12/n-17-reedworks/species.html @interaction — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
    - [x] reviewed — findings: Keyboard walk progresses smoothly from skip link through nav to all category filter chips with visible focus rings and zero invisible stops.
40. `qa-screenshots/n-17-reedworks/sheets/walkthrough-n-17-reedworks.png`
    Walkthrough frames — layout shift during scroll, animations that never fire, sticky collisions, dead hover states, video showing a black frame.
    - [x] reviewed — findings: Smooth scroll across all 3 pages (`t=1.6s` to `t=27.7s`), zero layout shift, sticky header clears content cleanly, hover transitions active, reveals fire once and stay visible, masked N-17 video plays with no black first frame.

## Findings and fixes

| # | device | what was wrong | fix applied |
|---|---|---|---|
| 1 | all (10 devices) | `smallFonts`: `.brand-sub`, `.specimen-zone`, `.specimen-specs dt` were 11px and two SVG `<text>` labels were 11px | Raised all small labels and SVG annotations to >= 12px (`0.75rem` / `font-size="12"`), clearing all 560 `smallFonts` counts to 0 |
| 2 | all (10 devices) | `lowContrastText`: `--color-accent: #C71574` measured 4.38:1 on `--color-surface: #ECE5C7` | Darkened `--color-accent` to `#AD0F63` (5.55:1 on surface, 6.07:1 on paper), clearing all 40 contrast blockers |
| 3 | all (10 devices) | `unbreakableText`: `.btn-primary::after` translated `(4px, 4px)` extended button `scrollWidth` by 4px | Replaced pseudo-element overhang with `5px` flush bottom/right magenta border edge + `overflow-wrap: break-word` on `body` and `.btn` |
| 4 | phones & tablets | `iosZoomInputs`: form controls on `outfalls.html` were 15px (`0.9375rem`) | Raised `input, select, textarea` to `1rem` (16px), clearing all 35 `iosZoomInputs` blockers |
| 5 | all (10 devices) | `smallTapTargets`: footer links rendered as 17px-tall inline `<a>` elements | Styled `.footer-links a` as `inline-flex` with `min-block-size: 44px`, clearing all 84 tap-target findings |
| 6 | desktop interaction | `focusOffscreen`: Tab walk focused elements inside unrevealed `[data-reveal]` containers before scroll intersection | Added `focusin` auto-reveal + `scrollIntoView` in `main.js` and `:focus-within` reveal in `style.css`, achieving 0 invisible focus stops |
| 7 | all (10 devices) | `tightLineHeight`: `h1`, `h2`, `.brand-name`, `.kpi-value` were 1.03–1.10 | Raised `h1` to `1.15`, `h2` & `.kpi-value` to `1.18`, `.brand-name` to `1.22` (only advisory `h2 (1.18)` remains, verified clean visually) |
