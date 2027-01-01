---
slug: pleachbind
digest: d0ca73c6780d42b83954d42d7da5e0ba3283ff442685e12417ab4c4c486ee7d4
sheetsReviewed: 50/50
verdict: PASS
date: 2027-01-01
---

# Visual review — pleachbind

All 50 contact sheets inspected directly across all 5 routes (`/pleachbind/home`, `/pleachbind/commission`, `/pleachbind/espalier`, `/pleachbind/ledger`, `/pleachbind/methods`), 10 device viewports (`320px` through `1920px`), `reduced-motion`, `interaction` (keyboard focus rings + modal dialog trap/Escape), and the 48.4s recorded walkthrough.

## Sheets

1. `qa-screenshots/pleachbind/sheets/wall-2027-01__pleachbind__index.png`
   sites/2027-01/pleachbind/index.html — all 12 devices side by side.
   - [x] reviewed — findings: Clean single-column collapse across all portrait phones and crisp two-column hero + sole 62/38 flagship split (`chamber-split-sole`) on `>= 900px`; zero horizontal overflow or oversized media.
2. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-phone-320-01.png`
   sites/2027-01/pleachbind/index.html @phone-320 — tiles 1/1 (9 of 9).
   - [x] reviewed — findings: All 9 tiles readable at `320px`; sticky header `PLEACHBIND` + `MENU` fits cleanly; rust CTA buttons, video trigger poster, default-open Slab 01 (`The Wessex Cleft-Graft`), `FIG. 01.A` cutaway SVG, collapsed Slabs 02/03, and footer stack with zero clipping.
3. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-phone-393-01.png`
   sites/2027-01/pleachbind/index.html @phone-393 — tiles 1/1 (6 of 6).
   - [x] reviewed — findings: Balanced vertical rhythm across all 6 tiles; scrimmed hero copy and cyanotype Belgian fence backdrop hold strong contrast; spec matrix cells and SVG labels crisp.
4. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-phone-landscape-01.png`
   sites/2027-01/pleachbind/index.html @phone-landscape — tiles 1/2 (9 of 11).
   - [x] reviewed — findings: Short `734x343` landscape viewport keeps hero copy, side-by-side CTA buttons, reel trigger tile, 2x2 spec matrix, and cutaway SVG legible without vertical viewport clipping.
5. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-phone-landscape-02.png`
   sites/2027-01/pleachbind/index.html @phone-landscape — tiles 2/2 (2 of 11).
   - [x] reviewed — findings: Dispatch band CTA and 3-column footer colophon align cleanly with generous bottom clearance for `<daily-build-hud>`.
6. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-tablet-768-01.png`
   sites/2027-01/pleachbind/index.html @tablet-768 — tiles 1/1 (4 of 4).
   - [x] reviewed — findings: 2x2 spec matrix, full-width `FIG. 01.A` SVG blueprint frame with rust corner ticks, Slab 02/03 headers, and 3-column footer render cleanly across all 4 tiles.
7. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-laptop-1280-01.png`
   sites/2027-01/pleachbind/index.html @laptop-1280 — tiles 1/1 (4 of 4).
   - [x] reviewed — findings: Full horizontal 5-page indexed nav (`01 HOME` active underline), asymmetric hero cover with `Watch the Wessex cut` poster tile, and Slab 01 two-pane prose + cutaway blueprint balanced cleanly.
8. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-desktop-1440-01.png`
   sites/2027-01/pleachbind/index.html @desktop-1440 — tiles 1/1 (4 of 4).
   - [x] reviewed — findings: Prussian-blue drafting grid (`120px`/`24px`), white structural hairlines, slab numbers `01`–`03` with rust vertical dividers, and right-aligned dispatch CTA render at flagship polish.
9. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-reduced-motion-01.png`
   sites/2027-01/pleachbind/index.html @reduced-motion — tiles 1/1 (1 of 1).
   - [x] reviewed — findings: Zero hidden/stuck elements (`0` stuck); hero copy, CTAs, and video trigger poster settle immediately at full opacity.
10. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-interaction-01.png`
    sites/2027-01/pleachbind/index.html @interaction — tiles 1/2 (9 of 10).
    - [x] reviewed — findings: `Skip to main content` banner reveals cleanly on Tab 1; high-contrast `2px solid #FFFFFF` focus rings step sequentially across brand lockup, all 5 nav links, and hero CTAs (`0` invisible focus).
11. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__index-interaction-02.png`
    sites/2027-01/pleachbind/index.html @interaction — tiles 2/2 (1 of 10).
    - [x] reviewed — findings: `#wessex-modal` dialog (`The Wessex Cleft-Graft Demonstration`) opens cleanly over backdrop scrim, displays live decoded video frame of hands binding lime bast twine around the cleft-graft union (no black frame), focuses `CLOSE [ESC]` with trapped Tab cycle and Escape dismissal (`0` modal issues).
