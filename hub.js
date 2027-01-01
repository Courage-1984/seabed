// Hub: fetch sites.json, sort by created (newest first), render ticker + discovery strip + latest drop + filterable archive.
// Supports filtering by Recent, Amount of Pages (1..5 pages & Multi-Page), Layout Family, Design/Style Family, Tag, and live Search.
import { interleaveByStyle } from './scripts/lib/style-interleave.js';

const images = import.meta.glob('./sites/**/assets/**/*.{jpg,png,jpeg,webp,svg,gif}', {
  query: '?url',
  import: 'default',
});

const stripEl = document.getElementById('discovery-strip');
const latestEl = document.getElementById('latest-drop');
const gridEl = document.getElementById('hub-grid');
const filtersEl = document.getElementById('archive-filters');
const discoveryFiltersEl = document.getElementById('discovery-filters');
const searchInputEl = document.getElementById('archive-search');
const statsSummaryEl = document.getElementById('hub-stats-summary');
const archiveCountEl = document.getElementById('archive-result-count');

const RECENT_DAYS = 14;
const REDUCED_MOTION =
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let styleMixSeed = '';

function mixStyles(siteList) {
  return interleaveByStyle(siteList, { seed: styleMixSeed });
}

function formatDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatMonthLabel(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return dt.toLocaleDateString('en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function parseCreated(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function daysBetween(a, b) {
  return Math.abs(a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24);
}

async function loadSiteEntries() {
  const res = await fetch('./sites.json');
  const sitesData = await res.json();

  const entries = await Promise.all(
    sitesData.map(async (metaData) => {
      const siteFolder = metaData.siteFolder;
      const slug = metaData.slug || siteFolder.split('/').pop();
      const {
        title,
        blurb,
        hero,
        created,
        layoutFamily,
        styleFamily,
        tags,
        pageCount,
        pages,
        fonts,
        sector,
        tone,
        signatureEffect,
        videoPlacement,
        secondaryVideoPlacement,
      } = metaData;

      const normalizedHero = (hero || '').replace(/^\.\//, '');
      const imageGlobPath = `${siteFolder}/${normalizedHero}`;
      const imagePath = hero?.startsWith('/') ? '.' + hero : imageGlobPath;

      const svgFavicon = `${siteFolder}/assets/favicon.svg`;
      const webpFavicon = `${siteFolder}/assets/favicon.webp`;
      const faviconGlobPath = images[webpFavicon] ? webpFavicon : svgFavicon;

      const [resolvedImageUrl, resolvedFaviconUrl] = await Promise.all([
        images[imageGlobPath] ? images[imageGlobPath]() : Promise.resolve(imagePath),
        images[faviconGlobPath] ? images[faviconGlobPath]() : Promise.resolve(faviconGlobPath),
      ]);

      const count = Number(pageCount) || 1;
      const cleanHref = metaData.href || `./${slug}/home`;

      return {
        slug,
        siteFolder,
        title: title || 'Untitled',
        blurb: blurb || '',
        created: created || '1970-01-01',
        pageCount: count,
        pages: Array.isArray(pages) ? pages : [{ name: 'home', href: cleanHref }],
        layoutFamily: String(layoutFamily || '').trim(),
        styleFamily: styleFamily || null,
        fonts: Array.isArray(fonts) ? fonts : [],
        sector: sector || '',
        tone: tone || '',
        signatureEffect: signatureEffect || '',
        videoPlacement: videoPlacement || '',
        secondaryVideoPlacement: secondaryVideoPlacement || '',
        tags: Array.isArray(tags) ? tags : [],
        href: cleanHref,
        heroUrl: resolvedImageUrl,
        faviconUrl: resolvedFaviconUrl,
      };
    })
  );

  entries.sort((a, b) => {
    if (a.created !== b.created) return a.created < b.created ? 1 : -1;
    return a.title.localeCompare(b.title);
  });

  let counter = entries.length;
  for (const entry of entries) {
    entry.buildNumber = counter--;
  }

  return entries;
}

function buildDiscoveryCell(site) {
  const a = document.createElement('a');
  a.href = site.href;
  a.className = 'discovery-cell';
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.title = `${site.title} (${site.pageCount} ${site.pageCount === 1 ? 'page' : 'pages'})`;

  const img = document.createElement('img');
  img.src = site.heroUrl;
  img.alt = '';
  img.className = 'discovery-cell-hero';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.draggable = false;

  const meta = document.createElement('div');
  meta.className = 'discovery-cell-meta';

  const metaTop = document.createElement('div');
  metaTop.className = 'discovery-cell-meta-top';
  const favicon = document.createElement('img');
  favicon.src = site.faviconUrl;
  favicon.className = 'discovery-cell-favicon';
  favicon.alt = '';
  favicon.loading = 'lazy';
  const strong = document.createElement('strong');
  strong.textContent = site.title;
  metaTop.append(favicon, strong);

  const metaBottom = document.createElement('div');
  metaBottom.className = 'discovery-cell-meta-bottom';

  const dateSpan = document.createElement('span');
  dateSpan.textContent = formatDate(site.created);

  const pageSpan = document.createElement('span');
  pageSpan.className = 'discovery-cell-pages';
  pageSpan.textContent = `${site.pageCount} ${site.pageCount === 1 ? 'page' : 'pages'}`;

  metaBottom.append(dateSpan, pageSpan);
  meta.append(metaTop, metaBottom);

  const badges = document.createElement('div');
  badges.className = 'discovery-cell-badges';

  const layoutSpan = document.createElement('span');
  layoutSpan.className = 'discovery-cell-layout';
  layoutSpan.textContent = site.layoutFamily || 'Standard';

  const buildNo = document.createElement('span');
  buildNo.className = 'discovery-cell-buildno';
  buildNo.textContent = `No. ${String(site.buildNumber).padStart(3, '0')}`;

  badges.append(layoutSpan, buildNo);

  a.append(badges, img, meta);
  return a;
}

let carouselCleanup = null;

function renderDiscoveryStrip(ordered) {
  if (carouselCleanup) {
    carouselCleanup();
    carouselCleanup = null;
  }

  const track = document.createElement('div');
  track.className = 'discovery-track';

  for (const site of ordered) {
    track.appendChild(buildDiscoveryCell(site));
  }

  stripEl.replaceChildren(track);
  stripEl.scrollLeft = 0;

  const prevBtn = document.getElementById('discovery-prev');
  const nextBtn = document.getElementById('discovery-next');
  const dotsContainer = document.getElementById('discovery-dots');
  const toggleBtn = document.getElementById('discovery-auto-toggle');
  const iconPause = toggleBtn?.querySelector('.icon-pause');
  const iconPlay = toggleBtn?.querySelector('.icon-play');

  const updateState = () => {
    const cellWidth = track.children[0]?.offsetWidth || 0;
    const gap = 16;
    const itemWidth = cellWidth + gap;

    const maxScroll = Math.max(0, stripEl.scrollWidth - stripEl.clientWidth);
    const maxIndex = itemWidth > 0 ? Math.min(24, Math.max(0, Math.ceil(maxScroll / itemWidth))) : 0;
    const numDots = maxIndex + 1;

    if (dotsContainer && dotsContainer.children.length !== numDots) {
      const dotsFrag = document.createDocumentFragment();
      for (let i = 0; i < numDots; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'discovery-dot';
        dot.tabIndex = -1;
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.setAttribute('aria-selected', 'false');
        dot.addEventListener('click', () => {
          const targetLeft = numDots > 1 ? (i / (numDots - 1)) * maxScroll : 0;
          stripEl.scrollTo({ left: targetLeft, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
        });
        dotsFrag.appendChild(dot);
      }
      dotsContainer.replaceChildren(dotsFrag);
    }

    const ratio = maxScroll > 0 ? stripEl.scrollLeft / maxScroll : 0;
    const index = Math.round(ratio * maxIndex);

    if (dotsContainer) {
      Array.from(dotsContainer.children).forEach((dot, i) => {
        dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
      });
    }
  };

  stripEl.addEventListener('scroll', updateState, { passive: true });
  window.addEventListener('resize', updateState, { passive: true });
  requestAnimationFrame(updateState);

  const scrollBehavior = () => (REDUCED_MOTION ? 'auto' : 'smooth');
  const scrollByAmount = () => (track.children[0]?.offsetWidth || 240) + 16;

  const onPrev = () => {
    if (stripEl.scrollLeft <= 10) {
      stripEl.scrollTo({ left: stripEl.scrollWidth, behavior: scrollBehavior() });
    } else {
      stripEl.scrollBy({ left: -scrollByAmount(), behavior: scrollBehavior() });
    }
  };
  const onNext = () => {
    const maxScroll = stripEl.scrollWidth - stripEl.clientWidth;
    if (stripEl.scrollLeft >= maxScroll - 10) {
      stripEl.scrollTo({ left: 0, behavior: scrollBehavior() });
    } else {
      stripEl.scrollBy({ left: scrollByAmount(), behavior: scrollBehavior() });
    }
  };

  prevBtn?.addEventListener('click', onPrev);
  nextBtn?.addEventListener('click', onNext);

  let isDown = false;
  let startX = 0;
  let startScrollLeft = 0;

  const onMouseDown = (e) => {
    isDown = true;
    stripEl.style.scrollBehavior = 'auto';
    stripEl.style.scrollSnapType = 'none';
    startX = e.pageX - stripEl.offsetLeft;
    startScrollLeft = stripEl.scrollLeft;
  };
  const endDrag = () => {
    if (!isDown) return;
    isDown = false;
    stripEl.style.scrollBehavior = scrollBehavior();
    stripEl.style.scrollSnapType = 'x mandatory';
    const cellWidth = track.children[0]?.offsetWidth || 240;
    const gap = 16;
    const index = Math.round(stripEl.scrollLeft / (cellWidth + gap));
    stripEl.scrollTo({ left: index * (cellWidth + gap), behavior: scrollBehavior() });
  };
  const onMouseMove = (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - stripEl.offsetLeft;
    stripEl.scrollLeft = startScrollLeft - (x - startX) * 1.5;
  };

  stripEl.addEventListener('mousedown', onMouseDown);
  stripEl.addEventListener('mouseleave', endDrag);
  stripEl.addEventListener('mouseup', endDrag);
  stripEl.addEventListener('mousemove', onMouseMove);

  let autoScrollInterval = null;
  let isAutoScrolling = !REDUCED_MOTION;

  const syncToggleIcons = () => {
    if (iconPause) iconPause.style.display = isAutoScrolling ? 'block' : 'none';
    if (iconPlay) iconPlay.style.display = isAutoScrolling ? 'none' : 'block';
  };
  syncToggleIcons();

  const startAutoScroll = () => {
    if (!isAutoScrolling) return;
    clearInterval(autoScrollInterval);
    autoScrollInterval = setInterval(() => {
      if (isDown) return;
      if (stripEl.scrollLeft >= stripEl.scrollWidth - stripEl.clientWidth - 10) {
        stripEl.scrollTo({ left: 0, behavior: scrollBehavior() });
      } else {
        stripEl.scrollBy({ left: scrollByAmount(), behavior: scrollBehavior() });
      }
    }, 3500);
  };
  const stopAutoScroll = () => clearInterval(autoScrollInterval);

  const onToggle = () => {
    isAutoScrolling = !isAutoScrolling;
    syncToggleIcons();
    if (isAutoScrolling) startAutoScroll();
    else stopAutoScroll();
  };
  toggleBtn?.addEventListener('click', onToggle);

  const carouselSection = stripEl.closest('.discovery');
  const onEnter = () => stopAutoScroll();
  const onLeave = () => {
    if (isAutoScrolling) startAutoScroll();
  };
  carouselSection?.addEventListener('mouseenter', onEnter);
  carouselSection?.addEventListener('mouseleave', onLeave);

  if (isAutoScrolling) startAutoScroll();

  carouselCleanup = () => {
    stopAutoScroll();
    stripEl.removeEventListener('scroll', updateState);
    window.removeEventListener('resize', updateState);
    prevBtn?.removeEventListener('click', onPrev);
    nextBtn?.removeEventListener('click', onNext);
    stripEl.removeEventListener('mousedown', onMouseDown);
    stripEl.removeEventListener('mouseleave', endDrag);
    stripEl.removeEventListener('mouseup', endDrag);
    stripEl.removeEventListener('mousemove', onMouseMove);
    toggleBtn?.removeEventListener('click', onToggle);
    carouselSection?.removeEventListener('mouseenter', onEnter);
    carouselSection?.removeEventListener('mouseleave', onLeave);
  };
}

function renderLatestDrop(site) {
  if (!site) {
    latestEl.replaceChildren();
    return;
  }

  const inner = document.createElement('div');
  inner.className = 'latest-drop-inner';

  const bg = document.createElement('div');
  bg.className = 'latest-drop-bg';
  bg.style.backgroundImage = `url("${site.heroUrl}")`;
  bg.setAttribute('role', 'img');
  bg.setAttribute('aria-label', `${site.title} hero`);

  const copy = document.createElement('div');
  copy.className = 'latest-drop-copy';

  const label = document.createElement('p');
  label.className = 'latest-drop-label';
  label.textContent = `Latest drop · No. ${String(site.buildNumber).padStart(3, '0')}`;

  const h2 = document.createElement('h2');
  h2.textContent = site.title;

  const blurb = document.createElement('p');
  blurb.textContent = site.blurb;

  const pills = document.createElement('div');
  pills.className = 'latest-drop-pills';
  const specs = [
    `${site.pageCount} ${site.pageCount === 1 ? 'page' : 'pages'}`,
    site.layoutFamily,
    site.styleFamily,
  ].filter(Boolean);
  for (const s of specs) {
    const span = document.createElement('span');
    span.className = 'archive-pill';
    span.textContent = s;
    pills.appendChild(span);
  }

  const date = document.createElement('p');
  date.className = 'latest-drop-date';
  date.textContent = formatDate(site.created);

  const cta = document.createElement('a');
  cta.href = site.href;
  cta.className = 'latest-drop-cta';
  cta.target = '_blank';
  cta.rel = 'noopener noreferrer';
  cta.textContent = 'Open build →';

  copy.append(label, h2, blurb, pills, date, cta);
  inner.append(bg, copy);
  latestEl.replaceChildren(inner);
}

function countBy(siteList, fn) {
  const counts = new Map();
  for (const s of siteList) {
    const keys = fn(s);
    for (const k of Array.isArray(keys) ? keys : [keys]) {
      if (!k) continue;
      counts.set(k, (counts.get(k) || 0) + 1);
    }
  }
  return counts;
}

function buildSubFilterOptions(siteList, category) {
  if (category === 'pages') {
    const singleCount = siteList.filter((s) => s.pageCount === 1).length;
    const multiCount = siteList.filter((s) => s.pageCount > 1).length;
    const exactCounts = new Map();
    for (const s of siteList) {
      if (s.pageCount > 1) exactCounts.set(s.pageCount, (exactCounts.get(s.pageCount) || 0) + 1);
    }
    const opts = [];
    if (singleCount > 0) opts.push({ id: '1', label: `1 Page (${singleCount})` });
    if (multiCount > 0) opts.push({ id: 'multi', label: `All Multi-Page (${multiCount})` });
    for (const n of [...exactCounts.keys()].sort((a, b) => a - b)) {
      opts.push({ id: String(n), label: `${n} Pages (${exactCounts.get(n)})` });
    }
    return opts;
  }

  if (category === 'layout') {
    const counts = countBy(siteList, (s) => s.layoutFamily);
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, n]) => ({ id: k, label: `${k} (${n})` }));
  }

  if (category === 'style') {
    const counts = countBy(siteList, (s) => s.styleFamily);
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, n]) => ({ id: k, label: `${k} (${n})` }));
  }

  if (category === 'tag') {
    const counts = countBy(siteList, (s) => s.tags);
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, n]) => ({ id: k, label: `#${k} (${n})` }));
  }

  return [];
}

