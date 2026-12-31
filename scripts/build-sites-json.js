#!/usr/bin/env node
/**
 * Compiles public/sites.json and public/build-digests.json from sites/** /meta.json.
 *
 * - Excludes unshipped draft sites (meta.qa !== 'v2-pass') by default so unfinished builds
 *   never leak onto the public hub; pass --include-drafts or set INCLUDE_DRAFTS=1 to include them.
 * - Computes pageCount, clean page routes (/<slug>/home, /<slug>/<subpage>), architecture,
 *   styleFamily, fonts, and palette signature.
 * - Writes public/build-digests.json so qa_sweep.js, visual_qa.js, and ship-gate.js can verify
 *   that dist/ actually matches the current source bytes on disk.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { findAllSiteDirs, listSitePages, siteCleanRoute } from './lib/resolve-slug.js';
import { siteFingerprint } from './lib/site-fingerprint.js';
import { resolveStyleFamily } from './lib/style-families.js';
import { architectureFromMeta, sectorFromMeta } from './lib/brief-axes.js';
import { siteSourceDigest } from './lib/source-digest.js';

const ROOT = resolve('.');
const OUT_DIR = join(ROOT, 'public');
const OUT_FILE = join(OUT_DIR, 'sites.json');
const DIGEST_FILE = join(OUT_DIR, 'build-digests.json');

const includeDrafts =
  process.argv.includes('--include-drafts') ||
  process.env.INCLUDE_DRAFTS === '1' ||
  process.env.INCLUDE_DRAFTS === 'true';

const allSites = findAllSiteDirs(ROOT);
const sitesData = [];
const buildDigests = {};
let skippedDrafts = 0;

for (const site of allSites) {
  try {
    const raw = readFileSync(join(site.absolutePath, 'meta.json'), 'utf8');
    const meta = JSON.parse(raw);
    buildDigests[site.relativePath] = siteSourceDigest(site.absolutePath);

    if (!includeDrafts && meta.qa !== 'v2-pass') {
      skippedDrafts++;
      continue;
    }

    const fp = siteFingerprint(site.absolutePath);
    const pages = listSitePages(site.absolutePath);
    const pageCount = pages.length || 1;
    let siteFolder = site.relativePath.replace(/\\/g, '/');
    if (!siteFolder.startsWith('./')) siteFolder = './' + siteFolder;

    meta.slug = site.slug;
    meta.siteFolder = siteFolder;
    meta.href = `./${siteCleanRoute(site.slug, 'index.html')}`;
    meta.pageCount = pageCount;
    meta.pages = pages.map((p) => ({
      name: p.routeName,
      href: `./${siteCleanRoute(site.slug, p.file)}`,
    }));
    meta.architecture = architectureFromMeta(meta, pageCount) ?? null;
    meta.sector = sectorFromMeta(meta) ?? meta.sector ?? null;
    meta.styleFamily = resolveStyleFamily(site.slug, meta, fp.vars).family;
    meta.fonts = fp.fonts;
    meta.palette = fp.palette?.signature ?? null;
    sitesData.push(meta);
  } catch (err) {
    console.warn(`Could not read meta.json for ${site.slug}: ${err.message}`);
  }
}

if (!existsSync(OUT_DIR)) {
  mkdirSync(OUT_DIR, { recursive: true });
}

writeFileSync(OUT_FILE, JSON.stringify(sitesData, null, 2), 'utf8');
writeFileSync(
  DIGEST_FILE,
  JSON.stringify({ generatedAt: new Date().toISOString(), digests: buildDigests }, null, 2),
  'utf8'
);
console.log(
  `Wrote ${sitesData.length} shipped site(s) to public/sites.json` +
    (skippedDrafts ? ` (excluded ${skippedDrafts} unshipped draft site(s))` : '')
);
