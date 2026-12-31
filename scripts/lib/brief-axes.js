/**
 * The brief's non-visual axes: page architecture (1–5 pages), sector, tone, twist, naming shape.
 * Single source of truth for v14: scripts/build-prompt.js renders the STEP 0 tables from here.
 */

/**
 * Six purposeful page architectures spanning 1 to 5 pages (v14).
 * Previously only 1-page (650 / 1100) and 3-page (1900) were ever rolled, leaving 2-page,
 * 4-page, and 5-page sites unrepresented and rolling page count blind to layout family.
 */
export const ARCHITECTURES = [
  {
    name: 'focused one-pager',
    pageCount: 1,
    wordFloor: 700,
    imageRange: '8–9',
    sectionsSpec: '1 page (`home`) — hero + 5–6 content sections (1 flagship §4a + 4–5 directed §4b)',
    limits: 'Max 7 sections total',
    excludeLayouts: [],
  },
  {
    name: 'dense flagship one-pager',
    pageCount: 1,
    wordFloor: 1200,
    imageRange: '9–10',
    sectionsSpec: '1 page (`home`) — hero + 7–9 sections (1 flagship §4a + 6–8 directed §4b)',
    limits: 'Max 10 sections total',
    excludeLayouts: [],
  },
  {
    name: 'paired two-pager',
    pageCount: 2,
    wordFloor: 1500,
    imageRange: '9–10',
    sectionsSpec:
      '2 pages (`home` + 1 distinct functional page such as catalogue, spec-sheet, calculator, or booking; shared nav/footer) — each page hero/masthead + 4–6 sections',
    limits: 'Max 7 sections per page; page 2 must have a distinct structural job, never a clone landing',
    excludeLayouts: [],
  },
  {
    name: 'triad multi-page',
    pageCount: 3,
    wordFloor: 2000,
    imageRange: '10–11',
    sectionsSpec:
      '3 pages (`home` + 2 distinct functional pages; shared nav/footer) — each page hero/masthead + 4–6 sections',
    limits: 'Max 7 sections per page (~700 words/page avg); zero cloned page structures',
    excludeLayouts: ['cinematic full-bleed canvas'],
  },
  {
    name: 'quad suite',
    pageCount: 4,
    wordFloor: 2500,
    imageRange: '10–11',
    sectionsSpec:
      '4 pages (`home` + 3 distinct functional pages: e.g. catalogue/offering, process/standards, archive/FAQ, booking/enquire; shared nav/footer) — 4–5 sections per page',
    limits: 'Max 6 sections per page (~650 words/page avg); every subpage owns a distinct user task',
    excludeLayouts: ['cinematic full-bleed canvas', 'ultra-minimal full-bleed'],
  },
  {
    name: 'five-page flagship portal',
    pageCount: 5,
    wordFloor: 3000,
    imageRange: '11–12',
    sectionsSpec:
      '5 pages (`home` + 4 distinct functional pages: e.g. systems/catalogue, methodology/lab, case-ledger/proof, tarif/FAQ, dispatch/contact; shared nav/footer) — 4–5 sections per page',
    limits: 'Max 6 sections per page (~625 words/page avg); each subpage uses a distinct functional module',
    excludeLayouts: ['cinematic full-bleed canvas', 'ultra-minimal full-bleed', 'poster / broadside grid'],
  },
];

export const ARCHITECTURE_NAMES = ARCHITECTURES.map((a) => a.name);
export const ARCHITECTURE_BY_NAME = Object.fromEntries(ARCHITECTURES.map((a) => [a.name, a]));

/**Legacy architecture mapping so pre-v14 sites (wordFloor 650 / 1100 / 1900) resolve cleanly.*/
const LEGACY_FLOOR_MAP = {
  650: 'focused one-pager',
  1100: 'dense flagship one-pager',
  1900: 'triad multi-page',
};

export function architectureFromMeta(meta, htmlPageCount = null) {
  if (meta?.architecture && ARCHITECTURE_BY_NAME[meta.architecture]) return meta.architecture;
  const wf = Number(meta?.wordFloor);
  if (LEGACY_FLOOR_MAP[wf]) {
    if (htmlPageCount === 4) return 'quad suite';
    if (htmlPageCount === 5) return 'five-page flagship portal';
    if (htmlPageCount === 2) return 'paired two-pager';
    return LEGACY_FLOOR_MAP[wf];
  }
  const exact = ARCHITECTURES.find((a) => a.wordFloor === wf);
  if (exact) return exact.name;
  if (typeof htmlPageCount === 'number' && htmlPageCount > 0) {
    if (htmlPageCount >= 5) return 'five-page flagship portal';
    if (htmlPageCount === 4) return 'quad suite';
    if (htmlPageCount === 3) return 'triad multi-page';
    if (htmlPageCount === 2) return 'paired two-pager';
    return 'focused one-pager';
  }
  return undefined;
}

