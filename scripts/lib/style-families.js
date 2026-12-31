/**
 * Canonical visual style families for meta.styleFamily and brief §5 / §6 / §7.
 *
 * Expanded in v14 from 14 -> 20 distinct visual design families, with 60 completely
 * disjoint Google Font pairings (3 per family, 120 unique verified Google Fonts).
 *
 * Rotation is EQUAL:
 *   - Sites from ROTATION_CUTOFF (2026-10-04) through 2026-12-31 ran 14-family cycles
 *     (LEGACY_14_STYLE_FAMILIES).
 *   - Sites from STYLE_V14_CUTOFF (2027-01-01) onward run 20-family cycles (STYLE_FAMILIES),
 *     using every family once per 20 builds in random order while maintaining STYLE_BAN_WINDOW
 *     across cycle seams.
 */
import { fingerprintColors, paletteColors, paletteFingerprint, parseColor, toOklab } from './site-fingerprint.js';

/** Minimum site gap before any style family may recur -- across a cycle boundary too. */
export const STYLE_BAN_WINDOW = 8;
export const LEGACY_STYLE_BAN_WINDOW = 7;

/** The palette base 30 of 31 sites converged on. Allowed only for the family that owns it. */
export const ATTRACTOR_BASE = 'light|ink-blue';
export const ATTRACTOR_FAMILY = 'industrial safety-signage';

