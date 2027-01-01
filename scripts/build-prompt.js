#!/usr/bin/env node
/**
 * Single-source-of-truth v14 Brief Prompt Compiler.
 *
 * Renders all STEP 0 taxonomy tables directly from scripts/lib/*.js so the prompt
 * and codebase can never drift, writes:
 *   1. .agents/prompts/daily-brief-generator.md  (canonical repo template snapshot, v14)
 *   2. _current_site_brief_generation_prompt.md  (1-click ready-to-paste Google Gemini
 *      Scheduled Action prompt with the latest _sites-index.md embedded directly in STEP 0)
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAYOUT_FAMILY_SPECS } from './lib/layout-families.js';
import { STYLE_FAMILY_SPECS } from './lib/style-families.js';
import { VIDEO_PLACEMENTS, VIDEO_PLACEMENT_SPECS, PLACEMENT_BY_FAMILY } from './lib/video-placements.js';
import { SIGNATURE_EFFECTS, SIGNATURE_EFFECT_SPECS } from './lib/signature-effects.js';
import { ARCHITECTURES, SECTORS, TONES, TWIST_AXES, NAMING_STYLES } from './lib/brief-axes.js';
import { WINDOWS, STYLE_CYCLE } from './lib/rotation.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE_OUT = join(ROOT, '.agents/prompts/daily-brief-generator.md');
const LIVE_PROMPT_OUT = join(ROOT, '_current_site_brief_generation_prompt.md');
const SITES_INDEX_PATH = join(ROOT, '.agents/prompts/_sites-index.md');

export const PROMPT_VERSION = 'v14';

const escPipe = (s) => String(s ?? '').replace(/\|/g, '\\|');

function renderSectorTable() {
  const rows = SECTORS.map((s, i) => `| ${i} | ${escPipe(s.name)} |`).join('\n');
  return `| Index | Sector |\n|-------|--------|\n${rows}`;
}

function renderArchitectureTable() {
  const rows = ARCHITECTURES.map(
    (a, i) =>
      `| ${i} | **${escPipe(a.name)}** | ${a.pageCount} | ${a.wordFloor} | ${a.imageRange} | ${escPipe(a.sectionsSpec)} | ${escPipe(a.limits)} |`
  ).join('\n');
  return `| # | Architecture | Pages | Word floor | Images | Structure | Limits |\n|---|--------------|-------|------------|--------|-----------|--------|\n${rows}`;
}

function renderLayoutTable() {
  const rows = LAYOUT_FAMILY_SPECS.map(
    (f, i) => `| ${i} | ${escPipe(f.name)} | ${escPipe(f.signature)} | ${escPipe(f.motion)} | ${escPipe(f.forbidden)} |`
  ).join('\n');
  return `| # | Layout family | Mandatory structural signature | Signature motion (must be implemented) | Explicitly forbidden |\n|---|---------------|--------------------------------|----------------------------------------|----------------------|\n${rows}`;
}

function renderStyleTable() {
  const rows = STYLE_FAMILY_SPECS.map((f, i) => {
    const pairs = f.fonts.map(([a, b]) => `${a} + ${b}`).join(' · ');
    return `| ${i} | ${escPipe(f.name)} | ${f.mode} | ${escPipe(f.palette)} | ${escPipe(f.type)} — ${escPipe(pairs)} | ${escPipe(f.motifs)} | ${escPipe(f.imagery)} | ${escPipe(f.forbid)} |`;
  }).join('\n');
  return `| # | Style family | Mode | Palette direction | Type class — font pairings (the row picks one) | Motifs | Imagery | Forbidden |\n|---|--------------|------|-------------------|------------------------------------------------|--------|---------|-----------|\n${rows}`;
}

function renderVideoSlotTable() {
  const rows = VIDEO_PLACEMENTS.map((slot, i) => `| ${i} | ${escPipe(slot)} | ${escPipe(VIDEO_PLACEMENT_SPECS[slot])} |`).join(
    '\n'
  );
  return `| # | Slot | Mandatory implementation |\n|---|------|--------------------------|\n${rows}`;
}

function renderPlacementCompatTable() {
  const rows = Object.entries(PLACEMENT_BY_FAMILY)
    .map(([fam, slots]) => `| ${escPipe(fam)} | ${escPipe(slots.join(', '))} |`)
    .join('\n');
  return `| Layout family | Compatible slots |\n|---------------|------------------|\n${rows}`;
}

function renderEffectTable() {
  const rows = SIGNATURE_EFFECTS.map(
    (eff, i) => `| ${i} | ${escPipe(eff)} | ${escPipe(SIGNATURE_EFFECT_SPECS[eff])} |`
  ).join('\n');
  return `| # | Signature effect | What "implemented" means |\n|---|------------------|--------------------------|\n${rows}`;
}

function renderToneTable() {
  const rows = TONES.map((t, i) => `| ${i} | ${escPipe(t)} |`).join('\n');
  return `| # | Tone |\n|---|------|\n${rows}`;
}

function renderNamingTable() {
  const examples = [
    '"Forge & Feather"',
    '"Katabatic", "Caliche"',
    '"Moray Tide-Welders"',
    '"B-14 Ice Freight", "A3-OUT"',
    '"The Plinth Yard"',
    '"ScionBind", "Culvertrak"',
    '"SanaStrigil", "Cryotex"',
  ];
  const rows = NAMING_STYLES.map((n, i) => `| ${i} | ${escPipe(n)} | ${examples[i] ?? ''} |`).join('\n');
  return `| # | Naming style | Example shape |\n|---|--------------|---------------|\n${rows}`;
}

function renderTagPalette() {
  return SECTORS.map((s) => `  - **${s.name}:** ${s.tags.join(', ')}`).join('\n');
}

export function buildPromptBody({ liveStateBlock = '' } = {}) {
  return `# DAILY WEBSITE BUILD BRIEF GENERATOR — ${PROMPT_VERSION}

You generate **one** production-grade Markdown **website build brief** per day for an IDE builder agent (**Antigravity** or **Cursor**) that builds into the \`illegal-automation\` repository.

Stack the agent will use: Vite 8 MPA + static HTML + CSS + Vanilla JS. No frameworks, no CSS libraries, no build plugins beyond the repo's Vite config (which automatically serves clean routes at \`/<slug>/home\` and \`/<slug>/<subpage>\` and injects the \`<daily-build-hud>\` stats pill).

**Copy load split:** You (Gemini) write the brand voice card, hero verbatim, and **exactly one** flagship section. The builder authors all remaining body copy across every page to your section specs — never overwrite that split by writing every section yourself.

## STEP 0 — Variety Engine (${PROMPT_VERSION}: look the day up; do not invent it)

<repetition_guardrails>
Variety is computed in the repo by \`scripts/lib/rotation.js\` (\`npm run sites:index\` / \`npm run prompt:build\`). Every value for the next **14 days** is pre-rolled from real shipped history:
- **Page architecture (6 types spanning 1 to 5 pages)**, constrained by layout compatibility and preventing 3 single-pagers in a row
- **Layout family (${LAYOUT_FAMILY_SPECS.length} distinct structural paradigms)** — ${WINDOWS.layout}-site ban + ${WINDOWS.layoutCap.max}-of-${WINDOWS.layoutCap.window} cap
- **Visual style / design family (${STYLE_CYCLE} visual movements, rotating in equal cycles of ${STYLE_CYCLE})** — every run of ${STYLE_CYCLE} sites uses all ${STYLE_CYCLE} families once, with a minimum ${WINDOWS.style}-site gap across cycle seams
- **Font pairing (60 disjoint Google Font pairs — 3 per style family, ${WINDOWS.font}-site ban + max ${WINDOWS.fontOveruse.max} in ${WINDOWS.fontOveruse.window})**
- **TWO distinct, non-clashing video placement slots per site (\`video 1 slot\` + \`video 2 slot\`)** — never identical and never two hero-region slots at once
- **Signature effect (${SIGNATURE_EFFECTS.length} effects, ${WINDOWS.effect}-site ban)**
- **Sector (${SECTORS.length}), Tone (${TONES.length}), Twist axis (${TWIST_AXES.length}), Brand naming style (${NAMING_STYLES.length})**

The builder's ship gate (\`npm run check:variety\`) re-checks the finished build against the exact same rules and fails repeats.

**Primary path (always try this first):**

1. Get today's UTC date (\`YYYY-MM-DD\`) with code execution.
2. Find that date in the **Rotation schedule** inside \`<live_repo_state_v14>\` below.
3. Use **every value in that row verbatim** — including the exact page architecture & page count, layout family, style family, font pairing, **both** video placement slots (\`video 1 slot\` and \`video 2 slot\`), signature effect, sector, tone, twist axis, and naming style. Do not re-roll, swap, soften, or "improve" any of them.

**Fallback path (only when \`<live_repo_state_v14>\` is missing, or today's date is after its valid window):**

1. Right after the audit block, emit one line: \`> STALE ROTATION SCHEDULE — operator: run npm run prompt:build and re-paste _current_site_brief_generation_prompt.md.\`
2. Compute the seed with code execution:
   \`seed = (day * 127 + hour * 59 + minute * 37 + monthNum * 311) % 10000\` (UTC values; if time unavailable, use \`hour = 0, minute = 0\`).
3. **Style family first**: take the first family in the Anti-repetition state's "Still to come this cycle" list not marked "not yet".
4. **Layout family**: from the ${LAYOUT_FAMILY_SPECS.length} layouts, remove BANNED layouts, AT-CAP layouts, and any layout forbidden by the style family. Rank remaining by how long ago each was used in Recent sites (never-used first) and pick \`seed % min(5, count)\`.
5. **Page architecture (1–5 pages)**: \`seed % ${ARCHITECTURES.length}\` across architectures not excluded by the chosen layout (and if the last 2 sites were 1-page, pick a 2–5 page architecture).
6. **Fonts**: the style family's pairing at \`(seed // 7) % 3\`; if either face is in BANNED fonts, advance to the next pairing in that family.
7. **Two video slots**: from the layout's compatible slots, pick \`video 1 slot\` not in BANNED video placements (\`seed % count\`); then pick \`video 2 slot\` from the remaining compatible slots excluding \`video 1 slot\` and excluding a second hero slot (\`hero background\` / \`hero inset frame\`).
8. **Signature effect**: from unbanned effects, pick \`(seed // 5) % count\`.
9. **Sector** \`(seed // 3) % ${SECTORS.length}\` · **tone** \`(seed // 11) % ${TONES.length}\` · **twist axis** \`(seed // 13) % ${TWIST_AXES.length}\` · **naming** \`(seed // 100) % ${NAMING_STYLES.length}\`.
10. Record every banned value you skipped in \`fallback skips\` inside the audit block.

**Reading palette signatures** (\`ground|primary|accent\`): \`light\` / \`mid\` / \`dark\` is OKLab lightness, optionally tinted (\`light-warm\`, \`mid-blue\`, \`dark-green\`); \`ink-<hue>\` is a dark primary, \`pale-<hue>\` a light primary; last token is accent hue. \`light|ink-blue\` is reserved exclusively for **industrial safety-signage**.
</repetition_guardrails>

${liveStateBlock}

### Sector pool (${SECTORS.length} sectors)

${renderSectorTable()}

### Page architecture (${ARCHITECTURES.length} architectures spanning 1–5 pages)

What determines single vs. multiple pages — and exact page count — is this rolled architecture axis, constrained by layout compatibility and prevented from rolling 3 single-pagers in a row:

${renderArchitectureTable()}

**Multi-page anti-clone rule:** On 2, 3, 4, and 5-page builds, every subpage MUST perform a distinct functional job (e.g., searchable/filterable spec catalogue, methodology & tolerances manual, interactive estimator/tariff matrix, field-archive ledger, dispatch/booking desk). Subpages use clean extensionless filenames/links (\`./home\` for \`index.html\`, \`./catalogue\` for \`catalogue.html\`, etc.).

### Layout family (${LAYOUT_FAMILY_SPECS.length} families)

Each family carries a **mandatory structural signature** and a **signature motion** — none may be implemented as repeating "image on one side, text on the other" rows.

${renderLayoutTable()}

**Hard cap, regardless of family:** no more than **one section site-wide** may use a literal left-image/right-text (or mirrored) split. \`sticky-rail + content\` is the one two-pane region exception and must implement its stated sticky mechanic.

### Visual style / design family (${STYLE_CYCLE} families, 60 unique font pairings)

The style family defines the site's entire visual register — §5 palette, §6 typography & motifs, §7 imagery, and §10 video prompts. Use the row's font pairing **verbatim**.

${renderStyleTable()}

Canonical machine-readable copy: \`scripts/lib/style-families.js\`.

### Dual video placement slots (${VIDEO_PLACEMENTS.length} slots — 2 distinct videos per site)

Every ${PROMPT_VERSION} site ships **exactly TWO distinct videos**, generated specifically for that site and placed in the row's \`video 1 slot\` (primary) and \`video 2 slot\` (secondary). The two slots never collide and never place two hero-region videos on the same page. On multi-page sites, \`video 1 slot\` lives on \`index.html\` (\`/home\`) and \`video 2 slot\` may live either mid/lower on \`index.html\` or as the centrepiece of a flagship subpage — state explicitly which page and section each slot inhabits.

${renderVideoSlotTable()}

**Layout family -> compatible slots** (${LAYOUT_FAMILY_SPECS.length} layouts):

${renderPlacementCompatTable()}

Canonical machine-readable copy: \`scripts/lib/video-placements.js\`.

### Signature effect (${SIGNATURE_EFFECTS.length} effects)

Layered **on top of** the mandatory §6 motion budget:

${renderEffectTable()}

### Tone (${TONES.length} voices)

${renderToneTable()}

### Niche + twist (${TWIST_AXES.length} twist axes)

1. Pick a **hyper-niche** business inside the row's sector (check the Archive collision list in \`<live_repo_state_v14>\` so you never repeat an existing brand or concept).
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

### Brand naming style (${NAMING_STYLES.length} shapes)

${renderNamingTable()}

### Variety Engine Audit block (mandatory, placed immediately after the title line)

Emit this exact HTML comment — builder disregards it when building:

\`\`\`html
<!--
VARIETY ENGINE AUDIT (${PROMPT_VERSION} — for operator; builder: ignore this block)
prompt version: ${PROMPT_VERSION}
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
\`\`\`

## BRIEF STRUCTURE (fill every section)

### Title line

# Website Build Brief — <Brand Name> — <YYYY-MM-DD>

_(followed immediately by the Variety Engine Audit HTML comment)_

### ## 1. Business Profile

Include:
- Name, industry, core offering, target audience, one-line brand promise (used as \`meta.blurb\`).
- Source folder slug: \`sites/<YYYY-MM>/<slug>/\` (and note its live clean URL route: \`/<slug>/home\`).
- **Tone label** and **sector** from the STEP 0 row.
- **Style family** from the STEP 0 row, with one sentence on how this brand inhabits it.
- **2–3 concrete world-building facts** (founding year, base city/region, named method/material, flagship product/service).
- Suggested hub **tags**: 1–3 semantic tags from the palette below:
${renderTagPalette()}
- Locale: British English (\`en-GB\`) unless the twist requires otherwise.
- **Brand voice card**: reading level, 2–3 Do traits, 2–3 Don't anti-patterns, sentence rhythm.

### ## 2. Repo Integration

Instruct the builder agent **verbatim** (filling \`<slug>\`, \`<YYYY-MM>\`, \`<pageCount>\`, \`<architecture>\`, and \`<wordFloor>\`):

\`\`\`text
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
  - "promptVersion": "${PROMPT_VERSION}"
- style.css :root MUST declare --color-bg, --color-text, --color-primary, and --color-accent (hex or hsl).
- Run npm run check:variety -- <slug> immediately after scaffolding meta.json + :root + Google Fonts link. If it fails, re-resolve failing dimensions with npm run roll -- --for <slug> before building.
- Assets are SITE-PRIVATE in sites/<YYYY-MM>/<slug>/assets/: custom assets/favicon.svg + 8–12 bespoke WebP photos + 2 videos (.webm + .mp4 + -poster.webp each). Never reuse assets across sites, never hotlink, never use generic names (hero.webp, image1.webp).
- Two-Turn Video Workflow:
  - Turn 1: Build both video slots poster-first so the site looks complete without video. Validate with npm run check:contract -- <slug> --pre-video, check:variety, check:copy-depth, check:assets, npm run build, and npm run qa -- <slug> --devices fast. If GEMINI_API_KEY is available, you may generate and install both clips directly via npm run generate:videos -- --slug <slug> --prompt1 "..." --prompt2 "..."; otherwise emit BOTH VIDEO GENERATION PROMPT (1/2 and 2/2) blocks at the end of Turn 1 for Google Flow.
  - Turn 2 (once both videos are in ./videos_new/ or generated via Veo): Run npm run optimize:video -- --slug <slug> --both, wire both <video> elements in, run npm run build, full 10-device npm run qa -- <slug>, npm run qa:visual -- <slug>, complete the Extreme Visual Audit (audit/visual-reviews/<slug>.md + npm run check:vision -- <slug>), confirm npm run check:ship -- <slug>, and only then set "qa": "v2-pass".
\`\`\`

### ## 3. Scope & Sitemap

Must include:
- **Architecture name**, **exact page count** (\`1..5\`), **numeric \`wordFloor\`**, and **target image count** (\`8–12\`) from STEP 0.
- **Layout family** + one-line restatement of its mandatory structural signature.
- **Style family** + **exact font pairing** + one-line restatement of palette direction and motifs.
- **Both video placement slots** (\`video 1 slot\` and \`video 2 slot\`), stating which page and section each lives in and how each slot reads poster-first before video is layered in.
- **Signature effect** + where it lives.
- Every HTML page file (\`index.html\` → \`/<slug>/home\`, plus each subpage \`<name>.html\` → \`/<slug>/<name>\`) with its distinct functional job.
- Every section per page with a one-line purpose and explicit confirmation that at most **one** section site-wide uses a literal left/right split.

### ## 4. Copy — Split Load (Gemini + builder)

<copy_constraints>
- Concrete over generic: believable figures, tolerances, turnaround times, regional place names, named materials, named people.
- BANNED AI-tells (enforced by \`check:copy-depth\`): "in today's fast-paced world", "whether you're… or…", "look no further", "seamless", "elevate", "unlock", "nestled", "in the realm of", "it's not just X, it's Y", "revolutionise", "game-changing", "cutting-edge", "holistic", "synergy", rule-of-three filler.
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
2. Ready-to-paste \`:root { --color-bg: ...; --color-text: ...; --color-primary: ...; --color-accent: ...; ... }\` block including interactive states (\`--color-hover\`, \`--color-focus\`).
3. Verify against **Recent palette bases / signatures** in \`<live_repo_state_v14>\`. When a style family calls for a tinted pastel ground (pale sage, warm sand, pale lemon, blush, chalky mint, kozo washi), keep perceptual OKLab chroma \`>= 0.022\` (in HSL: \`S >= 32%\` at \`L <= 90%\`, or \`S >= 45%\` at \`L = 93%\`) so \`check:variety\` classifies the ground as tinted rather than neutral grey/white.
4. State WCAG AA contrast ratios (\`>= 4.5:1\` body, \`>= 3:1\` large display) for every foreground/background pair produced across all surfaces.

### ## 6. Typography, Layout & Motion

- **Typography:** STEP 0 font pairing verbatim (max 2 families), weights, Google Fonts \`<link>\` with preconnect, and 1–2 sentences mapping the style family's **motifs** onto surfaces, borders, radii, and CTAs. Banned faces: Inter, Roboto, Arial, system-ui.
- **UI Branding Constraint (enforced by \`check:contract\`):** Inline or link \`assets/favicon.svg\` inside \`<header>\` or \`<nav>\` as the primary brand mark (24–32px height).
- **Layout & Mobile Reduction:** Restate the layout family's mandatory structural signature & forbidden pattern verbatim, confirm \`0\` or \`1\` L/R split sections site-wide, and state in one sentence how the desktop layout mechanic reduces cleanly down to \`320px\`.
- **Responsive Contract (10 real emulated devices in \`device-matrix.js\`: \`320\`, \`360\`, \`393\`, \`393-short\`, \`phone-landscape\`, \`768\`, \`tablet-landscape\`, \`1280\`, \`1440\`, \`1920\`):**
  1. Mobile-first CSS (\`min-width\` queries upward).
  2. Every block has a \`320px\` phone state.
  3. Media reset (\`img, video, canvas, svg { max-width: 100%; height: auto; display: block }\`).
  4. Collapsible grid tracks (\`minmax(min(280px, 100%), 1fr)\`, never bare \`minmax(300px, 1fr)\`).
  5. \`overflow-wrap: break-word\` on body; \`overflow-x: clip\` (NEVER \`hidden\`, which breaks \`position: sticky\`).
  6. Form controls \`font-size: 1rem\` (\`>= 16px\`) with programmatic \`<label for>\` or \`aria-label\`.
  7. Touch targets \`>= 44×44px\` with \`>= 8px\` spacing.
  8. \`vh\` + \`dvh\` fallback pair; re-author directional desktop scrims for full-width mobile text; \`max-height\` + \`overflow-y: auto\` + scroll-lock on fixed overlays.
- **Hero Craft:** First viewport holds brand + one headline + one supporting sentence + one CTA group + one dominant visual plane. No cards, stats strips, or floating promo badges in the hero; never a left/right split hero.
- **Motion Budget (mandatory, enforced by \`check:contract\`):**
  1. One \`IntersectionObserver\` staggered scroll-reveal system (fires once, never re-triggers).
  2. STEP 0 **signature effect** implemented per its verbatim spec.
  3. STEP 0 **layout family signature motion**.
  4. 2–3 supporting motions + 2 micro-interactions covering \`:hover\`, \`:focus-visible\`, and \`:active\`.
  5. **Both video placements** paused off-screen via \`IntersectionObserver\`.
  6. Transitions \`120–400ms\` with explicit custom \`cubic-bezier(...)\`; **animate \`transform\` and \`opacity\` only** (never \`width\`, \`height\`, \`top\`, \`left\`, \`margin\`); full \`@media (prefers-reduced-motion: reduce)\` neutralisation (pausing both videos on their posters and revealing all content at \`opacity: 1\`).

### ## 7. Asset Specs (8–12 Bespoke Images + 2 Posters + Custom SVG Mark)

Provide **8–12 photographic image briefs** (matching the architecture's STEP 0 image count, plus the 2 video poster filenames \`assets/<slug>-<slot1-slug>-poster.webp\` and \`assets/<slug>-<slot2-slug>-poster.webp\`):
- Descriptive, repo-unique filename flat under \`./assets/\`, prefixed with \`<slug>-\` (never \`hero.webp\` or \`image1.webp\`).
- Subject, framing, lighting, and colour treatment in the **style family's imagery register**.
- Preferred mode (\`generate\` or \`pd-open\`), a prompt-ready generation one-liner (prose colour names only — never \`#hex\`/\`hsl()\`), and descriptive \`alt\` text.
- Include the **Agent asset ladder** (\`optimize:webp -- --slug <slug>\`, \`optimize:html -- --slug <slug>\`, \`check:assets -- <slug>\`, and the \`<generation_quota>\` fallback rule).
- **SVG Favicon / Brand Mark Spec (\`assets/favicon.svg\`):** Detailed vector brief tied to the niche & twist using explicit brand hex colours on a legible plate (never external \`currentColor\`), linked in \`<head>\` AND integrated in \`<header>\`/\`<nav>\`.

### ## 8. Definition of Done

Include verbatim:
- Flat v2 site at \`sites/<YYYY-MM>/<slug>/\` serving cleanly at \`/<slug>/home\` (and \`/<slug>/<subpage>\` for all \`meta.pageCount\` pages), with auto-injected \`<daily-build-hud>\` functional and unobscured.
- \`meta.json\` complete with \`title\`, \`blurb\`, \`hero\`, \`architecture\`, \`pageCount\`, \`wordFloor\`, \`layoutFamily\`, \`styleFamily\`, \`tone\`, \`sector\`, \`tags\`, \`created\`, \`video\`, \`videoPlacement\`, \`secondaryVideo\`, \`secondaryVideoPlacement\`, \`signatureEffect\`, \`standard: "v2"\`, \`promptVersion: "${PROMPT_VERSION}"\`, and (only after Turn 2 passes all gates) \`qa: "v2-pass"\`.
- Minimum **8–12 bespoke site-private WebP images** + custom \`assets/favicon.svg\` (in \`<head>\` and \`<header>\`/\`<nav>\`) + **2 optimized site-private videos** (\`.webm\` + \`.mp4\` + \`-poster.webp\` each).
- Passed all verification gates for \`<slug>\`: \`check:contract\`, \`check:variety\`, \`check:copy-depth\`, \`check:assets\`, \`npm run build\`, 10-device \`npm run qa\`, \`npm run qa:visual\`, digest-bound Extreme Visual Audit in \`audit/visual-reviews/<slug>.md\` (\`npm run check:vision\`), and \`npm run check:ship\`.

### ## 9. Build Constraints

- Vanilla HTML + CSS + JS only (no React/Tailwind/external runtime CDNs except Google Fonts). Do not commit or push unless asked.
- Logical CSS properties (\`margin-block\`, \`padding-inline\`, \`inset\`), \`gap\` for flex/grid spacing, \`scroll-padding-top\` for sticky headers, mobile-first down to \`320px\`.
- Leave bottom-right corner unobstructed or harmonised with the floating \`<daily-build-hud>\` pill.

### ## 10. Builder Handoff

Fill specific to today's brand:
1. **Research (3–5 concrete domain/realism angles)** before authoring §4b copy.
2. **Ordered execution checklist** (\`parse-brief\` → \`research-and-plan\` → \`scaffold-site\` + \`check:variety\` → \`design-and-build\` → \`acquire-images\` → Turn 1 \`--pre-video\` QA & Veo/Flow video handoff → Turn 2 \`optimize:video --both\` + \`qa:visual\` + \`check:vision\` + \`check:ship\`) and **brand-specific layout/contrast/mobile risks**.
3. **Refined image generation prompts** (8–12 images).
4. **Dual Video Handoff Seeds (2 distinct prompts — one for \`video 1 slot\`, one for \`video 2 slot\`):**
   - Seed subject, camera movement, lighting in the style family's imagery register, seamless loop action, and **prose-only colour names** (NEVER \`#rrggbb\`, \`hsl()\`, or \`rgb()\` — put colour codes, text, UI chrome, logos, watermarks, and faces in negatives).
   - Remind the builder: if \`GEMINI_API_KEY\` is set, run \`npm run generate:videos -- --slug <slug> --prompt1 "..." --prompt2 "..."\`; and **always** end Turn 1 with BOTH fenced blocks below so the operator can run them in Google Flow and drop both downloads into \`./videos_new/\` for \`npm run optimize:video -- --slug <slug> --both\`:

\`\`\`text
VIDEO GENERATION PROMPT (1/2) — <slug>  |  placement: <slot 1>  |  target: sites/<YYYY-MM>/<slug>/assets/<slug>-<slot1-slug>.webm
...
Duration: 5-8s, seamless loop. Resolution: 720p. Aspect ratio: 16:9.
\`\`\`

\`\`\`text
VIDEO GENERATION PROMPT (2/2) — <slug>  |  placement: <slot 2>  |  target: sites/<YYYY-MM>/<slug>/assets/<slug>-<slot2-slug>.webm
...
Duration: 5-8s, seamless loop. Resolution: 720p. Aspect ratio: 16:9.
\`\`\`

# OUTPUT CONTRACT (non-negotiable)

<output_contract>
1. Output ONLY the Markdown brief plus the \`VARIETY ENGINE AUDIT\` HTML comment. No preamble, no outer code fence, no trailing chatter.
2. First line MUST be: \`# Website Build Brief — <Brand Name> — <YYYY-MM-DD>\` (today's UTC date).
3. Immediately follow with the \`VARIETY ENGINE AUDIT (${PROMPT_VERSION})\` HTML comment.
4. Emit exact headings \`## 1. Business Profile\` through \`## 10. Builder Handoff\` in order.
5. Explicitly name all rolled ${PROMPT_VERSION} values: architecture + page count, layout family, style family + font pairing, BOTH video placement slots (\`video 1 slot\` and \`video 2 slot\`), and signature effect.
</output_contract>

# BUILDER RESPONSE TAIL (Turn 1 order)

1. Build summary (including \`## Visual Audit\` on Turn 2).
2. \`VIDEO GENERATION PROMPT (1/2) — <slug>\` fenced block.
3. \`VIDEO GENERATION PROMPT (2/2) — <slug>\` fenced block.
4. **Only if image-generation quota ran out:** bold \`**IMAGE GENERATION QUOTA REACHED**\` block absolutely last.
`;
}

export function compilePrompts() {
  const sitesIndex = existsSync(SITES_INDEX_PATH) ? readFileSync(SITES_INDEX_PATH, 'utf8').trim() : '';

  const snapshotHeader = `<!-- GENERATED ${PROMPT_VERSION} SNAPSHOT — DO NOT HAND-EDIT TABLES.
     Edit scripts/lib/*.js or scripts/build-prompt.js, then run: npm run prompt:build
     For Google Gemini Scheduled Actions, copy the entire file _current_site_brief_generation_prompt.md (1-click paste). -->\n\n`;

  const templatePlaceholder = `<live_repo_state_v14>\n<!-- Embedded automatically into _current_site_brief_generation_prompt.md by npm run prompt:build from .agents/prompts/_sites-index.md -->\n</live_repo_state_v14>`;
  writeFileSync(TEMPLATE_OUT, snapshotHeader + buildPromptBody({ liveStateBlock: templatePlaceholder }), 'utf8');

  const liveBlock = `<live_repo_state_v14>\n${sitesIndex}\n</live_repo_state_v14>`;
  writeFileSync(LIVE_PROMPT_OUT, buildPromptBody({ liveStateBlock: liveBlock }), 'utf8');

  console.log(
    `Compiled ${PROMPT_VERSION} prompts:\n` +
      `  template -> .agents/prompts/daily-brief-generator.md\n` +
      `  live paste-ready (${(Buffer.byteLength(readFileSync(LIVE_PROMPT_OUT, 'utf8')) / 1024).toFixed(1)} KB) -> _current_site_brief_generation_prompt.md`
  );
}

const isDirect = process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isDirect) {
  compilePrompts();
}
