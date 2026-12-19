import './style.css';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => reducedMotionQuery.matches;

if (!prefersReducedMotion()) {
  document.documentElement.classList.add('js-ready');
}

/* --------------------------------------------------------------------------
   1. Scroll-Reveal System + Signature Effect: Text Scramble Decode on Reveal
   -------------------------------------------------------------------------- */
const GLYPHS = 'ABCDEFGHIKLMNOPRSTUVWXYZ0134689·—/';

function scrambleDecode(el) {
  if (el.dataset.scrambled === 'done' || prefersReducedMotion()) return;
  const finalText = el.textContent;
  el.dataset.scrambled = 'done';
  el.setAttribute('aria-label', finalText);

  const length = finalText.length;
  const duration = 380;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const settled = Math.floor(progress * length);
    let out = '';

    for (let i = 0; i < length; i++) {
      const ch = finalText[i];
      if (i < settled || /[\s,.\-–—'’&]/.test(ch)) {
        out += ch;
      } else {
        out += GLYPHS[Math.floor((i * 7 + now * 0.04) % GLYPHS.length)];
      }
    }

    el.textContent = out;
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = finalText;
    }
  }

  requestAnimationFrame(step);
}

const revealNodes = [...document.querySelectorAll('[data-reveal]')];
const scrambleNodes = [...document.querySelectorAll('[data-scramble]')];

if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
  revealNodes.forEach((node) => node.classList.add('is-revealed'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );

  revealNodes.forEach((node) => revealObserver.observe(node));

  const scrambleObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        scrambleDecode(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.2 }
  );

  scrambleNodes.forEach((node) => scrambleObserver.observe(node));
}

reducedMotionQuery.addEventListener('change', (event) => {
  if (event.matches) {
    document.documentElement.classList.remove('js-ready');
    revealNodes.forEach((node) => node.classList.add('is-revealed'));
  }
});

// Reveal any scroll-reveal ancestor immediately when keyboard focus lands inside it.
document.addEventListener('focusin', (event) => {
  const target = event.target instanceof Element ? event.target.closest('[data-reveal]') : null;
  if (target) target.classList.add('is-revealed');
});

// Smooth scroll for explicit in-page anchor clicks while keeping Tab scrolling instant.
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
  if (!link || prefersReducedMotion()) return;
  const id = link.getAttribute('href').slice(1);
  if (!id) return;
  const dest = document.getElementById(id);
  if (!dest) return;
  event.preventDefault();
  dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
  history.pushState(null, '', `#${id}`);
});

/* --------------------------------------------------------------------------
   2. Horizontal-Scroll Band: Scale/Rotate by Distance + Controls
   -------------------------------------------------------------------------- */
const track = document.getElementById('spec-track');
const plates = track ? [...track.querySelectorAll('.plate')] : [];
const prevBtn = document.getElementById('band-prev');
const nextBtn = document.getElementById('band-next');
const counterEl = document.getElementById('band-counter');

