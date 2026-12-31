/**
 * The Variety Engine, in code (v14: 24 layout families, 20 visual style families,
 * 6 page architectures spanning 1-5 pages, and 2 distinct video placements per site).
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { findAllSiteDirs } from './resolve-slug.js';
import { LAYOUT_FAMILIES } from './layout-families.js';
import {
  VIDEO_PLACEMENTS,
  PLACEMENT_BY_FAMILY,
  PLACEMENT_BAN_WINDOW,
  HERO_VIDEO_SLOTS,
} from './video-placements.js';
import { SIGNATURE_EFFECTS, EFFECT_BAN_WINDOW } from './signature-effects.js';
import {
  STYLE_FAMILIES,
  LEGACY_14_STYLE_FAMILIES,
  LEGACY_14_STYLE_FAMILY_SET,
  STYLE_FAMILY_SET,
  STYLE_FAMILY_BY_NAME,
  STYLE_BAN_WINDOW,
  LEGACY_STYLE_BAN_WINDOW,
  ATTRACTOR_BASE,
  ATTRACTOR_FAMILY,
  expectedBasesOf,
  resolveStyleFamily,
} from './style-families.js';
import {
  ARCHITECTURES,
  ARCHITECTURE_NAMES,
  ARCHITECTURE_BY_NAME,
  SECTOR_NAMES,
  TONES,
  TWIST_AXES,
  NAMING_STYLES,
  architectureFromMeta,
  sectorFromMeta,
} from './brief-axes.js';
import { siteFingerprint } from './site-fingerprint.js';
import { pickRotated, rngFor, hashString } from './weighted-pick.js';

/** Sites created on/after this date must carry meta.styleFamily and pass check:variety. */
export const ROTATION_CUTOFF = '2026-10-04';
/** Sites created on/after this date run v14 (20 styles, 24 layouts, 1-5 page architectures, 2 videos/site). */
export const STYLE_V14_CUTOFF = '2027-01-01';

export const WINDOWS = {
  layout: 10,
  legacyLayout: 8,
  layoutCap: { window: 25, max: 5 },
  placement: PLACEMENT_BAN_WINDOW,
  secondaryPlacement: 5,
  effect: EFFECT_BAN_WINDOW,
  style: STYLE_BAN_WINDOW,
  legacyStyle: LEGACY_STYLE_BAN_WINDOW,
  font: 6,
  fontOveruse: { window: 20, max: 2 },
  paletteBase: 3,
  paletteSignature: 6,
  architecture: 2,
  sector: 4,
  tone: 3,
  twist: 3,
  naming: 2,
};

export const STYLE_CYCLE = STYLE_FAMILIES.length;

/** CTA vocabulary that drifted across earlier industrial sites. */
export const DRIFT_CTA = /\b(requisition|initiate|transmit|protocol)\b/i;

export const todayUtc = () => new Date().toISOString().slice(0, 10);

export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function countHtmlPages(siteDir) {
  if (!existsSync(siteDir)) return 1;
  return readdirSync(siteDir).filter((f) => f.endsWith('.html')).length || 1;
}

export function loadHistory(root, { beforeDate = null, excludeSlug = null } = {}) {
  const records = [];
  for (const site of findAllSiteDirs(root)) {
    if (site.slug === excludeSlug) continue;
    let meta = {};
    try {
      meta = JSON.parse(readFileSync(join(site.absolutePath, 'meta.json'), 'utf8'));
    } catch {
      /* keep an empty record so the slug still shows up */
    }
    if (beforeDate && !(typeof meta.created === 'string' && meta.created <= beforeDate)) continue;
    const fp = siteFingerprint(site.absolutePath);
    const style = resolveStyleFamily(site.slug, meta, fp.vars);
    const pageCount = Number(meta.pageCount) || countHtmlPages(site.absolutePath);
    records.push({
      slug: site.slug,
      relativePath: site.relativePath,
      absolutePath: site.absolutePath,
      title: meta.title,
      created: meta.created,
      pageCount,
      layoutFamily: meta.layoutFamily ?? meta.layout,
      videoPlacement: meta.videoPlacement,
      secondaryVideoPlacement: meta.secondaryVideoPlacement,
      signatureEffect: meta.signatureEffect,
      styleFamily: style.family ?? undefined,
      styleSource: style.source,
      architecture: architectureFromMeta(meta, pageCount),
      sector: sectorFromMeta(meta),
      tone: TONES.includes(meta.tone) ? meta.tone : undefined,
      twistAxis: undefined,
      namingStyle: undefined,
      fonts: fp.fonts,
      palette: fp.palette,
    });
  }
  records.sort(
    (a, b) => String(b.created ?? '').localeCompare(String(a.created ?? '')) || a.slug.localeCompare(b.slug)
  );
  return records;
}

