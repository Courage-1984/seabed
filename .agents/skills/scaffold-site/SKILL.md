---
name: scaffold-site
description: Creates a new flat v2 site folder under sites/<YYYY-MM>/<slug>/ with meta.json, index.html, style.css, main.js, and assets/ within its corresponding chronological bucket. Use after parse-brief when adding a daily website, scaffolding a new brand site, or starting the build pipeline.
---

# Scaffold site

## Goal

Create the empty v2 tree for a new site without nested Vite apps, placing it inside a chronological Year-Month bucket (`sites/YYYY-MM/<slug>/`) based on today's UTC date or the brief's date.

## Preconditions

- Checklist from `parse-brief` (brand, slug, blurb, date).
- Determine bucket folder: extract `YYYY-MM` from today's UTC date (or brief date).
- Confirm `sites/<YYYY-MM>/<slug>/` (or any existing folder across `./sites/` matching `<slug>`) does not already exist. If it does: ask whether to **upgrade in place** or choose a new slug — do not overwrite silently.

## Create

```
sites/<YYYY-MM>/<slug>/
  meta.json
  index.html
  style.css
  main.js
  assets/
```

### meta.json (v14 stub)

```json
{
  "title": "<Brand Name>",
  "blurb": "<One-line blurb from brief>",
  "hero": "assets/<slug>-<hero-subject>.webp",
  "architecture": "<exact architecture from brief §3>",
  "pageCount": <1..5 from brief §3>,
  "wordFloor": <wordFloor from brief §3>,
  "layoutFamily": "<exact layout family from brief §3>",
  "styleFamily": "<exact style family from brief §3>",
  "tone": "<exact tone from brief §1>",
  "sector": "<exact sector from brief §1>",
  "videoPlacement": "<exact video 1 slot from brief §3>",
  "secondaryVideoPlacement": "<exact video 2 slot from brief §3>",
  "signatureEffect": "<exact signature effect from brief §3>",
  "tags": ["<tag1>", "<tag2>"],
  "created": "<YYYY-MM-DD UTC brief date>",
  "standard": "v2",
  "promptVersion": "v14"
}
```

Omit `"qa": "v2-pass"` until Turn 2 passes @.agents/skills/qa-and-ship/SKILL.md. `layoutFamily` must be one of the **24** names in `scripts/lib/layout-families.js`; `styleFamily` must be one of the **20** names in `scripts/lib/style-families.js`. Never use generic `assets/hero.webp` — always prefix with `<slug>-`.

**Rotation check (mandatory, now — not at ship).** As soon as `meta.json` exists, write the brief §5 `:root` block into `style.css` (it must declare `--color-bg`, `--color-text`, `--color-primary`, `--color-accent` by exactly those names) and the §6 Google Fonts `<link>` into `index.html`. Then run:

```
npm run check:variety -- <slug>
```

If it fails, the brief repeats a recent site. Run `npm run roll -- --for <slug>`, take the failing dimensions from its output (layout, style family + fonts, slot, effect), update `meta.json` and the palette/fonts to match, and re-run until it passes. Record the change in the build summary. Canonical rule: `AGENTS.md` §16.

### index.html (stub)

Minimal valid document with proper SEO and semantic landmarks:

```html
<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><Brand Name> | <Tagline></title>
  <meta name="description" content="<One-line blurb from brief>">
  <meta name="theme-color" content="<--color-bg hex>">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Daily Builds">
  <meta property="og:title" content="<Brand Name> | <Tagline>">
  <meta property="og:description" content="<One-line blurb from brief>">
  <meta property="og:image" content="./assets/<slug>-<hero-subject>.webp">
  <meta property="og:image:alt" content="<Descriptive hero alt text>">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="<Brand Name> | <Tagline>">
  <meta name="twitter:description" content="<One-line blurb from brief>">
  <meta name="twitter:image" content="./assets/<slug>-<hero-subject>.webp">
  <meta name="twitter:image:alt" content="<Descriptive hero alt text>">
  <link rel="icon" type="image/svg+xml" href="./assets/favicon.svg">
  <link rel="stylesheet" href="./style.css">
  <script type="module" src="./main.js" defer></script>
</head>
<body>
  <header class="site-header">
    <div class="brand"><Brand Name></div>
  </header>
  
  <main id="main-content">
    <!-- design-and-build fills this -->
  </main>

  <footer class="site-footer">
    <p>&copy; <YYYY> <Brand Name></p>
  </footer>
</body>
</html>
```

### style.css / main.js

- `style.css`: empty or minimal reset placeholders — `design-and-build` fills them in.
- `main.js` **must** start with:

```js
import './style.css';
```

### assets/

Empty directory. Add `favicon.svg` during design or image pass (required before QA).

## Do not

- Run `npm create vite` inside the site folder.
- Add per-site `package.json`.
- Touch other sites or `hub.js`.

## Next

Hand off to `design-and-build`. Note: all CLI scripts (e.g. `npm run optimize:webp -- --slug <slug>`, `npm run qa -- <slug>`, `check:ship`) accept the bare `<slug>` without typing the month prefix!
