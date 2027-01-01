#!/usr/bin/env node
/**
 * Generates:
 *  1. Full Hub CI favicon / app-icon suite in public/ (favicon-16x16.png, favicon-32x32.png,
 *     favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png) from public/favicon.svg
 *  2. Bespoke 1200x630 Hub Open Graph / Twitter card (public/og-hub.png) featuring live
 *     site count, custom CI emblem, and a 3-panel preview strip of the latest shipped builds
 *  3. Per-site 1200x630 progressive JPEG social share cards (public/og/<slug>.jpg) for every
 *     shipped site in public/sites.json (cached by source hash for instant incremental builds)
 *
 * Usage: node scripts/generate-og-assets.js [--force]
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { resolveSlugPath } from './lib/resolve-slug.js';

const ROOT = resolve('.');
const PUBLIC_DIR = join(ROOT, 'public');
const OG_DIR = join(PUBLIC_DIR, 'og');
const CACHE_PATH = join(OG_DIR, '.og-cache.json');
const FAVICON_SVG = join(PUBLIC_DIR, 'favicon.svg');
const SITES_JSON = join(PUBLIC_DIR, 'sites.json');
const FORCE = process.argv.includes('--force');

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = String(text ?? '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      if (lines.length >= maxLines) {
        cur = '';
        break;
      }
      cur = w;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (words.join(' ').length > lines.join(' ').length && lines.length) {
    lines[lines.length - 1] = lines[lines.length - 1].replace(/[.,;:\-\s]*$/, '') + '…';
  }
  return lines;
}

/** Build a valid multi-image ICO file embedding PNG frames (16x16 and 32x32). */
function buildIcoFromPngs(pngEntries) {
  const count = pngEntries.length;
  const headerSize = 6 + count * 16;
  const buffers = [];
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = ICO
  header.writeUInt16LE(count, 4);

  let offset = headerSize;
  pngEntries.forEach(({ size, data }, idx) => {
    const base = 6 + idx * 16;
    header.writeUInt8(size >= 256 ? 0 : size, base);
    header.writeUInt8(size >= 256 ? 0 : size, base + 1);
    header.writeUInt8(0, base + 2);
    header.writeUInt8(0, base + 3);
    header.writeUInt16LE(1, base + 4);
    header.writeUInt16LE(32, base + 6);
    header.writeUInt32LE(data.length, base + 8);
    header.writeUInt32LE(offset, base + 12);
    buffers.push(data);
    offset += data.length;
  });

  return Buffer.concat([header, ...buffers]);
}

async function generateFavicons() {
  if (!existsSync(FAVICON_SVG)) {
    throw new Error('Missing public/favicon.svg');
  }
  const svgBuf = readFileSync(FAVICON_SVG);
  const targets = [
    { file: 'favicon-16x16.png', size: 16 },
    { file: 'favicon-32x32.png', size: 32 },
    { file: 'apple-touch-icon.png', size: 180 },
    { file: 'icon-192.png', size: 192 },
    { file: 'icon-512.png', size: 512 },
  ];

  const icoFrames = [];
  for (const { file, size } of targets) {
    const outPath = join(PUBLIC_DIR, file);
    const pngBuf = await sharp(svgBuf, { density: Math.max(144, size * 2) })
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toBuffer();
    if (FORCE || !existsSync(outPath) || statSync(outPath).mtimeMs < statSync(FAVICON_SVG).mtimeMs) {
      writeFileSync(outPath, pngBuf);
    }
    if (size === 16 || size === 32) icoFrames.push({ size, data: pngBuf });
  }

  const icoPath = join(PUBLIC_DIR, 'favicon.ico');
  if (FORCE || !existsSync(icoPath) || statSync(icoPath).mtimeMs < statSync(FAVICON_SVG).mtimeMs) {
    writeFileSync(icoPath, buildIcoFromPngs(icoFrames));
  }
}