const valuesOf = (history, field) => history.map((h) => h[field]);

/** Flatten primary + secondary placements in history so dual-video sites space both slots cleanly. */
function placementHistoryOf(history) {
  const out = [];
  for (const h of history) {
    if (h.videoPlacement) out.push(h.videoPlacement);
    if (h.secondaryVideoPlacement) out.push(h.secondaryVideoPlacement);
  }
  return out;
}

export function bannedFonts(history) {
  const recent = new Set(history.slice(0, WINDOWS.font).flatMap((h) => h.fonts ?? []));
  const counts = new Map();
  for (const h of history.slice(0, WINDOWS.fontOveruse.window)) {
    for (const f of h.fonts ?? []) counts.set(f, (counts.get(f) ?? 0) + 1);
  }
  const overused = new Set([...counts].filter(([, n]) => n > WINDOWS.fontOveruse.max).map(([f]) => f));
  return { recent, overused, all: new Set([...recent, ...overused]) };
}

const pairKey = ([h, b]) => `${h} + ${b}`;

export function styleCycle(history, { asOfDate = STYLE_V14_CUTOFF } = {}) {
  const isV14 = !asOfDate || asOfDate >= STYLE_V14_CUTOFF;
  const pool = isV14 ? STYLE_FAMILIES : LEGACY_14_STYLE_FAMILIES;
  const poolSet = isV14 ? STYLE_FAMILY_SET : LEGACY_14_STYLE_FAMILY_SET;
  const cutoff = isV14 ? STYLE_V14_CUTOFF : ROTATION_CUTOFF;
  const banWindow = isV14 ? WINDOWS.style : WINDOWS.legacyStyle;
  const cycleLen = pool.length;

  const counted = history.filter(
    (h) => typeof h.created === 'string' && h.created >= cutoff && poolSet.has(h.styleFamily)
  );
  const cycle = Math.floor(counted.length / cycleLen);
  const position = counted.length % cycleLen;
  const current = counted.slice(0, position);
  const used = new Set(current.map((h) => h.styleFamily));
  const before = position ? history.slice(history.indexOf(current[position - 1]) + 1) : history;
  const plan = planStyleCycle(cycle, before, { pool, banWindow, epochTag: isV14 ? 'v14' : 'v13' });
  return { cycle, cycleLen, banWindow, position, used, remaining: plan.filter((f) => !used.has(f)), plan };
}

export function planStyleCycle(
  cycle,
  before,
  { pool = STYLE_FAMILIES, banWindow = WINDOWS.style, epochTag = 'v14' } = {}
) {
  const cycleLen = pool.length;
  const styles = valuesOf(before, 'styleFamily');
  const gapBefore = (f) => {
    const i = styles.indexOf(f);
    return i === -1 ? Infinity : i + 1;
  };
  const earliest = new Map(pool.map((f) => [f, Math.max(0, banWindow + 1 - gapBefore(f))]));
  const rng = rngFor(`${epochTag}-cycle-${cycle}`, 'style', hashString(styles.slice(0, cycleLen).join('|')));
  const left = [...pool];
  const plan = [];
  for (let q = 0; q < cycleLen; q++) {
    const eligible = left.filter((f) => earliest.get(f) <= q);
    const from = eligible.length ? eligible : left;
    const pick = from[Math.floor(rng() * from.length)];
    plan.push(pick);
    left.splice(left.indexOf(pick), 1);
  }
  return plan;
}