export const STYLE_FAMILY_SPECS = [
  {
    name: 'industrial safety-signage',
    mode: 'light',
    palette: 'Cool concrete grey ground, navy-ink primary, one safety amber or signal yellow accent.',
    sample: { bg: 'hsl(210, 10%, 92%)', primary: 'hsl(215, 25%, 12%)', accent: 'hsl(42, 95%, 45%)' },
    expectedBases: ['light|ink-blue', 'dark-blue|pale'],
    type: 'Condensed or heavy grotesque display with a utilitarian mono.',
    fonts: [
      ['Chivo', 'Chivo Mono'],
      ['Barlow Condensed', 'Overpass Mono'],
      ['Big Shoulders Display', 'Martian Mono'],
    ],
    motifs: 'Hazard striping, stencil numerals, hard 2px rules, square CTAs.',
    imagery: 'Documentary site photography, overcast light, real wear and grime.',
    forbid: 'Pairing with brutalist stacked, terminal / data-readout or kinetic ticker / marquee bands.',
    excludeLayouts: ['brutalist stacked', 'terminal / data-readout', 'kinetic ticker / marquee bands'],
  },
  {
    name: 'swiss international',
    mode: 'light',
    palette: 'Pure white ground, true black type, exactly one signal red used sparingly.',
    sample: { bg: '#ffffff', primary: 'hsl(0, 0%, 6%)', accent: 'hsl(4, 85%, 48%)' },
    expectedBases: ['light|ink'],
    type: 'Neo-grotesque at extreme size contrast; flush-left, ragged-right.',
    fonts: [
      ['Schibsted Grotesk', 'Geist Mono'],
      ['Archivo', 'Archivo Narrow'],
      ['Host Grotesk', 'Reddit Mono'],
    ],
    motifs: 'Huge numerals, thick black rules, asymmetric modular grid, generous negative space.',
    imagery: 'Clean objective product and architecture photography, hard daylight, no filters.',
    forbid:
      'Hairline-ruled dense columns (broadsheet anti-pattern); more than one accent colour; pairing with editorial magazine or index / ledger.',
    excludeLayouts: ['editorial magazine', 'index / ledger'],
  },
  {
    name: 'riso spot-ink',
    mode: 'light',
    palette: 'Tinted uncoated paper ground (pale lemon or blush), riso federal blue, fluorescent pink.',
    sample: { bg: 'hsl(48, 60%, 92%)', primary: 'hsl(222, 70%, 42%)', accent: 'hsl(330, 95%, 60%)' },
    expectedBases: ['light-warm|blue', 'light-warm|ink-blue'],
    type: 'Chunky expressive grotesque with a typewriter-ish mono.',
    fonts: [
      ['Bricolage Grotesque', 'DM Mono'],
      ['Darker Grotesque', 'Azeret Mono'],
      ['Rubik Mono One', 'Rubik'],
    ],
    motifs: 'Two-ink overprint with mix-blend-mode: multiply, slight misregistration offsets, halftone dots.',
    imagery: 'Two-colour halftone duotones of photographs; zine and poster energy.',
    forbid: 'Full-colour photography; drop shadows; more than two inks plus paper.',
    excludeLayouts: [],
  },
  {
    name: 'botanical plate',
    mode: 'light',
    palette: 'Pale sage ground, deep forest-ink primary, madder or berry accent.',
    sample: { bg: 'hsl(95, 30%, 87%)', primary: 'hsl(150, 35%, 16%)', accent: 'hsl(340, 60%, 38%)' },
    expectedBases: ['light-green|ink-green'],
    type: 'Old-style or display serif with a quiet humanist sans.',
    fonts: [
      ['Gloock', 'Karla'],
      ['Libre Caslon Display', 'Libre Franklin'],
      ['Cormorant', 'Mulish'],
    ],
    motifs: 'Specimen-plate framing, fine engraved line borders, Latin captions, numbered figures.',
    imagery: 'Herbarium-style specimens on flat ground, engraved illustration, soft north light.',
    forbid: 'Cream ground; terracotta accent (cream + serif + terracotta anti-pattern).',
    excludeLayouts: [],
  },
  {
    name: 'mid-century desert modern',
    mode: 'light',
    palette: 'Warm sand ground, mid teal primary, mustard accent, optional olive.',
    sample: { bg: 'hsl(38, 45%, 86%)', primary: 'hsl(178, 45%, 30%)', accent: 'hsl(44, 85%, 52%)' },
    expectedBases: ['light-warm|teal', 'light-warm|ink-teal'],
    type: 'Geometric sans display (no serif display) with a slab or bookish text face.',
    fonts: [
      ['League Spartan', 'Lora'],
      ['Jost', 'Bitter'],
      ['Outfit', 'Hepta Slab'],
    ],
    motifs: 'Arches, sun discs, stacked stripes, rounded pill-free arcs, flat colour blocks.',
    imagery: 'Faded Kodachrome-warm film photography, long low shadows, flat geometric illustration.',
    forbid: 'Navy primary; serif display; gritty documentary texture.',
    excludeLayouts: [],
  },
  {
    name: 'nordic daylight',
    mode: 'light',
    palette: 'Near-white daylight ground, mid fjord-teal primary, one lingonberry accent.',
    sample: { bg: 'hsl(200, 20%, 97%)', primary: 'hsl(190, 45%, 32%)', accent: 'hsl(350, 70%, 45%)' },
    expectedBases: ['light|cyan', 'light|teal', 'light|ink-teal'],
    type: 'Soft humanist sans with a calm text serif.',
    fonts: [
      ['Nunito Sans', 'Spectral'],
      ['Red Hat Display', 'Red Hat Text'],
      ['Onest', 'Literata'],
    ],
    motifs: '12-16px radii, airy spacing, birch-pale surfaces, thin soft dividers.',
    imagery: 'High-key natural-light photography, pale wood, open sky, no grit.',
    forbid: 'Dark sections dominating the page; heavy grotesque display.',
    excludeLayouts: [],
  },
  {
    name: 'oxblood & brass luxe',
    mode: 'dark',
    palette: 'Oxblood-black ground, oxblood primary, brass or champagne accent, ivory text.',
    sample: { bg: 'hsl(350, 35%, 9%)', primary: 'hsl(350, 55%, 32%)', accent: 'hsl(42, 55%, 58%)' },
    expectedBases: ['dark-warm|red', 'dark-warm|ink-warm', 'dark|red'],
    type: 'High-contrast didone with a refined narrow or humanist sans.',
    fonts: [
      ['Bodoni Moda', 'Tenor Sans'],
      ['DM Serif Display', 'DM Sans'],
      ['Prata', 'Gantari'],
    ],
    motifs: 'Thin brass rules, monogram marks, letterspaced small caps, deep vignettes.',
    imagery: 'Low-key studio product photography, chiaroscuro, polished metal and leather.',
    forbid: 'Glow effects, rounded-full pills, multi-layer shadows (dark + glow anti-pattern); purple.',
    excludeLayouts: [],
  },
  {
    name: 'cyanotype blueprint',
    mode: 'dark',
    palette: 'Prussian-blue ground, white and pale-blue line work, one rust accent.',
    sample: { bg: 'hsl(212, 70%, 22%)', primary: 'hsl(205, 40%, 94%)', accent: 'hsl(18, 75%, 48%)' },
    expectedBases: ['dark-blue|pale-blue', 'dark-blue|pale'],
    type: 'Drafting mono or stencil display with a semi-condensed sans.',
    fonts: [
      ['Sometype Mono', 'Barlow Semi Condensed'],
      ['Major Mono Display', 'Atkinson Hyperlegible'],
      ['Spline Sans Mono', 'Saira'],
    ],
    motifs: 'White line diagrams, dimension arrows, grid-paper tint, callout leaders.',
    imagery: 'Cyanotype photograms and blue-toned duotones; technical drawings over photos.',
    forbid: 'Glow or neon; pairing with terminal / data-readout (drifts into dark-mode console).',
    excludeLayouts: ['terminal / data-readout'],
  },
  {
    name: 'candy pop maximal',
    mode: 'light',
    palette: 'Lemon or bubblegum ground, tomato-red primary, cobalt accent; flat saturated blocks.',
    sample: { bg: 'hsl(52, 100%, 78%)', primary: 'hsl(6, 85%, 52%)', accent: 'hsl(222, 85%, 50%)' },
    expectedBases: ['light-warm|red', 'light-warm|orange'],
    type: 'Fat rounded or swash display with a friendly geometric sans.',
    fonts: [
      ['Bagel Fat One', 'Nunito'],
      ['Shrikhand', 'Gabarito'],
      ['Titan One', 'Lexend'],
    ],
    motifs: 'Sticker shapes, thick dark outlines, offset solid shadows, wobbly blobs.',
    imagery: 'Cut-out product shots on flat colour, bright studio light, playful props.',
    forbid: 'Gradients; muted or desaturated palette; navy anywhere.',
    excludeLayouts: [],
  },
  {
    name: 'noir monochrome film',
    mode: 'dark',
    palette: 'Near-black ground, bone-white type, at most one red used in two places or fewer.',
    sample: { bg: 'hsl(0, 0%, 5%)', primary: 'hsl(40, 10%, 94%)', accent: 'hsl(2, 85%, 50%)' },
    expectedBases: ['dark|pale', 'dark|pale-warm'],
    type: 'Tall condensed display with a classical text serif.',
    fonts: [
      ['Bebas Neue', 'Crimson Pro'],
      ['Anton', 'EB Garamond'],
      ['Six Caps', 'Libre Caslon Text'],
    ],
    motifs: 'Film grain, letterbox bars, hard cuts, title-card typography.',
    imagery: 'High-contrast black-and-white photography, deep shadows, single hard light.',
    forbid: 'Glow; colour photography; pairing with terminal / data-readout.',
    excludeLayouts: ['terminal / data-readout'],
  },
  {
    name: 'tropical vivid',
    mode: 'dark',
    palette: 'Deep jungle-green ground, hibiscus-pink primary, mango accent.',
    sample: { bg: 'hsl(155, 55%, 14%)', primary: 'hsl(340, 85%, 60%)', accent: 'hsl(40, 95%, 58%)' },
    expectedBases: ['dark-green|pink', 'dark-green|red'],
    type: 'Fat-face or high-contrast display serif with a clean modern sans.',
    fonts: [
      ['Abril Fatface', 'Figtree'],
      ['Yeseva One', 'Sora'],
      ['Rozha One', 'Urbanist'],
    ],
    motifs: 'Leaf-cut masks, organic blob shapes, layered foliage edges.',
    imagery: 'Lush saturated photography, humid light, dense greenery and fruit colour.',
    forbid: 'Grey grounds; desaturated grading.',
    excludeLayouts: [],
  },
  {
    name: 'acid tech on paper',
    mode: 'light',
    palette: 'Off-white paper ground, acid lime as a large surface colour, black ink.',
    sample: { bg: 'hsl(60, 20%, 95%)', primary: 'hsl(75, 95%, 55%)', accent: 'hsl(0, 0%, 7%)' },
    expectedBases: ['light|pale-green', 'light|ink', 'light|lime'],
    type: 'Wide or variable display grotesque with a crisp mono.',
    fonts: [
      ['Unbounded', 'Fragment Mono'],
      ['Funnel Display', 'Funnel Sans'],
      ['Krona One', 'Geologica'],
    ],
    motifs: 'Lime blocks and bars, dithered or pixel edges, sharp geometry, oversized index numbers.',
    imagery: 'Dithered or duotone-lime imagery, product renders on paper white.',
    forbid: 'Lime used as a glow; dark mode.',
    excludeLayouts: [],
  },
  {
    name: 'folk pattern craft',
    mode: 'mid',
    palette: 'Madder-red ground, cream primary, marigold and indigo accents.',
    sample: { bg: 'hsl(8, 62%, 40%)', primary: 'hsl(40, 45%, 92%)', accent: 'hsl(42, 90%, 55%)' },
    expectedBases: ['mid-red|pale-warm', 'dark-warm|pale-warm', 'mid-orange|pale-warm'],
    type: 'Wood-type slab display with a sturdy humanist text face.',
    fonts: [
      ['Alfa Slab One', 'Lato'],
      ['Zilla Slab', 'Cabin'],
      ['Arvo', 'PT Sans'],
    ],
    motifs: 'Repeating pattern borders drawn in CSS/SVG, stamped texture, symmetric ornaments.',
    imagery: 'Warm handmade-object photography, textiles and tools, woodcut-style illustration.',
    forbid: 'Grey grounds; sterile minimalism.',
    excludeLayouts: [],
  },
  {
    name: 'mineral pastel',
    mode: 'light',
    palette: 'Chalky mint or blush ground, plum-ink primary, coral accent.',
    sample: { bg: 'hsl(150, 35%, 90%)', primary: 'hsl(320, 30%, 22%)', accent: 'hsl(12, 80%, 62%)' },
    expectedBases: ['light-green|ink-violet', 'light-green|ink-warm', 'light-warm|ink-violet', 'light-warm|ink-warm'],
    type: 'Soft contemporary serif with a clean grotesque text face.',
    fonts: [
      ['Instrument Serif', 'Instrument Sans'],
      ['Young Serif', 'Wix Madefor Text'],
      ['Petrona', 'Golos Text'],
    ],
    motifs: 'Speckle and terrazzo texture, soft ceramic surfaces, rounded slabs.',
    imagery: 'Soft-light still life, stone and ceramic, pastel backdrops.',
    forbid: 'Lavender or indigo (purple anti-pattern); gradients.',
    excludeLayouts: [],
  },
  // --- 6 new v14 visual style / design families ------------------------------
  {
    name: 'japanese woodblock / washi',
    mode: 'light',
    palette: 'Warm kozo/bamboo washi ground, sumi-charcoal primary, vermilion hanko-seal accent, muted indigo secondary.',
    sample: { bg: 'hsl(40, 42%, 89%)', primary: 'hsl(35, 18%, 14%)', accent: 'hsl(10, 78%, 46%)' },
    expectedBases: ['light-warm|ink-warm', 'light-warm|ink'],
    type: 'Crisp mincho/editorial serif display with a clean contemporary sans.',
    fonts: [
      ['Shippori Mincho', 'Kumbh Sans'],
      ['Hina Mincho', 'Plus Jakarta Sans'],
      ['Gilda Display', 'M PLUS 1p'],
    ],
    motifs:
      'Vertical writing-mode side-stamps, square vermilion hanko chop marks, asymmetric ma negative space, fine 1px sumi rules.',
    imagery: 'Flat-lit woodblock-graded plates, textured paper grain, quiet architectural framing.',
    forbid: 'Neon glows; heavy 3D drop shadows; pairing with terminal / data-readout or neo-brutalist masonry.',
    excludeLayouts: ['terminal / data-readout', 'neo-brutalist masonry'],
  },
  {
    name: 'art deco / streamline moderne',
    mode: 'dark',
    palette: 'Deep obsidian-emerald ground, burnished sunburst-gold primary, cinnabar or jade accent, pearl text.',
    sample: { bg: 'hsl(172, 48%, 10%)', primary: 'hsl(43, 72%, 60%)', accent: 'hsl(14, 78%, 52%)' },
    expectedBases: ['dark-teal|orange', 'dark-green|orange', 'dark-teal|yellow'],
    type: 'Geometric Art Deco or engraved display with a sleek wide-tracked geometric sans.',
    fonts: [
      ['Poiret One', 'Josefin Sans'],
      ['Marcellus', 'Raleway'],
      ['Cinzel', 'Questrial'],
    ],
    motifs:
      'Stepped ziggurat corners (clip-path), double inline metallic hairlines, sunburst dividers, octagonal frames, wide-tracked caps.',
    imagery: 'Dramatic architectural perspective, gleaming lacquer/brass/chrome highlights, theatrical spotlights.',
    forbid: 'Soft SaaS pills; pairing with terminal / data-readout or brutalist stacked.',
    excludeLayouts: ['terminal / data-readout', 'brutalist stacked'],
  },
  {
    name: 'bauhaus primary / constructivist',
    mode: 'light',
    palette: 'Warm alabaster canvas ground, constructivist cobalt-blue primary, signal vermilion and cadmium-yellow blocks, stark black rules.',
    sample: { bg: 'hsl(44, 38%, 91%)', primary: 'hsl(220, 82%, 38%)', accent: 'hsl(8, 84%, 48%)' },
    expectedBases: ['light-warm|blue', 'light-warm|red'],
    type: 'Bold geometric constructivist display with a rationalist grotesque body.',
    fonts: [
      ['Syne', 'Work Sans'],
      ['Kanit', 'Epilogue'],
      ['Staatliches', 'Asap'],
    ],
    motifs:
      'Circle/triangle/square SVG primitives, thick 3-4px black structural rules, diagonal constructivist bars, asymmetric colour-blocked cells.',
    imagery: 'High-contrast photomontage cutouts paired with bold primary-colour geometric planes.',
    forbid: 'Pastel washes; soft blurred shadows; pairing with ultra-minimal full-bleed.',
    excludeLayouts: ['ultra-minimal full-bleed'],
  },
  {
    name: 'phosphor amber / crt instrumentation',
    mode: 'dark',
    palette: 'Smoked-umber cathode ground, warm amber-phosphor primary, copper-orange or chartreuse reticle accent.',
    sample: { bg: 'hsl(32, 32%, 7%)', primary: 'hsl(38, 96%, 56%)', accent: 'hsl(78, 80%, 52%)' },
    expectedBases: ['dark-warm|orange', 'dark|orange'],
    type: 'Technical squared/instrumentation display with a crisp tabular sans.',
    fonts: [
      ['Oxanium', 'Bai Jamjuree'],
      ['Share Tech Mono', 'Rajdhani'],
      ['Orbitron', 'Chakra Petch'],
    ],
    motifs:
      'Oscilloscope reticle ticks, chamfered bezel frames, subtle scanline micro-grid, segmented tabular telemetry bars.',
    imagery: 'Amber-monochrome duotone instrumentation plates, macro hardware details, thermal/oscilloscope traces.',
    forbid: 'Purple/cyberpunk neon clichés; pairing with editorial magazine or ultra-minimal full-bleed.',
    excludeLayouts: ['editorial magazine', 'ultra-minimal full-bleed'],
  },
  {
    name: 'maritime signal-flag / regatta',
    mode: 'mid',
    palette: 'Deep Admiralty signal-cobalt mid ground, crisp sailcloth-white primary, international flare-orange or burgee-yellow accent.',
    sample: { bg: 'hsl(216, 72%, 34%)', primary: 'hsl(45, 30%, 96%)', accent: 'hsl(46, 96%, 52%)' },
    expectedBases: ['mid-blue|pale-warm', 'mid-blue|pale', 'dark-blue|pale-warm'],
    type: 'Bold hull-stencil or condensed pennant display with a clear humanist utility sans.',
    fonts: [
      ['Oswald', 'Public Sans'],
      ['Francois One', 'Source Sans 3'],
      ['Teko', 'Barlow'],
    ],
    motifs:
      'Quartered and diagonal signal-flag SVG blocks, stitched zig-zag seam rules, degree/minute coordinate ticks, bold hull numerals.',
    imagery: 'Crisp open-water and deck hardware photography in bright marine sunlight, canvas and rope textures.',
    forbid: 'Murky grey concrete grounds; pairing with terminal / data-readout.',
    excludeLayouts: ['terminal / data-readout'],
  },
  {
    name: 'terracotta & limewash mediterranean',
    mode: 'mid',
    palette: 'Sun-baked raw-sienna or ochre limewash ground, chalk-white primary, ultramarine-tile or olive-cypress accent.',
    sample: { bg: 'hsl(22, 58%, 38%)', primary: 'hsl(38, 35%, 95%)', accent: 'hsl(218, 78%, 50%)' },
    expectedBases: ['mid-orange|pale-warm', 'dark-warm|pale-warm', 'mid-red|pale-warm'],
    type: 'Warm incised editorial serif display with a clean contemporary sans.',
    fonts: [
      ['Fraunces', 'Manrope'],
      ['Cormorant Garamond', 'Hanken Grotesk'],
      ['Newsreader', 'Albert Sans'],
    ],
    motifs:
      'Saturated sun-washed plaster surfaces (never pale cream), ceramic tile geometric borders, keystone arches, sharp sundial shadow angles.',
    imagery: 'Golden-hour architectural stone, glazed ceramic, olive wood, linen and crisp Mediterranean shadow lines.',
    forbid: 'Pale #F4F1EA cream ground (must use saturated mid-tone ochre/sienna ground); pairing with terminal / data-readout or neo-brutalist masonry.',
    excludeLayouts: ['terminal / data-readout', 'neo-brutalist masonry'],
  },
];

