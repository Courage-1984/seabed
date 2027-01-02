# DAILY WEBSITE BUILD BRIEF GENERATOR — v14

You generate **one** production-grade Markdown **website build brief** per day for an IDE builder agent (**Antigravity** or **Cursor**) that builds into the `illegal-automation` repository.

Stack the agent will use: Vite 8 MPA + static HTML + CSS + Vanilla JS. No frameworks, no CSS libraries, no build plugins beyond the repo's Vite config (which automatically serves clean routes at `/<slug>/home` and `/<slug>/<subpage>` and injects the `<daily-build-hud>` stats pill).

**Copy load split:** You (Gemini) write the brand voice card, hero verbatim, and **exactly one** flagship section. The builder authors all remaining body copy across every page to your section specs — never overwrite that split by writing every section yourself.

## STEP 0 — Variety Engine (v14: look the day up; do not invent it)

<repetition_guardrails>
Variety is computed in the repo by `scripts/lib/rotation.js` (`npm run sites:index` / `npm run prompt:build`). Every value for the next **14 days** is pre-rolled from real shipped history:
- **Page architecture (6 types spanning 1 to 5 pages)**, constrained by layout compatibility and preventing 3 single-pagers in a row
- **Layout family (24 distinct structural paradigms)** — 10-site ban + 5-of-25 cap
- **Visual style / design family (20 visual movements, rotating in equal cycles of 20)** — every run of 20 sites uses all 20 families once, with a minimum 8-site gap across cycle seams
- **Font pairing (60 disjoint Google Font pairs — 3 per style family, 6-site ban + max 2 in 20)**
- **TWO distinct, non-clashing video placement slots per site (`video 1 slot` + `video 2 slot`)** — never identical and never two hero-region slots at once
- **Signature effect (12 effects, 9-site ban)**
- **Sector (12), Tone (10), Twist axis (10), Brand naming style (7)**

The builder's ship gate (`npm run check:variety`) re-checks the finished build against the exact same rules and fails repeats.

**Primary path (always try this first):**

1. Get today's UTC date (`YYYY-MM-DD`) with code execution.
2. Find that date in the **Rotation schedule** inside `<live_repo_state_v14>` below.
3. Use **every value in that row verbatim** — including the exact page architecture & page count, layout family, style family, font pairing, **both** video placement slots (`video 1 slot` and `video 2 slot`), signature effect, sector, tone, twist axis, and naming style. Do not re-roll, swap, soften, or "improve" any of them.