export function rollDay(date, history, { nth } = {}) {
  const isV14 = date >= STYLE_V14_CUTOFF;
  const layoutBan = isV14 ? WINDOWS.layout : WINDOWS.legacyLayout;
  const n = nth ?? 1 + history.filter((h) => h.created === date).length;
  const rng = (dim) => rngFor(date, dim, n);
  const fallbacks = [];
  const take = (dim, result) => {
    if (result.fallback) fallbacks.push(dim);
    return result.value;
  };

  // 1. Visual style family first (equal cycle of 20 in v14).
  const { remaining, banWindow } = styleCycle(history, { asOfDate: date });
  const recentStyles = valuesOf(history, 'styleFamily').slice(0, banWindow);
  let styleFamily = remaining.find((f) => !recentStyles.includes(f));
  if (!styleFamily) {
    styleFamily = remaining[0];
    fallbacks.push('style');
  }

  // 2. Layout family compatible with style family.
  const layoutPool = isV14 ? LAYOUT_FAMILIES : LAYOUT_FAMILIES.slice(0, 17);
  const layoutFamily = take(
    'layout',
    pickRotated(layoutPool, valuesOf(history, 'layoutFamily'), {
      ban: layoutBan,
      cap: WINDOWS.layoutCap,
      exclude: STYLE_FAMILY_BY_NAME[styleFamily].excludeLayouts,
      rng: rng('layout'),
    })
  );

  // 3. Page architecture (1-5 pages) compatible with layout family, avoiding 3 single-pagers in a row.
  const compatArchs = ARCHITECTURES.filter((a) => !a.excludeLayouts.includes(layoutFamily)).map((a) => a.name);
  const lastTwoSinglePage =
    history.length >= 2 && (history[0]?.pageCount ?? 1) === 1 && (history[1]?.pageCount ?? 1) === 1;
  const archExcludes = lastTwoSinglePage
    ? ARCHITECTURES.filter((a) => a.pageCount === 1).map((a) => a.name)
    : [];
  const allowedArchs = compatArchs.filter((name) => !archExcludes.includes(name));
  const architecture = take(
    'architecture',
    pickRotated(ARCHITECTURE_NAMES, valuesOf(history, 'architecture'), {
      ban: WINDOWS.architecture,
      allowed: allowedArchs.length ? allowedArchs : compatArchs,
      rng: rng('architecture'),
    })
  );
  const archSpec = ARCHITECTURE_BY_NAME[architecture];

  // 4. Font pairing from style family.
  const banned = bannedFonts(history).all;
  const pairs = STYLE_FAMILY_BY_NAME[styleFamily].fonts;
  const pairKeys = pairs.map(pairKey);
  const pairHistory = history.map((h) => {
    const used = pairs.find(([a, b]) => h.fonts?.includes(a) && h.fonts?.includes(b));
    return used ? pairKey(used) : undefined;
  });
  const blocked = pairs.filter((p) => p.some((f) => banned.has(f))).map(pairKey);
  const fontsKey = pickRotated(pairKeys, pairHistory, {
    exclude: blocked.length < pairs.length ? blocked : [],
    rng: rng('fonts'),
  }).value;
  const fonts = pairs[pairKeys.indexOf(fontsKey)];
  if (blocked.includes(fontsKey)) fallbacks.push('fonts');

  // 5. TWO compatible, non-clashing video placement slots per site in v14.
  const primaryHistory = valuesOf(history, 'videoPlacement');
  const videoPlacement = take(
    'placement',
    pickRotated(VIDEO_PLACEMENTS, primaryHistory, {
      ban: WINDOWS.placement,
      allowed: PLACEMENT_BY_FAMILY[layoutFamily],
      rng: rng('placement'),
    })
  );

  // Secondary slot: never identical to primary, and never a second hero-region slot.
  const secondaryExcludes = HERO_VIDEO_SLOTS.has(videoPlacement)
    ? [...HERO_VIDEO_SLOTS]
    : [videoPlacement];
  const secondaryVideoPlacement = take(
    'secondaryPlacement',
    pickRotated(VIDEO_PLACEMENTS, [videoPlacement, ...placementHistoryOf(history)], {
      ban: WINDOWS.secondaryPlacement,
      allowed: PLACEMENT_BY_FAMILY[layoutFamily],
      exclude: secondaryExcludes,
      rng: rng('secondaryPlacement'),
    })
  );

  // 6. Signature effect + remaining brief axes.
  const signatureEffect = take(
    'effect',
    pickRotated(SIGNATURE_EFFECTS, valuesOf(history, 'signatureEffect'), { ban: WINDOWS.effect, rng: rng('effect') })
  );

  const axis = (dim, pool, field, ban) =>
    take(dim, pickRotated(pool, valuesOf(history, field), { ban, rng: rng(dim) }));

  return {
    date,
    nth: n,
    architecture,
    pageCount: archSpec.pageCount,
    wordFloor: archSpec.wordFloor,
    imageRange: archSpec.imageRange,
    layoutFamily,
    styleFamily,
    fonts,
    videoPlacement,
    secondaryVideoPlacement,
    signatureEffect,
    sector: axis('sector', SECTOR_NAMES, 'sector', WINDOWS.sector),
    tone: axis('tone', TONES, 'tone', WINDOWS.tone),
    twistAxis: axis('twist', TWIST_AXES, 'twistAxis', WINDOWS.twist),
    namingStyle: axis('naming', NAMING_STYLES, 'namingStyle', WINDOWS.naming),
    fallbacks,
  };
}

