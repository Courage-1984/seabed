---
trigger: model_decision
description: Frontend visual craft rules when building or editing a site under sites/ — layout, hero, typography, motion, anti-patterns
---

# Frontend design (new sites)

Apply when creating or substantially editing HTML/CSS/JS under `sites/`.

## First viewport

- One composition — not a dashboard of widgets.
- Brand (product/name) is a **hero-level** signal, not only nav text.
- Brand test: if you remove the nav and the first viewport could belong to another brand, branding is too weak.
- Hero budget: brand + one headline + one short supporting sentence + one CTA group + one dominant full-bleed image/plane.
- No detached labels, floating badges, promo stickers, or chips on top of hero media.
- No stats strips, schedules, address blocks, or secondary marketing in the first viewport.

## Typography and atmosphere

- Expressive, purposeful font pairs (e.g. Google Fonts). Do **not** use Inter, Roboto, Arial, or system-ui as the primary display face for new sites.
- Do not rely on flat single-color backgrounds — use gradients, imagery, or subtle patterns.
- Define a clear palette via CSS variables on `:root`. It must include `--color-bg`, `--color-text`, `--color-primary` and `--color-accent` by exactly those names, as HSL or hex. `check:variety` fingerprints the palette from them (`AGENTS.md` §16).
- Palette, type, motifs and imagery follow the brief's **style family** (20 families in `scripts/lib/style-families.js`). Do not fall back to the grey ground + navy ink + amber accent house look unless the family is `industrial safety-signage`.
- Define interactive states standardly (e.g., `--color-hover`, `--color-focus`).

## Sections and cards

- One job per section: one purpose, one headline, usually one short supporting sentence.
- Default: no cards. Cards only when they contain a real user interaction. Never cards in the hero.
- Imagery should show product, place, atmosphere, or context — decorative blobs alone are not the main idea.

## Layout signature (brief-driven)

- Implement the brief’s **mandatory structural signature** for the named layout family — not a generic two-column page dressed with the family name.
- **Hard cap:** at most one literal left-image/right-text (or mirrored) split section site-wide; never in the hero. `sticky-rail + content` is the one family where a two-pane sticky region is correct (one region, with a real sticky mechanic).
- Repeating image/text split stacks across sections = failed layout; rebuild before QA.

## Motion

Every site ships a real motion system. The full **motion budget** is canonical in `AGENTS.md` §13 — do not restate it here. In short: one IntersectionObserver scroll-reveal system, the rolled signature effect, the layout family's signature motion, 2–3 supporting motions, 2 micro-interactions, transform/opacity only, 120–400ms with a custom cubic-bezier, and a `prefers-reduced-motion` block that neutralises all of it.

Signature-effect pool and per-effect specs: `scripts/lib/signature-effects.js`.

## Dual Video Integration (v14)

Every v14 site ships **two distinct videos**, generated for that site alone, in the brief's two rolled non-clashing placement slots (`meta.videoPlacement` and `meta.secondaryVideoPlacement`).

- Canonical rule: `AGENTS.md` §11.
- Slot registry, per-slot implementation specs, and the 24-layout compatibility map: `scripts/lib/video-placements.js`.
- Both slots must look and work perfectly poster-first with no video present; videos layer into slots that already work.
- Text over a video always needs an engineered scrim.

## Anti-patterns (avoid unless the brief explicitly demands them)

- Purple-on-white or purple-to-indigo gradient themes
- Warm cream background (~#F4F1EA) + high-contrast serif + terracotta accent
- Broadsheet / dense newspaper columns with hairline rules and zero radius
- Default dark mode + glow effects + rounded-full pills + multi-layer shadows + emoji decoration

## Responsive

- Mobile-first down to `320px`; no horizontal overflow across all 10 devices in `scripts/lib/device-matrix.js`.
- Use `overflow-x: clip` (never `overflow-x: hidden`, which kills `position: sticky` in descendants) on `body` only as a safety net, never as a substitute for fixing layout overflow.
- Keep bottom-right free of critical fixed controls so the auto-injected `<daily-build-hud>` pill sits cleanly.