async function generateHubOg(sites) {
  const sorted = [...sites].sort((a, b) => {
    if (a.created !== b.created) return a.created < b.created ? 1 : -1;
    return String(a.title || '').localeCompare(String(b.title || ''));
  });

  const latest3 = sorted.slice(0, 3);
  const layoutsCount = new Set(sites.map((s) => s.layoutFamily).filter(Boolean)).size;
  const stylesCount = new Set(sites.map((s) => s.styleFamily).filter(Boolean)).size;

  const composites = [];
  const cardPositions = [
    { left: 742, top: 64, width: 394, height: 158 },
    { left: 742, top: 236, width: 394, height: 158 },
    { left: 742, top: 408, width: 394, height: 158 },
  ];

  for (let i = 0; i < latest3.length; i++) {
    const item = latest3[i];
    const site = resolveSlugPath(ROOT, item.slug);
    const heroAbs = site && item.hero ? join(site.absolutePath, item.hero) : null;
    if (heroAbs && existsSync(heroAbs)) {
      const pos = cardPositions[i];
      const thumb = await sharp(heroAbs)
        .resize(pos.width, pos.height, { fit: 'cover', position: 'attention' })
        .png()
        .toBuffer();
      composites.push({ input: thumb, left: pos.left, top: pos.top });
    }
  }

  const latestLabelsSvg = latest3
    .map((item, i) => {
      const pos = cardPositions[i];
      const num = String(sorted.length - i).padStart(3, '0');
      const title = escXml(wrapText(item.title, 28, 1)[0] || item.slug);
      return `
        <rect x="${pos.left}" y="${pos.top}" width="${pos.width}" height="${pos.height}" rx="6" fill="url(#thumbScrim)" stroke="#C4A574" stroke-opacity="0.45" stroke-width="1.5"/>
        <text x="${pos.left + 16}" y="${pos.top + pos.height - 34}" fill="#C4A574" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="11" font-weight="700" letter-spacing="2">NO. ${num} · ${escXml(item.created || '')}</text>
        <text x="${pos.left + 16}" y="${pos.top + pos.height - 14}" fill="#F3F1EC" font-family="Georgia, serif" font-size="19" font-weight="600">${title}</text>
      `;
    })
    .join('\n');

  const overlaySvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0C0D0F"/>
          <stop offset="60%" stop-color="#14171D"/>
          <stop offset="100%" stop-color="#0C0D0F"/>
        </linearGradient>
        <radialGradient id="brassGlow" cx="24%" cy="18%" r="55%">
          <stop offset="0%" stop-color="#C4A574" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#C4A574" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="thumbScrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0C0D0F" stop-opacity="0.1"/>
          <stop offset="55%" stop-color="#0C0D0F" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#0C0D0F" stop-opacity="0.92"/>
        </linearGradient>
        <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#E8E6E1" stroke-opacity="0.045" stroke-width="1"/>
        </pattern>
      </defs>

      <rect width="1200" height="630" fill="url(#bgGrad)"/>
      <rect width="1200" height="630" fill="url(#grid)"/>
      <rect width="1200" height="630" fill="url(#brassGlow)"/>
      <rect x="24" y="24" width="1152" height="582" rx="12" fill="none" stroke="#C4A574" stroke-opacity="0.32" stroke-width="1.5"/>

      <!-- Custom CI Brand Emblem -->
      <g transform="translate(64, 64)">
        <rect x="0" y="0" width="60" height="60" rx="10" fill="#0C0D0F" stroke="#C4A574" stroke-width="2.5"/>
        <rect x="5" y="5" width="50" height="50" rx="6" fill="none" stroke="#C4A574" stroke-opacity="0.35" stroke-width="1"/>
        <path d="M14 15h12c7.2 0 12 4.6 12 11.5S33.2 38 26 38H14V15zm5.2 4.6v13.8h6.4c4.3 0 7-2.6 7-6.9s-2.7-6.9-7-6.9h-6.4z" fill="#F3F1EC"/>
        <rect x="14" y="42" width="32" height="3.2" fill="#C4A574"/>
        <rect x="41" y="15" width="5" height="23" fill="#C4A574"/>
        <circle cx="43.5" cy="10.5" r="2.2" fill="#F3F1EC"/>
      </g>

      <text x="144" y="88" fill="#C4A574" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" font-weight="700" letter-spacing="3.5">CURATED STATIC WEB ARCHITECTURE</text>
      <text x="144" y="114" fill="#9A968C" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="15" font-weight="500">courage-1984.github.io/seabed</text>

      <text x="64" y="246" fill="#F3F1EC" font-family="Georgia, Times New Roman, serif" font-size="84" font-weight="400" letter-spacing="-1.5">Daily Builds</text>

      <text x="64" y="302" fill="#C8C4BA" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="24" font-weight="400">Fictional brands, real craft — distinct layouts,</text>
      <text x="64" y="336" fill="#C8C4BA" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="24" font-weight="400">design systems, and 1-to-5 page worlds.</text>

      <line x1="64" y1="392" x2="684" y2="392" stroke="#C4A574" stroke-opacity="0.35" stroke-width="1.5"/>

      <!-- Stat Badges -->
      <g transform="translate(64, 424)">
        <rect x="0" y="0" width="186" height="74" rx="8" fill="#161920" stroke="#E8E6E1" stroke-opacity="0.14"/>
        <text x="18" y="34" fill="#F3F1EC" font-family="Georgia, serif" font-size="30" font-weight="600">${sites.length}</text>
        <text x="18" y="56" fill="#9A968C" font-family="system-ui, sans-serif" font-size="12" font-weight="600" letter-spacing="1.6">CURATED SITES</text>

        <rect x="202" y="0" width="198" height="74" rx="8" fill="#161920" stroke="#E8E6E1" stroke-opacity="0.14"/>
        <text x="220" y="34" fill="#C4A574" font-family="Georgia, serif" font-size="30" font-weight="600">${layoutsCount} / 24</text>
        <text x="220" y="56" fill="#9A968C" font-family="system-ui, sans-serif" font-size="12" font-weight="600" letter-spacing="1.6">LAYOUT FAMILIES</text>

        <rect x="416" y="0" width="204" height="74" rx="8" fill="#161920" stroke="#E8E6E1" stroke-opacity="0.14"/>
        <text x="434" y="34" fill="#C4A574" font-family="Georgia, serif" font-size="30" font-weight="600">${stylesCount} / 20</text>
        <text x="434" y="56" fill="#9A968C" font-family="system-ui, sans-serif" font-size="12" font-weight="600" letter-spacing="1.6">DESIGN SYSTEMS</text>
      </g>

      <text x="64" y="560" fill="#9A968C" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" font-weight="600" letter-spacing="1.8">VANILLA HTML · CSS · JS · BESPOKE WEBP &amp; DUAL VIDEO</text>
    </svg>
  `);

  const frameOverlaySvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <defs>
        <linearGradient id="thumbScrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0C0D0F" stop-opacity="0.08"/>
          <stop offset="55%" stop-color="#0C0D0F" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0C0D0F" stop-opacity="0.92"/>
        </linearGradient>
      </defs>
      ${latestLabelsSvg}
    </svg>
  `);

  const hubOut = join(PUBLIC_DIR, 'og-hub.png');
  await sharp(overlaySvg)
    .composite([...composites, { input: frameOverlaySvg, left: 0, top: 0 }])
    .png({ compressionLevel: 9, palette: false })
    .toFile(hubOut);
}

