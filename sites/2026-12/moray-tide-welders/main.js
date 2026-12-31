import './style.css';

document.documentElement.classList.add('js-ready');

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

/* ==========================================================================
   1. Scroll-Reveal System (Single IntersectionObserver, once: true)
   ========================================================================== */
function initScrollReveal() {
  const items = [...document.querySelectorAll('.reveal-item')];
  if (!items.length) return;

  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    for (const el of items) el.classList.add('is-visible');
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );

  for (const el of items) observer.observe(el);

  // Ensure keyboard focus always reveals any containing scroll-reveal block immediately
  document.addEventListener('focusin', (e) => {
    const revealParent = e.target?.closest?.('.reveal-item');
    if (revealParent) {
      revealParent.classList.add('is-visible');
      observer.unobserve(revealParent);
    }
  });
}

/* ==========================================================================
   2. Rolled Signature Effect — Magnetic Proximity Cursor Element
      Pointer-fine only; eases cleanly back on pointerleave.
   ========================================================================== */
function initMagneticElements() {
  if (!finePointerQuery.matches || reducedMotionQuery.matches) return;
  const targets = [...document.querySelectorAll('.magnetic-target')];
  if (!targets.length) return;

  const RADIUS = 72;
  const MAX_SHIFT = 6;

  for (const el of targets) {
    let active = false;

    const reset = () => {
      if (!active) return;
      active = false;
      el.style.transform = '';
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (reducedMotionQuery.matches) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        const reach = Math.max(rect.width, rect.height) / 2 + RADIUS;

        if (dist < reach) {
          active = true;
          const strength = 1 - dist / reach;
          const tx = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, (dx / reach) * MAX_SHIFT * 2.2 * strength));
          const ty = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, (dy / reach) * MAX_SHIFT * 2.2 * strength));
          el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        } else {
          reset();
        }
      },
      { passive: true }
    );

    el.addEventListener('pointerleave', reset);
    el.addEventListener('blur', reset);
  }
}

/* ==========================================================================
   3. Layout Family Signature Motion — Sticky-Rail Active Stage & Video Loop
   ========================================================================== */
function initStickyRail() {
  const stageCards = [...document.querySelectorAll('[data-stage-card]')];
  const stageLinks = [...document.querySelectorAll('[data-stage-link]')];
  const sprintSection = document.getElementById('tide-sprint');
  const railVideo = document.querySelector('.rail-video');

  if (stageCards.length && stageLinks.length && 'IntersectionObserver' in window) {
    const activateStage = (stageId) => {
      for (const link of stageLinks) {
        const match = link.dataset.stageLink === stageId;
        link.classList.toggle('is-active', match);
        if (match) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      }
      for (const card of stageCards) {
        card.classList.toggle('is-current-stage', card.dataset.stageCard === stageId);
      }
    };

    const stageObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          activateStage(visible[0].target.dataset.stageCard);
        }
      },
      { rootMargin: '-28% 0px -42% 0px', threshold: [0.1, 0.4, 0.7] }
    );

    for (const card of stageCards) stageObserver.observe(card);

    for (const link of stageLinks) {
      link.addEventListener('click', () => {
        activateStage(link.dataset.stageLink);
      });
    }
  }

  // Play muted video loop only while #tide-sprint is on screen (and never under reduced motion)
  if (sprintSection && railVideo && 'IntersectionObserver' in window) {
    const hasSources = railVideo.querySelectorAll('source').length > 0 || Boolean(railVideo.getAttribute('src'));
    if (!hasSources || reducedMotionQuery.matches) {
      railVideo.pause();
      return;
    }

    const videoObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !reducedMotionQuery.matches) {
            railVideo.play().catch(() => {});
          } else {
            railVideo.pause();
          }
        }
      },
      { threshold: 0.15 }
    );

    videoObserver.observe(sprintSection);

    reducedMotionQuery.addEventListener('change', (e) => {
      if (e.matches) railVideo.pause();
    });
  }
}

/* ==========================================================================
   4. Accessible Focus-Trapped Mobile Navigation Drawer
   ========================================================================== */
function initMobileDrawer() {
  const toggleBtn = document.getElementById('menu-toggle');
  const backdrop = document.getElementById('mobile-nav-backdrop');
  const drawer = document.getElementById('mobile-nav-drawer');
  const closeBtn = document.getElementById('drawer-close');

  if (!toggleBtn || !backdrop || !drawer || !closeBtn) return;

  const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const openDrawer = () => {
    backdrop.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-locked');
    closeBtn.focus();
  };

  const closeDrawer = () => {
    backdrop.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-locked');
    toggleBtn.focus();
  };

  toggleBtn.addEventListener('click', () => {
    const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (expanded) closeDrawer();
    else openDrawer();
  });

  closeBtn.addEventListener('click', closeDrawer);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeDrawer();
  });

  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer();
      return;
    }

    if (e.key !== 'Tab') return;
    const focusables = [...drawer.querySelectorAll(focusableSelector)];
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  for (const link of drawer.querySelectorAll('a')) {
    link.addEventListener('click', closeDrawer);
  }
}

/* ==========================================================================
   5. Kits Page — Category Filter Chips + Live Count
   ========================================================================== */
