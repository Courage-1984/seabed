import './style.css';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion) {
  document.documentElement.classList.add('js-ready');
}

/* ==========================================================================
   1. Accessible Mobile Navigation Drawer
   ========================================================================== */
function initNavigation() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-site-nav]');
  if (!toggle || !nav) return;

  const closeNav = (returnFocus = false) => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      const firstLink = nav.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      closeNav(true);
    }
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeNav(false));
  });
}

/* ==========================================================================
   2. Signature Effect: Staggered Letter-by-Letter Headline
   ========================================================================== */
function initStaggeredHeadline() {
  const headlines = document.querySelectorAll('[data-stagger-headline]');
  if (!headlines.length) return;

  headlines.forEach((el) => {
    if (prefersReducedMotion) {
      el.classList.add('is-revealed');
      return;
    }

    const rawText = el.textContent.trim();
    el.setAttribute('aria-label', rawText);
    el.textContent = '';

    const words = rawText.split(/\s+/);
    let charIndex = 0;

    words.forEach((word, wIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'stagger-word';
      wordSpan.setAttribute('aria-hidden', 'true');

      for (const ch of word) {
        const charSpan = document.createElement('span');
        charSpan.className = 'stagger-char';
        charSpan.textContent = ch;
        charSpan.style.transitionDelay = `${Math.min(charIndex * 18, 520)}ms`;
        wordSpan.appendChild(charSpan);
        charIndex += 1;
      }

      el.appendChild(wordSpan);
      if (wIdx < words.length - 1) {
        el.appendChild(document.createTextNode(' '));
      }
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.add('is-revealed');
      });
    });
  });
}

/* ==========================================================================
   3. IntersectionObserver Scroll-Reveal + Diagonal-Cut Entrance
   ========================================================================== */
function initScrollReveals() {
  const revealNodes = document.querySelectorAll('[data-reveal], [data-cut-reveal]');
  if (!revealNodes.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        const delay = target.getAttribute('data-delay');
        if (delay) {
          target.style.transitionDelay = `${delay}ms`;
        }
        target.classList.add('is-visible');
        obs.unobserve(target);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
  );

  revealNodes.forEach((node) => observer.observe(node));
}

/* ==========================================================================
   4. Species Plate Category Filter (species.html)
   ========================================================================== */
function initSpeciesFilter() {
  const chips = document.querySelectorAll('[data-species-filter]');
  const plates = document.querySelectorAll('[data-species-plate]');
  const counter = document.querySelector('[data-species-count]');
  if (!chips.length || !plates.length) return;

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const selected = chip.getAttribute('data-species-filter');
      chips.forEach((btn) => btn.setAttribute('aria-pressed', String(btn === chip)));

      let visible = 0;
      plates.forEach((plate) => {
        const categories = (plate.getAttribute('data-categories') || '').split(/\s+/);
        const match = selected === 'all' || categories.includes(selected);
        plate.hidden = !match;
        if (match) visible += 1;
      });

      if (counter) {
        counter.textContent = `Showing ${visible} of ${plates.length} plates`;
      }
    });
  });
}

/* ==========================================================================
   5. Outfall Register Status Filter (outfalls.html)
   ========================================================================== */
function initOutfallFilter() {
  const tabs = document.querySelectorAll('[data-outfall-filter]');
  const rows = document.querySelectorAll('[data-outfall-row]');
  const counter = document.querySelector('[data-outfall-count]');
  if (!tabs.length || !rows.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const selected = tab.getAttribute('data-outfall-filter');
      tabs.forEach((btn) => btn.setAttribute('aria-pressed', String(btn === tab)));

      let visible = 0;
      rows.forEach((row) => {
        const status = row.getAttribute('data-status');
        const match = selected === 'all' || status === selected;
        row.hidden = !match;
        if (match) visible += 1;
      });

      if (counter) {
        counter.textContent = `Showing ${visible} of ${rows.length} Don Valley nodes`;
      }
    });
  });
}

/* ==========================================================================
   6. Commission Enquiry Form Validation (outfalls.html)
   ========================================================================== */
function initCommissionForm() {
  const form = document.querySelector('[data-commission-form]');
  if (!form) return;

  const statusBox = form.querySelector('[data-form-status]');
  const requiredFields = [
    { name: 'authority', message: 'Enter the local authority, canal trust, or riparian estate name.' },
    { name: 'gridref', message: 'Provide an OS grid reference (e.g. SK 352 882) or Sheffield postcode.' },
    { name: 'bore', message: 'Enter an estimated culvert bore diameter in millimetres (300–3000 mm).' },
    { name: 'catchment', message: 'Select the primary upstream catchment type.' },
  ];

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;
    let hasError = false;

    requiredFields.forEach(({ name, message }) => {
      const input = form.elements.namedItem(name);
      const errNode = form.querySelector(`[data-error-for="${name}"]`);
      if (!input || !errNode) return;

      const value = String(input.value || '').trim();
      let fieldValid = value.length > 0;

      if (name === 'bore' && fieldValid) {
        const num = Number(value);
        fieldValid = Number.isFinite(num) && num >= 300 && num <= 3000;
      }

      if (!fieldValid) {
        errNode.textContent = message;
        input.setAttribute('aria-invalid', 'true');
        if (!firstInvalid) firstInvalid = input;
        hasError = true;
      } else {
        errNode.textContent = '';
        input.removeAttribute('aria-invalid');
      }
    });

    if (hasError) {
      if (statusBox) {
        statusBox.textContent = 'Check the highlighted fields above before logging your culvert survey request.';
        statusBox.className = 'form-status is-visible is-error';
      }
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const authority = String(form.elements.namedItem('authority').value).trim();
    const gridref = String(form.elements.namedItem('gridref').value).trim();
    const bore = String(form.elements.namedItem('bore').value).trim();
    const refCode = `N17-REQ-${String(Math.floor(1000 + Math.random() * 9000))}`;

    if (statusBox) {
      statusBox.textContent = `Survey dossier ${refCode} logged locally for ${authority} (${gridref}, ${bore} mm bore). A drainage engineer and Don Valley lock-keeper review invert drawings within 5 working days.`;
      statusBox.className = 'form-status is-visible';
    }
    form.reset();
  });
}

function initReducedMotionVideo() {
  if (!prefersReducedMotion) return;
  document.querySelectorAll('video.site-video').forEach((video) => {
    video.pause();
    video.removeAttribute('autoplay');
  });
}

function initFocusReveal() {
  document.addEventListener('focusin', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    let node = target;
    while (node && node !== document.body) {
      if (node.hasAttribute('data-reveal') || node.hasAttribute('data-cut-reveal')) {
        node.classList.add('is-visible');
      }
      node = node.parentElement;
    }
    const rect = target.getBoundingClientRect();
    const headerOffset = 88;
    if (rect.top < headerOffset || rect.bottom > window.innerHeight) {
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initStaggeredHeadline();
  initScrollReveals();
  initSpeciesFilter();
  initOutfallFilter();
  initCommissionForm();
  initReducedMotionVideo();
  initFocusReveal();
});
