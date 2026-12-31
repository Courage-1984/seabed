#!/usr/bin/env node
/**
 * Copy depth & prose quality gate:
 *  - Fails when visible copy count is below brief §3 floor - 10%.
 *  - Checks banned AI-tell phrases (hard-fail for v14 sites created >= 2027-01-01, warning for legacy).
 *  - Warns when average words-per-page exceeds ~950 words (padding ceiling).
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import { resolveSlugPath } from './lib/resolve-slug.js';
import { STYLE_V14_CUTOFF } from './lib/rotation.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [slug, floorStr] = process.argv.slice(2);

if (!slug) {
  console.error('Usage: node scripts/check-copy-depth.js <slug> [floor]');
  process.exit(2);
}

const site = resolveSlugPath(ROOT, slug);
if (!site) {
  console.error(`COPY_DEPTH_FAIL: site not found for slug "${slug}"`);
  process.exit(1);
}

let meta = {};
try {
  meta = JSON.parse(await readFile(join(site.absolutePath, 'meta.json'), 'utf8'));
} catch {
  meta = {};
}

let floor = Number(floorStr);
if (!Number.isFinite(floor) || floor <= 0) {
  floor = Number(meta.wordFloor);
}

if (!Number.isFinite(floor) || floor <= 0) {
  console.error('Usage: node scripts/check-copy-depth.js <slug> [floor]\nProvide floor or set meta.wordFloor.');
  process.exit(2);
}

const BANNED_TELLS = [
  /\bin today['’]s fast-paced world\b/i,
  /\blook no further\b/i,
  /\bin the realm of\b/i,
  /\brevolutioni[sz]e\b/i,
  /\bgame-changing\b/i,
  /\bsynergy\b/i,
  /\bholistic\b/i,
];

const dir = site.absolutePath;
const htmlFiles = (await readdir(dir)).filter((f) => f.endsWith('.html'));
if (htmlFiles.length === 0) {
  console.error(`COPY_DEPTH_FAIL: no HTML files in ${site.relativePath}/`);
  process.exit(1);
}

let words = 0;
const tellHits = [];
for (const file of htmlFiles) {
  const html = await readFile(join(dir, file), 'utf8');
  const $ = cheerio.load(html);
  $('script, style, noscript').remove();
  const text = $('body').text() || $.root().text();
  words += text.split(/\s+/).filter(Boolean).length;
  for (const re of BANNED_TELLS) {
    const m = text.match(re);
    if (m) tellHits.push(`${file}: "${m[0]}"`);
  }
}

const min = Math.floor(floor * 0.9);
const isV14 = typeof meta.created === 'string' && meta.created >= STYLE_V14_CUTOFF;

if (words < min) {
  console.error(`COPY_DEPTH_FAIL: ${words} words < ${min} (floor ${floor} -10%) in ${site.relativePath}/`);
  process.exit(1);
}

if (tellHits.length) {
  if (isV14) {
    console.error(`COPY_DEPTH_FAIL: banned AI-tell phrasing in ${site.relativePath}/: ${tellHits.join(', ')}`);
    process.exit(1);
  } else {
    console.warn(`COPY_DEPTH_WARN: AI-tell phrasing in ${site.relativePath}/: ${tellHits.join(', ')}`);
  }
}

const avgPerPage = Math.round(words / htmlFiles.length);
if (htmlFiles.length > 1 && avgPerPage > 1050) {
  console.warn(`COPY_DEPTH_WARN: ${avgPerPage} words/page average across ${htmlFiles.length} pages (watch density ceiling)`);
}

console.log(`COPY_DEPTH_PASS: ${words} words across ${htmlFiles.length} page(s) (min ${min}, floor ${floor})`);
process.exit(0);
