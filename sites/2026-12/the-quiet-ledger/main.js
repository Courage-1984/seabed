import './style.css';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/* --------------------------------------------------------------------------
   1. Accessible Mobile Navigation Drawer (Focus Trap + Scroll Lock + Escape)
   -------------------------------------------------------------------------- */
function initNavDrawer() {
  const toggleBtn = document.querySelector('[data-menu-open]');
  const drawer = document.getElementById('nav-drawer');
  if (!toggleBtn || !drawer) return;

  const closeBtn = drawer.querySelector('[data-menu-close]');
  const getFocusable = () =>
    [...drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
      (el) => !el.hasAttribute('hidden')
    );

  let isOpen = false;

  const openDrawer = () => {
    isOpen = true;
    drawer.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('scroll-locked');
    const first = closeBtn || getFocusable()[0];
    if (first) first.focus();
  };

  const closeDrawer = (restoreFocus = true) => {
    if (!isOpen) return;
    isOpen = false;
    drawer.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('scroll-locked');
    if (restoreFocus) toggleBtn.focus();
  };

  toggleBtn.addEventListener('click', () => {
    if (isOpen) closeDrawer(true);
    else openDrawer();
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => closeDrawer(true));
  }

  drawer.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer(true);
      return;
    }
    if (event.key === 'Tab') {
      const items = getFocusable();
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

  window.addEventListener('resize', () => {
    if (isOpen && window.innerWidth >= 768) {
      closeDrawer(false);
    }
  });
}

/* --------------------------------------------------------------------------
   2. IntersectionObserver Staggered Scroll-Reveal System (Fires Once)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const targets = [...document.querySelectorAll('[data-reveal]')];
  if (!targets.length) return;

  if (reducedMotionQuery.matches || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-motion');

  const reveal = (el) => {
    el.classList.add('is-visible');
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      reveal(el);
    } else {
      observer.observe(el);
    }
  }

  // Listen for dynamic preference switch
  reducedMotionQuery.addEventListener('change', (e) => {
    if (e.matches) {
      document.documentElement.classList.remove('js-motion');
      targets.forEach(reveal);
      observer.disconnect();
    }
  });
}

/* --------------------------------------------------------------------------
   3. Signature Effect: Scroll-Driven Clip-Path Wipe
   Continuously opens clip-path inset against scroll progress, settling to 0%
   well before the element reaches the upper half of the viewport.
   -------------------------------------------------------------------------- */
function initClipPathWipe() {
  const stages = [...document.querySelectorAll('[data-clip-wipe]')];
  if (!stages.length) return;

  const resetAll = () => {
    for (const el of stages) {
      el.style.setProperty('--wipe-inset', '0%');
    }
  };

  if (reducedMotionQuery.matches) {
    resetAll();
    return;
  }

  let ticking = false;

  const updateWipes = () => {
    ticking = false;
    if (reducedMotionQuery.matches) {
      resetAll();
      return;
    }
    const vh = window.innerHeight || 800;
    for (const el of stages) {
      const rect = el.getBoundingClientRect();
      // Start opening when element enters bottom of viewport; 100% open by 42% viewport height
      const start = vh * 1.02;
      const end = vh * 0.42;
      const raw = (start - rect.top) / (start - end);
      const progress = Math.max(0, Math.min(1, raw));
      const maxInset = el.classList.contains('clip-wipe-stage--vertical') ? 28 : 34;
      const inset = ((1 - progress) * maxInset).toFixed(2);
      el.style.setProperty('--wipe-inset', `${inset}%`);
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateWipes);
    }
  };

  updateWipes();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  reducedMotionQuery.addEventListener('change', (e) => {
    if (e.matches) resetAll();
    else updateWipes();
  });
}

/* --------------------------------------------------------------------------
   4. Video Grid Tile Viewport Play/Pause (respects prefers-reduced-motion)
   -------------------------------------------------------------------------- */
function initVideoPlayback() {
  const videos = [...document.querySelectorAll('video')];
  if (!videos.length) return;

  if (reducedMotionQuery.matches) {
    videos.forEach((v) => {
      v.removeAttribute('autoplay');
      v.pause();
    });
    return;
  }

  if (typeof IntersectionObserver === 'undefined') return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const video = entry.target;
        if (entry.isIntersecting && !reducedMotionQuery.matches) {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
          }
        } else {
          video.pause();
        }
      }
    },
    { threshold: 0.25 }
  );

  videos.forEach((v) => observer.observe(v));

  reducedMotionQuery.addEventListener('change', (e) => {
    if (e.matches) {
      videos.forEach((v) => v.pause());
    }
  });
}

/* --------------------------------------------------------------------------
   5. Baseline Audit Request Form Validation (retainer.html)
   -------------------------------------------------------------------------- */
function initAuditForm() {
  const form = document.getElementById('baseline-audit-form');
  if (!form) return;

  const statusBox = document.getElementById('form-status');

  const setError = (id, message) => {
    const err = document.getElementById(`${id}-error`);
    const field = document.getElementById(id);
    if (err) err.textContent = message;
    if (field) {
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const networkName = document.getElementById('network-name');
    const popCount = document.getElementById('pop-count');
    const corridor = document.getElementById('corridor');
    const contactEmail = document.getElementById('contact-email');

    let firstInvalid = null;

    const nameVal = networkName.value.trim();
    if (nameVal.length < 2) {
      setError('network-name', 'Enter the name of your municipal or cooperative network.');
      firstInvalid = firstInvalid || networkName;
    } else {
      setError('network-name', '');
    }

    const pops = Number(popCount.value);
    if (!Number.isFinite(pops) || pops < 1 || pops > 200) {
      setError('pop-count', 'Enter a core PoP count between 1 and 200.');
      firstInvalid = firstInvalid || popCount;
    } else {
      setError('pop-count', '');
    }

    if (!corridor.value) {
      setError('corridor', 'Select the Western Cape service corridor closest to your ring.');
      firstInvalid = firstInvalid || corridor;
    } else {
      setError('corridor', '');
    }

    const emailVal = contactEmail.value.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    if (!emailValid) {
      setError('contact-email', 'Enter a valid engineering or board contact email address.');
      firstInvalid = firstInvalid || contactEmail;
    } else {
      setError('contact-email', '');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.textContent = '';
      }
      return;
    }

    const tier = pops <= 6 ? 'Co-op Ring' : pops <= 16 ? 'Municipal Core' : 'Regional Backbone';

    if (statusBox) {
      statusBox.hidden = false;
      statusBox.textContent = `Ledger entry logged for ${nameVal} (${pops} PoPs, ${corridor.value} corridor — provisional ${tier} bracket). Our Stellenbosch bench desk will reply to ${emailVal} within two working days with available daylight inspection dates.`;
    }
    form.reset();
  });
}

/* Boot */
initNavDrawer();
initScrollReveal();
initClipPathWipe();
initVideoPlayback();
initAuditForm();
