import './style.css';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => reducedMotionQuery.matches;

if (!prefersReducedMotion()) {
  document.documentElement.classList.add('js-motion');
}

// 1. Calm single-reveal IntersectionObserver (ultra-minimal full-bleed motion budget)
function initScrollReveals() {
  const revealNodes = [...document.querySelectorAll('[data-reveal]')];
  if (!revealNodes.length) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );

  revealNodes.forEach((node) => observer.observe(node));

  // Ensure keyboard Tab navigation into any unrevealed section exposes it immediately
  document.addEventListener('focusin', (event) => {
    const revealParent = event.target?.closest?.('[data-reveal]');
    if (revealParent) {
      revealParent.classList.add('is-revealed');
      observer.unobserve(revealParent);
    }
  });
}

// 2. Signature Effect: Animated SVG Line-Draw (stroke-dasharray / stroke-dashoffset on intersection)
function initBlueprintLineDraw() {
  const svg = document.querySelector('.core-blueprint-svg');
  if (!svg) return;

  const paths = [...svg.querySelectorAll('[data-draw-path]')];
  if (!paths.length) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    paths.forEach((el) => {
      el.style.strokeDashoffset = '0';
    });
    return;
  }

  paths.forEach((el, index) => {
    let length = 320;
    try {
      if (typeof el.getTotalLength === 'function') {
        length = Math.ceil(el.getTotalLength());
      }
    } catch {
      length = 320;
    }
    el.dataset.pathLength = String(length);
    el.style.strokeDasharray = `${length}`;
    el.style.strokeDashoffset = `${length}`;
    el.style.transitionDelay = `${Math.min(index * 45, 360)}ms`;
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        paths.forEach((el) => {
          el.style.strokeDashoffset = '0';
        });
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );

  observer.observe(svg);
}

// 3. Hero Background Video controller (when peat-and-pollen-hero-background.webm is wired in)
function initHeroVideo() {
  const video = document.querySelector('.hero__video');
  if (!video) return;

  if (prefersReducedMotion()) {
    video.pause();
    return;
  }

  const showWhenReady = () => {
    video.classList.add('is-playing');
    video.play().catch(() => {});
  };

  if (video.readyState >= 2) {
    showWhenReady();
  } else {
    video.addEventListener('canplay', showWhenReady, { once: true });
  }

  if ('IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (prefersReducedMotion()) {
            video.pause();
            return;
          }
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.05 }
    );
    heroObserver.observe(video);
  }
}

// 4. Accessible Mobile Navigation Drawer (scroll-lock, Escape to close, focus return)
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('is-scroll-locked', open);
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (nav.classList.contains('is-open')) setOpen(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

// 5. Accessible Cold-Chain Spec Dialog (focus-trapped, Escape-dismissible, focus returns to trigger)
function initSpecModal() {
  const openBtn = document.getElementById('open-spec-modal');
  const modal = document.getElementById('spec-modal');
  if (!openBtn || !modal) return;

  const panel = modal.querySelector('.spec-modal__panel');
  const closeTriggers = [...modal.querySelectorAll('[data-close-modal]')];
  let lastFocused = null;

  const getFocusable = () =>
    [...panel.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')];

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('is-scroll-locked');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  const openModal = () => {
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('is-scroll-locked');
    const focusables = getFocusable();
    (focusables[0] || panel).focus();
  };

  openBtn.addEventListener('click', openModal);
  closeTriggers.forEach((el) => el.addEventListener('click', closeModal));

  modal.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = getFocusable();
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

// 6. Tier pre-selection + Loan Request Form validation & inline receipt
function initLoanForm() {
  const tierButtons = [...document.querySelectorAll('.tier-select-btn')];
  const kitSelect = document.getElementById('kit-tier');
  const form = document.getElementById('loan-request-form');
  const statusEl = document.getElementById('form-status');

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tierVal = btn.getAttribute('data-tier');
      if (kitSelect && tierVal) {
        kitSelect.value = tierVal;
      }
      const target = document.getElementById('tray-form');
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
      if (kitSelect) kitSelect.focus({ preventScroll: true });
    });
  });

  if (!form || !statusEl) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const institution = form.elements.institution.value.trim();
    const moduleCode = form.elements.moduleCode.value.trim();
    const kitTier = form.elements.kitTier.value;
    const termWindow = form.elements.termWindow.value;
    const email = form.elements.email.value.trim();

    if (!institution || !moduleCode || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      statusEl.hidden = false;
      statusEl.classList.add('form-status--error');
      statusEl.textContent =
        'Dispatch log incomplete: please enter your institution, module code, and a valid academic email address.';
      return;
    }

    const codePrefix = kitTier.slice(0, 4).replace(/\s+/g, '');
    const serial = String((institution.length * 37 + moduleCode.length * 13) % 899 + 100);
    const ref = `PP-2026-${codePrefix}-${serial}`;

    statusEl.hidden = false;
    statusEl.classList.remove('form-status--error');
    statusEl.textContent = `DISPATCH LOGGED [${ref}] — ${kitTier} queued for ${institution} (${moduleCode}, ${termWindow}). Cold Store 3 in Middleton-in-Teesdale will email +2.0 °C courier scheduling to ${email} within one working day.`;
    form.reset();
    kitSelect.value = kitTier;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveals();
  initBlueprintLineDraw();
  initHeroVideo();
  initMobileNav();
  initSpecModal();
  initLoanForm();
});