function rowAsRecord(row) {
  return { ...row, slug: `(scheduled ${row.date})`, created: row.date, fonts: row.fonts, palette: null };
}

export function buildSchedule(startDate, days, history) {
  const virtual = [...history];
  const rows = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(startDate, i);
    const row = rollDay(date, virtual, { nth: 1 });
    rows.push(row);
    virtual.unshift(rowAsRecord(row));
  }
  return rows;
}

const agoText = (history, field, value) => {
  const i = history.findIndex((h) => h[field] === value);
  return i === -1 ? '' : ` (used ${i + 1} site${i ? 's' : ''} ago: ${history[i].slug})`;
};

export function varietyFindings(site, history, { asOfDate = null } = {}) {
  const fails = [];
  const warns = [];
  const effectiveDate = asOfDate ?? site.created ?? STYLE_V14_CUTOFF;
  const isV14 = effectiveDate >= STYLE_V14_CUTOFF;
  const layoutBan = isV14 ? WINDOWS.layout : WINDOWS.legacyLayout;
  const styleBan = isV14 ? WINDOWS.style : WINDOWS.legacyStyle;

  // Layout.
  const layouts = valuesOf(history, 'layoutFamily');
  if (layouts.slice(0, layoutBan).includes(site.layoutFamily)) {
    fails.push(
      `layoutFamily "${site.layoutFamily}" is inside the ${layoutBan}-site ban${agoText(history, 'layoutFamily', site.layoutFamily)}`
    );
  }
  const capCount = layouts.slice(0, WINDOWS.layoutCap.window).filter((l) => l === site.layoutFamily).length;
  if (capCount >= WINDOWS.layoutCap.max) {
    fails.push(
      `layoutFamily "${site.layoutFamily}" already used ${capCount}x in the last ${WINDOWS.layoutCap.window} sites (cap ${WINDOWS.layoutCap.max})`
    );
  }

  // Primary video placement.
  const placements = valuesOf(history, 'videoPlacement');
  const bannedSlots = new Set(placements.slice(0, WINDOWS.placement));
  if (bannedSlots.has(site.videoPlacement)) {
    const free = (PLACEMENT_BY_FAMILY[site.layoutFamily] ?? []).filter((s) => !bannedSlots.has(s));
    if (free.length) {
      fails.push(
        `videoPlacement "${site.videoPlacement}" is inside the ${WINDOWS.placement}-site ban${agoText(history, 'videoPlacement', site.videoPlacement)}; free compatible slots: ${free.join(', ')}`
      );
    } else {
      warns.push(`videoPlacement "${site.videoPlacement}" reused: every compatible slot was banned (allowed fallback)`);
    }
  }

  // Secondary video placement (mandatory on v14 sites).
  if (isV14) {
    if (!site.secondaryVideoPlacement) {
      fails.push('meta.secondaryVideoPlacement missing -- v14 sites ship 2 distinct video placements');
    } else if (site.secondaryVideoPlacement === site.videoPlacement) {
      fails.push(
        `secondaryVideoPlacement "${site.secondaryVideoPlacement}" must differ from primary videoPlacement`
      );
    } else if (HERO_VIDEO_SLOTS.has(site.videoPlacement) && HERO_VIDEO_SLOTS.has(site.secondaryVideoPlacement)) {
      fails.push(
        `videoPlacement "${site.videoPlacement}" and secondaryVideoPlacement "${site.secondaryVideoPlacement}" cannot both be hero slots`
      );
    } else if (!(PLACEMENT_BY_FAMILY[site.layoutFamily] ?? []).includes(site.secondaryVideoPlacement)) {
      fails.push(
        `secondaryVideoPlacement "${site.secondaryVideoPlacement}" is not compatible with layoutFamily "${site.layoutFamily}"`
      );
    }
  }

  // Signature effect.
  if (valuesOf(history, 'signatureEffect').slice(0, WINDOWS.effect).includes(site.signatureEffect)) {
    fails.push(
      `signatureEffect "${site.signatureEffect}" is inside the ${WINDOWS.effect}-site ban${agoText(history, 'signatureEffect', site.signatureEffect)}`
    );
  }

  // Style family.
  if (!site.styleFamily) {
    fails.push(`meta.styleFamily missing -- one of: ${STYLE_FAMILIES.join(' | ')}`);
  } else if (!STYLE_FAMILY_SET.has(site.styleFamily)) {
    fails.push(`meta.styleFamily "${site.styleFamily}" is not one of: ${STYLE_FAMILIES.join(' | ')}`);
  } else {
    const { cycle, cycleLen, position, used, remaining } = styleCycle(history, { asOfDate: effectiveDate });
    if (used.has(site.styleFamily)) {
      fails.push(
        `styleFamily "${site.styleFamily}" was already used in this rotation cycle (cycle ${cycle + 1}, ${position}/${cycleLen} built) -- each cycle uses every family once; still unused: ${remaining.join(', ')}`
      );
    } else if (valuesOf(history, 'styleFamily').slice(0, styleBan).includes(site.styleFamily)) {
      fails.push(
        `styleFamily "${site.styleFamily}" is inside the ${styleBan}-site gap${agoText(history, 'styleFamily', site.styleFamily)}`
      );
    }
    if (STYLE_FAMILY_BY_NAME[site.styleFamily].excludeLayouts.includes(site.layoutFamily)) {
      fails.push(`styleFamily "${site.styleFamily}" may not pair with layoutFamily "${site.layoutFamily}"`);
    }
  }

  // Fonts.
  if (!site.fonts?.length) {
    warns.push('no fonts found yet (no Google Fonts link) -- re-run once index.html exists');
  } else {
    const { recent, overused } = bannedFonts(history);
    for (const f of site.fonts) {
      if (recent.has(f)) {
        const i = history.findIndex((h) => h.fonts?.includes(f));
        fails.push(`font "${f}" was used ${i + 1} site${i ? 's' : ''} ago (${history[i].slug}); ban ${WINDOWS.font}`);
      } else if (overused.has(f)) {
        fails.push(
          `font "${f}" is overused: ${WINDOWS.fontOveruse.max + 1}+ of the last ${WINDOWS.fontOveruse.window} sites`
        );
      }
    }
  }

  // Palette.
  if (!site.palette) {
    warns.push(
      'palette not readable yet -- declare --color-bg, --color-text, --color-primary, --color-accent in :root'
    );
  } else {
    const p = site.palette;
    if (p.base === ATTRACTOR_BASE && site.styleFamily !== ATTRACTOR_FAMILY) {
      fails.push(
        `palette base "${p.base}" (light grey ground + navy-ink primary) is reserved for "${ATTRACTOR_FAMILY}" -- it is the look 30 of 31 sites converged on`
      );
    }
    const withPalette = history.filter((h) => h.palette);
    const baseHit = withPalette.slice(0, WINDOWS.paletteBase).find((h) => h.palette.base === p.base);
    if (baseHit) {
      fails.push(`palette base "${p.base}" matches ${baseHit.slug} (one of the previous ${WINDOWS.paletteBase} sites)`);
    }
    const sigHit = withPalette.slice(0, WINDOWS.paletteSignature).find((h) => h.palette.signature === p.signature);
    if (sigHit && !baseHit) {
      fails.push(
        `palette signature "${p.signature}" matches ${sigHit.slug} (one of the previous ${WINDOWS.paletteSignature} sites)`
      );
    }
    const [a, b] = withPalette;
    if (a && b && p.accent !== 'neutral' && a.palette.accent === p.accent && b.palette.accent === p.accent) {
      warns.push(`accent hue "${p.accent}" is the third in a row (${a.slug}, ${b.slug})`);
    }
    const allowedBases = STYLE_FAMILY_SET.has(site.styleFamily) ? expectedBasesOf(site.styleFamily) : [];
    if (allowedBases.length && !allowedBases.includes(p.base)) {
      warns.push(
        `palette base "${p.base}" is outside the usual bases for "${site.styleFamily}" (${allowedBases.join(' or ')}) -- confirm the palette follows the family`
      );
    }
  }

  // CTA vocabulary.
  const drift = [...new Set((site.ctaTexts ?? []).filter((t) => DRIFT_CTA.test(t)))];
  if (drift.length)
    warns.push(`CTA wording drifts to the recent house voice: ${drift.map((t) => `"${t}"`).join(', ')}`);

  return { fails, warns };
}