/** Tags are the brief §1 tag palette; they let sector be inferred for sites that predate meta.sector. */
export const SECTORS = [
  {
    name: 'trades / industrial',
    tags: [
      'fabrication',
      'metalwork',
      'engineering',
      'tooling',
      'construction',
      'welding',
      'precision',
      'heavy-equipment',
    ],
  },
  {
    name: 'food / hospitality',
    tags: ['fermentation', 'provenance', 'tasting', 'catering', 'specialty-food', 'distillery', 'bakery', 'foraging'],
  },
  {
    name: 'health / wellness',
    tags: ['clinical', 'therapy', 'diagnostics', 'recovery', 'rehabilitation', 'pharmacy', 'fitness', 'biotech'],
  },
  {
    name: 'creative / arts',
    tags: ['studio', 'gallery', 'design', 'performance', 'publishing', 'typography', 'printmaking', 'ceramics'],
  },
  {
    name: 'tech / digital services',
    tags: ['saas', 'platform', 'security', 'analytics', 'automation', 'hardware', 'networking', 'open-source'],
  },
  {
    name: 'retail / e-commerce',
    tags: ['apparel', 'homeware', 'specialty-retail', 'marketplace', 'direct-to-consumer', 'luxury', 'vintage'],
  },
  {
    name: 'leisure / outdoors',
    tags: ['expedition', 'gear', 'recreation', 'adventure', 'conservation', 'climbing', 'sailing', 'cycling'],
  },
  {
    name: 'civic / infrastructure',
    tags: [
      'utilities',
      'transit',
      'water',
      'waste',
      'surveying',
      'municipal',
      'roadworks',
      'telemetry',
      'permitting',
      'infrastructure',
    ],
  },
  {
    name: 'agriculture / land & food production',
    tags: [
      'husbandry',
      'horticulture',
      'soil',
      'seed-stock',
      'orchard',
      'dairy',
      'forestry',
      'land-management',
      'irrigation',
    ],
  },
  {
    name: 'maritime / logistics & freight',
    tags: [
      'freight',
      'shipyard',
      'harbour',
      'cold-chain',
      'warehousing',
      'customs',
      'chandlery',
      'dredging',
      'haulage',
    ],
  },
  {
    name: 'education / research & archives',
    tags: [
      'archive',
      'laboratory',
      'curriculum',
      'field-study',
      'museum',
      'cataloguing',
      'instrumentation',
      'publishing-academic',
    ],
  },
  {
    name: 'repair / restoration & salvage',
    tags: [
      'conservation-repair',
      'refurbishment',
      'salvage',
      'reclamation',
      'upholstery',
      'horology',
      'spares',
      'retrofit',
      'patina',
    ],
  },
];
export const SECTOR_NAMES = SECTORS.map((s) => s.name);

export function sectorFromMeta(meta) {
  if (meta?.sector && SECTOR_NAMES.includes(meta.sector)) return meta.sector;
  const counts = new Map();
  for (const tag of meta?.tags ?? []) {
    const s = SECTORS.find((x) => x.tags.includes(tag));
    if (s) counts.set(s.name, (counts.get(s.name) ?? 0) + 1);
  }
  let best;
  for (const [name, n] of counts) if (!best || n > counts.get(best)) best = name;
  return best;
}

export const TONES = [
  'dry expert',
  'warm maker',
  'sharp industrial',
  'wry editorial',
  'calm clinical',
  'adventurous field',
  'playful provocateur',
  'stoic technical',
  'intimate artisan',
  'terse military',
];

export const TWIST_AXES = [
  'audience',
  'geography / base',
  'delivery / format',
  'material / method',
  'business model / access',
  'time constraint',
  'scale',
  'heritage / tradition',
  'environmental constraint',
  'collaboration',
];

export const NAMING_STYLES = [
  'X & Y (noun pair)',
  'single invented or uncommon word',
  'place + trade descriptor',
  'alphanumeric / initialism',
  'The + noun-phrase',
  'verb-forward or action compound',
  'portmanteau or blend',
];