async function generateSiteOgCards(sites) {
  mkdirSync(OG_DIR, { recursive: true });
  let cache = {};
  if (!FORCE && existsSync(CACHE_PATH)) {
    try {
      cache = JSON.parse(readFileSync(CACHE_PATH, 'utf8'));
    } catch {
      cache = {};
    }
  }

  const sorted = [...sites].sort((a, b) => {
    if (a.created !== b.created) return a.created < b.created ? 1 : -1;
    return String(a.title || '').localeCompare(String(b.title || ''));
  });

  let generated = 0;
  let cached = 0;
  const nextCache = {};

  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];
    const buildNum = String(sorted.length - i).padStart(3, '0');
    const site = resolveSlugPath(ROOT, item.slug);
    const heroAbs = site && item.hero ? join(site.absolutePath, item.hero) : null;
    const heroMtime = heroAbs && existsSync(heroAbs) ? statSync(heroAbs).mtimeMs : 0;

    const sig = createHash('sha256')
      .update(
        JSON.stringify({
          v: 1,
          slug: item.slug,
          title: item.title,
          blurb: item.blurb,
          layoutFamily: item.layoutFamily,
          styleFamily: item.styleFamily,
          pageCount: item.pageCount,
          buildNum,
          heroMtime,
        })
      )
      .digest('hex')
      .slice(0, 16);

    nextCache[item.slug] = sig;
    const outPath = join(OG_DIR, `${item.slug}.jpg`);
    if (!FORCE && cache[item.slug] === sig && existsSync(outPath)) {
      cached++;
      continue;
    }

    const titleLines = wrapText(item.title || item.slug, 24, 2);
    const blurbLines = wrapText(item.blurb || '', 62, 2);
    const metaLine = [
      `NO. ${buildNum}`,
      `${item.pageCount || 1} ${(item.pageCount || 1) === 1 ? 'PAGE' : 'PAGES'}`,
      (item.layoutFamily || 'CURATED').toUpperCase(),
      (item.styleFamily || '').toUpperCase(),
    ]
      .filter(Boolean)
      .join('  ·  ');

    const titleYStart = titleLines.length === 2 ? 326 : 380;
    const titleSvg = titleLines
      .map(
        (line, idx) =>
          `<text x="64" y="${titleYStart + idx * 72}" fill="#F3F1EC" font-family="Georgia, Times New Roman, serif" font-size="64" font-weight="600" letter-spacing="-0.8">${escXml(line)}</text>`
      )
      .join('\n');

    const blurbSvg = blurbLines
      .map(
        (line, idx) =>
          `<text x="64" y="${462 + idx * 32}" fill="#D6D2C8" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="22" font-weight="400">${escXml(line)}</text>`
      )
      .join('\n');

    const overlay = Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
        <defs>
          <linearGradient id="cardScrim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0C0D0F" stop-opacity="0.34"/>
            <stop offset="40%" stop-color="#0C0D0F" stop-opacity="0.58"/>
            <stop offset="100%" stop-color="#0C0D0F" stop-opacity="0.94"/>
          </linearGradient>
          <linearGradient id="leftScrim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0C0D0F" stop-opacity="0.78"/>
            <stop offset="68%" stop-color="#0C0D0F" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#0C0D0F" stop-opacity="0.1"/>
          </linearGradient>
        </defs>

        <rect width="1200" height="630" fill="url(#cardScrim)"/>
        <rect width="1200" height="630" fill="url(#leftScrim)"/>
        <rect x="24" y="24" width="1152" height="582" rx="10" fill="none" stroke="#C4A574" stroke-opacity="0.48" stroke-width="1.5"/>

        <!-- Top CI badge -->
        <g transform="translate(64, 58)">
          <rect x="0" y="0" width="38" height="38" rx="7" fill="#0C0D0F" stroke="#C4A574" stroke-width="2"/>
          <path d="M9 10h8c4.5 0 7.5 2.9 7.5 7.2S21.5 24.4 17 24.4H9V10zm3.3 2.9v8.6h4c2.6 0 4.3-1.6 4.3-4.3s-1.7-4.3-4.3-4.3h-4z" fill="#F3F1EC"/>
          <rect x="9" y="27.2" width="20" height="2.2" fill="#C4A574"/>
          <rect x="26" y="10" width="3.2" height="14.4" fill="#C4A574"/>
        </g>
        <text x="116" y="75" fill="#C4A574" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="13" font-weight="700" letter-spacing="2.4">DAILY BUILDS</text>
        <text x="116" y="93" fill="#B5B0A6" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="13" font-weight="500">/${escXml(item.slug)}/home</text>

        ${titleSvg}
        ${blurbSvg}

        <line x1="64" y1="528" x2="1136" y2="528" stroke="#E8E6E1" stroke-opacity="0.2" stroke-width="1"/>
        <text x="64" y="564" fill="#C4A574" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" font-weight="700" letter-spacing="1.8">${escXml(metaLine)}</text>
      </svg>
    `);

    if (heroAbs && existsSync(heroAbs)) {
      await sharp(heroAbs)
        .resize(1200, 630, { fit: 'cover', position: 'attention' })
        .composite([{ input: overlay, left: 0, top: 0 }])
        .jpeg({ quality: 84, progressive: true, mozjpeg: true })
        .toFile(outPath);
    } else {
      await sharp({
        create: { width: 1200, height: 630, channels: 4, background: { r: 12, g: 13, b: 15, alpha: 1 } },
      })
        .composite([{ input: overlay, left: 0, top: 0 }])
        .jpeg({ quality: 84, progressive: true })
        .toFile(outPath);
    }
    generated++;
  }

  writeFileSync(CACHE_PATH, JSON.stringify(nextCache, null, 2), 'utf8');
  return { generated, cached };
}

async function main() {
  await generateFavicons();
  let sites = [];
  if (existsSync(SITES_JSON)) {
    try {
      sites = JSON.parse(readFileSync(SITES_JSON, 'utf8'));
    } catch {
      sites = [];
    }
  }
  await generateHubOg(sites);
  const { generated, cached } = await generateSiteOgCards(sites);
  console.log(
    `OG_ASSETS_OK: Hub CI favicons + og-hub.png + ${generated + cached} site OG cards (${generated} generated, ${cached} cached)`
  );
}

main().catch((err) => {
  console.error('OG_ASSETS_FAIL:', err);
  process.exit(1);
});
