#!/usr/bin/env node
/**
 * Regenerates .agents/prompts/_sites-index.md from shipped sites meta.json files,
 * then compiles the ready-to-paste v14 prompt (_current_site_brief_generation_prompt.md).
 *
 * Key v14 improvements:
 *   1. Fixes same-day phantom site off-by-one: if today already has a built site,
 *      the 14-day schedule starts tomorrow (addDays(today, 1)) instead of injecting
 *      a phantom duplicate site for today.
 *   2. Includes 1–5 page architecture, wordFloor, image count, and BOTH video slots.
 *   3. Bounded O(1) prompt size: full 9-column rows for the most recent 25 sites
 *      (covering every ban, cap, and LRU window), plus a compact Archive Brand/Slug
 *      collision list for older sites (dropping the redundant Roster block).
 */
import { writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadHistory,
  buildSchedule,
  bannedFonts,
  styleCycle,
  WINDOWS,
  STYLE_CYCLE,
  STYLE_V14_CUTOFF,
  addDays,
  todayUtc,
} from './lib/rotation.js';
import { compilePrompts, PROMPT_VERSION } from './build-prompt.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, '.agents/prompts/_sites-index.md');
const SCHEDULE_DAYS = 14;
const RECENT_TABLE_LIMIT = 25;

const cell = (v) =>
  String(v ?? '—')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim() || '—';

const records = loadHistory(ROOT);
const today = todayUtc();
const builtToday = records.filter((r) => r.created === today);
const basisDate = builtToday.length > 0 ? addDays(today, 1) : today;
const scheduleStart = basisDate < STYLE_V14_CUTOFF ? STYLE_V14_CUTOFF : basisDate;
const schedule = buildSchedule(scheduleStart, SCHEDULE_DAYS, records);

const recentRecords = records.slice(0, RECENT_TABLE_LIMIT);
const olderRecords = records.slice(RECENT_TABLE_LIMIT);

const recentRows = recentRecords.map((r) => {
  const vids = [r.videoPlacement, r.secondaryVideoPlacement].filter(Boolean).join(' + ');
  return `| ${cell(r.slug)} | ${cell(r.title)} | ${r.pageCount || 1}p | ${cell(r.layoutFamily)} | ${cell(r.styleFamily)} | ${cell(r.palette?.signature)} | ${cell(r.fonts.join(' + '))} | ${cell(vids)} | ${cell(r.signatureEffect)} | ${cell(r.created)} |`;
});

const scheduleRows = schedule.map(
  (r) =>
    `| ${r.date} | ${cell(r.architecture)} (${r.pageCount}p, ${r.wordFloor}w, ${r.imageRange} img) | ${cell(r.layoutFamily)} | ${cell(r.styleFamily)} | ${cell(r.fonts.join(' + '))} | ${cell(r.videoPlacement)} | ${cell(r.secondaryVideoPlacement)} | ${cell(r.signatureEffect)} | ${cell(r.sector)} | ${cell(r.tone)} | ${cell(r.twistAxis)} | ${cell(r.namingStyle)} |`
);

// --- anti-repetition state ---------------------------------------------------
const recent = (field, n) => [
  ...new Set(
    records
      .slice(0, n)
      .map((r) => r[field])
      .filter(Boolean)
  ),
];

const bannedLayouts = recent('layoutFamily', WINDOWS.layout);
const bannedPlacements = recent('videoPlacement', WINDOWS.placement);
const bannedEffects = recent('signatureEffect', WINDOWS.effect);
const styleState = styleCycle(records, { asOfDate: scheduleStart });
const recentStyles = new Set(records.slice(0, WINDOWS.style).map((r) => r.styleFamily));
const bannedStyles = [...new Set([...styleState.used, ...recentStyles])].filter(Boolean);
const nextStyles = styleState.remaining.filter((f) => !recentStyles.has(f));
const plannedStyles = styleState.remaining.map((f) =>
  recentStyles.has(f) ? `${f} (not yet: used in the last ${WINDOWS.style})` : f
);
const fonts = bannedFonts(records);
const withPalette = records.filter((r) => r.palette);
const recentBases = [...new Set(withPalette.slice(0, WINDOWS.paletteBase).map((r) => r.palette.base))];
const recentSignatures = [
  ...new Set(withPalette.slice(0, WINDOWS.paletteSignature).map((r) => r.palette.signature)),
];

