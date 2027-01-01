import './style.css';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Mobile Navigation Drawer ---------- */
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    const next = !isOpen;
    navToggle.setAttribute('aria-expanded', String(next));
    siteNav.setAttribute('data-open', String(next));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && siteNav.getAttribute('data-open') === 'true') {
      navToggle.setAttribute('aria-expanded', 'false');
      siteNav.setAttribute('data-open', 'false');
      navToggle.focus();
    }
  });
}

/* ---------- Animated SVG Line-Draw (Signature Effect) ---------- */
function prepareSvgDraw(svg) {
  const paths = svg.querySelectorAll('.bp-draw');
  paths.forEach((path) => {
    if (path.dataset.bpReady === 'true') return;
    let length = 320;
    try {
      if (typeof path.getTotalLength === 'function') {
        length = Math.ceil(path.getTotalLength());
      }
    } catch {
      length = 320;
    }
    path.style.strokeDasharray = String(length);
    path.style.strokeDashoffset = reducedMotion ? '0' : String(length);
    path.dataset.bpLen = String(length);
    path.dataset.bpReady = 'true';
  });
}

function triggerSvgDraw(container) {
  if (!container) return;
  container.querySelectorAll('.blueprint-svg').forEach((svg) => {
    prepareSvgDraw(svg);
    if (svg.dataset.bpDrawn === 'true') return;
    svg.dataset.bpDrawn = 'true';
    const paths = svg.querySelectorAll('.bp-draw');
    paths.forEach((path, idx) => {
      if (reducedMotion) {
        path.style.strokeDashoffset = '0';
        return;
      }
      window.setTimeout(() => {
        path.style.strokeDashoffset = '0';
      }, idx * 75);
    });
  });
}

document.querySelectorAll('.blueprint-svg').forEach(prepareSvgDraw);

/* ---------- Accordion / Expandable Slab Stack ---------- */
const slabItems = document.querySelectorAll('.slab-item');

function setSlabState(item, open) {
  const trigger = item.querySelector('.slab-trigger');
  const panel = item.querySelector('.slab-panel');
  if (!trigger || !panel) return;
  trigger.setAttribute('aria-expanded', String(open));
  panel.setAttribute('data-open', String(open));
  if (open) {
    panel.removeAttribute('inert');
    panel.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => triggerSvgDraw(panel));
  } else {
    panel.setAttribute('inert', '');
    panel.setAttribute('aria-hidden', 'true');
  }
}

slabItems.forEach((item) => {
  const trigger = item.querySelector('.slab-trigger');
  const panel = item.querySelector('.slab-panel');
  if (!trigger || !panel) return;
  const initiallyOpen = trigger.getAttribute('aria-expanded') === 'true';
  setSlabState(item, initiallyOpen);

  trigger.addEventListener('click', () => {
    const isOpen = trigger.getAttribute('aria-expanded') === 'true';
    setSlabState(item, !isOpen);
  });
});

// Deep-link hash support (opens matching slab automatically)
function openHashSlab() {
  const id = window.location.hash.replace(/^#/, '');
  if (!id) return;
  const target = document.getElementById(id);
  if (target && target.classList.contains('slab-item')) {
    setSlabState(target, true);
  }
}
window.addEventListener('hashchange', openHashSlab);
openHashSlab();

/* ---------- IntersectionObserver Scroll Reveals + Wipe + SVG Draw ---------- */
const revealEls = document.querySelectorAll('.reveal, .transition-band');
if (!reducedMotion && 'IntersectionObserver' in window) {
  document.querySelectorAll('.transition-band').forEach((band) => {
    band.classList.add('is-wipe-armed');
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');
        triggerSvgDraw(el);
        obs.unobserve(el);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -4% 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));

  document.querySelectorAll('.slab-item').forEach((item) => {
    const panel = item.querySelector('.slab-panel');
    if (panel && panel.getAttribute('data-open') === 'true') {
      observer.observe(panel);
    }
  });
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
  document.querySelectorAll('.slab-panel[data-open="true"]').forEach(triggerSvgDraw);
}

/* ---------- Modal Feature Overlay (Video 1 slot — keyboard & focus trap) ---------- */
const modalOpenBtn = document.querySelector('[data-modal-open]');
const modalBackdrop = document.querySelector('[data-modal-backdrop]');

if (modalOpenBtn && modalBackdrop) {
  const modalCloseBtn = modalBackdrop.querySelector('[data-modal-close]');
  const focusSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let previousFocus = null;

  function openModal() {
    previousFocus = document.activeElement;
    modalBackdrop.hidden = false;
    document.body.classList.add('modal-open');
    const vid = modalBackdrop.querySelector('video');
    if (vid && !reducedMotion) {
      vid.play().catch(() => {});
    }
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeModal() {
    const vid = modalBackdrop.querySelector('video');
    if (vid) vid.pause();
    modalBackdrop.hidden = true;
    document.body.classList.remove('modal-open');
    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    } else {
      modalOpenBtn.focus();
    }
  }

  modalOpenBtn.addEventListener('click', openModal);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (modalBackdrop.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = [...modalBackdrop.querySelectorAll(focusSelector)];
      if (!focusables.length) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!modalBackdrop.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* ---------- Off-Screen & Reduced-Motion Video Lifecycle ---------- */
const reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
const allVideos = document.querySelectorAll('video');
const ambientVideos = [...allVideos].filter((v) => !v.closest('[data-modal-backdrop]'));

function enforceReducedMotionVideos() {
  if (reducedMotionMql.matches) {
    allVideos.forEach((v) => v.pause());
  }
}

enforceReducedMotionVideos();
reducedMotionMql.addEventListener('change', enforceReducedMotionVideos);

if (ambientVideos.length && 'IntersectionObserver' in window) {
  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const vid = entry.target;
        if (entry.isIntersecting && !reducedMotionMql.matches) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      });
    },
    { threshold: 0.15 }
  );
  ambientVideos.forEach((v) => videoObserver.observe(v));
}

/* ---------- Commission Survey Form Handler ---------- */
const commissionForm = document.querySelector('#commission-form');
const formStatus = document.querySelector('#commission-status');

if (commissionForm && formStatus) {
  commissionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!commissionForm.checkValidity()) {
      commissionForm.reportValidity();
      return;
    }
    const data = new FormData(commissionForm);
    const estate = String(data.get('estate-name') || '').trim();
    const orientation = String(data.get('wall-orientation') || '').trim();
    const runMetres = String(data.get('boundary-length') || '').trim();
    const refCode = `PB-${new Date().getUTCFullYear()}-${String(Math.floor(100 + Math.random() * 899))}`;
    formStatus.hidden = false;
    formStatus.textContent = `Survey dossier logged (${refCode}) for ${estate}. Wall aspect recorded as ${orientation} across approximately ${runMetres} metres. Site soil and masonry assessments are scheduled for the next field circuit in Somerset, Dorset, or Berkshire.`;
    formStatus.focus();
    commissionForm.reset();
  });
}
