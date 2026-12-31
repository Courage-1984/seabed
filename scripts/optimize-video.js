#!/usr/bin/env node
/**
 * Web-optimize operator- or Veo-supplied video(s) and install them into a site's assets/.
 *
 * Supports v14 dual-video sites (Video 1 -> meta.video/videoPlacement,
 * Video 2 -> meta.secondaryVideo/secondaryVideoPlacement) as well as single-video mode.
 *
 * Usage:
 *   node scripts/optimize-video.js --slug <slug> [--index 1|2] [--input <file>] [--slot "<placement>"] [--keep]
 *   node scripts/optimize-video.js --slug <slug> --both [--keep]
 *
 *   --both    encodes the 2 newest files in ./videos_new/ (older of the pair -> Video 1,
 *             newer -> Video 2; or match filename hints "-1"/"-2" or slot names if present).
 *   --index   1 (default: primary meta.video) or 2 (secondary meta.secondaryVideo).
 *   --input   path to source video. Defaults to newest file in ./videos_new/.
 *   --slot    placement slot. Defaults to meta.videoPlacement (index 1) or meta.secondaryVideoPlacement (index 2).
 *   --keep    do not delete source file(s) from ./videos_new/ on success.
 */
import { existsSync, readdirSync, statSync, readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { join, dirname, basename, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { resolveSlugPath } from './lib/resolve-slug.js';
import { VIDEO_PLACEMENTS, VIDEO_PLACEMENT_SET, PLACEMENT_BY_FAMILY, placementSlug } from './lib/video-placements.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VIDEOS_NEW = join(ROOT, 'videos_new');

const MAX_HEIGHT = 720;
const TARGET_BYTES = 2.5 * 1024 * 1024;
const BITRATE_LADDER = [1200, 900, 700, 500, 350];
const CRF_LADDER = [28, 31, 34, 37];

function fail(msg) {
  console.error(`VIDEO_FAIL: ${msg}`);
  process.exit(1);
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--keep') out.keep = true;
    else if (a === '--both') out.both = true;
    else if (a.startsWith('--')) out[a.slice(2)] = argv[++i];
  }
  return out;
}

function run(bin, args, opts = {}) {
  const res = spawnSync(bin, args, { encoding: 'utf8', ...opts });
  if (res.error) fail(`${bin} could not be started: ${res.error.message}`);
  return res;
}

function requireBinary(bin) {
  const res = spawnSync(bin, ['-version'], { encoding: 'utf8' });
  if (res.error || res.status !== 0) {
    fail(
      `${bin} is not available on PATH. Install FFmpeg (https://ffmpeg.org/download.html) — ` +
        `it is required to optimize videos and to record the visual-QA walkthrough.`
    );
  }
}

const args = parseArgs(process.argv.slice(2));
if (!args.slug) {
  console.error(
    'Usage: node scripts/optimize-video.js --slug <slug> [--both | --index 1|2] [--input <file>] [--slot "<placement>"] [--keep]'
  );
  process.exit(2);
}

requireBinary('ffmpeg');
requireBinary('ffprobe');

const site = resolveSlugPath(ROOT, args.slug);
if (!site) fail(`site not found for slug "${args.slug}"`);
const siteDir = site.absolutePath;
const metaPath = join(siteDir, 'meta.json');
if (!existsSync(metaPath)) fail(`missing meta.json in ${site.relativePath}/`);
const meta = JSON.parse(readFileSync(metaPath, 'utf8'));

function listDropBoxVideos() {
  if (!existsSync(VIDEOS_NEW)) return [];
  return readdirSync(VIDEOS_NEW)
    .filter((f) => /\.(mp4|mov|webm|m4v|avi|mkv)$/i.test(f))
    .map((f) => ({ f, path: join(VIDEOS_NEW, f), mtime: statSync(join(VIDEOS_NEW, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
}

function validateSlot(slot, label) {
  if (!slot) {
    fail(
      `no ${label} placement slot. Pass --slot "<placement>" or set meta.videoPlacement / meta.secondaryVideoPlacement first.\n` +
        `  Valid slots: ${VIDEO_PLACEMENTS.join(' | ')}`
    );
  }
  if (!VIDEO_PLACEMENT_SET.has(slot)) {
    fail(`unknown placement "${slot}". Valid slots: ${VIDEO_PLACEMENTS.join(' | ')}`);
  }
  const allowed = PLACEMENT_BY_FAMILY[meta.layoutFamily];
  if (allowed && !allowed.includes(slot)) {
    fail(
      `placement "${slot}" is not compatible with layoutFamily "${meta.layoutFamily}".\n` +
        `  Allowed: ${allowed.join(' | ')}`
    );
  }
}

function encodeOne({ input, slot, videoIndex }) {
  if (!existsSync(input)) fail(`input not found: ${input}`);

  const probe = run('ffprobe', [
    '-v',
    'error',
    '-select_streams',
    'v:0',
    '-show_entries',
    'stream=width,height,duration,r_frame_rate',
    '-show_entries',
    'format=duration',
    '-of',
    'json',
    input,
  ]);
  if (probe.status !== 0) fail(`ffprobe failed on ${input}:\n${probe.stderr}`);
  const info = JSON.parse(probe.stdout);
  const stream = info.streams?.[0] ?? {};
  const duration = Number(stream.duration ?? info.format?.duration ?? 0);
  if (!duration) fail(`could not determine duration of ${input}`);
  console.log(`\n[Video ${videoIndex}] Source: ${basename(input)} (${stream.width}x${stream.height}, ${duration.toFixed(2)}s) -> slot "${slot}"`);
  if (duration > 15) {
    console.warn(`VIDEO_WARN: source is ${duration.toFixed(1)}s — site loops should be 5-8s. Consider trimming.`);
  }

  const slotToken = placementSlug(slot);
  const stem = `${site.slug}-${slotToken}`;
  const assetsDir = join(siteDir, 'assets');
  const webmPath = join(assetsDir, `${stem}.webm`);
  const mp4Path = join(assetsDir, `${stem}.mp4`);
  const posterPath = join(assetsDir, `${stem}-poster.webp`);

  const vfChain = `scale=-2:'min(${MAX_HEIGHT},ih)',fps=30`;
  const passDir = mkdtempSync(join(tmpdir(), 'ivq-2pass-'));
  const passLog = join(passDir, 'ffmpeg2pass');

  let chosenBitrate = null;
  try {
    for (const kbps of BITRATE_LADDER) {
      console.log(`  Encoding VP9 @ ${kbps}k (2-pass)...`);
      const common = ['-y', '-i', input, '-an', '-vf', vfChain, '-c:v', 'libvpx-vp9', '-b:v', `${kbps}k`, '-row-mt', '1'];
      const p1 = run('ffmpeg', [...common, '-pass', '1', '-passlogfile', passLog, '-f', 'null', '-']);
      if (p1.status !== 0) fail(`ffmpeg pass 1 failed:\n${p1.stderr.slice(-2000)}`);
      const p2 = run('ffmpeg', [...common, '-pass', '2', '-passlogfile', passLog, webmPath]);
      if (p2.status !== 0) fail(`ffmpeg pass 2 failed:\n${p2.stderr.slice(-2000)}`);

      const size = statSync(webmPath).size;
      console.log(`    -> ${(size / 1024 / 1024).toFixed(2)} MB`);
      if (size <= TARGET_BYTES) {
        chosenBitrate = kbps;
        break;
      }
      console.log(`    over ${(TARGET_BYTES / 1024 / 1024).toFixed(1)} MB budget, stepping down...`);
    }
  } finally {
    rmSync(passDir, { recursive: true, force: true });
  }

  if (chosenBitrate === null) {
    console.warn(`VIDEO_WARN: still over budget at ${BITRATE_LADDER.at(-1)}k — trim source to 5-8s.`);
    chosenBitrate = BITRATE_LADDER.at(-1);
  }

  for (const crf of CRF_LADDER) {
    console.log(`  Encoding H.264 mp4 fallback @ CRF ${crf}...`);
    const mp4 = run('ffmpeg', [
      '-y',
      '-i',
      input,
      '-an',
      '-vf',
      vfChain,
      '-c:v',
      'libx264',
      '-profile:v',
      'main',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      String(crf),
      '-preset',
      'slow',
      '-movflags',
      '+faststart',
      mp4Path,
    ]);
    if (mp4.status !== 0) fail(`ffmpeg mp4 encode failed:\n${mp4.stderr.slice(-2000)}`);
    const size = statSync(mp4Path).size;
    console.log(`    -> ${(size / 1024 / 1024).toFixed(2)} MB`);
    if (size <= TARGET_BYTES) break;
  }

  console.log('  Extracting poster frame...');
  const posterAt = Math.min(1, duration / 4).toFixed(2);
  const poster = run('ffmpeg', [
    '-y',
    '-ss',
    posterAt,
    '-i',
    input,
    '-frames:v',
    '1',
    '-vf',
    vfChain.replace(',fps=30', ''),
    '-c:v',
    'libwebp',
    '-quality',
    '82',
    posterPath,
  ]);
  if (poster.status !== 0) fail(`ffmpeg poster extraction failed:\n${poster.stderr.slice(-2000)}`);

  if (videoIndex === 2) {
    meta.secondaryVideo = `assets/${stem}.webm`;
    meta.secondaryVideoPlacement = slot;
  } else {
    meta.video = `assets/${stem}.webm`;
    meta.videoPlacement = slot;
  }

  const insideDropBox = !relative(VIDEOS_NEW, input).startsWith('..');
  if (insideDropBox && !args.keep) {
    rmSync(input, { force: true });
    console.log(`  Removed source videos_new/${basename(input)}`);
  }

  console.log(
    `  VIDEO_${videoIndex}_OK: assets/${basename(webmPath)} (${(statSync(webmPath).size / 1024).toFixed(0)} KB), ` +
      `${basename(mp4Path)} (${(statSync(mp4Path).size / 1024).toFixed(0)} KB), ` +
      `${basename(posterPath)} (${(statSync(posterPath).size / 1024).toFixed(0)} KB)`
  );
  console.log(`\n  Markup for Video ${videoIndex} ("${slot}"):\n`);
  console.log(`<video
  class="site-video site-video--${videoIndex}"
  autoplay muted loop playsinline
  preload="metadata"
  poster="./assets/${basename(posterPath)}"
  aria-label="TODO: describe footage ${videoIndex} for assistive tech"
>
  <source src="./assets/${basename(webmPath)}" type="video/webm" />
  <source src="./assets/${basename(mp4Path)}" type="video/mp4" />
</video>`);
}

if (args.both) {
  const slot1 = meta.videoPlacement;
  const slot2 = meta.secondaryVideoPlacement;
  validateSlot(slot1, 'Video 1');
  validateSlot(slot2, 'Video 2');
  if (slot1 === slot2) fail('meta.videoPlacement and meta.secondaryVideoPlacement must differ');

  const candidates = listDropBoxVideos();
  if (candidates.length < 2) {
    fail(
      `--both requires at least 2 video files in videos_new/ (found ${candidates.length}). Drop both Google Flow downloads there first.`
    );
  }
  const pair = candidates.slice(0, 2);
  const s1Tok = placementSlug(slot1);
  const s2Tok = placementSlug(slot2);
  // Match by slot slug or -1/-2 filename suffix if present; otherwise chronological download order (older = 1, newer = 2)
  let first = pair.find((c) => c.f.toLowerCase().includes(s1Tok) || /[-_ ]1\.[^.]+$/i.test(c.f));
  let second = pair.find((c) => c !== first && (c.f.toLowerCase().includes(s2Tok) || /[-_ ]2\.[^.]+$/i.test(c.f)));
  if (!first || !second) {
    // pair[1] was downloaded first (older mtime), pair[0] downloaded second (newer mtime)
    first = pair[1];
    second = pair[0];
  }
  encodeOne({ input: first.path, slot: slot1, videoIndex: 1 });
  encodeOne({ input: second.path, slot: slot2, videoIndex: 2 });
} else {
  const idx = Number(args.index || 1) === 2 ? 2 : 1;
  const slot = args.slot ?? (idx === 2 ? meta.secondaryVideoPlacement : meta.videoPlacement);
  validateSlot(slot, `Video ${idx}`);

  let input = args.input;
  if (!input) {
    const candidates = listDropBoxVideos();
    if (!candidates.length) fail('no video files found in videos_new/ — drop the download there first');
    input = candidates[0].path;
  }
  encodeOne({ input, slot, videoIndex: idx });
}

writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');
console.log(`\nUpdated ${site.relativePath}/meta.json. Reminder: pause or hide loops under @media (prefers-reduced-motion: reduce).`);