function initKitFilters() {
  const buttons = [...document.querySelectorAll('[data-kit-filter]')];
  const cards = [...document.querySelectorAll('[data-kit-category]')];
  const countEl = document.getElementById('kit-count');

  if (!buttons.length || !cards.length) return;

  const applyFilter = (category) => {
    let visibleCount = 0;
    for (const card of cards) {
      const show = category === 'all' || card.dataset.kitCategory === category;
      card.hidden = !show;
      if (show) {
        visibleCount++;
        card.classList.add('is-visible');
      }
    }

    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.kitFilter === category));
    }

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${cards.length} kits`;
    }
  };

  for (const btn of buttons) {
    btn.addEventListener('click', () => applyFilter(btn.dataset.kitFilter));
  }
}

/* ==========================================================================
   6. Windows Page — Harbour Sector Tabs + Live Count
   ========================================================================== */
function initPortFilters() {
  const buttons = [...document.querySelectorAll('[data-port-filter]')];
  const rows = [...document.querySelectorAll('#harbour-table tbody tr[data-port-region]')];
  const countEl = document.getElementById('port-count');

  if (!buttons.length || !rows.length) return;

  const applyRegion = (region) => {
    let visibleCount = 0;
    for (const row of rows) {
      const show = region === 'all' || row.dataset.portRegion === region;
      row.hidden = !show;
      if (show) visibleCount++;
    }

    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.portFilter === region));
    }

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${rows.length} ports`;
    }
  };

  for (const btn of buttons) {
    btn.addEventListener('click', () => applyRegion(btn.dataset.portFilter));
  }
}

/* ==========================================================================
   7. Windows Page — Validated Callout Booking Form + Stamped Receipt
   ========================================================================== */
function initBookingForm() {
  const form = document.getElementById('tide-booking-form');
  const feedback = document.getElementById('form-feedback');
  if (!form || !feedback) return;

  const fields = [
    {
      input: document.getElementById('harbour-name'),
      error: document.getElementById('err-harbour-name'),
      validate: (val) => (val.trim().length >= 3 ? '' : 'Enter the harbour name and berth or slipway.'),
    },
    {
      input: document.getElementById('contact-email'),
      error: document.getElementById('err-contact-email'),
      validate: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'Enter a valid port or skipper contact email.',
    },
    {
      input: document.getElementById('fault-type'),
      error: document.getElementById('err-fault-type'),
      validate: (val) => (val.trim() ? '' : 'Select the steel repair job you need on the ebb.'),
    },
    {
      input: document.getElementById('tide-date'),
      error: document.getElementById('err-tide-date'),
      validate: (val) => (val.trim() ? '' : 'Pick your target spring-tide date.'),
    },
    {
      input: document.getElementById('fault-notes'),
      error: document.getElementById('err-fault-notes'),
      validate: (val) =>
        val.trim().length >= 12 ? '' : 'Add a short note on steel thickness, ramp access, or photo reference.',
    },
  ];

  const clearFieldError = ({ input, error }) => {
    if (input) input.removeAttribute('aria-invalid');
    if (error) error.textContent = '';
  };

  for (const field of fields) {
    if (!field.input) continue;
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        const msg = field.validate(field.input.value);
        if (!msg) clearFieldError(field);
      }
    });
  }

  form.addEventListener('reset', () => {
    for (const field of fields) clearFieldError(field);
    feedback.hidden = true;
    feedback.textContent = '';
    feedback.className = 'form-feedback';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    let errorCount = 0;

    for (const field of fields) {
      if (!field.input) continue;
      const msg = field.validate(field.input.value);
      if (msg) {
        errorCount++;
        field.input.setAttribute('aria-invalid', 'true');
        if (field.error) field.error.textContent = msg;
        if (!firstInvalid) firstInvalid = field.input;
      } else {
        clearFieldError(field);
      }
    }

    if (errorCount > 0) {
      feedback.hidden = false;
      feedback.className = 'form-feedback form-feedback--error';
      feedback.innerHTML = `<p><strong>Check ${errorCount} highlighted field${errorCount === 1 ? '' : 's'} above</strong> so our Lossiemouth shed can match your harbour tide curve.</p>`;
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const harbour = document.getElementById('harbour-name').value.trim();
    const fault = document.getElementById('fault-type').value.trim();
    const dateVal = document.getElementById('tide-date').value.trim();
    const stampCode = `MTW-${dateVal.replace(/-/g, '').slice(2)}-${String(Math.floor(100 + Math.random() * 899))}`;

    feedback.hidden = false;
    feedback.className = 'form-feedback form-feedback--success';
    feedback.innerHTML = `
      <h3>Callout Ticket Stamped</h3>
      <span class="receipt-id tabular">${stampCode}</span>
      <p>Logged for <strong>${harbour.replace(/</g, '&lt;')}</strong> — ${fault.replace(/</g, '&lt;')} targeting <strong>${dateVal.replace(/</g, '&lt;')}</strong>. Lossiemouth East Quay will confirm your exact ebb start time and pre-cut kit allocation within two hours (or hail us on VHF Ch 14).</p>
    `;
  });
}

initScrollReveal();
initMagneticElements();
initStickyRail();
initMobileDrawer();
initKitFilters();
initPortFilters();
initBookingForm();
