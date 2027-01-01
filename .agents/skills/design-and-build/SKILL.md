---
name: design-and-build
description: Implements a full static brand website (HTML/CSS/JS) from a parsed brief under sites/<slug>/ — applies layout family, authors directed copy within ceilings, responsive 360–1440. Use when building or designing a daily site after scaffolding.
---

# Design and build

## Goal

Ship a distinctive, production-quality static site inside the scaffold. Follow @.agents/rules/02-frontend-design.md and @.agents/rules/01-site-v2-standard.md. Use research notes from `research-and-plan`.

## Structure and layout

1. Implement the **page architecture** from the brief (§3, `1..5` pages in `scripts/lib/brief-axes.js`): exact page count matching `meta.pageCount`. Every subpage must perform a distinct functional job (never a clone landing). Vite serves `index.html` at `/<slug>/home` and `<subpage>.html` at `/<slug>/<subpage>` and auto-injects `<daily-build-hud>` (do NOT hand-code a duplicate stats badge).
2. Implement the named **layout family** from §3/§6 — **name alone is not enough**. Apply the brief’s **mandatory structural signature** and avoid the **forbidden pattern**. Allowed family names (all **24** in `scripts/lib/layout-families.js`):
   - `asymmetric split`, `editorial magazine`, `bento`, `brutalist stacked`, `horizontal-scroll band`, `ultra-minimal full-bleed`, `sticky-rail + content`, `diagonal-cut`, `overlapping card-stack`, `terminal / data-readout`, `kinetic ticker / marquee bands`, `layered-parallax`, `split-screen scroll`, `neo-brutalist masonry`, `cinematic full-bleed canvas`, `index / ledger`, `modular grid-break collage`, `radial / orbital hub`, `tabbed / dossier-sheet switcher`, `chronological vertical timeline`, `triptych / multi-column pillars`, `annotated blueprint / hotspot canvas`, `accordion / expandable slab stack`, `poster / broadside grid`
3. Write `"layoutFamily"` (exact name) into `meta.json`. When brief §3 word floor is known, set `"wordFloor"` as well.
4. **L/R split hard cap:** at most **one** section site-wide may use a literal left-image/right-text (or mirrored) split. The hero is **never** that section. If the family is `sticky-rail + content`, that two-pane sticky mechanic is the allowed exception (one page region, not every section). If the build collapses into repeating image-left/text-right across sections, **rebuild** those sections before QA — that is a failed layout regardless of the family name declared.
5. Multi-page: copy shared nav/footer into each HTML file; each page keeps a distinct purpose.
6. `main.js` **must** begin with `import './style.css';` (Vite entry). Keep `<link rel="stylesheet" href="./style.css">` in HTML as well if the brief/scaffold uses it — both are fine; the import is required.

## Copy (split load)

1. Use §4a **verbatim** exactly (hero + one flagship) — no paraphrasing.
2. **Author all §4b directed sections** yourself in the brand voice card / tone.
3. Respect density:
   - Body sections: follow structural constraints (e.g. 2-3 short paragraphs max).
   - FAQ answers/testimonials: follow short sentence constraints.
   - Stay within site word floor for `meta.json` from §3.
4. Apply the following copy rules:
   - British English spelling (unless brief overrides). No lorem ipsum, no placeholders.
   - Concrete over generic: real-sounding figures, timeframes, place names, named methods, materials, tiers.
   - BANNED AI-tells: "in today's fast-paced world", "whether you're… or…", "look no further", "seamless", "elevate", "unlock", "nestled", "in the realm of", "it's not just X, it's Y", empty superlatives, rule-of-three padding.
   - Vary sentence and paragraph length. Match the voice card. Do not pad to the word ceiling.

## Pre-handoff self-check (mandatory)

Before `acquire-images`:

1. **Word counts:** Every §4b section meets its min/max; site total within §3 floor/ceiling.
2. **Section count:** Minimum directed (§4b) sections for the architecture:
   - **Landing:** ≥ 4 directed sections (plus §4a hero + flagship → 5–6 content sections total).
   - **Dense one-pager:** ≥ 7 directed sections.
   - **Multi-page:** ≥ 4 directed sections per non-index page; pages must not clone each other.
3. **Layout signature:** Structural signature from §6 is visibly present; L/R hard cap respected.
4. Run `node scripts/check-copy-depth.js <slug> <floor>` using §3 word floor — must pass before QA.

## Requirements

1. **Semantic HTML** — landmarks, heading hierarchy, button/link semantics.
2. **Meta & Full Social Sharing (OG + Twitter Cards)** — Every HTML page must declare `<title>`, `meta[name="description"]`, `meta[name="theme-color"]`, full Open Graph (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:image`, `og:image:alt`), and Twitter/X Card (`twitter:card="summary_large_image"`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`) tags (`check:contract` enforces these on v14 sites). At build time, Vite automatically upgrades them to absolute HTTPS URLs (`canonical`, `og:url`, `1200×630` `og/<slug>.jpg` social card, `WebPage` JSON-LD) and injects `<daily-build-hud>` with built-in Web Share / Copy Link / X / LinkedIn / WhatsApp / Email sharing.
3. **Brand-first hero** — per @.agents/rules/02-frontend-design.md (hero budget, first viewport).
4. **CSS** — `:root` colour variables from §5, including `--color-bg`, `--color-text`, `--color-primary`, `--color-accent` by exactly those names; fluid type/spacing; breakpoints for 360–1440; **no horizontal overflow**.
5. **Fonts** — §6 pairing only (it is the style family's rolled pairing); banned display faces per @.agents/rules/02-frontend-design.md.
6. **Style family** — implement `meta.styleFamily` for real: its palette direction, motifs (surfaces, rules, shapes, CTA shape, radius) and imagery register, per `scripts/lib/style-families.js`. The grey ground + navy ink + amber accent + heavy grotesque + mono look belongs to `industrial safety-signage` only. `npm run check:variety` fails it anywhere else (`AGENTS.md` §16).
7. **Motion** — implement the full motion budget in `AGENTS.md` §13: an IntersectionObserver scroll-reveal system, the rolled `signatureEffect`, the layout family's signature motion, the 2–3 ideas from §6, 2 micro-interactions, and a `prefers-reduced-motion` block that neutralises everything.
8. **Favicon & Nav Mark** — custom `assets/favicon.svg` (explicit hex colours, never external `currentColor`), linked in `<head>` AND integrated in `<header>`/`<nav>` (`check:contract` enforces this on v14 sites).
9. **Distinctiveness** — do not clone another site in this repo.
10. **Dual Video Slots (v14)** — build **both** placement slots (`meta.videoPlacement` and `meta.secondaryVideoPlacement`) so they work poster-first with **no video present** in Turn 1, then wire both `<video>` elements in Turn 2. Text over video always needs an engineered scrim.
11. Reference `./assets/<slug>-<subject>.webp` paths (8–12 bespoke photos + 2 video posters); @.agents/skills/acquire-images/SKILL.md resolves them before QA.

## Responsive mindset

- Use a **mobile-first CSS architecture**: default styles for mobile, `min-width` media queries for larger screens.
- Leverage **CSS logical properties** (e.g., `margin-block`, `padding-inline`, `inset`) instead of physical directions for robust, modern layouts.
- No fixed widths that blow out mobile; prefer `max-width`, flex/grid, `clamp()` for type where helpful.
- Images: `max-width: 100%; height: auto`.
- Test mentally at ~390 and ~1280; `qa-and-ship` confirms.

## Next

Hand off to `acquire-images`, then optimize scripts, then `qa-and-ship`.