if (track && plates.length) {
  let rafId = 0;

  const updateBand = () => {
    rafId = 0;
    const trackRect = track.getBoundingClientRect();
    const centre = trackRect.left + trackRect.width / 2;
    const padLeft = parseFloat(getComputedStyle(track).paddingLeft || '0');
    const alignStart = window.innerWidth >= 768;
    const anchorX = alignStart ? trackRect.left + padLeft : centre;
    let closestIndex = 0;
    let closestDist = Infinity;

    plates.forEach((plate, idx) => {
      const rect = plate.getBoundingClientRect();
      const plateCentre = rect.left + rect.width / 2;
      const offset = (plateCentre - centre) / Math.max(trackRect.width * 0.55, 1);
      const clamped = Math.max(-1.25, Math.min(1.25, offset));
      const plateAnchor = alignStart ? rect.left : plateCentre;
      const dist = Math.abs(plateAnchor - anchorX);

      if (dist < closestDist) {
        closestDist = dist;
        closestIndex = idx;
      }

      if (prefersReducedMotion()) {
        plate.style.setProperty('--plate-scale', '1');
        plate.style.setProperty('--plate-rot', '0deg');
      } else {
        const scale = (1 - Math.abs(clamped) * 0.038).toFixed(4);
        const rot = (clamped * 1.15).toFixed(2);
        plate.style.setProperty('--plate-scale', scale);
        plate.style.setProperty('--plate-rot', `${rot}deg`);
      }
    });

    const atStart = track.scrollLeft <= 12;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 12;
    const displayIndex = atStart ? 0 : atEnd ? plates.length - 1 : closestIndex;

    if (counterEl) {
      counterEl.textContent = `${String(displayIndex + 1).padStart(2, '0')} / ${String(plates.length).padStart(2, '0')}`;
    }
    if (prevBtn) prevBtn.disabled = atStart;
    if (nextBtn) nextBtn.disabled = atEnd;
  };

  const scheduleUpdate = () => {
    if (!rafId) rafId = requestAnimationFrame(updateBand);
  };

  const stepTrack = (direction) => {
    const firstWidth = plates[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '20');
    track.scrollBy({
      left: direction * (firstWidth + gap),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  prevBtn?.addEventListener('click', () => stepTrack(-1));
  nextBtn?.addEventListener('click', () => stepTrack(1));

  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepTrack(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepTrack(-1);
    }
  });

  track.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  scheduleUpdate();
}

/* --------------------------------------------------------------------------
   3. Marquee Strip Video Slot: Scroll-Velocity Drift + Pause/Resume
   -------------------------------------------------------------------------- */
const marqueeSection = document.getElementById('bench-film');
const marqueeTrack = document.getElementById('marquee-track');
const marqueeToggle = document.getElementById('marquee-toggle');

if (marqueeTrack) {
  const marqueeVideos = [...marqueeTrack.querySelectorAll('video')];
  let userPaused = false;
  let inView = false;
  let lastY = window.scrollY;
  let targetRate = 1;
  let currentRate = 1;
  let decayRaf = 0;

  const syncVideos = () => {
    const shouldPlay = inView && !userPaused && !prefersReducedMotion();
    for (const video of marqueeVideos) {
      if (shouldPlay) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
  };

  if (prefersReducedMotion()) {
    for (const video of marqueeVideos) {
      video.removeAttribute('autoplay');
      video.pause();
    }
  }

  if (marqueeSection && 'IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
        }
        syncVideos();
      },
      { threshold: 0.05 }
    );
    videoObserver.observe(marqueeSection);
  } else {
    inView = true;
    syncVideos();
  }

  reducedMotionQuery.addEventListener('change', () => {
    syncVideos();
  });

  const setPlaybackRate = (rate) => {
    if (typeof marqueeTrack.getAnimations !== 'function') return;
    const anims = marqueeTrack.getAnimations();
    for (const anim of anims) {
      try {
        anim.playbackRate = rate;
      } catch {
        /* ignore if animation is not active */
      }
    }
  };

  const tickVelocity = () => {
    currentRate += (targetRate - currentRate) * 0.14;
    targetRate += (1 - targetRate) * 0.08;
    setPlaybackRate(userPaused ? 0 : currentRate);
    if (Math.abs(currentRate - 1) > 0.02 || Math.abs(targetRate - 1) > 0.02) {
      decayRaf = requestAnimationFrame(tickVelocity);
    } else {
      currentRate = 1;
      targetRate = 1;
      setPlaybackRate(userPaused ? 0 : 1);
      decayRaf = 0;
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (prefersReducedMotion() || userPaused) return;
      const nowY = window.scrollY;
      const delta = Math.abs(nowY - lastY);
      lastY = nowY;
      targetRate = Math.min(2.8, 1 + delta * 0.045);
      if (!decayRaf) decayRaf = requestAnimationFrame(tickVelocity);
    },
    { passive: true }
  );

  marqueeToggle?.addEventListener('click', () => {
    userPaused = !userPaused;
    marqueeTrack.classList.toggle('is-paused', userPaused);
    marqueeToggle.setAttribute('aria-pressed', String(userPaused));
    marqueeToggle.setAttribute(
      'aria-label',
      userPaused ? 'Resume bench reel strip and video' : 'Pause bench reel strip and video'
    );
    marqueeToggle.textContent = userPaused ? 'Resume reel' : 'Pause reel';
    syncVideos();
    if (!userPaused) setPlaybackRate(1);
  });
}

/* --------------------------------------------------------------------------
   4. Accessible Mobile Navigation Drawer (Focus Trap + Scroll Lock)
   -------------------------------------------------------------------------- */
const drawer = document.getElementById('nav-drawer');
const drawerOpenBtn = document.querySelector('[data-drawer-open]');
const drawerCloseEls = [...document.querySelectorAll('[data-drawer-close]')];
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapFocus(container, event) {
  if (event.key !== 'Tab') return;
  const items = [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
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

if (drawer && drawerOpenBtn) {
  const closeDrawer = (restoreFocus = true) => {
    drawer.hidden = true;
    drawerOpenBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    if (restoreFocus) drawerOpenBtn.focus();
  };

  drawerOpenBtn.addEventListener('click', () => {
    drawer.hidden = false;
    drawerOpenBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    const closeBtn = drawer.querySelector('button[data-drawer-close]');
    closeBtn?.focus();
  });

  drawerCloseEls.forEach((el) => {
    el.addEventListener('click', () => {
      const isNavLink = el.tagName === 'A';
      closeDrawer(!isNavLink);
    });
  });

  drawer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer(true);
      return;
    }
    trapFocus(drawer, event);
  });
}

/* --------------------------------------------------------------------------
   5. Specification & Hygiene Sheet Modal (<dialog>)
   -------------------------------------------------------------------------- */