export const STYLE_FAMILIES = STYLE_FAMILY_SPECS.map((f) => f.name);
export const LEGACY_14_STYLE_FAMILIES = STYLE_FAMILIES.slice(0, 14);
export const LEGACY_14_STYLE_FAMILY_SET = new Set(LEGACY_14_STYLE_FAMILIES);
export const STYLE_FAMILY_SET = new Set(STYLE_FAMILIES);
export const STYLE_FAMILY_BY_NAME = Object.fromEntries(STYLE_FAMILY_SPECS.map((f) => [f.name, f]));

/** Canonical primary expected base, plus full allowed set of bases for the family. */
export const expectedBase = (name) => {
  const spec = STYLE_FAMILY_BY_NAME[name];
  return spec ? fingerprintColors(spec.sample)?.base : null;
};

export const expectedBasesOf = (name) => {
  const spec = STYLE_FAMILY_BY_NAME[name];
  if (!spec) return [];
  const sampleBase = fingerprintColors(spec.sample)?.base;
  return [...new Set([...(spec.expectedBases ?? []), ...(sampleBase ? [sampleBase] : [])])];
};

/**
 * Hand-checked style family of sites shipped before meta.styleFamily existed.
 */
export const LEGACY_STYLE_FAMILY = {
  megabivvy: 'industrial safety-signage',
  defilade: 'industrial safety-signage',
  'drogue-and-crate': 'industrial safety-signage',
  'the-road-roller-press': 'industrial safety-signage',
  'imperivm-spqr': 'oxblood & brass luxe',
  grainfold: 'industrial safety-signage',
  'marrow-and-manifold': 'industrial safety-signage',
  'the-sub-oolite-salt-cellar': 'industrial safety-signage',
  'trace-and-tungsten': 'industrial safety-signage',
  tracemend: 'industrial safety-signage',
  'ash-07-studio': 'industrial safety-signage',
  'forge-and-fallow': 'industrial safety-signage',
};

