import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findAllSiteDirs, resolveSlugPath, listSitePages, pageRouteName } from './scripts/lib/resolve-slug.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getHtmlEntries(dir, entries = {}) {
  if (!fs.existsSync(dir)) return entries;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === 'dist' || file.startsWith('.')) continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      getHtmlEntries(fullPath, entries);
    } else if (file.endsWith('.html')) {
      const name = path.relative(__dirname, fullPath).replace(/\\/g, '/').replace('.html', '');
      entries[name] = fullPath;
    }
  }
  return entries;
}

/** Load compiled site metadata indexed by slug with chronological build numbers and prev/next pointers. */
function loadHudRegistry() {
  const sitesJsonPath = path.join(__dirname, 'public', 'sites.json');
  if (!fs.existsSync(sitesJsonPath)) return new Map();
  try {
    const list = JSON.parse(fs.readFileSync(sitesJsonPath, 'utf8'));
    list.sort((a, b) => {
      if (a.created !== b.created) return a.created < b.created ? 1 : -1;
      return String(a.title || '').localeCompare(String(b.title || ''));
    });
    let counter = list.length;
    for (const item of list) item.buildNumber = counter--;
    const bySlug = new Map();
    for (let i = 0; i < list.length; i++) {
      const cur = list[i];
      // list is newest-first: i+1 is older (Prev), i-1 is newer (Next)
      bySlug.set(cur.slug, {
        ...cur,
        prevSlug: list[i + 1]?.slug ?? null,
        nextSlug: list[i - 1]?.slug ?? null,
      });
    }
    return bySlug;
  } catch {
    return new Map();
  }
}

