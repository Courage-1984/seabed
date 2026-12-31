/**
 * Canonical layout-family names and structural specs for meta.layoutFamily and brief §3/§6.
 * Single source of truth (24 layout families in v14): scripts/build-prompt.js renders
 * the STEP 0 Layout family table directly from LAYOUT_FAMILY_SPECS so prompt and code
 * can never drift.
 */
export const LAYOUT_FAMILY_SPECS = [
  {
    name: 'asymmetric split',
    signature:
      'Uneven split (e.g. 62/38, never 50/50); content bleeds across the split line at least once; at least one element breaks the grid entirely',
    motion:
      'The two panes enter at different speeds and offsets on scroll; the grid-breaking element translates against the scroll direction',
    forbidden: 'A clean, even two-pane layout repeated section after section',
  },
  {
    name: 'editorial magazine',
    signature:
      'Multi-column body text (CSS columns: 2–3 on desktop) for at least one section; drop cap or pull-quote breaking across columns',
    motion: "Columns fade up in reading order; the pull-quote's rule draws itself as the quote enters",
    forbidden: "A persistent single left/right image-text pane used as the whole page's structure",
  },
  {
    name: 'bento',
    signature:
      'CSS grid with at least 5 distinctly-sized tiles in one section; irregular, not a uniform 2-column or 3-column matrix',
    motion:
      'Tiles reveal in a staggered cascade from one corner; each tile lifts and translates its inner plane on hover/focus',
    forbidden: 'Any section that is just two equal boxes side by side',
  },
  {
    name: 'brutalist stacked',
    signature: 'Full-width single-column stacked blocks, oversized type, hard rules/borders between blocks',
    motion: 'Hard, snappy block transitions with near-zero easing softness; oversized type slides in from the block edge',
    forbidden: 'Any side-by-side columns anywhere on desktop',
  },
  {
    name: 'horizontal-scroll band',
    signature: 'At least one section using horizontal scroll-snap / overflow-x',
    motion: 'Band items scale and rotate slightly by distance from the viewport centre as the band scrolls',
    forbidden: "Vertical two-column arrangements as the page's structure",
  },
  {
    name: 'ultra-minimal full-bleed',
    signature: 'Generous whitespace, single centred column, large full-bleed imagery breaking the grid',
    motion: 'Long, slow cross-fades; exactly one deliberate reveal per viewport and nothing else moving',
    forbidden: 'Any persistent sidebar or split-pane',
  },
  {
    name: 'sticky-rail + content',
    signature:
      'This is the **one family where a two-pane layout is correct** — sticky rail at a stated ratio (e.g. 30/70) with a specific mechanic (sticky section index, progress dots, or similar), used for exactly one page region, not the whole site',
    motion: "The rail's active indicator animates between states as content sections pass it",
    forbidden: 'Using the sticky rail for every section, or applying it to the hero',
  },
  {
    name: 'diagonal-cut',
    signature:
      'Sections divided by angled edges (clip-path: polygon(...) or skew transforms) instead of straight horizontal lines; at least one image bleeds across a diagonal cut',
    motion: 'The clip-path angle animates open as each section enters the viewport',
    forbidden:
      'Any straight full-width horizontal divider used as the sole section boundary; rectangular two-pane panels',
  },
  {
    name: 'overlapping card-stack',
    signature:
      'Content presented as a stack of overlapping panels with real depth (z-index layering, slight rotation or offset, partial peek of the card behind), advanced by scroll or interaction',
    motion: 'Cards de-stack and re-stack on scroll with real z-axis translation, not just opacity',
    forbidden: 'A flat single-layer grid; static side-by-side panels with no overlap',
  },
  {
    name: 'terminal / data-readout',
    signature:
      'Monospace-led, dense "spec sheet" or console aesthetic; content as labelled data rows, readouts, or bordered table-like blocks, stacked full width',
    motion: 'Data rows type or decode in sequence with a blinking cursor; numeric values settle into place',
    forbidden: 'Decorative hero imagery as the dominant element; soft rounded cards',
  },
  {
    name: 'kinetic ticker / marquee bands',
    signature:
      'Full-width continuously-scrolling marquee/ticker bands (pure CSS animation) interspersed between static full-width sections; a strong sense of continuous motion',
    motion: 'Bands run continuously and react to scroll velocity and direction, settling when scrolling stops',
    forbidden: 'Static sections with no motion element anywhere on the page; side-by-side split panels',
  },
  {
    name: 'layered-parallax',
    signature:
      'Elements moving at different speeds on scroll, background layers fixed, foreground elements floating over them; at least two visible depth planes',
    motion: 'At least two depth planes moving at distinctly different scroll rates, visible at a glance',
    forbidden: 'Static pages with no depth; uniform-speed scrolling with no layered movement',
  },
  {
    name: 'split-screen scroll',
    signature:
      'Screen is divided in half vertically; one side remains pinned while the other side scrolls through multiple content blocks; pinned side updates at defined breakpoints',
    motion: 'The pinned half cross-fades between at least three states at defined scroll breakpoints',
    forbidden:
      'Standard vertical scrolling of the entire page at once; equal-width side-by-side panels with no pinning mechanic',
  },
  {
    name: 'neo-brutalist masonry',
    signature:
      'Tight grid of outlined boxes with solid drop shadows (2–4 px offset, no blur), varying heights fitting together like a masonry layout; strong borders and limited colour palette',
    motion: 'Boxes snap in with no soft easing; the solid shadow offset shifts via transform on hover/focus',
    forbidden: 'Uniform rows of identical height cards; soft shadows or rounded corners',
  },
  {
    name: 'cinematic full-bleed canvas',
    signature:
      'The page is a sequence of edge-to-edge, full-viewport "plates". Type sits **on** media with an engineered scrim, never in a card. At least 4 plates, each carrying one idea',
    motion: 'Each plate cross-dissolves into the next; type enters only after the plate has settled',
    forbidden: 'Any max-width contained column, card grid, or boxed section anywhere on the page',
  },
  {
    name: 'index / ledger',
    signature:
      'Content is driven by a dense tabular register — catalogue numbers, monospace numerics, aligned columns, row-expand-in-place detail. The table **is** the navigation; at least 8 rows',
    motion:
      'Rows toggle detail panels in place with crisp transform+opacity inner reveal; the hovered/focused row highlights across its full band',
    forbidden: "Hero-then-cards structure; centred marketing sections; decorative imagery as the page's spine",
  },
  {
    name: 'modular grid-break collage',
    signature:
      'A **visible** strict baseline grid (rules or tint) that individual elements deliberately break out of and bleed past its gutters; at least 3 distinct break-outs',
    motion: 'Breaking elements translate past the gutters at a different rate than the grid behind them',
    forbidden: 'Uniform equal-width card rows; symmetric layouts; elements that all respect the grid',
  },
  {
    name: 'radial / orbital hub',
    signature:
      'A central focal emblem, dial, or specimen well surrounded by satellite callout nodes arranged radially on desktop (CSS grid/polar offsets around a centre stage), collapsing to an indexed vertical spine on mobile',
    motion:
      'Satellite spokes and callout nodes stagger outward from the central hub on scroll; hovering or focusing a node illuminates its radial connector',
    forbidden: 'Conventional linear top-to-bottom card rows with no central focal hub; uniform two-column splits',
  },
  {
    name: 'tabbed / dossier-sheet switcher',
    signature:
      'Content organized into physical stepped file-folder tabs or index sheets anchored along a top or side rail (accessible role="tablist" with keyboard Arrow navigation), swapping deep multi-part specimen panels in place',
    motion:
      'Selected dossier sheet translates forward with a crisp transform and opacity swap while the active tab indicator glides across the rail',
    forbidden:
      'Dumping all panels in a flat unindexed vertical stack on desktop; mouse-only tab controls inaccessible via keyboard',
  },
  {
    name: 'chronological vertical timeline',
    signature:
      'A continuous calibrated vertical datum spine (process clock, depth gauge, tidal scale, or chronological rule) running down the page with offset milestone stations anchored to exact marks along the spine',
    motion:
      'A scroll-driven progress indicator fills the datum spine via scaleY transform as stations snap active on crossing the reading line',
    forbidden: 'Unconnected cards without a continuous calibrated spine; symmetrical 50/50 image-text alternating rows',
  },
  {
    name: 'triptych / multi-column pillars',
    signature:
      'Three vertical architectural pillars visible side-by-side across the desktop viewport (e.g. three disciplines, stages, or manifesto columns) separated by full-height structural rules with independent vertical rhythm',
    motion:
      'Pillars reveal in a left-to-right architectural sequence; focusing or hovering a pillar elevates its inner plane and dims sibling pillars via opacity',
    forbidden: 'Two-column 50/50 splits; horizontal rows of short identical cards',
  },
  {
    name: 'annotated blueprint / hotspot canvas',
    signature:
      'An expansive technical diagram, architectural elevation, or specimen plate forms the structural spine of a major region, with numbered callout pins linked to synchronized specification readouts',
    motion:
      'Inline SVG leader lines draw out to numbered pins on intersection; activating or focusing a pin highlights its paired specification block',
    forbidden: 'Unannotated decorative photography; generic marketing feature-icon grids',
  },
  {
    name: 'accordion / expandable slab stack',
    signature:
      'Full-bleed edge-to-edge horizontal architectural slabs stacked vertically where oversized numbered slab headers open rich multi-part content chambers on demand (at least one flagship chamber open by default)',
    motion:
      'Opening a slab reveals its inner chamber via crisp transform and opacity stagger while rotating the slab index mark',
    forbidden:
      'Tiny FAQ-only accordions tacked onto a generic card page; hiding 100% of body copy collapsed on initial load',
  },
  {
    name: 'poster / broadside grid',
    signature:
      'Framed exhibition-broadside composition: an outer structural border subdividing the page into compartmentalized typographic cells (giant headline cell, rotated vertical-rl sidebar label, colophon cell, specimen plate cell, schedule matrix) separated by visible rules',
    motion:
      'Grid rules draw in along x/y axes via scaleX/scaleY transforms before each compartment settles into place',
    forbidden: 'Floating borderless cards on whitespace; soft drop-shadow SaaS containers',
  },
];

export const LAYOUT_FAMILIES = LAYOUT_FAMILY_SPECS.map((f) => f.name);
export const LAYOUT_FAMILY_SET = new Set(LAYOUT_FAMILIES);
export const LAYOUT_FAMILY_BY_NAME = Object.fromEntries(LAYOUT_FAMILY_SPECS.map((f) => [f.name, f]));
