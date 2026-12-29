import './style.css';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/* --------------------------------------------------------------------------
   1. Staggered Scroll-Reveal System (IntersectionObserver, fires once)
   -------------------------------------------------------------------------- */
function initScrollReveals() {
  if (reducedMotionQuery.matches || typeof IntersectionObserver === 'undefined') {
    document.querySelectorAll('.reveal, #elevation-board').forEach((el) => {
      el.classList.add('is-visible');
    });
    return;
  }

  document.documentElement.classList.add('js-ready');

  // Assign crisp 60ms stagger to sibling reveal items inside lists/grids
  const staggerContainers = document.querySelectorAll(
    '.fleet-list, .transit-steps, .proof-log-list, .faq-list, .cargo-plate-grid, .doctrine-body'
  );
  staggerContainers.forEach((container) => {
    const items = container.querySelectorAll(':scope > .reveal');
    items.forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 60}ms`);
    });
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );

  document.querySelectorAll('.reveal, #elevation-board').forEach((el) => {
    observer.observe(el);
  });

  // Immediately reveal any section/block entered via keyboard Tab navigation
  document.addEventListener('focusin', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const revealBox = target.closest('.reveal');
    if (revealBox) revealBox.classList.add('is-visible');
    const section = target.closest('section');
    if (section) {
      section.querySelectorAll('.reveal, #elevation-board').forEach((el) => {
        el.classList.add('is-visible');
      });
    }
  });
}

/* --------------------------------------------------------------------------
   2. Signature Effect: Scroll-Velocity Marquee Skew
      Bands run continuously and skew + change speed in proportion to scroll
      velocity and direction, settling cleanly when scrolling stops.
   -------------------------------------------------------------------------- */
function initKineticTickers() {
  const bands = Array.from(document.querySelectorAll('[data-ticker]')).map((band) => ({
    band,
    track: band.querySelector('.ticker-track'),
    groups: Array.from(band.querySelectorAll('.ticker-group')),
    dir: Number(band.dataset.direction || 1),
  }));

  if (!bands.length || reducedMotionQuery.matches) return;

  let lastScrollY = window.scrollY;
  let velocity = 0;
  let currentSkew = 0;
  let rafId = null;

  function step() {
    const nowY = window.scrollY;
    const delta = nowY - lastScrollY;
    lastScrollY = nowY;

    // Accumulate clamped scroll velocity and decay smoothly toward 0
    velocity = velocity * 0.84 + delta * 0.35;
    if (Math.abs(velocity) < 0.04) velocity = 0;

    const targetSkew = Math.max(-7.5, Math.min(7.5, velocity * 0.42));
    currentSkew += (targetSkew - currentSkew) * 0.22;
    const speedBoost = Math.min(3.5, Math.abs(velocity) * 0.08);

    bands.forEach((item) => {
      const bandSkew = `${(currentSkew * item.dir).toFixed(2)}deg`;
      item.groups.forEach((g) => g.style.setProperty('--ticker-skew', bandSkew));
      if (item.track && typeof item.track.getAnimations === 'function') {
        const anim = item.track.getAnimations()[0];
        if (anim) {
          anim.playbackRate = Number((1 + speedBoost).toFixed(2));
        }
      }
    });

    if (Math.abs(velocity) > 0.04 || Math.abs(currentSkew) > 0.04) {
      rafId = window.requestAnimationFrame(step);
    } else {
      bands.forEach((item) => {
        item.groups.forEach((g) => g.style.setProperty('--ticker-skew', '0deg'));
        if (item.track && typeof item.track.getAnimations === 'function') {
          const anim = item.track.getAnimations()[0];
          if (anim) anim.playbackRate = 1;
        }
      });
      rafId = null;
    }
  }

  function onScroll() {
    if (reducedMotionQuery.matches) return;
    if (!rafId) {
      rafId = window.requestAnimationFrame(step);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  reducedMotionQuery.addEventListener('change', (e) => {
    if (e.matches && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      bands.forEach((item) => {
        item.groups.forEach((g) => g.style.setProperty('--ticker-skew', '0deg'));
        if (item.track && typeof item.track.getAnimations === 'function') {
          const anim = item.track.getAnimations()[0];
          if (anim) anim.playbackRate = 1;
        }
      });
    }
  });
}

/* --------------------------------------------------------------------------
   3. Accessible Mobile Navigation Drawer (Focus Trap + Escape + Scroll Lock)
   -------------------------------------------------------------------------- */
function initMobileDrawer() {
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const closeBtn = document.getElementById('drawer-close');
  if (!toggle || !drawer || !closeBtn) return;

  const focusableSelector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function getFocusables() {
    return Array.from(drawer.querySelectorAll(focusableSelector));
  }

  function openDrawer() {
    drawer.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    closeBtn.focus();
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (drawer.hidden) return;
    drawer.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    if (restoreFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => {
    if (drawer.hidden) openDrawer();
    else closeDrawer();
  });

  closeBtn.addEventListener('click', () => closeDrawer());

  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) closeDrawer();
  });

  drawer.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => closeDrawer({ restoreFocus: false }));
  });

  document.addEventListener('keydown', (event) => {
    if (drawer.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key === 'Tab') {
      const items = getFocusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/* --------------------------------------------------------------------------
   4. Footer Ambient Video Lifecycle (Plays in view, pauses off-screen/reduced)
   -------------------------------------------------------------------------- */
function initFooterAmbientVideo() {
  const video = document.querySelector('.footer-ambient-video');
  const footer = document.getElementById('footer');
  if (!video || !footer) return;

  if (reducedMotionQuery.matches) {
    video.pause();
    return;
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const vidObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !reducedMotionQuery.matches) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.05 }
    );
    vidObserver.observe(footer);
  }

  reducedMotionQuery.addEventListener('change', (e) => {
    if (e.matches) video.pause();
  });
}

/* --------------------------------------------------------------------------
   5. Booking & Berth Dispatch Form Validation + Inline Receipt
   -------------------------------------------------------------------------- */
function initDispatchForm() {
  const form = document.getElementById('dispatch-form');
  const errorSummary = document.getElementById('form-error-summary');
  const receipt = document.getElementById('dispatch-receipt');
  const receiptRef = document.getElementById('receipt-ref');
  const receiptSummary = document.getElementById('receipt-summary');
  const resetBtn = document.getElementById('receipt-reset');
  if (!form || !errorSummary || !receipt || !receiptRef || !receiptSummary || !resetBtn) return;

  // Set default minimum laycan to today
  const laycanInput = document.getElementById('laycan');
  if (laycanInput) {
    const todayIso = new Date().toISOString().slice(0, 10);
    laycanInput.min = todayIso;
  }

  const fields = [
    {
      id: 'company',
      errId: 'company-err',
      validate: (v) => (v.trim().length >= 2 ? '' : 'Enter the shipper or forwarder company name.'),
    },
    {
      id: 'email',
      errId: 'email-err',
      validate: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid operational email address.',
    },
    {
      id: 'berth',
      errId: 'berth-err',
      validate: (v) => (v ? '' : 'Select a departure quay.'),
    },
    {
      id: 'cargo-class',
      errId: 'cargo-class-err',
      validate: (v) => (v ? '' : 'Select a cargo tariff tier.'),
    },
    {
      id: 'tonnage',
      errId: 'tonnage-err',
      validate: (v) => {
        const n = Number(v);
        if (!v || Number.isNaN(n)) return 'Enter estimated cargo tonnage in metric tonnes.';
        if (n < 10 || n > 4200) return 'Tonnage must sit between 10 t and 4,200 t per sailing.';
        return '';
      },
    },
    {
      id: 'laycan',
      errId: 'laycan-err',
      validate: (v) => (v ? '' : 'Select the earliest acceptable laycan date.'),
    },
  ];

  function validateField(cfg) {
    const input = document.getElementById(cfg.id);
    const errEl = document.getElementById(cfg.errId);
    if (!input || !errEl) return true;
    const msg = cfg.validate(input.value);
    errEl.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  fields.forEach((cfg) => {
    const input = document.getElementById(cfg.id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(cfg));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validateField(cfg);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;
    let invalidCount = 0;

    fields.forEach((cfg) => {
      const ok = validateField(cfg);
      if (!ok) {
        invalidCount += 1;
        if (!firstInvalid) firstInvalid = document.getElementById(cfg.id);
      }
    });

    if (invalidCount > 0) {
      errorSummary.hidden = false;
      errorSummary.textContent = `Clearance blocked: ${invalidCount} required field${invalidCount > 1 ? 's' : ''} need correction before berth logging.`;
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    errorSummary.hidden = true;
    errorSummary.textContent = '';

    const data = new FormData(form);
    const codeNum = String(Math.floor(100 + Math.random() * 900));
    const codeChar = 'KLVNG'[Math.floor(Math.random() * 5)];
    receiptRef.textContent = `REF B14-2612-${codeNum}${codeChar}`;

    const rows = [
      ['Shipper', String(data.get('company') || '').trim()],
      ['Departure Quay', String(data.get('berth') || '')],
      ['Cargo Tier', String(data.get('cargoClass') || '')],
      ['Tonnage', `${String(data.get('tonnage') || '')} t`],
      ['Earliest Laycan', String(data.get('laycan') || '')],
      ['Confirmation Email', String(data.get('email') || '').trim()],
    ];

    receiptSummary.replaceChildren(
      ...rows.map(([label, val]) => {
        const wrapper = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = val;
        wrapper.append(dt, dd);
        return wrapper;
      })
    );

    form.hidden = true;
    receipt.hidden = false;
    receipt.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth', block: 'nearest' });
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    fields.forEach((cfg) => {
      const input = document.getElementById(cfg.id);
      const errEl = document.getElementById(cfg.errId);
      if (input) input.setAttribute('aria-invalid', 'false');
      if (errEl) errEl.textContent = '';
    });
    receipt.hidden = true;
    form.hidden = false;
    const companyInput = document.getElementById('company');
    if (companyInput) companyInput.focus();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveals();
  initKineticTickers();
  initMobileDrawer();
  initFooterAmbientVideo();
  initDispatchForm();
});
