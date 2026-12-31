import './style.css';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPointerFine = window.matchMedia('(pointer: fine)').matches;

/* --------------------------------------------------------------------------
   1. Hero settle + video viewport pause/play (ready for layered video)
   -------------------------------------------------------------------------- */
function initHeroMedia() {
  const heroSection = document.getElementById('top');
  const heroMedia = document.getElementById('hero-media');
  if (heroMedia && !prefersReducedMotion) {
    window.requestAnimationFrame(() => {
      heroMedia.classList.add('is-settled');
    });
  }

  const heroVideo = heroSection?.querySelector('video');
  if (!heroVideo) return;

  if (prefersReducedMotion) {
    heroVideo.pause();
    return;
  }

  const videoObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          heroVideo.play().catch(() => {});
        } else {
          heroVideo.pause();
        }
      }
    },
    { threshold: 0.1 }
  );
  videoObserver.observe(heroSection);
}

/* --------------------------------------------------------------------------
   2. Scroll-Reveal System (IntersectionObserver — staggered, fires once)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealNodes = [...document.querySelectorAll('.reveal')];
  if (!revealNodes.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-revealed'));
    return;
  }

  document.documentElement.classList.add('js-ready');

  const observer = new IntersectionObserver(
    (entries, obs) => {
      let batchIndex = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.style.setProperty('--reveal-delay', `${Math.min(batchIndex * 75, 225)}ms`);
        el.classList.add('is-revealed');
        obs.unobserve(el);
        batchIndex += 1;
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );

  revealNodes.forEach((node) => observer.observe(node));

  document.addEventListener('focusin', (event) => {
    const ancestor = event.target?.closest?.('.reveal');
    if (ancestor && !ancestor.classList.contains('is-revealed')) {
      ancestor.style.setProperty('--reveal-delay', '0ms');
      ancestor.classList.add('is-revealed');
      observer.unobserve(ancestor);
    }
  });
}

/* --------------------------------------------------------------------------
   3. Layout Family Signature Motion: split-screen scroll cross-fade (3 states)
   -------------------------------------------------------------------------- */
function initSplitScreenScroll() {
  const stage = document.getElementById('split-stage');
  if (!stage) return;

  const plates = [...stage.querySelectorAll('.split-plate')];
  const blocks = [...stage.querySelectorAll('.split-block')];
  if (plates.length < 3 || blocks.length < 3) return;

  let activeStep = 0;

  const setActiveStep = (stepIndex) => {
    if (stepIndex === activeStep) return;
    activeStep = stepIndex;
    plates.forEach((plate, idx) => {
      plate.classList.toggle('is-active', idx === stepIndex);
    });
    blocks.forEach((block, idx) => {
      block.classList.toggle('is-active', idx === stepIndex);
    });
  };

  if (!('IntersectionObserver' in window)) return;

  const stepObserver = new IntersectionObserver(
    (entries) => {
      let bestEntry = null;
      for (const entry of entries) {
        if (entry.isIntersecting) {
          if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
            bestEntry = entry;
          }
        }
      }
      if (bestEntry) {
        const idx = Number(bestEntry.target.getAttribute('data-step'));
        if (Number.isInteger(idx)) setActiveStep(idx);
      }
    },
    {
      threshold: [0.25, 0.5, 0.75],
      rootMargin: '-28% 0px -28% 0px',
    }
  );

  blocks.forEach((block) => stepObserver.observe(block));
}

/* --------------------------------------------------------------------------
   4. Signature Effect: CSS 3D card tilt (pointer-fine only, flat sheen)
   -------------------------------------------------------------------------- */
function initCardTilt() {
  if (prefersReducedMotion || !isPointerFine) return;

  const cards = [...document.querySelectorAll('[data-tilt]')];
  const maxTilt = 6;

  for (const card of cards) {
    const sheen = card.querySelector('.tilt-sheen');
    let frameId = null;

    const handleMove = (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - py) * (maxTilt * 2);

      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
        if (sheen) {
          const maxX = Math.max(0, rect.width - sheen.offsetWidth);
          const maxY = Math.max(0, rect.height - sheen.offsetHeight);
          const sx = Math.max(0, Math.min(maxX, px * maxX));
          const sy = Math.max(0, Math.min(maxY, py * maxY));
          sheen.style.opacity = '1';
          sheen.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        }
      });
    };

    const handleLeave = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
      if (sheen) {
        sheen.style.opacity = '0';
        sheen.style.transform = 'translate3d(0, 0, 0)';
      }
    };

    card.addEventListener('pointermove', handleMove);
    card.addEventListener('pointerleave', handleLeave);
  }
}