const specModal = document.getElementById('spec-modal');
const modalTriggers = [...document.querySelectorAll('[data-modal-open="spec-modal"]')];
const modalCloseBtn = specModal?.querySelector('[data-modal-close]');
const specRequestBtn = document.getElementById('spec-request-btn');
const specPrintBtn = document.getElementById('spec-print-btn');
const hygieneSection = document.getElementById('modal-hygiene');
let lastModalTrigger = null;

if (specModal) {
  const closeModal = (restoreFocus = true) => {
    if (specModal.open) specModal.close();
    document.body.classList.remove('is-locked');
    if (restoreFocus && lastModalTrigger) {
      lastModalTrigger.focus();
    }
  };

  modalTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      lastModalTrigger = trigger;
      document.body.classList.add('is-locked');
      specModal.showModal();
      if (trigger.dataset.modalFocus === 'hygiene' && hygieneSection) {
        hygieneSection.scrollIntoView({ block: 'start' });
        hygieneSection.focus();
      } else {
        modalCloseBtn?.focus();
      }
    });
  });

  modalCloseBtn?.addEventListener('click', () => closeModal(true));

  specModal.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal(true);
  });

  specModal.addEventListener('click', (event) => {
    if (event.target === specModal) closeModal(true);
  });

  specModal.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal(true);
      return;
    }
    trapFocus(specModal, event);
  });

  specRequestBtn?.addEventListener('click', () => {
    const specCheckbox = document.getElementById('int-spec');
    if (specCheckbox) specCheckbox.checked = true;
    closeModal(false);
    const enquireSection = document.getElementById('enquire');
    enquireSection?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    document.getElementById('enq-name')?.focus();
  });

  specPrintBtn?.addEventListener('click', () => window.print());
}

/* --------------------------------------------------------------------------
   6. Client-Side Trade Enquiry Form Validation
   -------------------------------------------------------------------------- */
const form = document.getElementById('enquiry-form');
const statusEl = document.getElementById('enquiry-status');

if (form && statusEl) {
  const fields = [
    {
      input: document.getElementById('enq-name'),
      error: document.getElementById('enq-name-err'),
      validate: (el) => (el.value.trim().length >= 2 ? '' : 'Enter your full name so the Bath desk knows whom to write to.'),
    },
    {
      input: document.getElementById('enq-email'),
      error: document.getElementById('enq-email-err'),
      validate: (el) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) ? '' : 'Enter a valid clinic or practice email address.',
    },
    {
      input: document.getElementById('enq-clinic'),
      error: document.getElementById('enq-clinic-err'),
      validate: (el) => (el.value.trim().length >= 2 ? '' : 'Enter your clinic, studio, or club name.'),
    },
    {
      input: document.getElementById('enq-discipline'),
      error: document.getElementById('enq-discipline-err'),
      validate: (el) => (el.value ? '' : 'Choose the discipline that best describes your setting.'),
    },
  ];

  const interestInputs = [...form.querySelectorAll('input[name="interest"]')];
  const interestErr = document.getElementById('enq-interest-err');

  const checkField = (item) => {
    const msg = item.validate(item.input);
    item.input.setAttribute('aria-invalid', String(Boolean(msg)));
    item.error.textContent = msg;
    item.error.hidden = !msg;
    return !msg;
  };

  fields.forEach((item) => {
    item.input?.addEventListener('blur', () => checkField(item));
    item.input?.addEventListener('input', () => {
      if (item.input.getAttribute('aria-invalid') === 'true') checkField(item);
    });
  });

  interestInputs.forEach((box) => {
    box.addEventListener('change', () => {
      if (interestInputs.some((i) => i.checked) && interestErr) {
        interestErr.hidden = true;
        interestErr.textContent = '';
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;

    for (const item of fields) {
      if (!checkField(item) && !firstInvalid) firstInvalid = item.input;
    }

    const chosen = interestInputs.filter((i) => i.checked).map((i) => i.value);
    if (!chosen.length) {
      if (interestErr) {
        interestErr.textContent = 'Select at least one instrument or the printed specification sheet.';
        interestErr.hidden = false;
      }
      if (!firstInvalid) firstInvalid = interestInputs[0];
    } else if (interestErr) {
      interestErr.hidden = true;
      interestErr.textContent = '';
    }

    if (firstInvalid) {
      statusEl.hidden = false;
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Check the highlighted fields above before sending your sample request.';
      firstInvalid.focus();
      return;
    }

    const name = fields[0].input.value.trim();
    const clinic = fields[2].input.value.trim();
    const ref = `SS-${String(Date.now()).slice(-5)}`;
    statusEl.hidden = false;
    statusEl.className = 'form-status';
    statusEl.textContent = `Thank you, ${name}. Your sample request for ${clinic} (${chosen.join(', ')}) has been recorded locally under reference ${ref}. This static preview does not transmit messages; direct correspondence goes to bench@sanastrigil.example.`;
    form.reset();
    fields.forEach((item) => item.input.removeAttribute('aria-invalid'));
  });
}