const SAMPLES = STYLE_FAMILY_SPECS.map((f) => ({
  name: f.name,
  bg: toOklab(parseColor(f.sample.bg)),
  primary: toOklab(parseColor(f.sample.primary)),
  accent: toOklab(parseColor(f.sample.accent)),
}));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export function classifyStyleFamily(vars) {
  const fp = paletteFingerprint(vars);
  if (!fp) return null;
  if (fp.base === ATTRACTOR_BASE) return ATTRACTOR_FAMILY;
  const { bg, primary, accent } = paletteColors(vars);
  const [B, P, A] = [bg, primary, accent].map((c) => (c ? toOklab(c) : null));
  let best = null;
  let bestScore = Infinity;
  for (const s of SAMPLES) {
    const score = 2 * dist(B, s.bg) + 1.5 * dist(P, s.primary) + (A ? dist(A, s.accent) : 0.3);
    if (score < bestScore) {
      bestScore = score;
      best = s.name;
    }
  }
  return best;
}

export function resolveStyleFamily(slug, meta, vars) {
  if (STYLE_FAMILY_SET.has(meta?.styleFamily)) return { family: meta.styleFamily, source: 'meta' };
  if (LEGACY_STYLE_FAMILY[slug]) return { family: LEGACY_STYLE_FAMILY[slug], source: 'legacy' };
  const family = classifyStyleFamily(vars);
  return { family, source: family ? 'classified' : null };
}