/* --------------------------------------------------------------------------
   5. Accessible Mobile Drawer (focus trap, Escape close, scroll lock)
   -------------------------------------------------------------------------- */
function initMobileDrawer() {
  const toggleBtn = document.getElementById('nav-toggle');
  const closeBtn = document.getElementById('drawer-close');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('drawer-backdrop');

  if (!toggleBtn || !closeBtn || !drawer || !backdrop) return;

  const getFocusable = () =>
    [...drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];

  let isOpen = false;

  const openDrawer = () => {
    isOpen = true;
    drawer.hidden = false;
    backdrop.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    closeBtn.focus();
  };

  const closeDrawer = (restoreFocus = true) => {
    if (!isOpen) return;
    isOpen = false;
    drawer.hidden = true;
    backdrop.hidden = true;
    drawer.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    if (restoreFocus) toggleBtn.focus();
  };

  toggleBtn.addEventListener('click', () => {
    if (isOpen) closeDrawer();
    else openDrawer();
  });

  closeBtn.addEventListener('click', () => closeDrawer(true));
  backdrop.addEventListener('click', () => closeDrawer(true));

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeDrawer(false));
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer(true);
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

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
   6. Archive Card Selection -> Pre-fill Enquiry Form + Client Confirmation
   -------------------------------------------------------------------------- */
function initEnquiryFlow() {
  const form = document.getElementById('enquiry-form');
  const statusEl = document.getElementById('form-status');
  const pieceSelect = document.getElementById('piece-type');
  const heightInput = document.getElementById('target-height');

  const defaultHeights = {
    'Gallery Pier': 2400,
    'Atrium Bench': 3800,
    'Acoustic Column': 3200,
  };

  document.querySelectorAll('[data-select-piece]').forEach((button) => {
    button.addEventListener('click', () => {
      const piece = button.getAttribute('data-select-piece');
      if (pieceSelect && piece) {
        pieceSelect.value = piece;
      }
      if (heightInput && piece && defaultHeights[piece]) {
        heightInput.value = String(defaultHeights[piece]);
      }
      const enquiry = document.getElementById('enquiry');
      if (enquiry) {
        enquiry.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      pieceSelect?.focus({ preventScroll: true });
    });
  });

  if (!form || !statusEl) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const institution = form.elements.namedItem('institution');
    const email = form.elements.namedItem('email');
    const pieceType = form.elements.namedItem('pieceType');
    const targetHeight = form.elements.namedItem('targetHeight');
    const postcode = form.elements.namedItem('postcode');

    if (!form.checkValidity()) {
      statusEl.hidden = false;
      statusEl.classList.add('is-error');
      statusEl.textContent = 'Complete institution, contact email, target dimension (600–3800 mm), and delivery postcode before submitting.';
      window.requestAnimationFrame(() => statusEl.classList.add('is-visible'));
      const firstInvalid = form.querySelector(':invalid');
      firstInvalid?.focus();
      return;
    }

    const seed = `${institution.value.trim()}${postcode.value.trim()}${targetHeight.value}`;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const refCode = `PY-2026-${String(Math.abs(hash) % 9000 + 1000)}`;

    statusEl.hidden = false;
    statusEl.classList.remove('is-error');
    statusEl.textContent = `Reference ${refCode} logged for ${institution.value.trim()} (${pieceType.value}, ${targetHeight.value} mm, delivery to ${postcode.value.trim().toUpperCase()}). CAD elevations, bearing schedules, and fired sample tiles dispatch to ${email.value.trim()} within three working days.`;
    window.requestAnimationFrame(() => statusEl.classList.add('is-visible'));
    form.reset();
  });
}

initHeroMedia();
initScrollReveal();
initSplitScreenScroll();
initCardTilt();
initMobileDrawer();
initEnquiryFlow();
