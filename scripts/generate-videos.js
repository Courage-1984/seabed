#!/usr/bin/env node
/**
 * Automated dual-video generation via Google's official Veo API (Gemini API key),
 * which powers Google Flow under the hood!
 *
 * When GEMINI_API_KEY is set (in environment or .env), this script generates BOTH
 * site videos via Veo (`veo-2.0-generate-001` or `VEO_MODEL` override), polls the
 * long-running operations to completion, downloads both MP4 clips to ./videos_new/,
 * and runs `scripts/optimize-video.js --slug <slug> --both` automatically.
 *
 * When GEMINI_API_KEY is not set (or quota is unavailable), it prints the 2 Google Flow
 * prompts clearly so the operator can paste them into Google Flow manually and drop the
 * two downloads into ./videos_new/.
 *
 * Usage:
 *   node scripts/generate-videos.js --slug <slug> --prompt1 "<text>" --prompt2 "<text>"
 *   node scripts/generate-videos.js --slug <slug> --prompts-file <json-path>
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { resolveSlugPath } from './lib/resolve-slug.js';
import { placementSlug } from './lib/video-placements.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VIDEOS_NEW = join(ROOT, 'videos_new');
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

function loadEnvKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const envPath = join(ROOT, '.env');
  if (!existsSync(envPath)) return '';
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'#\s]+)["']?/);
    if (m) return m[1].trim();
  }
  return '';
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--no-optimize') out.noOptimize = true;
    else if (a.startsWith('--')) out[a.slice(2)] = argv[++i];
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
if (!args.slug) {
  console.error(
    'Usage: node scripts/generate-videos.js --slug <slug> (--prompt1 "..." --prompt2 "..." | --prompts-file <path.json>)'
  );
  process.exit(2);
}

const site = resolveSlugPath(ROOT, args.slug);
if (!site) {
  console.error(`VEO_FAIL: site "${args.slug}" not found across ./sites/`);
  process.exit(1);
}

const meta = JSON.parse(readFileSync(join(site.absolutePath, 'meta.json'), 'utf8'));
let prompt1 = args.prompt1 || '';
let prompt2 = args.prompt2 || '';

if (args['prompts-file'] && existsSync(args['prompts-file'])) {
  const parsed = JSON.parse(readFileSync(args['prompts-file'], 'utf8'));
  prompt1 = prompt1 || parsed.prompt1 || parsed.videos?.[0]?.prompt || '';
  prompt2 = prompt2 || parsed.prompt2 || parsed.videos?.[1]?.prompt || '';
}

if (!prompt1 || !prompt2) {
  console.error('VEO_FAIL: provide both --prompt1 and --prompt2 (or --prompts-file with { prompt1, prompt2 }).');
  process.exit(2);
}

// Guard against hex/hsl/rgb colour codes leaking into Veo/Flow frames
for (const [idx, p] of [
  [1, prompt1],
  [2, prompt2],
]) {
  if (/#[0-9a-f]{3,8}\b|\b(?:hsl|rgb)a?\s*\(/i.test(p)) {
    console.error(
      `VEO_FAIL: Video ${idx} prompt contains a machine colour literal (#hex / hsl() / rgb()). Name colours in prose only.`
    );
    process.exit(1);
  }
}

const apiKey = loadEnvKey();
const model = process.env.VEO_MODEL || 'veo-2.0-generate-001';

if (!apiKey) {
  console.log('VEO_SKIP: GEMINI_API_KEY not found in environment or .env.');
  console.log('To automate both videos via Veo API, add GEMINI_API_KEY=... to .env and re-run.');
  console.log('Otherwise paste the 2 prompts into Google Flow and drop both MP4 downloads into ./videos_new/.');
  process.exit(0);
}

async function generateVeoClip(prompt, index, slot) {
  console.log(`\n[Veo ${index}/2] Submitting "${slot}" clip to ${model}...`);
  const startRes = await fetch(`${API_BASE}/models/${model}:predictLongRunning`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      instances: [{ prompt }],
      parameters: {
        aspectRatio: '16:9',
        sampleCount: 1,
        durationSeconds: 6,
        personGeneration: 'dont_allow',
      },
    }),
  });

  if (!startRes.ok) {
    const errBody = await startRes.text();
    throw new Error(`Veo submit HTTP ${startRes.status}: ${errBody.slice(0, 500)}`);
  }

  const op = await startRes.json();
  const opName = op.name;
  if (!opName) throw new Error(`Veo response missing operation name: ${JSON.stringify(op)}`);
  console.log(`  Operation started: ${opName}`);

  const deadline = Date.now() + 8 * 60 * 1000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 10000));
    const pollRes = await fetch(`${API_BASE}/${opName}`, {
      headers: { 'x-goog-api-key': apiKey },
    });
    if (!pollRes.ok) throw new Error(`Veo poll HTTP ${pollRes.status}`);
    const state = await pollRes.json();
    if (!state.done) {
      process.stdout.write('.');
      continue;
    }
    process.stdout.write('\n');
    if (state.error) throw new Error(`Veo generation error: ${JSON.stringify(state.error)}`);

    const uri =
      state.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri ||
      state.response?.predictions?.[0]?.videoUri ||
      state.response?.videos?.[0]?.uri;

    const b64 =
      state.response?.predictions?.[0]?.bytesBase64Encoded ||
      state.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.bytesBase64Encoded;

    mkdirSync(VIDEOS_NEW, { recursive: true });
    const outPath = join(VIDEOS_NEW, `${site.slug}-${placementSlug(slot)}-${index}.mp4`);

    if (b64) {
      writeFileSync(outPath, Buffer.from(b64, 'base64'));
      console.log(`  Saved ${outPath}`);
      return outPath;
    }

    if (!uri) throw new Error(`Veo completed without video URI: ${JSON.stringify(state.response).slice(0, 500)}`);
    const dlUrl = uri.includes('?') ? `${uri}&key=${apiKey}` : `${uri}?key=${apiKey}`;
    const dlRes = await fetch(dlUrl, { headers: { 'x-goog-api-key': apiKey } });
    if (!dlRes.ok) throw new Error(`Veo video download HTTP ${dlRes.status}`);
    writeFileSync(outPath, Buffer.from(await dlRes.arrayBuffer()));
    console.log(`  Downloaded -> videos_new/${site.slug}-${placementSlug(slot)}-${index}.mp4`);
    return outPath;
  }
  throw new Error('Veo polling timed out after 8 minutes');
}

(async () => {
  try {
    const slot1 = meta.videoPlacement || 'slot-1';
    const slot2 = meta.secondaryVideoPlacement || 'slot-2';
    await generateVeoClip(prompt1, 1, slot1);
    await generateVeoClip(prompt2, 2, slot2);

    if (!args.noOptimize) {
      console.log('\nRunning optimize-video.js --both...');
      const r = spawnSync(
        process.execPath,
        [join(ROOT, 'scripts', 'optimize-video.js'), '--slug', site.slug, '--both'],
        { cwd: ROOT, stdio: 'inherit' }
      );
      process.exit(r.status ?? 0);
    }
  } catch (err) {
    console.error(`\nVEO_WARN: Automated Veo API call did not complete (${err.message}).`);
    console.error('Fallback: paste the 2 VIDEO GENERATION PROMPT blocks into Google Flow and drop both downloads into ./videos_new/.');
    process.exit(1);
  }
})();