12. `qa-screenshots/pleachbind/sheets/wall-2027-01__pleachbind__commission.png`
    sites/2027-01/pleachbind/commission.html — all 12 devices side by side.
    - [x] reviewed — findings: Consistent folio header (`FOLIO PB-05`), default-open Slab 01 (`Site Survey & Soil Analysis`), cyanotype soil horizon plate, 3-cell survey tariff matrix, and expandable Slabs 02/03 across all 12 columns.
13. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__commission-phone-320-01.png`
    sites/2027-01/pleachbind/commission.html @phone-320 — tiles 1/1 (7 of 7).
    - [x] reviewed — findings: Zero horizontal clipping at `320px`; prose, soil photo plate (`PLATE COM-01`), `£680 – £1,150` tariff cells, and slab headers wrap cleanly with `>= 44px` tap heights.
14. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__commission-phone-393-01.png`
    sites/2027-01/pleachbind/commission.html @phone-393 — tiles 1/1 (4 of 4).
    - [x] reviewed — findings: Crisp typography hierarchy and comfortable line measure across all 4 portrait tiles.
15. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__commission-phone-landscape-01.png`
    sites/2027-01/pleachbind/commission.html @phone-landscape — tiles 1/1 (8 of 8).
    - [x] reviewed — findings: Two-column editorial prose and 2-column spec matrix engage cleanly at `734px` width without crowding.
16. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__commission-tablet-768-01.png`
    sites/2027-01/pleachbind/commission.html @tablet-768 — tiles 1/1 (3 of 3).
    - [x] reviewed — findings: Clean two-column prose chamber, full-bleed framed soil plate, and well-spaced accordion triggers.
17. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__commission-laptop-1280-01.png`
    sites/2027-01/pleachbind/commission.html @laptop-1280 — tiles 1/1 (4 of 4).
    - [x] reviewed — findings: `05 COMMISSION` active nav indicator, 3-column horizontal spec matrix (`pH 6.2 – 6.8` / `150 mm Clear` / `£680 – £1,150`), and slab right-side spec tags align cleanly.
18. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__commission-desktop-1440-01.png`
    sites/2027-01/pleachbind/commission.html @desktop-1440 — tiles 1/1 (4 of 4).
    - [x] reviewed — findings: Generous drafting-sheet margins and crisp cyanotype tonal range across all 4 desktop tiles.
19. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__commission-reduced-motion-01.png`
    sites/2027-01/pleachbind/commission.html @reduced-motion — tiles 1/1 (1 of 1).
    - [x] reviewed — findings: All Slab 01 steps visible immediately with `0` stuck elements.
20. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__commission-interaction-01.png`
    sites/2027-01/pleachbind/commission.html @interaction — tiles 1/1 (9 of 9).
    - [x] reviewed — findings: Skip link and all 18 tab stops show crisp white focus outlines with zero offscreen traps.
21. `qa-screenshots/pleachbind/sheets/wall-2027-01__pleachbind__espalier.png`
    sites/2027-01/pleachbind/espalier.html — all 12 devices side by side.
    - [x] reviewed — findings: `FOLIO PB-02` Espalier Forms renders Belgian Fence cyanotype elevation (`PLATE ESP-01`), `FIG. ESP.1` lattice SVG, 4-cell spec bar, and Slabs 02/03 cleanly across all 12 devices.
22. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-phone-320-01.png`
    sites/2027-01/pleachbind/espalier.html @phone-320 — tiles 1/1 (9 of 9).
    - [x] reviewed — findings: SVG `FIG. ESP.1` scales cleanly within `320px` border frame with legible labels; 4 spec cells stack cleanly to single column; `READ METHODS & TOOLS ->` CTA full-width and unclipped.
23. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-phone-393-01.png`
    sites/2027-01/pleachbind/espalier.html @phone-393 — tiles 1/1 (5 of 5).
    - [x] reviewed — findings: All 5 tiles crisp; Slab 02 (`Candelabra Palmette (Double-U)`) and Slab 03 (`Horizontal Tiers (Multi-Tier Cordon)`) headers wrap cleanly without colliding with `+` toggle boxes.
24. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-phone-landscape-01.png`
    sites/2027-01/pleachbind/espalier.html @phone-landscape — tiles 1/2 (9 of 10).
    - [x] reviewed — findings: Two-column prose, cyanotype brick lattice elevation, and `18 IN / 457 MM` dimension diagram read clearly at `734x343`.
25. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-phone-landscape-02.png`
    sites/2027-01/pleachbind/espalier.html @phone-landscape — tiles 2/2 (1 of 10).
    - [x] reviewed — findings: Footer links and colophon aligned cleanly above bottom margin.
26. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-tablet-768-01.png`
    sites/2027-01/pleachbind/espalier.html @tablet-768 — tiles 1/1 (4 of 4).
    - [x] reviewed — findings: 2x2 spec matrix (`457 mm`, `45° Exact`, `MM111 / M25`, `2.1 – 2.7 m`) and full-width lattice SVG well proportioned across all 4 tiles.
27. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-laptop-1280-01.png`
    sites/2027-01/pleachbind/espalier.html @laptop-1280 — tiles 1/1 (5 of 5).
    - [x] reviewed — findings: `02 ESPALIER` active rust nav bar, 4-across horizontal spec matrix, and right-aligned dispatch CTA render cleanly.
28. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-desktop-1440-01.png`
    sites/2027-01/pleachbind/espalier.html @desktop-1440 — tiles 1/1 (5 of 5).
    - [x] reviewed — findings: High-detail cyanotype masonry texture and crisp white/rust SVG lattice drafting lines across all 5 desktop tiles.
29. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-reduced-motion-01.png`
    sites/2027-01/pleachbind/espalier.html @reduced-motion — tiles 1/1 (1 of 1).
    - [x] reviewed — findings: `0` stuck elements; SVG stroke paths and prose immediately visible without animation delay.
30. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__espalier-interaction-01.png`
    sites/2027-01/pleachbind/espalier.html @interaction — tiles 1/1 (9 of 9).
    - [x] reviewed — findings: All 19 tab stops show clear `2px` white focus outlines (`0` invisible focus).
31. `qa-screenshots/pleachbind/sheets/wall-2027-01__pleachbind__ledger.png`
    sites/2027-01/pleachbind/ledger.html — all 12 devices side by side.
    - [x] reviewed — findings: `FOLIO PB-04` Field Ledger renders Somerset Trust 2014 archival cyanotype avenue (`DOSSIER LDG-14 · 80 M RUN`), `FIG. LDG.1` 80m parcel elevation, and Slabs 02/03 cleanly across all 12 viewports.
32. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__ledger-phone-320-01.png`
    sites/2027-01/pleachbind/ledger.html @phone-320 — tiles 1/1 (7 of 7).
    - [x] reviewed — findings: Zero overflow at `320px`; `FIG. LDG.1` four-bay (`BAY A · 20M`..`BAY D · 20M`) SVG scales cleanly and remains legible; Slabs 02 (`Berkshire Manor 2018`) and 03 (`Dorset Walled Garden 2021`) stack cleanly.
33. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__ledger-phone-393-01.png`
    sites/2027-01/pleachbind/ledger.html @phone-393 — tiles 1/1 (5 of 5).
    - [x] reviewed — findings: Clean spacing and high contrast across all 5 portrait tiles.
34. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__ledger-phone-landscape-01.png`
    sites/2027-01/pleachbind/ledger.html @phone-landscape — tiles 1/1 (9 of 9).
    - [x] reviewed — findings: Two-column Somerset Trust narrative, framed cyanotype garden plate, and 4-bay elevation SVG render cleanly across all 9 landscape tiles.
35. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__ledger-tablet-768-01.png`
    sites/2027-01/pleachbind/ledger.html @tablet-768 — tiles 1/1 (3 of 3).
    - [x] reviewed — findings: Strong archival plate framing and balanced 3-tile vertical flow.
36. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__ledger-laptop-1280-01.png`
    sites/2027-01/pleachbind/ledger.html @laptop-1280 — tiles 1/1 (5 of 5).
    - [x] reviewed — findings: `04 LEDGER` active nav underline, sharp two-column prose, and crisp SVG bay markers.
37. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__ledger-desktop-1440-01.png`
    sites/2027-01/pleachbind/ledger.html @desktop-1440 — tiles 1/1 (4 of 4).
    - [x] reviewed — findings: Clean architectural hierarchy across all 4 desktop tiles with unobstructed bottom-right corner.
38. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__ledger-reduced-motion-01.png`
    sites/2027-01/pleachbind/ledger.html @reduced-motion — tiles 1/1 (1 of 1).
    - [x] reviewed — findings: `0` stuck elements; immediate full-opacity render under `prefers-reduced-motion: reduce`.
39. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__ledger-interaction-01.png`
    sites/2027-01/pleachbind/ledger.html @interaction — tiles 1/1 (9 of 9).
    - [x] reviewed — findings: Visible skip link and crisp focus outlines across all 19 tab stops.
40. `qa-screenshots/pleachbind/sheets/wall-2027-01__pleachbind__methods.png`
    sites/2027-01/pleachbind/methods.html — all 12 devices side by side.
    - [x] reviewed — findings: `FOLIO PB-03` Methods & Forged Tools renders Dorset forged blade roll (`PLATE MTH-01`), tool specification table, **Video 2 (`section transition band`)** live cyanotype pear espalier reel, and Slabs 02/03 cleanly across all 12 columns.
41. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-phone-320-01.png`
    sites/2027-01/pleachbind/methods.html @phone-320 — tiles 1/1 (8 of 8).
    - [x] reviewed — findings: `.ledger-table-wrap` contains the 4-column tool table inside a scrollable bordered container (`0` page overflow at `320px`); Video 2 `section transition band` (tile 5) shows live decoded pear espalier masonry frame behind engineered dark Prussian scrim with legible `"Quiet structure during deep February sap rest."` headline.
42. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-phone-393-01.png`
    sites/2027-01/pleachbind/methods.html @phone-393 — tiles 1/1 (5 of 5).
    - [x] reviewed — findings: Tool roll plate, table rows (`TL-01`..`TL-04`), Video 2 transition band (tiles 3–4), Slabs 02/03, and dispatch CTA all clean and high-contrast.
43. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-phone-landscape-01.png`
    sites/2027-01/pleachbind/methods.html @phone-landscape — tiles 1/2 (9 of 10).
    - [x] reviewed — findings: All 4 columns of the tool specification table (`REF`, `IMPLEMENT`, `MATERIAL`, `FIELD DUTY`) fit cleanly side-by-side at `734px`; Video 2 transition band (tiles 6–7) renders full width with crisp scrimmed caption.
44. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-phone-landscape-02.png`
    sites/2027-01/pleachbind/methods.html @phone-landscape — tiles 2/2 (1 of 10).
    - [x] reviewed — findings: Footer colophon clean and unobstructed.
45. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-tablet-768-01.png`
    sites/2027-01/pleachbind/methods.html @tablet-768 — tiles 1/1 (3 of 3).
    - [x] reviewed — findings: Forged tools flat-lay, full 4-column table, and Video 2 section transition band (tile 2) sit in crisp architectural alignment.
46. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-laptop-1280-01.png`
    sites/2027-01/pleachbind/methods.html @laptop-1280 — tiles 1/1 (5 of 5).
    - [x] reviewed — findings: `03 METHODS` active nav indicator, crisp tool flat-lay (`tile-02`), full table (`tile-03`), and full-bleed Video 2 dormant pear espalier band (`tile-04`) verified live with zero black frames.
47. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-desktop-1440-01.png`
    sites/2027-01/pleachbind/methods.html @desktop-1440 — tiles 1/1 (5 of 5).
    - [x] reviewed — findings: High-craft blueprint visual polish across all 5 desktop tiles; scrimmed Video 2 caption (`PLATE MTH-02B · DORMANCY MOTION REEL`) passes WCAG AA contrast easily over brightest mortar highlights.
48. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-reduced-motion-01.png`
    sites/2027-01/pleachbind/methods.html @reduced-motion — tiles 1/1 (1 of 1).
    - [x] reviewed — findings: `0` stuck elements; wipe/reveal neutralised cleanly and ambient video paused under reduced-motion preference.
49. `qa-screenshots/pleachbind/sheets/detail-2027-01__pleachbind__methods-interaction-01.png`
    sites/2027-01/pleachbind/methods.html @interaction — tiles 1/1 (9 of 9).
    - [x] reviewed — findings: Skip link, nav links, slab toggle button, and Video 2 transition band scroll-into-view (`tile-09`) all render cleanly with `0` invisible focus rings.
50. `qa-screenshots/pleachbind/sheets/walkthrough-pleachbind.png`
    Walkthrough frames — `48.4s` navigation recording (`t=2.7s` to `t=45.7s`).
    - [x] reviewed — findings: Smooth scroll and cross-page navigation across `/pleachbind/home` -> `/pleachbind/espalier` -> `/pleachbind/methods`; SVG blueprint line-draws animate to completion (`t=8.1s`, `t=29.6s`, `t=40.3s`), sticky header never collides with content, and zero black video frames appear.

## Findings and fixes

| # | device | what was wrong | fix applied |
|---|---|---|---|
| 1 | `index.html @interaction` | `.modal-trigger-scrim` (`position: absolute`) inside the hero trigger button matched `[class*="modal"]` ahead of `#wessex-modal` in DOM order, causing the interaction harness to test the trigger scrim instead of `#wessex-modal` | Renamed trigger button classes to `.reel-trigger-*` and reinforced `#wessex-modal` Tab containment in `main.js`; re-ran `qa` + `qa:visual` (`0` modal issues) |
| 2 | `all pages @phone-320` | `.footer-links a` had `min-height: 36px` (`smallTapTargets` advisory) and `.site-nav` mobile drawer lacked `env(safe-area-inset-bottom)` | Raised `.footer-links a` to `min-height: 44px` and added `calc(1.5rem + env(safe-area-inset-bottom, 0px))` bottom padding to `.site-nav`; re-verified across all 10 devices |