function filterSites(siteList, category, subFilter, newestDate, query = '') {
  let out = siteList;
  if (category === 'recent' && newestDate) {
    out = out.filter((site) => {
      const d = parseCreated(site.created);
      return d && daysBetween(d, newestDate) <= RECENT_DAYS;
    });
  } else if (category === 'pages' && subFilter) {
    if (subFilter === 'multi') out = out.filter((s) => s.pageCount > 1);
    else out = out.filter((s) => s.pageCount === Number(subFilter));
  } else if (category === 'layout' && subFilter) {
    out = out.filter((site) => site.layoutFamily === subFilter);
  } else if (category === 'style' && subFilter) {
    out = out.filter((site) => site.styleFamily === subFilter);
  } else if (category === 'tag' && subFilter) {
    out = out.filter((site) => site.tags && site.tags.includes(subFilter));
  }

  const q = String(query || '').trim().toLowerCase().replace(/^#/, '');
  if (q) {
    out = out.filter((s) => {
      const hay = [
        s.title,
        s.slug,
        s.blurb,
        s.layoutFamily,
        s.styleFamily,
        s.sector,
        s.tone,
        ...(s.fonts || []),
        ...(s.tags || []),
        `${s.pageCount} pages`,
        `${s.pageCount} page`,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  return out;
}

function orderSites(list, sortOrder) {
  if (sortOrder === 'mix') return mixStyles(list);
  if (sortOrder === 'asc') return [...list].reverse();
  return list;
}

function archiveSpanClass(index) {
  const n = index % 6;
  if (n === 0) return 'archive-card--wide';
  if (n === 3) return 'archive-card--tall';
  return '';
}

function renderArchiveCard(site, index) {
  const card = document.createElement('a');
  card.href = site.href;
  card.className = `archive-card ${archiveSpanClass(index)}`.trim();
  card.style.setProperty('--i', String(Math.min(index, 12)));
  card.target = '_blank';
  card.rel = 'noopener noreferrer';

  const media = document.createElement('div');
  media.className = 'archive-card-media';
  const heroImg = document.createElement('img');
  heroImg.src = site.heroUrl;
  heroImg.alt = `${site.title} hero preview`;
  heroImg.loading = 'lazy';
  media.appendChild(heroImg);

  const body = document.createElement('div');
  body.className = 'archive-card-body';

  const metaRow = document.createElement('div');
  metaRow.className = 'archive-card-meta';
  const metaLeft = document.createElement('span');
  metaLeft.className = 'archive-card-meta-left';
  const buildSpan = document.createElement('span');
  buildSpan.className = 'archive-card-buildno';
  buildSpan.textContent = `No. ${String(site.buildNumber).padStart(3, '0')}`;
  const time = document.createElement('time');
  time.dateTime = site.created;
  time.textContent = formatDate(site.created);
  metaLeft.append(buildSpan, time);

  const favicon = document.createElement('img');
  favicon.className = 'archive-card-favicon';
  favicon.src = site.faviconUrl;
  favicon.alt = '';
  favicon.width = 20;
  favicon.height = 20;
  favicon.loading = 'lazy';
  metaRow.append(metaLeft, favicon);

  const title = document.createElement('h3');
  title.className = 'archive-card-title';
  title.textContent = site.title;

  const pills = document.createElement('div');
  pills.className = 'archive-pills';

  const pagePill = document.createElement('span');
  pagePill.className = site.pageCount > 1 ? 'archive-pill archive-pill--pages' : 'archive-pill archive-pill--muted';
  pagePill.textContent = `${site.pageCount} ${site.pageCount === 1 ? 'page' : 'pages'}`;
  pills.appendChild(pagePill);

  if (site.layoutFamily) {
    const familyPill = document.createElement('span');
    familyPill.className = 'archive-pill';
    familyPill.textContent = site.layoutFamily;
    pills.appendChild(familyPill);
  }
  if (site.styleFamily) {
    const stylePill = document.createElement('span');
    stylePill.className = 'archive-pill archive-pill--style';
    stylePill.textContent = site.styleFamily;
    pills.appendChild(stylePill);
  }
  if (site.tags && site.tags.length > 0) {
    site.tags.slice(0, 2).forEach((tag) => {
      const tagPill = document.createElement('span');
      tagPill.className = 'archive-pill archive-pill--muted';
      tagPill.textContent = '#' + tag;
      pills.appendChild(tagPill);
    });
  }
  const month = formatMonthLabel(site.created);
  if (month) {
    const monthPill = document.createElement('span');
    monthPill.className = 'archive-pill archive-pill--muted';
    monthPill.textContent = month;
    pills.appendChild(monthPill);
  }

  const blurbEl = document.createElement('p');
  blurbEl.className = 'archive-card-blurb';
  const blurbSpan = document.createElement('span');
  blurbSpan.textContent = site.blurb;
  blurbEl.appendChild(blurbSpan);

  const cta = document.createElement('span');
  cta.className = 'archive-card-cta';
  cta.textContent = site.pageCount > 1 ? `Open ${site.pageCount}-page build →` : 'Open →';

  body.append(metaRow, title, pills, blurbEl, cta);
  card.append(media, body);
  return card;
}

function observeArchiveCards(cards) {
  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    cards.forEach((card) => card.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
  );

  cards.forEach((card) => io.observe(card));
}

const SORT_LABELS = { mix: 'Sort: Mixed styles', desc: 'Sort: Newest', asc: 'Sort: Oldest' };
const NEXT_SORT = { mix: 'desc', desc: 'asc', asc: 'mix' };

const FILTER_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'recent', label: 'Recent' },
  { id: 'pages', label: 'By Pages' },
  { id: 'layout', label: 'By Layout' },
  { id: 'style', label: 'By Design' },
  { id: 'tag', label: 'By Tag' },
];

const sorted = await loadSiteEntries();
const newestDate = parseCreated(sorted[0]?.created);
styleMixSeed = `${sorted[0]?.created ?? ''}|${sorted.length}`;

if (statsSummaryEl) {
  const multiTotal = sorted.filter((s) => s.pageCount > 1).length;
  const stylesUsed = new Set(sorted.map((s) => s.styleFamily).filter(Boolean)).size;
  const layoutsUsed = new Set(sorted.map((s) => s.layoutFamily).filter(Boolean)).size;
  statsSummaryEl.textContent = `${sorted.length} curated builds · ${multiTotal} multi-page · ${layoutsUsed} layout families · ${stylesUsed} design families`;
}

// --- News Ticker Generation (tabindex="-1" inside aria-hidden container; paused under reduced motion) ---
const renderTicker = (siteList) => {
  const tickerEl = document.getElementById('news-ticker-move');
  if (!tickerEl || !siteList.length) return;

  const templates = [
    'Is this the future?',
    'Have you seen this?',
    "What's the secret here?",
    'Rewriting the rules.',
    'A radical new approach.',
    'Inside the operation.',
    'Discover the craft.',
    'Explore the latest drop.',
    'Step inside the world.',
  ];

  const shuffledSites = [...siteList].sort(() => Math.random() - 0.5);

  const itemsHtml = shuffledSites.map((site, index) => {
    const template = templates[index % templates.length];
    let snippet = site.blurb.split('.')[0].trim();
    if (snippet.length > 50) snippet = snippet.substring(0, 47) + '...';
    if (snippet && !/[.?!]$/.test(snippet)) snippet += '.';

    return `<a href="${site.href}" class="ticker-item" tabindex="-1" target="_blank" rel="noopener noreferrer" data-title="${site.title.replace(/"/g, '&quot;')}" data-img="${site.heroUrl}">
      <img src="${site.faviconUrl}" alt="" class="ticker-favicon" loading="lazy" width="14" height="14" />
      <span class="ticker-text">${template} ${snippet}</span>
    </a>`;
  });

  tickerEl.innerHTML = itemsHtml.join('') + itemsHtml.join('');

  const tooltip = document.getElementById('ticker-preview');
  const tooltipTitle = document.getElementById('ticker-preview-title');
  const tooltipImg = document.getElementById('ticker-preview-img');

  tickerEl.addEventListener('mouseover', (e) => {
    const item = e.target.closest('.ticker-item');
    if (item && tooltip && tooltipTitle && tooltipImg) {
      tooltipTitle.textContent = item.dataset.title;
      tooltipImg.style.backgroundImage = `url('${item.dataset.img}')`;
      tooltip.classList.add('is-visible');
    }
  });

  tickerEl.addEventListener('mouseout', (e) => {
    if (e.target.closest('.ticker-item') && tooltip) {
      tooltip.classList.remove('is-visible');
    }
  });

  tickerEl.addEventListener('mousemove', (e) => {
    if (tooltip && tooltip.classList.contains('is-visible')) {
      tooltip.style.left = `${e.clientX + 15}px`;
      tooltip.style.top = `${e.clientY + 25}px`;
    }
  });

  if (REDUCED_MOTION) return;

  let tickerX = 0;
  const tickerSpeed = 0.45;
  let isHovered = false;
  let tickerWidth = 0;

  setTimeout(() => {
    tickerWidth = tickerEl.scrollWidth / 2;
  }, 120);

  const animateTicker = () => {
    if (!isHovered) tickerX -= tickerSpeed;
    if (tickerWidth > 0) {
      if (tickerX <= -tickerWidth) tickerX += tickerWidth;
      else if (tickerX > 0) tickerX -= tickerWidth;
    }
    tickerEl.style.transform = `translate3d(${tickerX}px, 0, 0)`;
    requestAnimationFrame(animateTicker);
  };
  requestAnimationFrame(animateTicker);

  tickerEl.addEventListener('mouseenter', () => {
    isHovered = true;
  });
  tickerEl.addEventListener('mouseleave', () => {
    isHovered = false;
  });
};

renderTicker(sorted);

// --- Shared Filter Bar Renderer ---
function renderFilterBar({ container, chipClass, rowClass, subRowClass, activeCat, activeSub, sortOrder, onSelect }) {
  if (!container) return;
  container.hidden = false;
  container.replaceChildren();

  const row = document.createElement('div');
  row.className = rowClass;

  for (const cat of FILTER_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = chipClass;
    btn.dataset.category = cat.id;
    btn.setAttribute('aria-pressed', cat.id === activeCat ? 'true' : 'false');
    btn.textContent = cat.label;
    btn.addEventListener('click', () => onSelect(cat.id, null, sortOrder));
    row.appendChild(btn);
  }

  const sortBtn = document.createElement('button');
  sortBtn.type = 'button';
  sortBtn.className = `${chipClass} ${chipClass}--sort`;
  sortBtn.textContent = SORT_LABELS[sortOrder];
  sortBtn.addEventListener('click', () => onSelect(activeCat, activeSub, NEXT_SORT[sortOrder]));
  row.appendChild(sortBtn);

  container.appendChild(row);

  const subItems = buildSubFilterOptions(sorted, activeCat);
  if (subItems.length) {
    const subRow = document.createElement('div');
    subRow.className = `${rowClass} ${subRowClass}`;
    for (const item of subItems) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `${chipClass} ${chipClass}--sub`;
      btn.setAttribute('aria-pressed', item.id === activeSub ? 'true' : 'false');
      btn.textContent = item.label;
      btn.addEventListener('click', () => onSelect(activeCat, item.id, sortOrder));
      subRow.appendChild(btn);
    }
    container.appendChild(subRow);
  }
}

// --- Discovery Carousel Filtering ---
let discoveryActiveCategory = localStorage.getItem('discoveryActiveCategory') || 'all';
let discoveryActiveSubFilter = localStorage.getItem('discoveryActiveSubFilter') || null;
let discoverySortOrder = localStorage.getItem('discoveryOrder');
if (!(discoverySortOrder in SORT_LABELS)) discoverySortOrder = 'mix';
if (!FILTER_CATEGORIES.some((c) => c.id === discoveryActiveCategory)) discoveryActiveCategory = 'all';

const applyDiscoveryFilter = (category, subFilter = null, sortOrder = 'mix') => {
  const subOpts = buildSubFilterOptions(sorted, category);
  const resolvedSub =
    subOpts.length && (!subFilter || !subOpts.some((o) => o.id === subFilter)) ? subOpts[0].id : subFilter;

  discoveryActiveCategory = category;
  discoveryActiveSubFilter = resolvedSub;
  discoverySortOrder = sortOrder;

  localStorage.setItem('discoveryActiveCategory', category);
  if (resolvedSub) localStorage.setItem('discoveryActiveSubFilter', resolvedSub);
  else localStorage.removeItem('discoveryActiveSubFilter');
  localStorage.setItem('discoveryOrder', sortOrder);

  renderFilterBar({
    container: discoveryFiltersEl,
    chipClass: 'discovery-filter-chip',
    rowClass: 'discovery-filter-row',
    subRowClass: 'discovery-filter-row--sub',
    activeCat: discoveryActiveCategory,
    activeSub: discoveryActiveSubFilter,
    sortOrder: discoverySortOrder,
    onSelect: applyDiscoveryFilter,
  });

  const filtered = filterSites(sorted, discoveryActiveCategory, discoveryActiveSubFilter, newestDate);
  renderDiscoveryStrip(orderSites(filtered, discoverySortOrder));
};

// --- Archive Grid Filtering + Search ---
let activeCategory = 'all';
let activeSubFilter = null;
let archiveSortOrder = 'mix';
let archiveQuery = '';

function renderArchive() {
  const filtered = filterSites(sorted, activeCategory, activeSubFilter, newestDate, archiveQuery);
  const ordered = orderSites(filtered, archiveSortOrder);

  if (archiveCountEl) {
    if (ordered.length === sorted.length && activeCategory === 'all' && !archiveQuery) {
      archiveCountEl.textContent = `Showing all ${sorted.length} curated brand drops.`;
    } else {
      archiveCountEl.textContent = `Showing ${ordered.length} of ${sorted.length} builds.`;
    }
  }

  const paint = () => {
    if (ordered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'archive-empty';
      empty.textContent = 'No builds match this filter or search query.';
      gridEl.replaceChildren(empty);
    } else {
      const frag = document.createDocumentFragment();
      const cards = ordered.map((site, i) => renderArchiveCard(site, i));
      for (const card of cards) frag.appendChild(card);
      gridEl.replaceChildren(frag);
      observeArchiveCards(cards);
    }
    gridEl.classList.remove('is-fading');
  };

  if (REDUCED_MOTION) {
    paint();
  } else {
    gridEl.classList.add('is-fading');
    window.setTimeout(paint, 130);
  }
}

const applyArchiveFilter = (category, subFilter = null, sortOrder = archiveSortOrder) => {
  const subOpts = buildSubFilterOptions(sorted, category);
  const resolvedSub =
    subOpts.length && (!subFilter || !subOpts.some((o) => o.id === subFilter)) ? subOpts[0].id : subFilter;

  activeCategory = category;
  activeSubFilter = resolvedSub;
  archiveSortOrder = sortOrder;

  renderFilterBar({
    container: filtersEl,
    chipClass: 'archive-filter-chip',
    rowClass: 'archive-filter-row',
    subRowClass: 'archive-filter-row--sub',
    activeCat: activeCategory,
    activeSub: activeSubFilter,
    sortOrder: archiveSortOrder,
    onSelect: applyArchiveFilter,
  });

  renderArchive();
};

searchInputEl?.addEventListener('input', (e) => {
  archiveQuery = e.target.value || '';
  renderArchive();
});

applyDiscoveryFilter(discoveryActiveCategory, discoveryActiveSubFilter, discoverySortOrder);
renderLatestDrop(sorted[0]);
applyArchiveFilter('all', null, 'mix');

const btnLucky = document.getElementById('btn-lucky');
if (btnLucky && sorted.length > 0) {
  btnLucky.addEventListener('click', () => {
    const randomIndex = Math.floor(Math.random() * sorted.length);
    const randomSite = sorted[randomIndex];
    if (randomSite && randomSite.href) {
      window.open(randomSite.href, '_blank', 'noopener,noreferrer');
    }
  });
}

const btnShareHub = document.getElementById('btn-share-hub');
const hubShareMenu = document.getElementById('hub-share-menu');
if (btnShareHub && hubShareMenu) {
  const hubCanonical =
    document.querySelector('link[rel="canonical"]')?.getAttribute('href') || window.location.href;
  const setShareOpen = (open) => {
    hubShareMenu.hidden = !open;
    btnShareHub.setAttribute('aria-expanded', String(open));
  };

  btnShareHub.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({
          title: 'Daily Builds — Curated Static Web Architecture',
          text: 'Explore curated daily fictional brand websites across 24 layout families and 20 design systems.',
          url: hubCanonical,
        });
        return;
      } catch {
        // Fall through to popover menu if user cancels or share fails
      }
    }
    setShareOpen(hubShareMenu.hidden);
  });

  const copyBtn = hubShareMenu.querySelector('[data-hub-share="copy"]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(hubCanonical);
        copyBtn.textContent = 'Link Copied!';
      } catch {
        copyBtn.textContent = hubCanonical;
      }
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy Link';
        setShareOpen(false);
      }, 1400);
    });
  }

  document.addEventListener('click', (e) => {
    if (!hubShareMenu.hidden && !hubShareMenu.contains(e.target) && e.target !== btnShareHub) {
      setShareOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !hubShareMenu.hidden) {
      setShareOpen(false);
      btnShareHub.focus();
    }
  });
}
