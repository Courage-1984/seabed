import './style.css';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Mobile navigation drawer
   -------------------------------------------------------------------------- */
const navToggle = document.querySelector('[data-nav-toggle]');
const siteNav = document.querySelector('[data-site-nav]');

if (navToggle && siteNav) {
  const closeNav = () => {
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
      closeNav();
      navToggle.focus();
    }
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });
}

/* --------------------------------------------------------------------------
   2. IntersectionObserver staggered scroll-reveal (fires once)
   -------------------------------------------------------------------------- */
const revealNodes = document.querySelectorAll('[data-reveal]');
if (revealNodes.length) {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.revealDelay || 0);
          window.setTimeout(() => el.classList.add('is-revealed'), delay);
          obs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealNodes.forEach((el) => revealObserver.observe(el));
  }
}

/* --------------------------------------------------------------------------
   3. Annotated Blueprint / Hotspot Canvas (leader lines + synchronized readouts)
   -------------------------------------------------------------------------- */
const blueprintCanvas = document.querySelector('[data-blueprint-canvas]');
if (blueprintCanvas) {
  const pins = blueprintCanvas.querySelectorAll('[data-pin]');
  const tabs = blueprintCanvas.querySelectorAll('[data-pin-tab]');
  const leaders = blueprintCanvas.querySelectorAll('[data-leader]');
  const readouts = blueprintCanvas.querySelectorAll('[data-readout]');

  const setActivePin = (id) => {
    blueprintCanvas.classList.add('has-active');
    pins.forEach((btn) => {
      const match = btn.dataset.pin === id;
      btn.setAttribute('aria-pressed', String(match));
    });
    tabs.forEach((btn) => {
      const match = btn.dataset.pinTab === id;
      btn.setAttribute('aria-pressed', String(match));
    });
    leaders.forEach((line) => {
      line.classList.toggle('is-active', line.dataset.leader === id);
    });
    readouts.forEach((card) => {
      card.classList.toggle('is-active', card.dataset.readout === id);
    });
  };

  pins.forEach((pin) => {
    const id = pin.dataset.pin;
    pin.addEventListener('mouseenter', () => setActivePin(id));
    pin.addEventListener('focus', () => setActivePin(id));
    pin.addEventListener('click', () => {
      setActivePin(id);
      const targetCard = blueprintCanvas.querySelector(`[data-readout="${id}"]`);
      if (targetCard && window.innerWidth < 900) {
        targetCard.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  });

  tabs.forEach((tab) => {
    const id = tab.dataset.pinTab;
    tab.addEventListener('click', () => setActivePin(id));
    tab.addEventListener('focus', () => setActivePin(id));
  });

  // Draw SVG leader lines on intersection
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    blueprintCanvas.classList.add('is-drawn');
    setActivePin('1');
  } else {
    const bpObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          blueprintCanvas.classList.add('is-drawn');
          setActivePin('1');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.2 }
    );
    bpObserver.observe(blueprintCanvas);
  }
}

/* --------------------------------------------------------------------------
   4. Signature Effect: Numeric counter roll-up (tabular-nums, fires once)
   -------------------------------------------------------------------------- */
const counterNodes = document.querySelectorAll('[data-counter]');
if (counterNodes.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
  const animateCounter = (el) => {
    const target = Number(el.dataset.target);
    const decimals = Number(el.dataset.decimals || 0);
    const prefix = el.dataset.prefix || '';
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const value = target * eased;
      el.textContent = `${prefix}${value.toLocaleString('en-GB', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}`;
      if (elapsed < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${target.toLocaleString('en-GB', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })}`;
      }
    };

    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.35 }
  );

  counterNodes.forEach((node) => counterObserver.observe(node));
}

/* --------------------------------------------------------------------------
   5. Ledger category filter
   -------------------------------------------------------------------------- */
const filterButtons = document.querySelectorAll('[data-ledger-filter]');
const ledgerCards = document.querySelectorAll('[data-ledger-category]');

if (filterButtons.length && ledgerCards.length) {
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.ledgerFilter;
      filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      ledgerCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.ledgerCategory === filter;
        card.hidden = !show;
      });
    });
  });
}

/* --------------------------------------------------------------------------
   6. Dual Video Slot Helpers (active once Turn 2 wires <video> elements)
   -------------------------------------------------------------------------- */
const managedVideos = document.querySelectorAll('video');
if (managedVideos.length) {
  if (prefersReducedMotion) {
    managedVideos.forEach((v) => {
      v.pause();
      v.removeAttribute('autoplay');
    });
  } else if ('IntersectionObserver' in window) {
    const vidObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          if (!entry.isIntersecting) {
            v.pause();
          } else if (v.dataset.autoplayVisible === 'true') {
            v.play().catch(() => {});
          }
        });
      },
      { threshold: 0.15 }
    );
    managedVideos.forEach((v) => vidObserver.observe(v));
  }

  document.querySelectorAll('[data-hover-video]').forEach((wrap) => {
    const video = wrap.querySelector('video');
    if (!video || prefersReducedMotion) return;
    const startPlay = () => {
      wrap.classList.add('is-playing');
      video.play().catch(() => {});
    };
    const stopPlay = () => {
      wrap.classList.remove('is-playing');
      video.pause();
    };
    wrap.addEventListener('mouseenter', startPlay);
    wrap.addEventListener('mouseleave', stopPlay);
    wrap.addEventListener('focus', startPlay);
    wrap.addEventListener('blur', stopPlay);
  });
}

/* --------------------------------------------------------------------------
   7. Dispatch Manifest Intake Form (client-side validation + docket receipt)
   -------------------------------------------------------------------------- */
const manifestForm = document.querySelector('[data-manifest-form]');
if (manifestForm) {
  const resultBox = document.querySelector('[data-manifest-result]');
  const refOut = document.querySelector('[data-manifest-ref]');
  const bayOut = document.querySelector('[data-manifest-bay]');
  const classOut = document.querySelector('[data-manifest-class]');

  manifestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!manifestForm.checkValidity()) {
      manifestForm.reportValidity();
      return;
    }

    const weight = Number(manifestForm.weight.value);
    const alloy = manifestForm.alloy.value;
    const length = Number(manifestForm.fractureLength.value);
    const hash = Math.abs(Math.round(weight * 37 + length * 13 + alloy.length * 101)) % 8999;
    const refCode = `SF-2027-${String(1000 + hash).slice(0, 4)}`;

    let assignedBay = 'BAY B — STANDARD TANK (4.5 m × 2.4 m)';
    let freightClass = 'LOW-LOADER CLASS II';
    if (weight > 24) {
      assignedBay = 'BAY A — DEEP-WATER GANTRY TANK (8.0 m × 4.2 m)';
      freightClass = 'STGO CAT 2 ESCORT';
    } else if (weight <= 6) {
      assignedBay = 'BAY C — PRECISION BENCH ARRAY (2.4 m × 1.6 m)';
      freightClass = 'FLATBED PALLETISED';
    }

    if (refOut) refOut.textContent = refCode;
    if (bayOut) bayOut.textContent = assignedBay;
    if (classOut) classOut.textContent = freightClass;
    if (resultBox) {
      resultBox.hidden = false;
      resultBox.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  });
}
