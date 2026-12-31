---
trigger: glob
glob: sites/**
description: Site v2/v14 folder layout, meta.json schema, clean URL routing, and asset contract for hub sites
---

# Site v2 / v14 standard

Every site lives in source under `sites/<YYYY-MM>/<kebab-slug>/` and is published by Vite at clean extensionless routes `/<kebab-slug>/home` (from `index.html`) and `/<kebab-slug>/<subpage>` (from `<subpage>.html`), with `/<kebab-slug>/` redirecting to `/<kebab-slug>/home` and `<daily-build-hud>` injected automatically:

```
sites/<YYYY-MM>/<kebab-slug>/
  meta.json
  index.html                         # served at /<kebab-slug>/home
  [optional: catalogue.html, ...]    # served at /<kebab-slug>/catalogue (1..5 HTML pages total)
  style.css
  main.js
  assets/
    favicon.svg
    <slug>-<subject>.webp            # 8–12 bespoke site-private WebPs (never generic hero.webp)
    <slug>-<slot1>.webm / .mp4 / -poster.webp
    <slug>-<slot2>.webm / .mp4 / -poster.webp
```

## meta.json schema (v14)

```json
{
  "title": "Brand Name",
  "blurb": "One-line hub card description.",
  "hero": "assets/brand-name-kiln-bay.webp",
  "architecture": "triad multi-page",
  "pageCount": 3,
  "wordFloor": 2000,
  "layoutFamily": "poster / broadside grid",
  "styleFamily": "japanese woodblock / washi",
  "tone": "wry editorial",
  "sector": "creative / arts",
  "tags": ["printmaking", "studio"],
  "created": "2027-01-05",
  "video": "assets/brand-name-marquee-strip.webm",
  "videoPlacement": "marquee strip",
  "secondaryVideo": "assets/brand-name-masked-type-fill.webm",
  "secondaryVideoPlacement": "masked type fill",
  "signatureEffect": "text scramble decode on reveal",
  "standard": "v2",
  "promptVersion": "v14",
  "qa": "v2-pass"
}
```

- `hero`, `video`, `secondaryVideo`: relative to the site folder **without** leading `./`. Never use generic filenames (`hero.webp`, `image1.webp`).
- `architecture` & `pageCount`: one of the 6 architectures (`1..5` pages) in `scripts/lib/brief-axes.js`; actual `.html` count in the folder must equal `pageCount`.
- `layoutFamily`: one of the **24** names in `scripts/lib/layout-families.js`.
- `styleFamily`: one of the **20** names in `scripts/lib/style-families.js`. `style.css` `:root` must declare `--color-bg`, `--color-text`, `--color-primary`, and `--color-accent`.
- `videoPlacement` & `secondaryVideoPlacement`: two distinct, non-clashing compatible slots from `scripts/lib/video-placements.js` (never both hero slots).
- `signatureEffect`: one of the **12** effects in `scripts/lib/signature-effects.js`.
- `qa`: omit (or set `"awaiting-video"`) during Turn 1; only `build-sites-json.js` entries with `"qa": "v2-pass"` publish to the public hub, and `"qa": "v2-pass"` is set **only** after `npm run check:ship -- <slug>` passes with all images and both videos wired and visually audited.

## Paths & Links

- Asset paths inside HTML/CSS/JS: relative `./assets/...`, `./style.css`, `./main.js` (never `/assets/...`).
- Sibling page links on multi-page sites: `./home` (for `index.html`) and `./<subpage>` (for `<subpage>.html`) — Vite also rewrites `./<subpage>.html` links automatically.
- Favicon: `<link rel="icon" type="image/svg+xml" href="./assets/favicon.svg">` in `<head>`, PLUS inline `<svg>` or `favicon.svg` mark in `<header>`/`<nav>`.
