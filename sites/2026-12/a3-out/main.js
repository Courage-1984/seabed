import './style.css';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktopQuery = window.matchMedia('(min-width: 1024px)');
const prefersReducedMotion = () => reducedMotionQuery.matches;

function syncMotionClass() {
  if (prefersReducedMotion()) {
    document.documentElement.classList.remove('js-motion');
  } else {
    document.documentElement.classList.add('js-motion');
  }
}

syncMotionClass();

/* --------------------------------------------------------------------------
   1. IntersectionObserver scroll-reveal (staggered, fires once)
   -------------------------------------------------------------------------- */
function initScrollReveals() {
  const nodes = [...document.querySelectorAll('[data-reveal]')];
  if (!nodes.length) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    nodes.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  nodes.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const siblings = [...parent.children].filter((c) => c.hasAttribute('data-reveal'));
    const idx = siblings.indexOf(el);
    if (idx > 0) {
      el.style.setProperty('--reveal-delay', `${Math.min(idx * 55, 220)}ms`);
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
  );

  nodes.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   2. Section Transition Band — scroll-triggered clip wipe & video play/pause
   -------------------------------------------------------------------------- */
function initTransitionBand() {
  const band = document.getElementById('transition-band-frame');
  if (!band) return;
  const video = band.querySelector('video');

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    band.classList.add('is-wiped');
    if (video) video.pause();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          band.classList.add('is-wiped');
          if (video && !prefersReducedMotion()) {
            video.play().catch(() => {});
          }
        } else if (video && !video.paused) {
          video.pause();
        }
      }
    },
    { threshold: 0.15 }
  );

  observer.observe(band);

  reducedMotionQuery.addEventListener('change', () => {
    if (prefersReducedMotion()) {
      band.classList.add('is-wiped');
      if (video) video.pause();
    }
  });
}

/* --------------------------------------------------------------------------
   3. Signature Effect: Progressive Blur Focus-Pull
      + Layout Signature Motion: Grid-Break Differential Scroll Translation
   -------------------------------------------------------------------------- */
function initScrollEffects() {
  const pullEls = [...document.querySelectorAll('[data-focus-pull]')];
  const breakEls = [...document.querySelectorAll('[data-grid-break]')];
  if (!pullEls.length && !breakEls.length) return;

  let rafId = 0;

  function resetEffects() {
    pullEls.forEach((el) => {
      el.style.removeProperty('--pull-blur');
      el.style.removeProperty('--pull-opacity');
      el.style.removeProperty('--pull-scale');
    });
    breakEls.forEach((el) => {
      el.style.removeProperty('transform');
    });
  }

  function update() {
    rafId = 0;
    if (prefersReducedMotion()) {
      resetEffects();
      return;
    }

    const vh = window.innerHeight || 800;

    for (const el of pullEls) {
      if (el.dataset.focusSettled === '1') continue;
      const rect = el.getBoundingClientRect();
      // Pull cleanly from soft focus to razor-sharp over the first 24% of viewport entry, then latch sharp
      const raw = (vh - rect.top) / (vh * 0.24);
      const p = Math.max(0, Math.min(1, raw));
      if (p >= 0.98) {
        el.dataset.focusSettled = '1';
        el.style.setProperty('--pull-blur', '0px');
        el.style.setProperty('--pull-opacity', '1');
        el.style.setProperty('--pull-scale', '1');
        continue;
      }
      const blur = ((1 - p) * 5).toFixed(2);
      const opacity = (0.82 + p * 0.18).toFixed(3);
      const scale = (0.99 + p * 0.01).toFixed(4);
      el.style.setProperty('--pull-blur', `${blur}px`);
      el.style.setProperty('--pull-opacity', opacity);
      el.style.setProperty('--pull-scale', scale);
    }

    if (desktopQuery.matches) {
      for (const el of breakEls) {
        const rect = el.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
        const clamped = Math.max(-1, Math.min(1, centerOffset));
        const dir = Number(el.getAttribute('data-grid-break')) || 1;
        const tx = (clamped * 14 * dir).toFixed(1);
        el.style.transform = `translate3d(${tx}px, 0, 0)`;
      }
    } else {
      breakEls.forEach((el) => el.style.removeProperty('transform'));
    }
  }

  function schedule() {
    if (rafId) return;
    rafId = requestAnimationFrame(update);
  }

  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  desktopQuery.addEventListener('change', schedule);
  reducedMotionQuery.addEventListener('change', () => {
    syncMotionClass();
    update();
  });
}

/* --------------------------------------------------------------------------
   4. Mobile Navigation Drawer (focus trap, Escape dismiss, scroll lock)
   -------------------------------------------------------------------------- */