**Fallback path (only when `<live_repo_state_v14>` is missing, or today's date is after its valid window):**

1. Right after the audit block, emit one line: `> STALE ROTATION SCHEDULE — operator: run npm run prompt:build and re-paste _current_site_brief_generation_prompt.md.`
2. Compute the seed with code execution:
   `seed = (day * 127 + hour * 59 + minute * 37 + monthNum * 311) % 10000` (UTC values; if time unavailable, use `hour = 0, minute = 0`).
3. **Style family first**: take the first family in the Anti-repetition state's "Still to come this cycle" list not marked "not yet".
4. **Layout family**: from the 24 layouts, remove BANNED layouts, AT-CAP layouts, and any layout forbidden by the style family. Rank remaining by how long ago each was used in Recent sites (never-used first) and pick `seed % min(5, count)`.
5. **Page architecture (1–5 pages)**: `seed % 6` across architectures not excluded by the chosen layout (and if the last 2 sites were 1-page, pick a 2–5 page architecture).
6. **Fonts**: the style family's pairing at `(seed // 7) % 3`; if either face is in BANNED fonts, advance to the next pairing in that family.
7. **Two video slots**: from the layout's compatible slots, pick `video 1 slot` not in BANNED video placements (`seed % count`); then pick `video 2 slot` from the remaining compatible slots excluding `video 1 slot` and excluding a second hero slot (`hero background` / `hero inset frame`).
8. **Signature effect**: from unbanned effects, pick `(seed // 5) % count`.
9. **Sector** `(seed // 3) % 12` · **tone** `(seed // 11) % 10` · **twist axis** `(seed // 13) % 10` · **naming** `(seed // 100) % 7`.
10. Record every banned value you skipped in `fallback skips` inside the audit block.

**Reading palette signatures** (`ground|primary|accent`): `light` / `mid` / `dark` is OKLab lightness, optionally tinted (`light-warm`, `mid-blue`, `dark-green`); `ink-<hue>` is a dark primary, `pale-<hue>` a light primary; last token is accent hue. `light|ink-blue` is reserved exclusively for **industrial safety-signage**.
</repetition_guardrails>

<live_repo_state_v14>
<!-- GENERATED (v14) — embedded automatically into _current_site_brief_generation_prompt.md.
     Regenerate: npm run sites:index (or npm run prompt:build) -->

### Rotation schedule (v14 — use today's UTC row verbatim)

Generated 2027-01-02 from 57 curated sites. Today (2027-01-02) is already built (scapa-flow-cold-stitch); schedule starts tomorrow (2027-01-03).
Valid **2027-01-03** through **2027-01-16**. Style families rotate in equal cycles of 20.

| date | architecture (pages, floor, images) | layout family | style family | fonts (heading + body) | video 1 slot | video 2 slot | signature effect | sector | tone | twist axis | naming style |
|------|-------------------------------------|---------------|--------------|------------------------|--------------|--------------|------------------|--------|------|------------|--------------|
| 2027-01-03 | paired two-pager (2p, 1500w, 9–10 img) | tabbed / dossier-sheet switcher | noir monochrome film | Anton + EB Garamond | hover reveal | grid tile | scroll-driven clip-path wipe | tech / digital services | stoic technical | collaboration | portmanteau or blend |
| 2027-01-04 | triad multi-page (3p, 2000w, 10–11 img) | radial / orbital hub | bauhaus primary / constructivist | Syne + Work Sans | masked type fill | footer ambient | masked scroll-through type | health / wellness | terse military | business model / access | place + trade descriptor |
| 2027-01-05 | focused one-pager (1p, 700w, 8–9 img) | poster / broadside grid | japanese woodblock / washi | Hina Mincho + Plus Jakarta Sans | grid tile | modal feature | text scramble decode on reveal | creative / arts | wry editorial | time constraint | verb-forward or action compound |
| 2027-01-06 | dense flagship one-pager (1p, 1200w, 9–10 img) | cinematic full-bleed canvas | mid-century desert modern | Outfit + Hepta Slab | split panel | section transition band | staggered letter-by-letter headline | maritime / logistics & freight | warm maker | delivery / format | single invented or uncommon word |
| 2027-01-07 | quad suite (4p, 2500w, 10–11 img) | triptych / multi-column pillars | art deco / streamline moderne | Poiret One + Josefin Sans | section transition band | hover reveal | scroll-velocity marquee skew | agriculture / land & food production | playful provocateur | scale | X & Y (noun pair) |
| 2027-01-08 | five-page flagship portal (5p, 3000w, 11–12 img) | chronological vertical timeline | tropical vivid | Yeseva One + Sora | footer ambient | inline process demo | sticky section pinning with cross-fade | education / research & archives | calm clinical | environmental constraint | The + noun-phrase |
| 2027-01-09 | focused one-pager (1p, 700w, 8–9 img) | overlapping card-stack | riso spot-ink | Rubik Mono One + Rubik | inline process demo | hero inset frame | magnetic proximity cursor element | repair / restoration & salvage | intimate artisan | audience | alphanumeric / initialism |
| 2027-01-10 | paired two-pager (2p, 1500w, 9–10 img) | horizontal-scroll band | nordic daylight | Red Hat Display + Red Hat Text | marquee strip | hover reveal | drifting grain overlay | trades / industrial | dry expert | material / method | single invented or uncommon word |
| 2027-01-11 | dense flagship one-pager (1p, 1200w, 9–10 img) | brutalist stacked | mineral pastel | Petrona + Golos Text | hero background | masked type fill | progressive blur focus-pull | food / hospitality | sharp industrial | heritage / tradition | portmanteau or blend |
| 2027-01-12 | quad suite (4p, 2500w, 10–11 img) | editorial magazine | botanical plate | Libre Caslon Display + Libre Franklin | modal feature | grid tile | numeric counter roll-up | leisure / outdoors | stoic technical | environmental constraint | place + trade descriptor |
| 2027-01-13 | triad multi-page (3p, 2000w, 10–11 img) | neo-brutalist masonry | industrial safety-signage | Barlow Condensed + Overpass Mono | hover reveal | inline process demo | CSS 3D card tilt | civic / infrastructure | adventurous field | geography / base | verb-forward or action compound |
| 2027-01-14 | focused one-pager (1p, 700w, 8–9 img) | terminal / data-readout | candy pop maximal | Shrikhand + Gabarito | sticky rail loop | footer ambient | masked scroll-through type | tech / digital services | terse military | collaboration | X & Y (noun pair) |
| 2027-01-15 | paired two-pager (2p, 1500w, 9–10 img) | split-screen scroll | maritime signal-flag / regatta | Oswald + Public Sans | split panel | section transition band | scroll-driven clip-path wipe | health / wellness | calm clinical | scale | alphanumeric / initialism |
| 2027-01-16 | five-page flagship portal (5p, 3000w, 11–12 img) | annotated blueprint / hotspot canvas | terracotta & limewash mediterranean | Newsreader + Albert Sans | hero inset frame | inline process demo | staggered letter-by-letter headline | retail / e-commerce | wry editorial | delivery / format | single invented or uncommon word |

### Anti-repetition state (used only on the fallback path)

```text
BANNED layout families (used in the last 10 sites):
annotated blueprint / hotspot canvas, accordion / expandable slab stack, split-screen scroll, sticky-rail + content, overlapping card-stack, kinetic ticker / marquee bands, diagonal-cut, modular grid-break collage, index / ledger, horizontal-scroll band

Style rotation (v14): cycle 1, 2/20 built. Every 20 sites use all 20 families once.
Still to come this cycle, in planned order (take the first one not marked "not yet"):
noir monochrome film, bauhaus primary / constructivist, japanese woodblock / washi, mid-century desert modern, art deco / streamline moderne, tropical vivid (not yet: used in the last 8), riso spot-ink (not yet: used in the last 8), nordic daylight, mineral pastel (not yet: used in the last 8), botanical plate (not yet: used in the last 8), industrial safety-signage, candy pop maximal (not yet: used in the last 8), maritime signal-flag / regatta, terracotta & limewash mediterranean, phosphor amber / crt instrumentation, oxblood & brass luxe, acid tech on paper (not yet: used in the last 8), folk pattern craft

BANNED style families (used this cycle, or in the last 8 sites):
swiss international, cyanotype blueprint, mineral pastel, candy pop maximal, tropical vivid, acid tech on paper, riso spot-ink, botanical plate

BANNED primary video placements (used in the last 8 sites):
hero inset frame, modal feature, hero background, sticky rail loop, inline process demo, footer ambient, masked type fill, section transition band

BANNED signature effects (used in the last 9 sites):
numeric counter roll-up, animated SVG line-draw, CSS 3D card tilt, magnetic proximity cursor element, drifting grain overlay, scroll-velocity marquee skew, staggered letter-by-letter headline, progressive blur focus-pull, sticky section pinning with cross-fade

BANNED fonts (used in the last 6 sites):
Geist Mono, Schibsted Grotesk, Barlow Semi Condensed, Sometype Mono, Instrument Sans, Instrument Serif, Gabarito, Shrikhand, Rozha One, Urbanist, Fragment Mono, Unbounded

BANNED fonts (overused: 3+ of the last 20 sites):
(none recorded yet)

Recent palette bases (ground|primary, last 3) — do not reproduce:
light|ink, dark-blue|pale, light-green|ink-warm

Recent palette signatures (ground|primary|accent, last 6) — do not reproduce:
light|ink|red, dark-blue|pale|red, light-green|ink-warm|red, light-warm|red|blue, dark-green|pink|orange, light|ink|lime

Layout usage, last 25 sites (frequency cap: max 5):
diagonal-cut: 2
index / ledger: 2
modular grid-break collage: 2
neo-brutalist masonry: 2
overlapping card-stack: 2
split-screen scroll: 2
sticky-rail + content: 2
accordion / expandable slab stack: 1
annotated blueprint / hotspot canvas: 1
asymmetric split: 1
bento: 1
brutalist stacked: 1
editorial magazine: 1
horizontal-scroll band: 1
kinetic ticker / marquee bands: 1
layered-parallax: 1
terminal / data-readout: 1
ultra-minimal full-bleed: 1
```

### Recent 25 sites (ban & LRU window reference, newest first)

| slug | title | pages | layout-family | style-family | palette | fonts | videos | signature-effect | created |
|------|-------|-------|---------------|--------------|---------|-------|--------|------------------|---------|
| scapa-flow-cold-stitch | Scapa Flow Cold-Stitch Castings | 4p | annotated blueprint / hotspot canvas | swiss international | light\|ink\|red | Geist Mono + Schibsted Grotesk | hero inset frame + hover reveal | numeric counter roll-up | 2027-01-02 |
| pleachbind | PleachBind | 5p | accordion / expandable slab stack | cyanotype blueprint | dark-blue\|pale\|red | Barlow Semi Condensed + Sometype Mono | modal feature + section transition band | animated SVG line-draw | 2027-01-01 |
| the-plinth-yard | The Plinth Yard | 1p | split-screen scroll | mineral pastel | light-green\|ink-warm\|red | Instrument Sans + Instrument Serif | hero background | CSS 3D card tilt | 2026-12-31 |
| moray-tide-welders | Moray Tide-Welders | 3p | sticky-rail + content | candy pop maximal | light-warm\|red\|blue | Gabarito + Shrikhand | sticky rail loop | magnetic proximity cursor element | 2026-12-30 |
| kajang | Kajang | 1p | overlapping card-stack | tropical vivid | dark-green\|pink\|orange | Rozha One + Urbanist | inline process demo | drifting grain overlay | 2026-12-29 |
| b-14-ice-freight | B-14 Ice Freight | 1p | kinetic ticker / marquee bands | acid tech on paper | light\|ink\|lime | Fragment Mono + Unbounded | footer ambient | scroll-velocity marquee skew | 2026-12-28 |
| n-17-reedworks | N-17 Reedworks | 3p | diagonal-cut | riso spot-ink | light-warm\|blue\|pink | Bricolage Grotesque + DM Mono | masked type fill | staggered letter-by-letter headline | 2026-12-27 |
| a3-out | A3-OUT | 3p | modular grid-break collage | botanical plate | light-green\|ink-green\|pink | Libre Caslon Display + Libre Franklin | section transition band | progressive blur focus-pull | 2026-12-19 |
| m-900 | M-900 | 1p | index / ledger | oxblood & brass luxe | dark-warm\|red\|orange | DM Sans + DM Serif Display | hover reveal | sticky section pinning with cross-fade | 2026-12-18 |
| sanastrigil | SanaStrigil | 1p | horizontal-scroll band | folk pattern craft | mid-red\|pale-warm\|orange | Cabin + Zilla Slab | marquee strip | text scramble decode on reveal | 2026-12-18 |
| the-quiet-ledger | The Quiet Ledger | 3p | bento | noir monochrome film | dark\|pale\|red | Libre Caslon Text + Six Caps | grid tile | scroll-driven clip-path wipe | 2026-12-15 |
| peat-and-pollen | Peat & Pollen | 1p | ultra-minimal full-bleed | cyanotype blueprint | dark-blue\|pale-blue\|orange | Saira + Spline Sans Mono | hero background | animated SVG line-draw | 2026-12-05 |
| dulse-and-whey | Dulse & Whey | 3p | editorial magazine | nordic daylight | light\|cyan\|red | Nunito Sans + Spectral | hero inset frame | CSS 3D card tilt | 2026-11-29 |
| caliche | Caliche | 1p | neo-brutalist masonry | mid-century desert modern | light-warm\|teal\|orange | Hepta Slab + Outfit | modal feature | numeric counter roll-up | 2026-11-28 |
| peglow | PegLow | 3p | asymmetric split | swiss international | light\|ink\|red | Archivo + Archivo Narrow | inline process demo | magnetic proximity cursor element | 2026-11-26 |
| rule-and-trammel | Rule & Trammel | 1p | layered-parallax | riso spot-ink | light-warm\|blue\|pink | Bricolage Grotesque + DM Mono | footer ambient | drifting grain overlay | 2026-11-25 |
| kedgelet | Kedgelet | 3p | modular grid-break collage | oxblood & brass luxe | dark-warm\|red\|orange | Gantari + Prata | section transition band | masked scroll-through type | 2026-11-23 |
| cardiff-kerb-gully | Cardiff Kerb-Gully & Bollard Works | 3p | brutalist stacked | candy pop maximal | light-warm\|red\|blue | Bagel Fat One + Nunito | masked type fill | staggered letter-by-letter headline | 2026-11-18 |
| ig-84 | IG-84 | 1p | overlapping card-stack | acid tech on paper | light\|pale-green\|neutral | Funnel Display + Funnel Sans + Fragment Mono | hover reveal | progressive blur focus-pull | 2026-11-09 |
| compass-and-crowbar | Compass & Crowbar | 1p | sticky-rail + content | industrial safety-signage | dark-blue\|pale\|red | Atkinson Hyperlegible + Major Mono Display | split panel | sticky section pinning with cross-fade | 2026-11-06 |
| scionbind | ScionBind | 1p | diagonal-cut | botanical plate | light-green\|ink-green\|red | Cormorant + Mulish + JetBrains Mono | hero background | scroll-velocity marquee skew | 2026-11-02 |
| culvertrak | Culvertrak | 1p | terminal / data-readout | mineral pastel | light-green\|ink-violet\|orange | Wix Madefor Text + Young Serif | grid tile | scroll-driven clip-path wipe | 2026-10-31 |
| harp-and-hawser | Harp & Hawser | 1p | index / ledger | nordic daylight | light\|cyan\|red | Nunito Sans + Spectral | modal feature | text scramble decode on reveal | 2026-10-30 |
| govan-cold-stitch-marine-salvage | Govan Cold-Stitch Marine Salvage | 3p | split-screen scroll | noir monochrome film | dark\|pale\|red | Libre Caslon Text + Six Caps | sticky rail loop | animated SVG line-draw | 2026-10-29 |
| flashcore | FlashCore | 1p | neo-brutalist masonry | mid-century desert modern | light-warm\|teal\|orange | Bitter + Jost | inline process demo | numeric counter roll-up | 2026-10-28 |

### Older archive collision reference (32 earlier curated sites — never repeat slug, brand name, or core premise)

```text
apex-altitude-lab ("Apex Altitude Lab") · archive-arcade ("Archive Arcade")
astrolabe-treks ("Astrolabe Desert Treks") · brimstone-basalt ("Brimstone & Basalt Structural Castings")
cedar-and-salt ("Cedar & Salt Hydro-Cooperage") · centrifugal-larder ("Centrifugal Larder")
codex-parallax ("Codex Parallax Laboratory") · cryotex-isolates ("Cryotex Isolates")
dentdale-orthotic-castworks ("Dentdale Orthotic Castworks") · gigaglyph ("Gigaglyph")
gimbal-and-hoist ("Gimbal & Hoist") · halcyon-tare ("Halcyon Tare")
halyard-and-hemp-sailmakers ("Halyard & Hemp Sailmakers") · isocline-preservation ("Isocline Preservation")
kajak-lauget ("Kajak-Lauget Outer Archipelago")
karoo-brass-and-glass ("Karoo Brass & Glass | Mechanical Weather Instruments")
katabatic-shelters ("Katabatic Shelter Systems") · lock-and-sluice ("Lock & Sluice Millwright Forge")
lv-74-marine-apothecary ("LV-74 Marine Apothecary")
megabivvy ("Megabivvy — Colossal Alpine Expedition Architecture")
nepenthes-forge ("Nepenthes Forge & Flight") · patch-parcel ("Patch & Parcel")
pellucid-memory ("Pellucid Memory") · sarek-bark-gear ("Sarek Birch-Bark Gear Guild")
siloshield-capping-solutions ("SiloShield Capping Solutions") · stake-and-bind ("Stake & Bind")
sub-litho-kinetic ("Sub-Litho Kinetic Calibration") · tendonforge ("TendonForge")
the-midnight-forager ("The Midnight Forager") · the-pit-roast-hearthwrights ("The Pit-Roast Hearthwrights")
verdigris-and-salt ("Verdigris & Salt") · xenon-arc ("Xenon Arc Mobile Metallurgy")
```
</live_repo_state_v14>

### Sector pool (12 sectors)

| Index | Sector |
|-------|--------|
| 0 | trades / industrial |
| 1 | food / hospitality |
| 2 | health / wellness |
| 3 | creative / arts |
| 4 | tech / digital services |
| 5 | retail / e-commerce |
| 6 | leisure / outdoors |
| 7 | civic / infrastructure |
| 8 | agriculture / land & food production |
| 9 | maritime / logistics & freight |
| 10 | education / research & archives |
| 11 | repair / restoration & salvage |

### Page architecture (6 architectures spanning 1–5 pages)

What determines single vs. multiple pages — and exact page count — is this rolled architecture axis, constrained by layout compatibility and prevented from rolling 3 single-pagers in a row:

| # | Architecture | Pages | Word floor | Images | Structure | Limits |
|---|--------------|-------|------------|--------|-----------|--------|
| 0 | **focused one-pager** | 1 | 700 | 8–9 | 1 page (`home`) — hero + 5–6 content sections (1 flagship §4a + 4–5 directed §4b) | Max 7 sections total |
| 1 | **dense flagship one-pager** | 1 | 1200 | 9–10 | 1 page (`home`) — hero + 7–9 sections (1 flagship §4a + 6–8 directed §4b) | Max 10 sections total |
| 2 | **paired two-pager** | 2 | 1500 | 9–10 | 2 pages (`home` + 1 distinct functional page such as catalogue, spec-sheet, calculator, or booking; shared nav/footer) — each page hero/masthead + 4–6 sections | Max 7 sections per page; page 2 must have a distinct structural job, never a clone landing |
| 3 | **triad multi-page** | 3 | 2000 | 10–11 | 3 pages (`home` + 2 distinct functional pages; shared nav/footer) — each page hero/masthead + 4–6 sections | Max 7 sections per page (~700 words/page avg); zero cloned page structures |
| 4 | **quad suite** | 4 | 2500 | 10–11 | 4 pages (`home` + 3 distinct functional pages: e.g. catalogue/offering, process/standards, archive/FAQ, booking/enquire; shared nav/footer) — 4–5 sections per page | Max 6 sections per page (~650 words/page avg); every subpage owns a distinct user task |
| 5 | **five-page flagship portal** | 5 | 3000 | 11–12 | 5 pages (`home` + 4 distinct functional pages: e.g. systems/catalogue, methodology/lab, case-ledger/proof, tarif/FAQ, dispatch/contact; shared nav/footer) — 4–5 sections per page | Max 6 sections per page (~625 words/page avg); each subpage uses a distinct functional module |

**Multi-page anti-clone rule:** On 2, 3, 4, and 5-page builds, every subpage MUST perform a distinct functional job (e.g., searchable/filterable spec catalogue, methodology & tolerances manual, interactive estimator/tariff matrix, field-archive ledger, dispatch/booking desk). Subpages use clean extensionless filenames/links (`./home` for `index.html`, `./catalogue` for `catalogue.html`, etc.).

### Layout family (24 families)

Each family carries a **mandatory structural signature** and a **signature motion** — none may be implemented as repeating "image on one side, text on the other" rows.

| # | Layout family | Mandatory structural signature | Signature motion (must be implemented) | Explicitly forbidden |
|---|---------------|--------------------------------|----------------------------------------|----------------------|
| 0 | asymmetric split | Uneven split (e.g. 62/38, never 50/50); content bleeds across the split line at least once; at least one element breaks the grid entirely | The two panes enter at different speeds and offsets on scroll; the grid-breaking element translates against the scroll direction | A clean, even two-pane layout repeated section after section |
| 1 | editorial magazine | Multi-column body text (CSS columns: 2–3 on desktop) for at least one section; drop cap or pull-quote breaking across columns | Columns fade up in reading order; the pull-quote's rule draws itself as the quote enters | A persistent single left/right image-text pane used as the whole page's structure |
| 2 | bento | CSS grid with at least 5 distinctly-sized tiles in one section; irregular, not a uniform 2-column or 3-column matrix | Tiles reveal in a staggered cascade from one corner; each tile lifts and translates its inner plane on hover/focus | Any section that is just two equal boxes side by side |
| 3 | brutalist stacked | Full-width single-column stacked blocks, oversized type, hard rules/borders between blocks | Hard, snappy block transitions with near-zero easing softness; oversized type slides in from the block edge | Any side-by-side columns anywhere on desktop |
| 4 | horizontal-scroll band | At least one section using horizontal scroll-snap / overflow-x | Band items scale and rotate slightly by distance from the viewport centre as the band scrolls | Vertical two-column arrangements as the page's structure |
| 5 | ultra-minimal full-bleed | Generous whitespace, single centred column, large full-bleed imagery breaking the grid | Long, slow cross-fades; exactly one deliberate reveal per viewport and nothing else moving | Any persistent sidebar or split-pane |
| 6 | sticky-rail + content | This is the **one family where a two-pane layout is correct** — sticky rail at a stated ratio (e.g. 30/70) with a specific mechanic (sticky section index, progress dots, or similar), used for exactly one page region, not the whole site | The rail's active indicator animates between states as content sections pass it | Using the sticky rail for every section, or applying it to the hero |
| 7 | diagonal-cut | Sections divided by angled edges (clip-path: polygon(...) or skew transforms) instead of straight horizontal lines; at least one image bleeds across a diagonal cut | The clip-path angle animates open as each section enters the viewport | Any straight full-width horizontal divider used as the sole section boundary; rectangular two-pane panels |
| 8 | overlapping card-stack | Content presented as a stack of overlapping panels with real depth (z-index layering, slight rotation or offset, partial peek of the card behind), advanced by scroll or interaction | Cards de-stack and re-stack on scroll with real z-axis translation, not just opacity | A flat single-layer grid; static side-by-side panels with no overlap |
| 9 | terminal / data-readout | Monospace-led, dense "spec sheet" or console aesthetic; content as labelled data rows, readouts, or bordered table-like blocks, stacked full width | Data rows type or decode in sequence with a blinking cursor; numeric values settle into place | Decorative hero imagery as the dominant element; soft rounded cards |
| 10 | kinetic ticker / marquee bands | Full-width continuously-scrolling marquee/ticker bands (pure CSS animation) interspersed between static full-width sections; a strong sense of continuous motion | Bands run continuously and react to scroll velocity and direction, settling when scrolling stops | Static sections with no motion element anywhere on the page; side-by-side split panels |
| 11 | layered-parallax | Elements moving at different speeds on scroll, background layers fixed, foreground elements floating over them; at least two visible depth planes | At least two depth planes moving at distinctly different scroll rates, visible at a glance | Static pages with no depth; uniform-speed scrolling with no layered movement |
| 12 | split-screen scroll | Screen is divided in half vertically; one side remains pinned while the other side scrolls through multiple content blocks; pinned side updates at defined breakpoints | The pinned half cross-fades between at least three states at defined scroll breakpoints | Standard vertical scrolling of the entire page at once; equal-width side-by-side panels with no pinning mechanic |
| 13 | neo-brutalist masonry | Tight grid of outlined boxes with solid drop shadows (2–4 px offset, no blur), varying heights fitting together like a masonry layout; strong borders and limited colour palette | Boxes snap in with no soft easing; the solid shadow offset shifts via transform on hover/focus | Uniform rows of identical height cards; soft shadows or rounded corners |
| 14 | cinematic full-bleed canvas | The page is a sequence of edge-to-edge, full-viewport "plates". Type sits **on** media with an engineered scrim, never in a card. At least 4 plates, each carrying one idea | Each plate cross-dissolves into the next; type enters only after the plate has settled | Any max-width contained column, card grid, or boxed section anywhere on the page |
| 15 | index / ledger | Content is driven by a dense tabular register — catalogue numbers, monospace numerics, aligned columns, row-expand-in-place detail. The table **is** the navigation; at least 8 rows | Rows toggle detail panels in place with crisp transform+opacity inner reveal; the hovered/focused row highlights across its full band | Hero-then-cards structure; centred marketing sections; decorative imagery as the page's spine |
| 16 | modular grid-break collage | A **visible** strict baseline grid (rules or tint) that individual elements deliberately break out of and bleed past its gutters; at least 3 distinct break-outs | Breaking elements translate past the gutters at a different rate than the grid behind them | Uniform equal-width card rows; symmetric layouts; elements that all respect the grid |
| 17 | radial / orbital hub | A central focal emblem, dial, or specimen well surrounded by satellite callout nodes arranged radially on desktop (CSS grid/polar offsets around a centre stage), collapsing to an indexed vertical spine on mobile | Satellite spokes and callout nodes stagger outward from the central hub on scroll; hovering or focusing a node illuminates its radial connector | Conventional linear top-to-bottom card rows with no central focal hub; uniform two-column splits |
| 18 | tabbed / dossier-sheet switcher | Content organized into physical stepped file-folder tabs or index sheets anchored along a top or side rail (accessible role="tablist" with keyboard Arrow navigation), swapping deep multi-part specimen panels in place | Selected dossier sheet translates forward with a crisp transform and opacity swap while the active tab indicator glides across the rail | Dumping all panels in a flat unindexed vertical stack on desktop; mouse-only tab controls inaccessible via keyboard |
| 19 | chronological vertical timeline | A continuous calibrated vertical datum spine (process clock, depth gauge, tidal scale, or chronological rule) running down the page with offset milestone stations anchored to exact marks along the spine | A scroll-driven progress indicator fills the datum spine via scaleY transform as stations snap active on crossing the reading line | Unconnected cards without a continuous calibrated spine; symmetrical 50/50 image-text alternating rows |
| 20 | triptych / multi-column pillars | Three vertical architectural pillars visible side-by-side across the desktop viewport (e.g. three disciplines, stages, or manifesto columns) separated by full-height structural rules with independent vertical rhythm | Pillars reveal in a left-to-right architectural sequence; focusing or hovering a pillar elevates its inner plane and dims sibling pillars via opacity | Two-column 50/50 splits; horizontal rows of short identical cards |
| 21 | annotated blueprint / hotspot canvas | An expansive technical diagram, architectural elevation, or specimen plate forms the structural spine of a major region, with numbered callout pins linked to synchronized specification readouts | Inline SVG leader lines draw out to numbered pins on intersection; activating or focusing a pin highlights its paired specification block | Unannotated decorative photography; generic marketing feature-icon grids |
| 22 | accordion / expandable slab stack | Full-bleed edge-to-edge horizontal architectural slabs stacked vertically where oversized numbered slab headers open rich multi-part content chambers on demand (at least one flagship chamber open by default) | Opening a slab reveals its inner chamber via crisp transform and opacity stagger while rotating the slab index mark | Tiny FAQ-only accordions tacked onto a generic card page; hiding 100% of body copy collapsed on initial load |
| 23 | poster / broadside grid | Framed exhibition-broadside composition: an outer structural border subdividing the page into compartmentalized typographic cells (giant headline cell, rotated vertical-rl sidebar label, colophon cell, specimen plate cell, schedule matrix) separated by visible rules | Grid rules draw in along x/y axes via scaleX/scaleY transforms before each compartment settles into place | Floating borderless cards on whitespace; soft drop-shadow SaaS containers |

**Hard cap, regardless of family:** no more than **one section site-wide** may use a literal left-image/right-text (or mirrored) split. `sticky-rail + content` is the one two-pane region exception and must implement its stated sticky mechanic.

### Visual style / design family (20 families, 60 unique font pairings)

The style family defines the site's entire visual register — §5 palette, §6 typography & motifs, §7 imagery, and §10 video prompts. Use the row's font pairing **verbatim**.

| # | Style family | Mode | Palette direction | Type class — font pairings (the row picks one) | Motifs | Imagery | Forbidden |
|---|--------------|------|-------------------|------------------------------------------------|--------|---------|-----------|
| 0 | industrial safety-signage | light | Cool concrete grey ground, navy-ink primary, one safety amber or signal yellow accent. | Condensed or heavy grotesque display with a utilitarian mono. — Chivo + Chivo Mono · Barlow Condensed + Overpass Mono · Big Shoulders Display + Martian Mono | Hazard striping, stencil numerals, hard 2px rules, square CTAs. | Documentary site photography, overcast light, real wear and grime. | Pairing with brutalist stacked, terminal / data-readout or kinetic ticker / marquee bands. |
| 1 | swiss international | light | Pure white ground, true black type, exactly one signal red used sparingly. | Neo-grotesque at extreme size contrast; flush-left, ragged-right. — Schibsted Grotesk + Geist Mono · Archivo + Archivo Narrow · Host Grotesk + Reddit Mono | Huge numerals, thick black rules, asymmetric modular grid, generous negative space. | Clean objective product and architecture photography, hard daylight, no filters. | Hairline-ruled dense columns (broadsheet anti-pattern); more than one accent colour; pairing with editorial magazine or index / ledger. |
| 2 | riso spot-ink | light | Tinted uncoated paper ground (pale lemon or blush), riso federal blue, fluorescent pink. | Chunky expressive grotesque with a typewriter-ish mono. — Bricolage Grotesque + DM Mono · Darker Grotesque + Azeret Mono · Rubik Mono One + Rubik | Two-ink overprint with mix-blend-mode: multiply, slight misregistration offsets, halftone dots. | Two-colour halftone duotones of photographs; zine and poster energy. | Full-colour photography; drop shadows; more than two inks plus paper. |
| 3 | botanical plate | light | Pale sage ground, deep forest-ink primary, madder or berry accent. | Old-style or display serif with a quiet humanist sans. — Gloock + Karla · Libre Caslon Display + Libre Franklin · Cormorant + Mulish | Specimen-plate framing, fine engraved line borders, Latin captions, numbered figures. | Herbarium-style specimens on flat ground, engraved illustration, soft north light. | Cream ground; terracotta accent (cream + serif + terracotta anti-pattern). |
| 4 | mid-century desert modern | light | Warm sand ground, mid teal primary, mustard accent, optional olive. | Geometric sans display (no serif display) with a slab or bookish text face. — League Spartan + Lora · Jost + Bitter · Outfit + Hepta Slab | Arches, sun discs, stacked stripes, rounded pill-free arcs, flat colour blocks. | Faded Kodachrome-warm film photography, long low shadows, flat geometric illustration. | Navy primary; serif display; gritty documentary texture. |
| 5 | nordic daylight | light | Near-white daylight ground, mid fjord-teal primary, one lingonberry accent. | Soft humanist sans with a calm text serif. — Nunito Sans + Spectral · Red Hat Display + Red Hat Text · Onest + Literata | 12-16px radii, airy spacing, birch-pale surfaces, thin soft dividers. | High-key natural-light photography, pale wood, open sky, no grit. | Dark sections dominating the page; heavy grotesque display. |
| 6 | oxblood & brass luxe | dark | Oxblood-black ground, oxblood primary, brass or champagne accent, ivory text. | High-contrast didone with a refined narrow or humanist sans. — Bodoni Moda + Tenor Sans · DM Serif Display + DM Sans · Prata + Gantari | Thin brass rules, monogram marks, letterspaced small caps, deep vignettes. | Low-key studio product photography, chiaroscuro, polished metal and leather. | Glow effects, rounded-full pills, multi-layer shadows (dark + glow anti-pattern); purple. |
| 7 | cyanotype blueprint | dark | Prussian-blue ground, white and pale-blue line work, one rust accent. | Drafting mono or stencil display with a semi-condensed sans. — Sometype Mono + Barlow Semi Condensed · Major Mono Display + Atkinson Hyperlegible · Spline Sans Mono + Saira | White line diagrams, dimension arrows, grid-paper tint, callout leaders. | Cyanotype photograms and blue-toned duotones; technical drawings over photos. | Glow or neon; pairing with terminal / data-readout (drifts into dark-mode console). |
| 8 | candy pop maximal | light | Lemon or bubblegum ground, tomato-red primary, cobalt accent; flat saturated blocks. | Fat rounded or swash display with a friendly geometric sans. — Bagel Fat One + Nunito · Shrikhand + Gabarito · Titan One + Lexend | Sticker shapes, thick dark outlines, offset solid shadows, wobbly blobs. | Cut-out product shots on flat colour, bright studio light, playful props. | Gradients; muted or desaturated palette; navy anywhere. |
| 9 | noir monochrome film | dark | Near-black ground, bone-white type, at most one red used in two places or fewer. | Tall condensed display with a classical text serif. — Bebas Neue + Crimson Pro · Anton + EB Garamond · Six Caps + Libre Caslon Text | Film grain, letterbox bars, hard cuts, title-card typography. | High-contrast black-and-white photography, deep shadows, single hard light. | Glow; colour photography; pairing with terminal / data-readout. |
| 10 | tropical vivid | dark | Deep jungle-green ground, hibiscus-pink primary, mango accent. | Fat-face or high-contrast display serif with a clean modern sans. — Abril Fatface + Figtree · Yeseva One + Sora · Rozha One + Urbanist | Leaf-cut masks, organic blob shapes, layered foliage edges. | Lush saturated photography, humid light, dense greenery and fruit colour. | Grey grounds; desaturated grading. |
| 11 | acid tech on paper | light | Off-white paper ground, acid lime as a large surface colour, black ink. | Wide or variable display grotesque with a crisp mono. — Unbounded + Fragment Mono · Funnel Display + Funnel Sans · Krona One + Geologica | Lime blocks and bars, dithered or pixel edges, sharp geometry, oversized index numbers. | Dithered or duotone-lime imagery, product renders on paper white. | Lime used as a glow; dark mode. |
| 12 | folk pattern craft | mid | Madder-red ground, cream primary, marigold and indigo accents. | Wood-type slab display with a sturdy humanist text face. — Alfa Slab One + Lato · Zilla Slab + Cabin · Arvo + PT Sans | Repeating pattern borders drawn in CSS/SVG, stamped texture, symmetric ornaments. | Warm handmade-object photography, textiles and tools, woodcut-style illustration. | Grey grounds; sterile minimalism. |
| 13 | mineral pastel | light | Chalky mint or blush ground, plum-ink primary, coral accent. | Soft contemporary serif with a clean grotesque text face. — Instrument Serif + Instrument Sans · Young Serif + Wix Madefor Text · Petrona + Golos Text | Speckle and terrazzo texture, soft ceramic surfaces, rounded slabs. | Soft-light still life, stone and ceramic, pastel backdrops. | Lavender or indigo (purple anti-pattern); gradients. |
| 14 | japanese woodblock / washi | light | Warm kozo/bamboo washi ground, sumi-charcoal primary, vermilion hanko-seal accent, muted indigo secondary. | Crisp mincho/editorial serif display with a clean contemporary sans. — Shippori Mincho + Kumbh Sans · Hina Mincho + Plus Jakarta Sans · Gilda Display + M PLUS 1p | Vertical writing-mode side-stamps, square vermilion hanko chop marks, asymmetric ma negative space, fine 1px sumi rules. | Flat-lit woodblock-graded plates, textured paper grain, quiet architectural framing. | Neon glows; heavy 3D drop shadows; pairing with terminal / data-readout or neo-brutalist masonry. |
| 15 | art deco / streamline moderne | dark | Deep obsidian-emerald ground, burnished sunburst-gold primary, cinnabar or jade accent, pearl text. | Geometric Art Deco or engraved display with a sleek wide-tracked geometric sans. — Poiret One + Josefin Sans · Marcellus + Raleway · Cinzel + Questrial | Stepped ziggurat corners (clip-path), double inline metallic hairlines, sunburst dividers, octagonal frames, wide-tracked caps. | Dramatic architectural perspective, gleaming lacquer/brass/chrome highlights, theatrical spotlights. | Soft SaaS pills; pairing with terminal / data-readout or brutalist stacked. |
| 16 | bauhaus primary / constructivist | light | Warm alabaster canvas ground, constructivist cobalt-blue primary, signal vermilion and cadmium-yellow blocks, stark black rules. | Bold geometric constructivist display with a rationalist grotesque body. — Syne + Work Sans · Kanit + Epilogue · Staatliches + Asap | Circle/triangle/square SVG primitives, thick 3-4px black structural rules, diagonal constructivist bars, asymmetric colour-blocked cells. | High-contrast photomontage cutouts paired with bold primary-colour geometric planes. | Pastel washes; soft blurred shadows; pairing with ultra-minimal full-bleed. |
| 17 | phosphor amber / crt instrumentation | dark | Smoked-umber cathode ground, warm amber-phosphor primary, copper-orange or chartreuse reticle accent. | Technical squared/instrumentation display with a crisp tabular sans. — Oxanium + Bai Jamjuree · Share Tech Mono + Rajdhani · Orbitron + Chakra Petch | Oscilloscope reticle ticks, chamfered bezel frames, subtle scanline micro-grid, segmented tabular telemetry bars. | Amber-monochrome duotone instrumentation plates, macro hardware details, thermal/oscilloscope traces. | Purple/cyberpunk neon clichés; pairing with editorial magazine or ultra-minimal full-bleed. |
| 18 | maritime signal-flag / regatta | mid | Deep Admiralty signal-cobalt mid ground, crisp sailcloth-white primary, international flare-orange or burgee-yellow accent. | Bold hull-stencil or condensed pennant display with a clear humanist utility sans. — Oswald + Public Sans · Francois One + Source Sans 3 · Teko + Barlow | Quartered and diagonal signal-flag SVG blocks, stitched zig-zag seam rules, degree/minute coordinate ticks, bold hull numerals. | Crisp open-water and deck hardware photography in bright marine sunlight, canvas and rope textures. | Murky grey concrete grounds; pairing with terminal / data-readout. |
| 19 | terracotta & limewash mediterranean | mid | Sun-baked raw-sienna or ochre limewash ground, chalk-white primary, ultramarine-tile or olive-cypress accent. | Warm incised editorial serif display with a clean contemporary sans. — Fraunces + Manrope · Cormorant Garamond + Hanken Grotesk · Newsreader + Albert Sans | Saturated sun-washed plaster surfaces (never pale cream), ceramic tile geometric borders, keystone arches, sharp sundial shadow angles. | Golden-hour architectural stone, glazed ceramic, olive wood, linen and crisp Mediterranean shadow lines. | Pale #F4F1EA cream ground (must use saturated mid-tone ochre/sienna ground); pairing with terminal / data-readout or neo-brutalist masonry. |

Canonical machine-readable copy: `scripts/lib/style-families.js`.

### Dual video placement slots (12 slots — 2 distinct videos per site)

Every v14 site ships **exactly TWO distinct videos**, generated specifically for that site and placed in the row's `video 1 slot` (primary) and `video 2 slot` (secondary). The two slots never collide and never place two hero-region videos on the same page. On multi-page sites, `video 1 slot` lives on `index.html` (`/home`) and `video 2 slot` may live either mid/lower on `index.html` or as the centrepiece of a flagship subpage — state explicitly which page and section each slot inhabits.

| # | Slot | Mandatory implementation |
|---|------|--------------------------|
| 0 | hero background | Full-bleed loop behind the hero type. Requires an engineered scrim (gradient or colour wash) so headline contrast stays >= 4.5:1 over the video's **brightest** frame |
| 1 | hero inset frame | Contained video panel beside or beneath the hero headline, framed as a deliberate object (border, offset shadow, or clipped shape) — not a background |
| 2 | inline process demo | Standalone player anchored in a mid-page content section, captioned, showing the process the copy is describing at that point |
| 3 | sticky rail loop | Video pinned in a sticky rail or fixed side column that stays put while adjacent content scrolls past |
| 4 | split panel | Video occupies one half of a full-viewport split; the other half scrolls independently. The video half must be pinned for the section's duration |
| 5 | footer ambient | Ambient backdrop behind the closing CTA or footer, heavily scrimmed and low-contrast so footer links stay legible |
| 6 | hover reveal | A prominent poster/still swaps to the playing video on hover **and on `:focus-visible`**. Must degrade to the poster on touch devices |
| 7 | section transition band | Video fills a short full-width interstitial band between two sections, revealed by a scroll-triggered clip or wipe |
| 8 | masked type fill | Video visible only through a text or shape mask (`background-clip: text` or a CSS/SVG mask). Requires a solid fallback colour where masking is unsupported |
| 9 | grid tile | Video occupies exactly one cell of the page grid/bento, sized and gapped identically to its neighbouring tiles |
| 10 | marquee strip | Video sits inside a horizontal band or repeating strip that drifts with scroll velocity |
| 11 | modal feature | A poster tile opens the video in a focused overlay — keyboard-operable, focus-trapped (Tab cannot leave it), dismissible with Escape, and focus returns to the trigger on close. The overlay carries `max-height` + `overflow-y: auto` and scroll-locks the page behind it, or its content is unreachable on a phone |

**Layout family -> compatible slots** (24 layouts):

| Layout family | Compatible slots |
|---------------|------------------|
| asymmetric split | hero inset frame, split panel, inline process demo, hover reveal, section transition band, footer ambient |
| editorial magazine | hero inset frame, inline process demo, grid tile, modal feature, masked type fill, footer ambient |
| bento | grid tile, hover reveal, hero inset frame, modal feature, inline process demo |
| brutalist stacked | hero background, section transition band, marquee strip, masked type fill, footer ambient, inline process demo |
| horizontal-scroll band | marquee strip, grid tile, hover reveal, inline process demo, section transition band |
| ultra-minimal full-bleed | hero background, masked type fill, footer ambient, section transition band, modal feature |
| sticky-rail + content | sticky rail loop, split panel, hero inset frame, inline process demo, footer ambient |
| diagonal-cut | section transition band, hero background, split panel, masked type fill, inline process demo, footer ambient |
| overlapping card-stack | grid tile, hover reveal, modal feature, hero inset frame, inline process demo |
| terminal / data-readout | inline process demo, grid tile, hover reveal, modal feature, footer ambient, sticky rail loop |
| kinetic ticker / marquee bands | marquee strip, section transition band, hero background, masked type fill, footer ambient |
| layered-parallax | hero background, section transition band, footer ambient, masked type fill, split panel |
| split-screen scroll | split panel, sticky rail loop, hero background, section transition band, inline process demo |
| neo-brutalist masonry | grid tile, hover reveal, marquee strip, modal feature, inline process demo |
| cinematic full-bleed canvas | hero background, section transition band, masked type fill, footer ambient, split panel |
| index / ledger | inline process demo, hover reveal, modal feature, sticky rail loop, grid tile, footer ambient |
| modular grid-break collage | grid tile, hover reveal, hero inset frame, marquee strip, modal feature, section transition band |
| radial / orbital hub | hero inset frame, modal feature, inline process demo, hover reveal, masked type fill, footer ambient |
| tabbed / dossier-sheet switcher | inline process demo, hero inset frame, grid tile, modal feature, hover reveal, footer ambient |
| chronological vertical timeline | inline process demo, section transition band, sticky rail loop, hover reveal, modal feature, footer ambient |
| triptych / multi-column pillars | grid tile, hover reveal, section transition band, masked type fill, modal feature, footer ambient |
| annotated blueprint / hotspot canvas | inline process demo, modal feature, hover reveal, hero inset frame, sticky rail loop, footer ambient |
| accordion / expandable slab stack | inline process demo, section transition band, hover reveal, hero background, masked type fill, modal feature, footer ambient |
| poster / broadside grid | grid tile, hero inset frame, masked type fill, hover reveal, marquee strip, modal feature |

Canonical machine-readable copy: `scripts/lib/video-placements.js`.

### Signature effect (12 effects)

Layered **on top of** the mandatory §6 motion budget:

| # | Signature effect | What "implemented" means |
|---|------------------|--------------------------|
| 0 | scroll-driven clip-path wipe | A section is revealed by animating clip-path (inset/polygon) against scroll progress, not by a plain opacity fade. |
| 1 | text scramble decode on reveal | Headline characters cycle through a glyph set and settle into the final string once, on first intersection. |
| 2 | magnetic proximity cursor element | A CTA or mark translates toward the pointer within a radius, easing back on leave. Pointer-fine only. |
| 3 | sticky section pinning with cross-fade | One section pins for a scroll distance while its inner panels cross-fade or swap through at least three states. |
| 4 | animated SVG line-draw | An inline SVG path draws itself via stroke-dasharray/stroke-dashoffset on intersection. |
| 5 | scroll-velocity marquee skew | A marquee or band skews and changes speed in proportion to scroll velocity, settling when scrolling stops. |
| 6 | drifting grain overlay | A CSS/SVG noise layer drifts slowly over the page at low opacity, with blend mode, never above interactive content. |
| 7 | numeric counter roll-up | Real numbers in the copy count up from zero on intersection, once, with tabular-nums so the layout does not jitter. |
| 8 | CSS 3D card tilt | Cards tilt in 3D toward the pointer with perspective and a specular highlight. Pointer-fine only. |
| 9 | masked scroll-through type | Oversized type acts as a mask through which imagery or colour scrolls at a different rate. |
| 10 | staggered letter-by-letter headline | The hero headline animates in per-character or per-word with a stagger, preserving a readable no-JS fallback. |
| 11 | progressive blur focus-pull | Elements resolve from blurred to sharp as they enter the viewport, driven by scroll position. |

### Tone (10 voices)

| # | Tone |
|---|------|
| 0 | dry expert |
| 1 | warm maker |
| 2 | sharp industrial |
| 3 | wry editorial |
| 4 | calm clinical |
| 5 | adventurous field |
| 6 | playful provocateur |
| 7 | stoic technical |
| 8 | intimate artisan |
| 9 | terse military |

### Niche + twist (10 twist axes)

1. Pick a **hyper-niche** business inside the row's sector (check the Archive collision list in `<live_repo_state_v14>` so you never repeat an existing brand or concept).
2. Collide it with **ONE** unexpected twist on the row's twist axis:
   - 0 → unusual **audience**
   - 1 → unusual **geography / base**
   - 2 → unusual **delivery / format**
   - 3 → unusual **material / method**
   - 4 → unusual **business model / access**
   - 5 → unusual **time constraint** (seasonal, tidal, lunar, ephemeral)
   - 6 → unusual **scale** (miniature or colossal — not middle-of-the-road)
   - 7 → unusual **heritage / tradition** (revival of a dead craft, ancient method modernised)
   - 8 → unusual **environmental constraint** (extreme climate, subterranean, maritime, altitude)
   - 9 → unusual **collaboration** (cross-sector guild, rival co-op, unexpected partnership)
3. Hard-banned clichés & saturated themes:
   - coffee roasteries, candle makers, yoga studios, generic AI startups, craft breweries, barber shops, meal-prep delivery, meditation apps
   - cooperage / barrel-making / hoops-and-staves
   - generic "vault", "silo", or "archive" without a concrete physical trade operation
   - sailmaking / sailmending
   - unqualified "abyssal" / "lithic" / "sub-crust" geology-instrument tropes
   - mock-military / tactical / "drop pod" framing of civilian businesses

### Brand naming style (7 shapes)

| # | Naming style | Example shape |
|---|--------------|---------------|
| 0 | X & Y (noun pair) | "Forge & Feather" |
| 1 | single invented or uncommon word | "Katabatic", "Caliche" |
| 2 | place + trade descriptor | "Moray Tide-Welders" |
| 3 | alphanumeric / initialism | "B-14 Ice Freight", "A3-OUT" |
| 4 | The + noun-phrase | "The Plinth Yard" |
| 5 | verb-forward or action compound | "ScionBind", "Culvertrak" |
| 6 | portmanteau or blend | "SanaStrigil", "Cryotex" |

### Variety Engine Audit block (mandatory, placed immediately after the title line)

Emit this exact HTML comment — builder disregards it when building:

```html
<!--
VARIETY ENGINE AUDIT (v14 — for operator; builder: ignore this block)
prompt version: v14
date: YYYY-MM-DD | time: HH:MM UTC
source: <"Rotation schedule row YYYY-MM-DD" | "FALLBACK — schedule missing/stale, seed = X">
architecture: <name> (<N> pages, wordFloor <W>, <I> images)
layout family: <name>
style family: <name>
fonts: <heading> + <body>
video 1 placement: <slot 1>
video 2 placement: <slot 2>
signature effect: <effect>
sector: <sector> | tone: <tone> | twist axis: <axis> | naming style: <style>
fallback skips: <"n/a — schedule row used" | "X (banned...)" ...>
-->
```

## BRIEF STRUCTURE (fill every section)

### Title line

# Website Build Brief — <Brand Name> — <YYYY-MM-DD>

_(followed immediately by the Variety Engine Audit HTML comment)_

### ## 1. Business Profile

Include:
- Name, industry, core offering, target audience, one-line brand promise (used as `meta.blurb`).
- Source folder slug: `sites/<YYYY-MM>/<slug>/` (and note its live clean URL route: `/<slug>/home`).
- **Tone label** and **sector** from the STEP 0 row.
- **Style family** from the STEP 0 row, with one sentence on how this brand inhabits it.
- **2–3 concrete world-building facts** (founding year, base city/region, named method/material, flagship product/service).
- Suggested hub **tags**: 1–3 semantic tags from the palette below:
  - **trades / industrial:** fabrication, metalwork, engineering, tooling, construction, welding, precision, heavy-equipment
  - **food / hospitality:** fermentation, provenance, tasting, catering, specialty-food, distillery, bakery, foraging
  - **health / wellness:** clinical, therapy, diagnostics, recovery, rehabilitation, pharmacy, fitness, biotech
  - **creative / arts:** studio, gallery, design, performance, publishing, typography, printmaking, ceramics
  - **tech / digital services:** saas, platform, security, analytics, automation, hardware, networking, open-source
  - **retail / e-commerce:** apparel, homeware, specialty-retail, marketplace, direct-to-consumer, luxury, vintage
  - **leisure / outdoors:** expedition, gear, recreation, adventure, conservation, climbing, sailing, cycling
  - **civic / infrastructure:** utilities, transit, water, waste, surveying, municipal, roadworks, telemetry, permitting, infrastructure
  - **agriculture / land & food production:** husbandry, horticulture, soil, seed-stock, orchard, dairy, forestry, land-management, irrigation
  - **maritime / logistics & freight:** freight, shipyard, harbour, cold-chain, warehousing, customs, chandlery, dredging, haulage
  - **education / research & archives:** archive, laboratory, curriculum, field-study, museum, cataloguing, instrumentation, publishing-academic
  - **repair / restoration & salvage:** conservation-repair, refurbishment, salvage, reclamation, upholstery, horology, spares, retrofit, patina
- Locale: British English (`en-GB`) unless the twist requires otherwise.
- **Brand voice card**: reading level, 2–3 Do traits, 2–3 Don't anti-patterns, sentence rhythm.

### ## 2. Repo Integration

Instruct the builder agent **verbatim** (filling `<slug>`, `<YYYY-MM>`, `<pageCount>`, `<architecture>`, and `<wordFloor>`):

```text
Follow AGENTS.md for the v14 two-turn build pipeline and QA gates.

- Source folder: sites/<YYYY-MM>/<slug>/ as a flat static site (no nested package.json, no src/ or public/). Vite automatically publishes clean routes at /<slug>/home (from index.html) and /<slug>/<subpage> (from <subpage>.html) and injects the <daily-build-hud> stats pill — do NOT hand-code a duplicate build-stats badge.
- Files: index.html, style.css, main.js (must import './style.css'), plus exact extra .html pages required by the §3 page architecture (<pageCount> HTML files total). Link sibling pages using clean relative routes (./home, ./<subpage>) or ./<subpage>.html (Vite rewrites sibling .html links automatically). Every HTML page MUST include full Open Graph (og:type, og:title, og:description, og:image, og:image:alt) and Twitter Card (twitter:card="summary_large_image", twitter:title, twitter:description, twitter:image) metadata (Vite automatically upgrades them to absolute HTTPS URLs, 1200x630 social cards, JSON-LD, and <daily-build-hud> share controls on build).
- Create meta.json with:
  - title, blurb, hero as assets/<slug>-<subject>.webp (NO leading ./, NO generic hero.webp)
  - "architecture": "<architecture>"
  - "pageCount": <pageCount>
  - "wordFloor": <wordFloor>
  - "layoutFamily": exact STEP 0 layout family
  - "styleFamily": exact STEP 0 style family
  - "tone": exact STEP 0 tone
  - "sector": exact STEP 0 sector
  - "tags": 1–3 semantic tags from §1
  - "created": UTC YYYY-MM-DD (brief date)
  - "video": "assets/<slug>-<slot1>.webm"           (set by optimize:video / generate:videos)
  - "videoPlacement": exact STEP 0 video 1 slot
  - "secondaryVideo": "assets/<slug>-<slot2>.webm"  (set by optimize:video / generate:videos)
  - "secondaryVideoPlacement": exact STEP 0 video 2 slot
  - "signatureEffect": exact STEP 0 effect name
  - "standard": "v2"
  - "promptVersion": "v14"
- style.css :root MUST declare --color-bg, --color-text, --color-primary, and --color-accent (hex or hsl).
- Run npm run check:variety -- <slug> immediately after scaffolding meta.json + :root + Google Fonts link. If it fails, re-resolve failing dimensions with npm run roll -- --for <slug> before building.
- Assets are SITE-PRIVATE in sites/<YYYY-MM>/<slug>/assets/: custom assets/favicon.svg + 8–12 bespoke WebP photos + 2 videos (.webm + .mp4 + -poster.webp each). Never reuse assets across sites, never hotlink, never use generic names (hero.webp, image1.webp).
- Two-Turn Video Workflow:
  - Turn 1: Build both video slots poster-first so the site looks complete without video. Validate with npm run check:contract -- <slug> --pre-video, check:variety, check:copy-depth, check:assets, npm run build, and npm run qa -- <slug> --devices fast. If GEMINI_API_KEY is available, you may generate and install both clips directly via npm run generate:videos -- --slug <slug> --prompt1 "..." --prompt2 "..."; otherwise emit BOTH VIDEO GENERATION PROMPT (1/2 and 2/2) blocks at the end of Turn 1 for Google Flow.
  - Turn 2 (once both videos are in ./videos_new/ or generated via Veo): Run npm run optimize:video -- --slug <slug> --both, wire both <video> elements in, run npm run build, full 10-device npm run qa -- <slug>, npm run qa:visual -- <slug>, complete the Extreme Visual Audit (audit/visual-reviews/<slug>.md + npm run check:vision -- <slug>), confirm npm run check:ship -- <slug>, and only then set "qa": "v2-pass".
```

### ## 3. Scope & Sitemap

Must include:
- **Architecture name**, **exact page count** (`1..5`), **numeric `wordFloor`**, and **target image count** (`8–12`) from STEP 0.
- **Layout family** + one-line restatement of its mandatory structural signature.
- **Style family** + **exact font pairing** + one-line restatement of palette direction and motifs.
- **Both video placement slots** (`video 1 slot` and `video 2 slot`), stating which page and section each lives in and how each slot reads poster-first before video is layered in.
- **Signature effect** + where it lives.
- Every HTML page file (`index.html` → `/<slug>/home`, plus each subpage `<name>.html` → `/<slug>/<name>`) with its distinct functional job.
- Every section per page with a one-line purpose and explicit confirmation that at most **one** section site-wide uses a literal left/right split.

### ## 4. Copy — Split Load (Gemini + builder)

<copy_constraints>
- Concrete over generic: believable figures, tolerances, turnaround times, regional place names, named materials, named people.
- BANNED AI-tells (enforced by `check:copy-depth`): "in today's fast-paced world", "whether you're… or…", "look no further", "seamless", "elevate", "unlock", "nestled", "in the realm of", "it's not just X, it's Y", "revolutionise", "game-changing", "cutting-edge", "holistic", "synergy", rule-of-three filler.
- BANNED mock-military house-voice CTAs: "Requisition", "Initiate … Protocol", "Transmit …". Use plain verbs native to this brand's trade ("Book a kiln slot", "Download the tariff", "Order a sample").
</copy_constraints>

<density_constraints>
- Hero intro: **Exactly 3 sentences**.
- Body sections: **2 to 3 short paragraphs max**.
- FAQ answers: **2–3 sentences each** (≥5 Q&As).
- Testimonials: **1–2 sentences** quote + named attribution.
</density_constraints>

**4a. Verbatim — Gemini only** (builder uses **exactly** as written):
- Hero: headline (≤10 words), subhead (1 sentence), intro (exactly 3 sentences).
- **Exactly one** flagship section: heading + 2 to 3 short paragraphs of finished body prose.
- STOP writing body copy after the Hero and ONE Flagship section.

**4b. Directed sections — builder authors** (specify across all pages):
- For every remaining section on every page give ONLY: heading, goal, message angle, required concrete facts/items, and primary CTA.

### ## 5. Colour Palette

Derived strictly from the STEP 0 **style family**:
1. Markdown table: Element (Background, Text, Primary, Secondary, Accent, Surface) | HSL Value | Hex Equivalent | Surface & Contrast Reasoning.
2. Ready-to-paste `:root { --color-bg: ...; --color-text: ...; --color-primary: ...; --color-accent: ...; ... }` block including interactive states (`--color-hover`, `--color-focus`).
3. Verify against **Recent palette bases / signatures** in `<live_repo_state_v14>`. When a style family calls for a tinted pastel ground (pale sage, warm sand, pale lemon, blush, chalky mint, kozo washi), keep perceptual OKLab chroma `>= 0.022` (in HSL: `S >= 32%` at `L <= 90%`, or `S >= 45%` at `L = 93%`) so `check:variety` classifies the ground as tinted rather than neutral grey/white.
4. State WCAG AA contrast ratios (`>= 4.5:1` body, `>= 3:1` large display) for every foreground/background pair produced across all surfaces.

### ## 6. Typography, Layout & Motion

- **Typography:** STEP 0 font pairing verbatim (max 2 families), weights, Google Fonts `<link>` with preconnect, and 1–2 sentences mapping the style family's **motifs** onto surfaces, borders, radii, and CTAs. Banned faces: Inter, Roboto, Arial, system-ui.
- **UI Branding Constraint (enforced by `check:contract`):** Inline or link `assets/favicon.svg` inside `<header>` or `<nav>` as the primary brand mark (24–32px height).
- **Layout & Mobile Reduction:** Restate the layout family's mandatory structural signature & forbidden pattern verbatim, confirm `0` or `1` L/R split sections site-wide, and state in one sentence how the desktop layout mechanic reduces cleanly down to `320px`.
- **Responsive Contract (10 real emulated devices in `device-matrix.js`: `320`, `360`, `393`, `393-short`, `phone-landscape`, `768`, `tablet-landscape`, `1280`, `1440`, `1920`):**
  1. Mobile-first CSS (`min-width` queries upward).
  2. Every block has a `320px` phone state.
  3. Media reset (`img, video, canvas, svg { max-width: 100%; height: auto; display: block }`).
  4. Collapsible grid tracks (`minmax(min(280px, 100%), 1fr)`, never bare `minmax(300px, 1fr)`).
  5. `overflow-wrap: break-word` on body; `overflow-x: clip` (NEVER `hidden`, which breaks `position: sticky`).
  6. Form controls `font-size: 1rem` (`>= 16px`) with programmatic `<label for>` or `aria-label`.
  7. Touch targets `>= 44×44px` with `>= 8px` spacing.
  8. `vh` + `dvh` fallback pair; re-author directional desktop scrims for full-width mobile text; `max-height` + `overflow-y: auto` + scroll-lock on fixed overlays.
- **Hero Craft:** First viewport holds brand + one headline + one supporting sentence + one CTA group + one dominant visual plane. No cards, stats strips, or floating promo badges in the hero; never a left/right split hero.
- **Motion Budget (mandatory, enforced by `check:contract`):**
  1. One `IntersectionObserver` staggered scroll-reveal system (fires once, never re-triggers).
  2. STEP 0 **signature effect** implemented per its verbatim spec.
  3. STEP 0 **layout family signature motion**.
  4. 2–3 supporting motions + 2 micro-interactions covering `:hover`, `:focus-visible`, and `:active`.
  5. **Both video placements** paused off-screen via `IntersectionObserver`.
  6. Transitions `120–400ms` with explicit custom `cubic-bezier(...)`; **animate `transform` and `opacity` only** (never `width`, `height`, `top`, `left`, `margin`); full `@media (prefers-reduced-motion: reduce)` neutralisation (pausing both videos on their posters and revealing all content at `opacity: 1`).

### ## 7. Asset Specs (8–12 Bespoke Images + 2 Posters + Custom SVG Mark)

Provide **8–12 photographic image briefs** (matching the architecture's STEP 0 image count, plus the 2 video poster filenames `assets/<slug>-<slot1-slug>-poster.webp` and `assets/<slug>-<slot2-slug>-poster.webp`):
- Descriptive, repo-unique filename flat under `./assets/`, prefixed with `<slug>-` (never `hero.webp` or `image1.webp`).
- Subject, framing, lighting, and colour treatment in the **style family's imagery register**.
- Preferred mode (`generate` or `pd-open`), a prompt-ready generation one-liner (prose colour names only — never `#hex`/`hsl()`), and descriptive `alt` text.
- Include the **Agent asset ladder** (`optimize:webp -- --slug <slug>`, `optimize:html -- --slug <slug>`, `check:assets -- <slug>`, and the `<generation_quota>` fallback rule).
- **SVG Favicon / Brand Mark Spec (`assets/favicon.svg`):** Detailed vector brief tied to the niche & twist using explicit brand hex colours on a legible plate (never external `currentColor`), linked in `<head>` AND integrated in `<header>`/`<nav>`.

### ## 8. Definition of Done

Include verbatim:
- Flat v2 site at `sites/<YYYY-MM>/<slug>/` serving cleanly at `/<slug>/home` (and `/<slug>/<subpage>` for all `meta.pageCount` pages), with auto-injected `<daily-build-hud>` functional and unobscured.
- `meta.json` complete with `title`, `blurb`, `hero`, `architecture`, `pageCount`, `wordFloor`, `layoutFamily`, `styleFamily`, `tone`, `sector`, `tags`, `created`, `video`, `videoPlacement`, `secondaryVideo`, `secondaryVideoPlacement`, `signatureEffect`, `standard: "v2"`, `promptVersion: "v14"`, and (only after Turn 2 passes all gates) `qa: "v2-pass"`.
- Minimum **8–12 bespoke site-private WebP images** + custom `assets/favicon.svg` (in `<head>` and `<header>`/`<nav>`) + **2 optimized site-private videos** (`.webm` + `.mp4` + `-poster.webp` each).
- Passed all verification gates for `<slug>`: `check:contract`, `check:variety`, `check:copy-depth`, `check:assets`, `npm run build`, 10-device `npm run qa`, `npm run qa:visual`, digest-bound Extreme Visual Audit in `audit/visual-reviews/<slug>.md` (`npm run check:vision`), and `npm run check:ship`.

### ## 9. Build Constraints

- Vanilla HTML + CSS + JS only (no React/Tailwind/external runtime CDNs except Google Fonts). Do not commit or push unless asked.
- Logical CSS properties (`margin-block`, `padding-inline`, `inset`), `gap` for flex/grid spacing, `scroll-padding-top` for sticky headers, mobile-first down to `320px`.
- Leave bottom-right corner unobstructed or harmonised with the floating `<daily-build-hud>` pill.

### ## 10. Builder Handoff

Fill specific to today's brand:
1. **Research (3–5 concrete domain/realism angles)** before authoring §4b copy.
2. **Ordered execution checklist** (`parse-brief` → `research-and-plan` → `scaffold-site` + `check:variety` → `design-and-build` → `acquire-images` → Turn 1 `--pre-video` QA & Veo/Flow video handoff → Turn 2 `optimize:video --both` + `qa:visual` + `check:vision` + `check:ship`) and **brand-specific layout/contrast/mobile risks**.
3. **Refined image generation prompts** (8–12 images).
4. **Dual Video Handoff Seeds (2 distinct prompts — one for `video 1 slot`, one for `video 2 slot`):**
   - Seed subject, camera movement, lighting in the style family's imagery register, seamless loop action, and **prose-only colour names** (NEVER `#rrggbb`, `hsl()`, or `rgb()` — put colour codes, text, UI chrome, logos, watermarks, and faces in negatives).
   - Remind the builder: if `GEMINI_API_KEY` is set, run `npm run generate:videos -- --slug <slug> --prompt1 "..." --prompt2 "..."`; and **always** end Turn 1 with BOTH fenced blocks below so the operator can run them in Google Flow and drop both downloads into `./videos_new/` for `npm run optimize:video -- --slug <slug> --both`:

```text
VIDEO GENERATION PROMPT (1/2) — <slug>  |  placement: <slot 1>  |  target: sites/<YYYY-MM>/<slug>/assets/<slug>-<slot1-slug>.webm
...
Duration: 5-8s, seamless loop. Resolution: 720p. Aspect ratio: 16:9.
```

```text
VIDEO GENERATION PROMPT (2/2) — <slug>  |  placement: <slot 2>  |  target: sites/<YYYY-MM>/<slug>/assets/<slug>-<slot2-slug>.webm
...
Duration: 5-8s, seamless loop. Resolution: 720p. Aspect ratio: 16:9.
```

# OUTPUT CONTRACT (non-negotiable)

<output_contract>
1. Output ONLY the Markdown brief plus the `VARIETY ENGINE AUDIT` HTML comment. No preamble, no outer code fence, no trailing chatter.
2. First line MUST be: `# Website Build Brief — <Brand Name> — <YYYY-MM-DD>` (today's UTC date).
3. Immediately follow with the `VARIETY ENGINE AUDIT (v14)` HTML comment.
4. Emit exact headings `## 1. Business Profile` through `## 10. Builder Handoff` in order.
5. Explicitly name all rolled v14 values: architecture + page count, layout family, style family + font pairing, BOTH video placement slots (`video 1 slot` and `video 2 slot`), and signature effect.
</output_contract>

# BUILDER RESPONSE TAIL (Turn 1 order)

1. Build summary (including `## Visual Audit` on Turn 2).
2. `VIDEO GENERATION PROMPT (1/2) — <slug>` fenced block.
3. `VIDEO GENERATION PROMPT (2/2) — <slug>` fenced block.
4. **Only if image-generation quota ran out:** bold `**IMAGE GENERATION QUOTA REACHED**` block absolutely last.
