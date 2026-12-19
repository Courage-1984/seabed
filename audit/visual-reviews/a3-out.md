---
slug: a3-out
digest: 1cdb2676620004746ccbbfc02406900c2f96f4bb83302e93495b2c6cf7c57833
sheetsReviewed: 39/39
verdict: PASS
date: 2026-12-19
---

# Visual review — a3-out

Post-video audit reviewing all 39/39 contact sheets across `index.html`, `sheets.html`, `dispatch.html`, reduced-motion captures, keyboard interaction walks, and the 37.0 s walkthrough recording with the live `section transition band` video (`assets/a3-out-section-transition-band.webm` + `.mp4` + poster) layered behind the strengthened forest-ink scrim (`0 heuristic finding(s)` across 351 tiles).

## Sheets

1. `qa-screenshots/a3-out/sheets/wall-2026-12__a3-out__index.png`
   sites/2026-12/a3-out/index.html — all 12 devices side by side. Look for overflow, uncollapsed grids and oversized media.
   - [x] reviewed — findings: Zero horizontal overflow across all devices (`phone-320` through `wide-1920`). Live `section transition band` video renders full-bleed across every device with zero black frame; inset desktop drafting rails and all three asymmetric grid break-outs hold cleanly.
2. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-phone-320-01.png`
   sites/2026-12/a3-out/index.html @phone-320 — tiles 1/2 (9 of 14). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Crisp hero typography and verbatim copy; `19.4 km / 640 m` wraps cleanly; live transition-band video shows rainwater-beaded Pennine contours behind the strengthened scrim with high-contrast ivory overlay text (`tile-06`, `tile-07`); `Tabula II · Contour Proof` resolves razor-sharp.
3. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-phone-320-02.png`
   sites/2026-12/a3-out/index.html @phone-320 — tiles 2/2 (5 of 14). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Field Comparison table scrolls inside `.table-scroll` without page overflow; dark forest footer stacks cleanly with high-contrast ivory links and Hebden Bridge address block.
4. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-phone-393-01.png`
   sites/2026-12/a3-out/index.html @phone-393 — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Clean vertical rhythm across hero, manifesto, live video transition band (`tile-04`, sharp scrim legibility over pale map roll), `1:18,500` contour showcase, comparison table, and footer.
5. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-phone-landscape-01.png`
   sites/2026-12/a3-out/index.html @phone-landscape — tiles 1/2 (9 of 18). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Compact sticky header keeps `GET DROP 09` and menu toggle cleanly spaced; live transition-band video (`tile-08`) renders crisply with full-width scrim legibility at 343 px height.
6. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-phone-landscape-02.png`
   sites/2026-12/a3-out/index.html @phone-landscape — tiles 2/2 (9 of 18). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Full 3-column comparison table fits cleanly inside landscape viewport; footer remains sharp and unobstructed.
7. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-tablet-768-01.png`
   sites/2026-12/a3-out/index.html @tablet-768 — tiles 1/1 (6 of 6). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Inline navigation links render cleanly; live transition-band video (`tile-03`) shows crisp map roll and raindrops behind readable ivory typography; comparison ledger and 3-column footer align cleanly.
8. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-laptop-1280-01.png`
   sites/2026-12/a3-out/index.html @laptop-1280 — tiles 1/1 (7 of 7). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Inset drafting rails and all three modular grid break-outs stay safely inside viewport margins; full-bleed transition-band video (`tile-03`) integrates naturally between Manifesto and Scale Showcase.
9. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-desktop-1440-01.png`
   sites/2026-12/a3-out/index.html @desktop-1440 — tiles 1/1 (7 of 7). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Full botanical-plate cadence across all five sections: pale sage grid, visible vertical guide rails, uncropped specimen break-outs, live video transition band (`tile-03`) with legible scrim over the pale roll edge, crisp `Tabula II` contour plate, and dark forest footer.
10. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-reduced-motion-01.png`
   sites/2026-12/a3-out/index.html @reduced-motion — tiles 1/1 (1 of 1). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Hero and opening sections render immediately at `opacity: 1` with zero stuck reveals or blur; looping video is hidden by CSS so static poster fallback stands in cleanly.
11. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__index-interaction-01.png`
   sites/2026-12/a3-out/index.html @interaction — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Visible madder focus ring steps from Skip Link through brand, nav, hero CTAs, and jumps synchronously to `INSPECT SHEET ANATOMY` (`tile-09`) inside the viewport.
12. `qa-screenshots/a3-out/sheets/wall-2026-12__a3-out__dispatch.png`
   sites/2026-12/a3-out/dispatch.html — all 12 devices side by side. Look for overflow, uncollapsed grids and oversized media.
   - [x] reviewed — findings: Zero horizontal overflow across all 12 captures; kraft tube hero renders razor-sharp on phones and desktop; featured `£48` tariff card cleanly breaks the right drafting rail.
13. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-phone-320-01.png`
   sites/2026-12/a3-out/dispatch.html @phone-320 — tiles 1/2 (9 of 18). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Subpage hero, sharp postal tube flat-lay, 4-quarter dispatch schedule, and GBP pricing plates (`£14`, `£48`, `£26`) stack cleanly with generous padding.
14. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-phone-320-02.png`
   sites/2026-12/a3-out/dispatch.html @phone-320 — tiles 2/2 (9 of 18). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Reader notes, 6 expandable FAQ summaries, full-width labelled form fields (`>= 1rem`), and dark forest footer render cleanly with zero clipping.
15. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-phone-393-01.png`
   sites/2026-12/a3-out/dispatch.html @phone-393 — tiles 1/2 (9 of 11). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Clean typographic hierarchy across postal schedule, tariffs, reader field notes, FAQ list, and order form inputs.
16. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-phone-393-02.png`
   sites/2026-12/a3-out/dispatch.html @phone-393 — tiles 2/2 (2 of 11). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Form select/input controls, madder submit CTA, and shared footer show crisp contrast and generous touch targets.
17. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-phone-landscape-01.png`
   sites/2026-12/a3-out/dispatch.html @phone-landscape — tiles 1/3 (9 of 21). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Three-column calendar rows expand cleanly at `>= 640px`; kraft tube photo and tariff header stay sharp under sticky header.
18. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-phone-landscape-02.png`
   sites/2026-12/a3-out/dispatch.html @phone-landscape — tiles 2/3 (9 of 21). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Tariffs, quotes, FAQs, and 2-column form grid fit comfortably at 734 px width.
19. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-phone-landscape-03.png`
   sites/2026-12/a3-out/dispatch.html @phone-landscape — tiles 3/3 (3 of 21). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Shared footer renders cleanly across bottom tiles with clear contrast.
20. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-tablet-768-01.png`
   sites/2026-12/a3-out/dispatch.html @tablet-768 — tiles 1/1 (7 of 7). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Horizontal 3-column tariff plates, 3-column calendar rows, 2-column order form, and 3-column footer align cleanly.
21. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-laptop-1280-01.png`
   sites/2026-12/a3-out/dispatch.html @laptop-1280 — tiles 1/1 (8 of 8). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Hero plate and featured `£48` tariff card visibly break past right drafting rail inside viewport bounds; double-border form box and footer read crisply.
22. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-desktop-1440-01.png`
   sites/2026-12/a3-out/dispatch.html @desktop-1440 — tiles 1/1 (7 of 7). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Balanced editorial spacing across all five sections and shared dark footer with AA/AAA contrast throughout.
23. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-reduced-motion-01.png`
   sites/2026-12/a3-out/dispatch.html @reduced-motion — tiles 1/1 (1 of 1). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Hero headline, intro, CTAs, and `Tabula V · Postal Tube` render immediately visible and sharp.
24. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__dispatch-interaction-01.png`
   sites/2026-12/a3-out/dispatch.html @interaction — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Crisp focus rings through Skip Link, nav, hero CTAs, and synchronous scroll to `SELECT SINGLE` in `tile-09`.
25. `qa-screenshots/a3-out/sheets/wall-2026-12__a3-out__sheets.png`
   sites/2026-12/a3-out/sheets.html — all 12 devices side by side. Look for overflow, uncollapsed grids and oversized media.
   - [x] reviewed — findings: Zero overflow across all 12 captures; asymmetric 7/5 + 5/7 + 7/5 symbol collage, left-bleed rain plate, and staggered archive rows hold cleanly on desktop and collapse cleanly on mobile.
26. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-phone-320-01.png`
   sites/2026-12/a3-out/sheets.html @phone-320 — tiles 1/3 (9 of 19). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Hero, sharp compass/pencil flat-lay, all six inline-SVG symbol entries, and rain-bead macro plate read crisply at 320 px.
27. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-phone-320-02.png`
   sites/2026-12/a3-out/sheets.html @phone-320 — tiles 2/3 (9 of 19). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Mineral paper spec rows, 4-button region filter (`ALL`, `YORKSHIRE`, `PEAK`, `SCOTLAND`), and archived drops wrap cleanly at 320 px.
28. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-phone-320-03.png`
   sites/2026-12/a3-out/sheets.html @phone-320 — tiles 3/3 (1 of 19). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Footer navigation, safety note, and coordinates read cleanly with full touch height.
29. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-phone-393-01.png`
   sites/2026-12/a3-out/sheets.html @phone-393 — tiles 1/2 (9 of 11). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Clean margins and framing through hero, 6-glyph key, rain test study, paper specs, and archive filter bar.
30. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-phone-393-02.png`
   sites/2026-12/a3-out/sheets.html @phone-393 — tiles 2/2 (2 of 11). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Final Scotland drop card, CTAs, and dark forest footer align cleanly.
31. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-phone-landscape-01.png`
   sites/2026-12/a3-out/sheets.html @phone-landscape — tiles 1/3 (9 of 22). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Sharp desk kit flat-lay and 2-column symbol key cards hold clean spacing at 734 px wide.
32. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-phone-landscape-02.png`
   sites/2026-12/a3-out/sheets.html @phone-landscape — tiles 2/3 (9 of 22). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Rain-bead plate, mineral paper specs, filter buttons, and archived drop cards render without truncation.
33. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-phone-landscape-03.png`
   sites/2026-12/a3-out/sheets.html @phone-landscape — tiles 3/3 (4 of 22). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Closing CTAs and shared dark footer render cleanly across landscape height.
34. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-tablet-768-01.png`
   sites/2026-12/a3-out/sheets.html @tablet-768 — tiles 1/1 (7 of 7). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Inline top nav, 2-column symbol key, 3-column mineral paper ledger, filterable back catalogue, and 3-column footer read cleanly.
35. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-laptop-1280-01.png`
   sites/2026-12/a3-out/sheets.html @laptop-1280 — tiles 1/1 (8 of 8). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Compass hero breaks cleanly past right drafting rail, rain plate breaks past left rail, symbol collage alternates 7/5 and 5/7 spans, and catalogue rows stagger cleanly across the 12-column canvas.
36. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-desktop-1440-01.png`
   sites/2026-12/a3-out/sheets.html @desktop-1440 — tiles 1/1 (7 of 7). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Cohesive botanical-plate drafting aesthetic across all four sections and footer; every specimen image, engraved SVG glyph, and tabular figure reads sharply.
37. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-reduced-motion-01.png`
   sites/2026-12/a3-out/sheets.html @reduced-motion — tiles 1/1 (1 of 1). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Subpage hero and compass flat-lay render immediately visible and sharp with zero stuck nodes.
38. `qa-screenshots/a3-out/sheets/detail-2026-12__a3-out__sheets-interaction-01.png`
   sites/2026-12/a3-out/sheets.html @interaction — tiles 1/1 (9 of 9). Read the copy: legibility, contrast, spacing, clipping.
   - [x] reviewed — findings: Crisp focus rings across every tab stop, scrolling synchronously to the `ALL` region filter button in `tile-09`.
39. `qa-screenshots/a3-out/sheets/walkthrough-a3-out.png`
   Walkthrough frames — layout shift during scroll, animations that never fire, sticky collisions, dead hover states, video showing a black frame.
   - [x] reviewed — findings: All 9 captured frames (`2.1s` to `34.9s`) across `index.html`, `sheets.html`, and `dispatch.html` confirm smooth scroll reveals, razor-sharp focus-pull resolution on `Tabula II · Contour Proof` (`t=6.2s`), live unrolling-map video playing cleanly in the transition band with zero black frame and strong scrim legibility (`t=18.5s`), no sticky header collisions, and clean navigation between pages.

## Findings and fixes

| # | device | what was wrong | fix applied |
|---|---|---|---|
| 1 | `phone-320`–`phone-393`, `wall` (`sheets.html`, `dispatch.html`) | Pre-video pass 1 showed subpage hero plates soft on mobile from `data-focus-pull` on above-the-fold figures. | Removed `data-focus-pull` from both `.sub-hero-plate` figures; kept it strictly on below-fold showcase plates (`#focus-plate`, `#paper`) and latched crisp once settled. |
| 2 | `phone-320`–`tablet-768` (`index.html`) | Pre-video pass 1 flagged 6 `tightLineHeight` advisories on `h2#transition-title` (`1.15`). | Raised `.transition-title` `line-height` to `1.24` in `style.css` (`0` findings verified). |
| 3 | `interaction` (`index.html`, `sheets.html`, `dispatch.html`) | Pre-video pass 1 flagged 26 `focusOffscreen` advisories from asynchronous `html { scroll-behavior: smooth; }`. | Switched `html` to `scroll-behavior: auto` so keyboard focus scrolls synchronously into view (`0` findings verified). |
| 4 | `phone-320` (`index.html`) | Pre-video pass 1 wrapped `19.4 km / 640 m` with a lone `m` on a third line. | Bound units with `&nbsp;` (`19.4&nbsp;km / 640&nbsp;m`), verified clean wrap. |
| 5 | `all devices` (`index.html` `#transition-band`) | Newly delivered video features a light matte paper roll along the left edge that could lighten the lower overlay band if left on a mild mid-scrim. | Strengthened `.transition-scrim` vertical stops (`0.24 → 0.56 → 0.84 → 0.95` forest-ink gradient) and verified high-contrast ivory text across all 10 devices and walkthrough frame `t=18.5s` with `0` findings. |