function getFocusable(container) {
  return [
    ...container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ),
  ].filter((el) => !el.hidden && el.offsetParent !== null);
}

function initMobileDrawer() {
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const closeBtn = document.getElementById('drawer-close');
  if (!toggle || !drawer || !closeBtn) return;

  let lastFocus = null;

  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('scroll-locked');
    closeBtn.focus();
  }

  function closeDrawer(restoreFocus = true) {
    if (drawer.hidden) return;
    drawer.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('scroll-locked');
    if (restoreFocus && lastFocus instanceof HTMLElement) {
      lastFocus.focus();
    }
  }

  toggle.addEventListener('click', () => {
    if (drawer.hidden) openDrawer();
    else closeDrawer();
  });

  closeBtn.addEventListener('click', () => closeDrawer(true));

  drawer.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => closeDrawer(false));
  });

  drawer.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      closeDrawer(true);
      return;
    }
    if (ev.key !== 'Tab') return;
    const focusables = getFocusable(drawer);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  });

  window.matchMedia('(min-width: 768px)').addEventListener('change', (ev) => {
    if (ev.matches) closeDrawer(false);
  });
}

/* --------------------------------------------------------------------------
   5. Sheets Page — Back Catalogue Region Filter
   -------------------------------------------------------------------------- */
function initCatalogueFilter() {
  const buttons = [...document.querySelectorAll('[data-region-filter]')];
  const entries = [...document.querySelectorAll('.drop-entry[data-region]')];
  const status = document.getElementById('filter-status');
  if (!buttons.length || !entries.length) return;

  function applyFilter(region) {
    let shown = 0;
    entries.forEach((entry) => {
      const match = region === 'all' || entry.getAttribute('data-region') === region;
      entry.hidden = !match;
      if (match) shown++;
    });
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-region-filter') === region));
    });
    if (status) {
      const label = region === 'all' ? 'all UK regions' : region;
      status.textContent = `Showing ${shown} archived route drop${shown === 1 ? '' : 's'} for ${label}.`;
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.getAttribute('data-region-filter') || 'all');
    });
  });
}

/* --------------------------------------------------------------------------
   6. Dispatch Page — Tariff Pre-select & Postal Order Request Desk
   -------------------------------------------------------------------------- */
function initOrderForm() {
  const form = document.getElementById('order-form');
  const status = document.getElementById('order-status');
  const tierSelect = document.getElementById('order-tier');
  if (!form || !status || !tierSelect) return;

  document.querySelectorAll('[data-select-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = btn.getAttribute('data-select-tier');
      if (tier) tierSelect.value = tier;
      document.getElementById('order')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      window.setTimeout(() => document.getElementById('order-name')?.focus({ preventScroll: true }), 260);
    });
  });

  const fields = [
    {
      el: document.getElementById('order-name'),
      err: document.getElementById('err-name'),
      check: (v) => (v.trim().length >= 2 ? '' : 'Please enter the recipient name for the postal tube label.'),
    },
    {
      el: document.getElementById('order-email'),
      err: document.getElementById('err-email'),
      check: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address for dispatch confirmation.'),
    },
    {
      el: document.getElementById('order-postcode'),
      err: document.getElementById('err-postcode'),
      check: (v) => (v.trim().length >= 4 ? '' : 'Please enter a UK or international postcode.'),
    },
  ];

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    let firstInvalid = null;

    for (const f of fields) {
      if (!f.el || !f.err) continue;
      const msg = f.check(f.el.value);
      f.err.textContent = msg;
      f.el.setAttribute('aria-invalid', String(Boolean(msg)));
      if (msg && !firstInvalid) firstInvalid = f.el;
    }

    if (firstInvalid) {
      status.textContent = '';
      firstInvalid.focus();
      return;
    }

    const name = fields[0].el.value.trim();
    const postcode = fields[2].el.value.trim().toUpperCase();
    const tierLabel = tierSelect.options[tierSelect.selectedIndex]?.text ?? 'Drop 09 tube';
    const ref = `A3-${Math.floor(1000 + Math.random() * 9000)}`;
    status.textContent = `Dispatch slip logged (${ref}) for ${name} (${postcode}): ${tierLabel}. The Hebden Bridge goods shed confirms Royal Mail tube postage via desk@a3-out.example within one working day (demonstration form — no payment or post was booked).`;
    form.reset();
    fields.forEach((f) => {
      if (f.err) f.err.textContent = '';
      if (f.el) f.el.removeAttribute('aria-invalid');
    });
  });
}

initScrollReveals();
initTransitionBand();
initScrollEffects();
initMobileDrawer();
initCatalogueFilter();
initOrderForm();