/** Rewrite sibling .html links inside a site's HTML to clean extensionless URLs (./home, ./kits). */
function rewriteInternalHtmlLinks(html, siblingFiles) {
  const stems = new Set(siblingFiles.map((f) => f.replace(/\.html$/i, '').toLowerCase()));
  return html.replace(
    /(\bhref\s*=\s*["'])(?:\.\/)?([A-Za-z0-9_-]+)\.html((?:\?[^"'#]*)?(?:#[^"']*)?)(["'])/gi,
    (full, pre, stem, tail, post) => {
      const lower = stem.toLowerCase();
      if (!stems.has(lower)) return full;
      const clean = lower === 'index' ? 'home' : stem;
      return `${pre}./${clean}${tail}${post}`;
    }
  );
}

/**
 * Vite plugin providing:
 *  1. Clean site URLs: /<slug>/home and /<slug>/<subpage> (dev, preview, and dist/ for GitHub Pages)
 *  2. Automatic injection of the Shadow-DOM <daily-build-hud> mini-UI on every site page
 */
function dailyBuildsCleanUrlsAndHud() {
  let hudBySlug = new Map();

  return {
    name: 'daily-builds-clean-urls-and-hud',

    buildStart() {
      hudBySlug = loadHudRegistry();
    },

    configureServer(server) {
      hudBySlug = loadHudRegistry();
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const [pathname, query = ''] = req.url.split('?');
        const qs = query ? `?${query}` : '';
        if (
          pathname === '/' ||
          pathname === '/index.html' ||
          pathname.startsWith('/@') ||
          pathname.startsWith('/node_modules/') ||
          pathname.startsWith('/sites/') ||
          pathname.startsWith('/scripts/') ||
          pathname.startsWith('/public/') ||
          pathname === '/hub.js' ||
          pathname === '/hub.css' ||
          pathname === '/sites.json' ||
          pathname === '/site-hud.js'
        ) {
          return next();
        }

        const parts = pathname.replace(/^\/+/, '').split('/');
        const slug = parts[0];
        if (!slug) return next();
        const site = resolveSlugPath(__dirname, slug);
        if (!site) return next();

        if (parts.length === 1 || (parts.length === 2 && parts[1] === '')) {
          res.statusCode = 302;
          res.setHeader('Location', `/${site.slug}/home${qs}`);
          res.end();
          return;
        }

        const rest = parts.slice(1).join('/');
        if (rest === 'home' || rest === 'home.html' || rest === 'index.html') {
          req.url = `/${site.relativePath}/index.html${qs}`;
          return next();
        }

        const candidateHtml = path.join(site.absolutePath, `${rest.replace(/\.html$/i, '')}.html`);
        if (!path.extname(rest) && fs.existsSync(candidateHtml)) {
          req.url = `/${site.relativePath}/${path.basename(candidateHtml)}${qs}`;
          return next();
        }

        const candidateAsset = path.join(site.absolutePath, rest);
        if (fs.existsSync(candidateAsset)) {
          req.url = `/${site.relativePath}/${rest}${qs}`;
          return next();
        }

        return next();
      });
    },

    configurePreviewServer(server) {
      const distDir = path.join(__dirname, 'dist');
      server.middlewares.use((req, _res, next) => {
        if (!req.url) return next();
        const [pathname, query = ''] = req.url.split('?');
        const qs = query ? `?${query}` : '';
        if (pathname === '/' || path.extname(pathname)) return next();

        const clean = pathname.replace(/^\/+|\/+$/g, '');
        if (!clean) return next();

        const htmlFile = path.join(distDir, `${clean}.html`);
        if (fs.existsSync(htmlFile)) {
          req.url = `/${clean}.html${qs}`;
          return next();
        }
        const indexFile = path.join(distDir, clean, 'index.html');
        if (fs.existsSync(indexFile)) {
          req.url = `/${clean}/index.html${qs}`;
          return next();
        }
        return next();
      });
    },

    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const filename = (ctx.filename || '').replace(/\\/g, '/');
        const match = filename.match(/\/sites\/([^/]+)\/([^/]+)\/([^/]+\.html)$/i);
        if (!match) return html;

        const [, , slug, htmlFile] = match;
        const site = resolveSlugPath(__dirname, slug);
        const pages = site ? listSitePages(site.absolutePath) : [{ file: 'index.html', routeName: 'home' }];
        let out = rewriteInternalHtmlLinks(
          html,
          pages.map((p) => p.file)
        );

        if (!hudBySlug.size) hudBySlug = loadHudRegistry();
        const info = hudBySlug.get(slug);
        if (!info || out.includes('id="daily-build-hud-data"')) return out;

        const payload = {
          slug: info.slug,
          title: info.title,
          created: info.created,
          buildNumber: info.buildNumber,
          pageCount: info.pageCount || pages.length || 1,
          currentPage: pageRouteName(htmlFile),
          pages: pages.map((p) => ({ name: p.routeName })),
          layoutFamily: info.layoutFamily,
          styleFamily: info.styleFamily,
          fonts: info.fonts,
          tags: info.tags,
          signatureEffect: info.signatureEffect,
          videoPlacement: info.videoPlacement,
          secondaryVideoPlacement: info.secondaryVideoPlacement,
          prevSlug: info.prevSlug,
          nextSlug: info.nextSlug,
        };
        const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
        const snippet =
          `<style>daily-build-hud:focus-within{outline:2px solid #c4a574;outline-offset:3px;border-radius:999px;}</style>` +
          `<script type="application/json" id="daily-build-hud-data">${safeJson}</script>` +
          `<daily-build-hud></daily-build-hud>` +
          `<script type="module" src="../site-hud.js"></script>`;

        if (/<\/body>/i.test(out)) {
          out = out.replace(/<\/body>/i, `${snippet}\n</body>`);
        } else {
          out += snippet;
        }
        return out;
      },
    },

    closeBundle() {
      const distDir = path.join(__dirname, 'dist');
      const distSitesDir = path.join(distDir, 'sites');
      if (!fs.existsSync(distSitesDir)) return;

      const allSites = findAllSiteDirs(__dirname);
      for (const site of allSites) {
        const builtSiteDir = path.join(distDir, site.relativePath);
        if (!fs.existsSync(builtSiteDir)) continue;

        const outSiteDir = path.join(distDir, site.slug);
        fs.mkdirSync(outSiteDir, { recursive: true });

        const htmlFiles = fs.readdirSync(builtSiteDir).filter((f) => f.endsWith('.html'));
        for (const file of htmlFiles) {
          let html = fs.readFileSync(path.join(builtSiteDir, file), 'utf8');
          // Relocating from dist/sites/<YYYY-MM>/<slug>/<file>.html (depth 3)
          // to dist/<slug>/<route>.html (depth 1): ../../../ -> ../
          html = html.replace(/(["'(])\.\.\/\.\.\/\.\.\//g, '$1../');

          // Copy any unhashed ./assets/<file> still referenced literally (e.g. og:image or poster)
          for (const m of html.matchAll(/["'(](?:\.\/)?assets\/([A-Za-z0-9._-]+)/g)) {
            const assetName = m[1];
            const srcAsset = path.join(site.absolutePath, 'assets', assetName);
            const dstAsset = path.join(outSiteDir, 'assets', assetName);
            if (fs.existsSync(srcAsset) && !fs.existsSync(dstAsset)) {
              fs.mkdirSync(path.dirname(dstAsset), { recursive: true });
              fs.copyFileSync(srcAsset, dstAsset);
            }
          }

          const route = pageRouteName(file);
          fs.writeFileSync(path.join(outSiteDir, `${route}.html`), html, 'utf8');
        }

        // Redirect bare /<slug>/ -> ./home so both URLs work cleanly on GitHub Pages
        const redirectHtml = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="0; url=./home" />
  <link rel="canonical" href="./home" />
  <title>Redirecting…</title>
  <script>location.replace('./home' + location.search + location.hash);</script>
</head>
<body><p><a href="./home">Continue to site</a></p></body>
</html>`;
        fs.writeFileSync(path.join(outSiteDir, 'index.html'), redirectHtml, 'utf8');
      }

      // Remove old nested dist/sites/ tree so dist/ stays clean and duplicate-free
      fs.rmSync(distSitesDir, { recursive: true, force: true });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [dailyBuildsCleanUrlsAndHud()],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        ...getHtmlEntries(path.resolve(__dirname, 'sites')),
      },
    },
  },
});