const freqWindow = records.slice(0, WINDOWS.layoutCap.window);
const freq = new Map();
for (const r of freqWindow) {
  if (!r.layoutFamily) continue;
  freq.set(r.layoutFamily, (freq.get(r.layoutFamily) ?? 0) + 1);
}
const freqCap = WINDOWS.layoutCap.max;
const overCap = [...freq.entries()].filter(([, n]) => n >= freqCap).map(([k, n]) => `${k} (${n})`);
const usageLines = [...freq.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .map(([k, n]) => `${k}: ${n}${n >= freqCap ? '  <-- AT CAP' : ''}`);

const list = (values) => {
  const arr = [...values];
  return arr.length ? arr.join(', ') : '(none recorded yet)';
};

const archivePairs = olderRecords
  .slice()
  .sort((a, b) => a.slug.localeCompare(b.slug))
  .map((r) => `${r.slug} ("${String(r.title || r.slug).replace(/"/g, "'")}")`);

const archiveLines = [];
let curLine = '';
for (const item of archivePairs) {
  const piece = curLine ? ` · ${item}` : item;
  if (curLine && (curLine + piece).length > 110) {
    archiveLines.push(curLine);
    curLine = item;
  } else {
    curLine += piece;
  }
}
if (curLine) archiveLines.push(curLine);

const validThrough = addDays(scheduleStart, SCHEDULE_DAYS - 1);
const todayNote = builtToday.length
  ? `Today (${today}) is already built (${builtToday.map((b) => b.slug).join(', ')}); schedule starts tomorrow (${scheduleStart}).`
  : `Schedule starts today (${scheduleStart}).`;

const md = `<!-- GENERATED (${PROMPT_VERSION}) — embedded automatically into _current_site_brief_generation_prompt.md.
     Regenerate: npm run sites:index (or npm run prompt:build) -->

### Rotation schedule (${PROMPT_VERSION} — use today's UTC row verbatim)

Generated ${today} from ${records.length} curated sites. ${todayNote}
Valid **${scheduleStart}** through **${validThrough}**. Style families rotate in equal cycles of ${STYLE_CYCLE}.

| date | architecture (pages, floor, images) | layout family | style family | fonts (heading + body) | video 1 slot | video 2 slot | signature effect | sector | tone | twist axis | naming style |
|------|-------------------------------------|---------------|--------------|------------------------|--------------|--------------|------------------|--------|------|------------|--------------|
${scheduleRows.join('\n')}

### Anti-repetition state (used only on the fallback path)

\`\`\`text
BANNED layout families (used in the last ${WINDOWS.layout} sites):
${list(bannedLayouts)}

Style rotation (${PROMPT_VERSION}): cycle ${styleState.cycle + 1}, ${styleState.position}/${STYLE_CYCLE} built. Every ${STYLE_CYCLE} sites use all ${STYLE_CYCLE} families once.
Still to come this cycle, in planned order (take the first one not marked "not yet"):
${list(plannedStyles)}

BANNED style families (used this cycle, or in the last ${WINDOWS.style} sites):
${list(bannedStyles)}

BANNED primary video placements (used in the last ${WINDOWS.placement} sites):
${list(bannedPlacements)}

BANNED signature effects (used in the last ${WINDOWS.effect} sites):
${list(bannedEffects)}

BANNED fonts (used in the last ${WINDOWS.font} sites):
${list(fonts.recent)}

BANNED fonts (overused: ${WINDOWS.fontOveruse.max + 1}+ of the last ${WINDOWS.fontOveruse.window} sites):
${list(fonts.overused)}

Recent palette bases (ground|primary, last ${WINDOWS.paletteBase}) — do not reproduce:
${list(recentBases)}

Recent palette signatures (ground|primary|accent, last ${WINDOWS.paletteSignature}) — do not reproduce:
${list(recentSignatures)}

Layout usage, last ${freqWindow.length} sites (frequency cap: max ${freqCap}):
${usageLines.length ? usageLines.join('\n') : '(none recorded yet)'}${overCap.length ? `\nAT CAP — also banned: ${overCap.join(', ')}` : ''}
\`\`\`

### Recent ${recentRecords.length} sites (ban & LRU window reference, newest first)

| slug | title | pages | layout-family | style-family | palette | fonts | videos | signature-effect | created |
|------|-------|-------|---------------|--------------|---------|-------|--------|------------------|---------|
${recentRows.join('\n')}

### Older archive collision reference (${olderRecords.length} earlier curated sites — never repeat slug, brand name, or core premise)

\`\`\`text
${archiveLines.join('\n') || '(none)'}
\`\`\`
`;

await writeFile(OUT, md, 'utf8');
console.log(`Wrote ${records.length} sites + ${SCHEDULE_DAYS}-day ${PROMPT_VERSION} schedule → ${OUT.replace(/\\/g, '/')}`);
console.log(`  schedule:          ${scheduleStart} → ${validThrough}`);
console.log(
  `  style cycle:       ${styleState.cycle + 1}, ${styleState.position}/${STYLE_CYCLE} built; next: ${nextStyles[0] ?? '-'}`
);
compilePrompts();
