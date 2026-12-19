import './style.css';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktopQuery = window.matchMedia('(min-width: 960px)');
const hoverFineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

const prefersReducedMotion = () => reducedMotionQuery.matches;

function syncMotionClass() {
  if (prefersReducedMotion()) {
    document.documentElement.classList.remove('js-motion');
  } else {
    document.documentElement.classList.add('js-motion');
  }
}

syncMotionClass();
reducedMotionQuery.addEventListener('change', () => {
  syncMotionClass();
  pauseHoverVideo();
});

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
      el.style.setProperty('--reveal-delay', `${Math.min(idx * 45, 225)}ms`);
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
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  nodes.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   2. Master Bay Register — expandable ledger rows (index / ledger signature)
   -------------------------------------------------------------------------- */
function setLedgerRow(trigger, expand) {
  const item = trigger.closest('.ledger-item');
  const panelId = trigger.getAttribute('aria-controls');
  const panel = panelId ? document.getElementById(panelId) : null;
  if (!item || !panel) return;

  trigger.setAttribute('aria-expanded', String(expand));
  item.classList.toggle('is-open', expand);

  if (expand) {
    panel.hidden = false;
    if (prefersReducedMotion()) {
      panel.classList.add('is-expanded');
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (trigger.getAttribute('aria-expanded') === 'true') {
            panel.classList.add('is-expanded');
          }
        });
      });
    }
  } else {
    panel.classList.remove('is-expanded');
    if (prefersReducedMotion()) {
      panel.hidden = true;
    } else {
      const onEnd = (ev) => {
        if (ev.target !== panel || ev.propertyName !== 'grid-template-rows') return;
        panel.removeEventListener('transitionend', onEnd);
        if (trigger.getAttribute('aria-expanded') === 'false') {
          panel.hidden = true;
        }
      };
      panel.addEventListener('transitionend', onEnd);
      window.setTimeout(() => {
        if (trigger.getAttribute('aria-expanded') === 'false') {
          panel.hidden = true;
        }
      }, 340);
    }
  }
}

function initLedger() {
  const triggers = [...document.querySelectorAll('.ledger-trigger')];
  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      setLedgerRow(trigger, !isOpen);
    });
  });

  // External triggers such as "Inspect acoustic notes" open & focus a ledger row
  document.querySelectorAll('[data-open-ledger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ref = btn.getAttribute('data-open-ledger');
      const item = document.querySelector(`.ledger-item[data-ref="${ref}"]`);
      const trigger = item?.querySelector('.ledger-trigger');
      if (!item || !trigger) return;
      setLedgerRow(trigger, true);
      item.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      window.setTimeout(() => trigger.focus({ preventScroll: true }), 260);
    });
  });
}

/* --------------------------------------------------------------------------
   3. Sticky Section Pinning with Cross-Fade (#session signature effect)
   -------------------------------------------------------------------------- */
function initSessionStage() {
  const track = document.getElementById('session-track');
  const tabs = [...document.querySelectorAll('.phase-tab')];
  const panels = [...document.querySelectorAll('.session-panel')];
  const rulerFill = document.getElementById('session-ruler-fill');
  if (!track || !tabs.length || !panels.length) return;

  let activeIndex = 0;
  let rafId = 0;

  function applyPhase(index) {
    const clamped = Math.max(0, Math.min(panels.length - 1, index));
    activeIndex = clamped;
    tabs.forEach((tab, i) => {
      const active = i === clamped;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    panels.forEach((panel, i) => {
      const active = i === clamped;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-hidden', desktopQuery.matches && !prefersReducedMotion() ? String(!active) : 'false');
    });
  }

  function updateFromScroll() {
    rafId = 0;
    if (!desktopQuery.matches || prefersReducedMotion()) {
      panels.forEach((p) => p.setAttribute('aria-hidden', 'false'));
      return;
    }
    const rect = track.getBoundingClientRect();
    const headerH = document.getElementById('site-header')?.offsetHeight ?? 72;
    const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - headerH));
    const progress = Math.max(0, Math.min(1, (headerH - rect.top) / scrollable));

    if (rulerFill) {
      const minScale = 1 / panels.length;
      rulerFill.style.transform = `scaleX(${(minScale + progress * (1 - minScale)).toFixed(4)})`;
    }

    const nextIndex = Math.min(panels.length - 1, Math.floor(progress * panels.length));
    if (nextIndex !== activeIndex) {
      applyPhase(nextIndex);
    }
  }

  function scheduleUpdate() {
    if (rafId) return;
    rafId = requestAnimationFrame(updateFromScroll);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.getAttribute('data-phase'));
      applyPhase(idx);
      if (desktopQuery.matches && !prefersReducedMotion()) {
        const headerH = document.getElementById('site-header')?.offsetHeight ?? 72;
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - headerH));
        const targetY = trackTop - headerH + (idx / Math.max(1, panels.length - 1)) * scrollable * 0.96;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
  });

  applyPhase(0);
  updateFromScroll();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  desktopQuery.addEventListener('change', scheduleUpdate);
  reducedMotionQuery.addEventListener('change', scheduleUpdate);
}

