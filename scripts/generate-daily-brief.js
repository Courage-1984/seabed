#!/usr/bin/env node
/**
 * Repo-native v14 Daily Brief Generator via Gemini API.
 *
 * Used by .github/workflows/daily-brief.yml (or locally via `npm run brief:generate`)
 * whenever GEMINI_API_KEY is set. Rolls today's exact v14 row directly from live repo
 * history (zero manual weekly paste needed, zero skipped-day desync) and writes
 * briefs/<YYYY-MM-DD>-<slug>.md.
 *
 * Usage:
 *   node scripts/generate-daily-brief.js [--date YYYY-MM-DD]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadHistory, rollDay, todayUtc } from './lib/rotation.js';
import { buildPromptBody, PROMPT_VERSION } from './build-prompt.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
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

let date = null;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--date') date = argv[++i];
}
date = date || todayUtc();

const apiKey = loadEnvKey();
if (!apiKey) {
  console.log('BRIEF_GEN_SKIP: GEMINI_API_KEY is not set. Add GEMINI_API_KEY to .env or GitHub Secrets to run.');
  process.exit(0);
}

const history = loadHistory(ROOT, { beforeDate: date });
const row = rollDay(date, history);
const primaryModel = process.env.GEMINI_BRIEF_MODEL || 'gemini-3.1-pro-preview';
const fallbackModel = 'gemini-2.5-pro';

const singleDayState = `<live_repo_state_v14>
### Rotation schedule (${PROMPT_VERSION} — use today's UTC row verbatim)

| date | architecture (pages, floor, images) | layout family | style family | fonts (heading + body) | video 1 slot | video 2 slot | signature effect | sector | tone | twist axis | naming style |
|------|-------------------------------------|---------------|--------------|------------------------|--------------|--------------|------------------|--------|------|------------|--------------|
| ${row.date} | ${row.architecture} (${row.pageCount}p, ${row.wordFloor}w, ${row.imageRange} img) | ${row.layoutFamily} | ${row.styleFamily} | ${row.fonts.join(' + ')} | ${row.videoPlacement} | ${row.secondaryVideoPlacement} | ${row.signatureEffect} | ${row.sector} | ${row.tone} | ${row.twistAxis} | ${row.namingStyle} |

### Existing curated brands & slugs (never repeat)

\`\`\`text
${history.map((h) => `${h.slug} ("${h.title}")`).join(' · ')}
\`\`\`
</live_repo_state_v14>`;

const systemInstruction = buildPromptBody({ liveStateBlock: singleDayState });
const userPrompt = `Generate today's (${date}) ${PROMPT_VERSION} Website Build Brief using the ${date} row in <live_repo_state_v14> verbatim.`;

async function requestBrief(modelName) {
  return fetch(`${API_BASE}/models/${modelName}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.85 },
    }),
  });
}

console.log(`Generating ${PROMPT_VERSION} brief for ${date} via ${primaryModel}...`);
console.log(`  Rolled: ${row.architecture} (${row.pageCount}p) | ${row.layoutFamily} | ${row.styleFamily} | ${row.videoPlacement} + ${row.secondaryVideoPlacement}`);

let res = await requestBrief(primaryModel);
if (!res.ok && primaryModel !== fallbackModel) {
  console.warn(`Primary model ${primaryModel} returned HTTP ${res.status}; falling back to ${fallbackModel}...`);
  res = await requestBrief(fallbackModel);
}

if (!res.ok) {
  console.error(`BRIEF_GEN_FAIL: HTTP ${res.status}: ${(await res.text()).slice(0, 600)}`);
  process.exit(1);
}

const json = await res.json();
const text = (json.candidates?.[0]?.content?.parts ?? [])
  .map((p) => p.text || '')
  .join('')
  .trim();

if (!text.startsWith('# Website Build Brief')) {
  console.error('BRIEF_GEN_FAIL: response did not start with "# Website Build Brief"');
  process.exit(1);
}

const titleMatch = text.match(/^#\s*Website Build Brief\s*—\s*(.+?)\s*—\s*(\d{4}-\d{2}-\d{2})/m);
const brandSlug = (titleMatch?.[1] || 'daily-brief')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const outDir = join(ROOT, 'briefs');
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `${date}-${brandSlug}.md`);
writeFileSync(outFile, `${text}\n`, 'utf8');
console.log(`Wrote ${PROMPT_VERSION} brief -> briefs/${date}-${brandSlug}.md`);
