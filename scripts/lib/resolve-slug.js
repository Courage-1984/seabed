import { readdirSync, existsSync } from 'node:fs';
import { join, relative, basename, dirname } from 'node:path';

/**
 * Recursively scans under the 'sites' directory for any folder containing a meta.json file.
 * @param {string} root - The project root directory.
 * @returns {Array<{ absolutePath: string, relativePath: string, slug: string, bucket: string }>}
 */
export function findAllSiteDirs(root) {
  const sitesDir = join(root, 'sites');
  if (!existsSync(sitesDir)) return [];

  const results = [];

  function scan(currentDir) {
    const entries = readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name === 'node_modules' || entry.name.startsWith('.')) {
        continue;
      }
      const fullPath = join(currentDir, entry.name);
      const metaPath = join(fullPath, 'meta.json');

      if (existsSync(metaPath)) {
        const relPath = relative(root, fullPath).replace(/\\/g, '/');
        const slug = basename(fullPath);
        const parentDir = dirname(fullPath);
        const bucket = parentDir === sitesDir ? '' : basename(parentDir);

        results.push({
          absolutePath: fullPath,
          relativePath: relPath,
          slug,
          bucket,
        });
      } else {
        scan(fullPath);
      }
    }
  }

  scan(sitesDir);
  results.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  return results;
}

/**
 * Resolves a site by simple slug (e.g. 'isocline-preservation'), clean route ('isocline-preservation/home'),
 * or bucket path ('sites/2026-07/isocline-preservation').
 */
export function resolveSlugPath(root, target) {
  if (!target) return null;
  const normalizedTarget = target
    .replace(/\\/g, '/')
    .replace(/^sites\//, '')
    .replace(/\/home(\.html)?$/, '')
    .replace(/\/$/, '');
  const allSites = findAllSiteDirs(root);

  let match = allSites.find((s) => s.slug === normalizedTarget);
  if (match) return match;

  match = allSites.find(
    (s) => s.relativePath === `sites/${normalizedTarget}` || s.relativePath.endsWith(`/${normalizedTarget}`)
  );
  return match || null;
}

/** Maps a source HTML filename ('index.html', 'kits.html') to its clean URL segment ('home', 'kits'). */
export function pageRouteName(htmlFilename) {
  const stem = basename(htmlFilename).replace(/\.html$/i, '');
  return stem.toLowerCase() === 'index' ? 'home' : stem;
}

/** Clean relative route from site root, e.g. 'isocline-preservation/home' or 'isocline-preservation/diagnostics'. */
export function siteCleanRoute(slug, htmlFilename = 'index.html') {
  return `${slug}/${pageRouteName(htmlFilename)}`;
}

/** Sorted HTML pages in a site folder, with index.html ('home') always first. */
export function listSitePages(siteAbsolutePath) {
  if (!existsSync(siteAbsolutePath)) return [];
  const files = readdirSync(siteAbsolutePath).filter((f) => f.endsWith('.html'));
  files.sort((a, b) => {
    if (a.toLowerCase() === 'index.html') return -1;
    if (b.toLowerCase() === 'index.html') return 1;
    return a.localeCompare(b);
  });
  return files.map((file) => ({
    file,
    routeName: pageRouteName(file),
  }));
}