/* --------------------------------------------------------------------------
   4. Hover-Reveal Video Slot Controller (activates when <video> is present)
   -------------------------------------------------------------------------- */
function pauseHoverVideo() {
  const stage = document.getElementById('hover-reveal-stage');
  const video = stage?.querySelector('video');
  if (stage) stage.classList.remove('is-playing');
  if (video && !video.paused) {
    video.pause();
  }
}

function initHoverRevealSlot() {
  const stage = document.getElementById('hover-reveal-stage');
  if (!stage) return;
  const video = stage.querySelector('video');
  if (!video) return;

  const start = () => {
    if (prefersReducedMotion()) return;
    stage.classList.add('is-playing');
    video.play().catch(() => {});
  };

  stage.addEventListener('mouseenter', () => {
    if (hoverFineQuery.matches) start();
  });
  stage.addEventListener('mouseleave', pauseHoverVideo);
  stage.addEventListener('focus', () => {
    if (stage.matches(':focus-visible') || hoverFineQuery.matches) start();
  });
  stage.addEventListener('blur', pauseHoverVideo);
}

/* --------------------------------------------------------------------------
   5. Mobile Navigation Drawer (focus trap, Escape dismiss, scroll lock)
   -------------------------------------------------------------------------- */
function getFocusable(container) {
  return [
    ...container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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

  desktopQuery.addEventListener('change', (ev) => {
    if (ev.matches) closeDrawer(false);
  });
}

/* --------------------------------------------------------------------------
   6. Floor Plan Native Dialog
   -------------------------------------------------------------------------- */
function initFloorPlanDialog() {
  const openBtn = document.getElementById('open-floorplan');
  const dialog = document.getElementById('floorplan-dialog');
  const closeBtn = document.getElementById('close-floorplan');
  if (!openBtn || !dialog || !closeBtn) return;

  openBtn.addEventListener('click', () => {
    document.body.classList.add('scroll-locked');
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    closeBtn.focus();
  });

  function closeDialog() {
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    document.body.classList.remove('scroll-locked');
    openBtn.focus();
  }

  closeBtn.addEventListener('click', closeDialog);
  dialog.addEventListener('cancel', () => {
    document.body.classList.remove('scroll-locked');
    openBtn.focus();
  });
  dialog.addEventListener('click', (ev) => {
    if (ev.target === dialog) closeDialog();
  });
}

/* --------------------------------------------------------------------------
   7. Tariff Pre-select & Booking Desk Form
   -------------------------------------------------------------------------- */
function initBooking() {
  const form = document.getElementById('booking-form');
  const status = document.getElementById('booking-status');
  const passSelect = document.getElementById('booking-pass');
  if (!form || !status || !passSelect) return;

  document.querySelectorAll('[data-select-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-select-pass');
      if (val) passSelect.value = val;
      const bookSection = document.getElementById('book');
      bookSection?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      window.setTimeout(() => document.getElementById('booking-name')?.focus({ preventScroll: true }), 260);
    });
  });

  const fields = [
    {
      el: document.getElementById('booking-name'),
      err: document.getElementById('err-name'),
      check: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name so the caretaker knows who to address.'),
    },
    {
      el: document.getElementById('booking-email'),
      err: document.getElementById('err-email'),
      check: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address for your PIN.'),
    },
    {
      el: document.getElementById('booking-window'),
      err: document.getElementById('err-window'),
      check: (v) => (v ? '' : 'Please choose a preferred daily window.'),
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
    const win = fields[2].el.value;
    const passLabel = passSelect.options[passSelect.selectedIndex]?.text ?? 'Solo slot';
    const ref = `M900-${Math.floor(1000 + Math.random() * 9000)}`;
    status.textContent = `Request logged (${ref}) for ${name}: ${passLabel}, ${win}. The caretaker desk confirms exact start times and entry PINs inside two hours via desk@m-900.example (demonstration form — no message was transmitted).`;
    form.reset();
    fields.forEach((f) => {
      if (f.err) f.err.textContent = '';
      if (f.el) f.el.removeAttribute('aria-invalid');
    });
  });
}

initScrollReveals();
initLedger();
initSessionStage();
initHoverRevealSlot();
initMobileDrawer();
initFloorPlanDialog();
initBooking();
