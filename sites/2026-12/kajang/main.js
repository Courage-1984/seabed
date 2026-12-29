import './style.css';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* 1. Staggered Scroll-Reveal System (fires once, never re-triggers) */
function initScrollReveals() {
  const revealEls = [...document.querySelectorAll('.reveal')];
  if (!revealEls.length) return;

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry, idx) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        const delay = Math.min(idx * 70, 210);
        target.style.transitionDelay = `${delay}ms`;
        target.classList.add('is-visible');
        obs.unobserve(target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );

  revealEls.forEach((el) => {
    observer.observe(el);
    el.addEventListener('focusin', () => {
      el.classList.add('is-visible');
      observer.unobserve(el);
    });
  });
}

/* 2. Overlapping Card-Stack Deck (scroll-aware + button/tab/peek-click driven) */
function initCollectionDeck() {
  const shell = document.getElementById('collection-deck');
  if (!shell) return;

  const cards = [...shell.querySelectorAll('.deck-card')];
  const prevBtn = document.getElementById('deck-prev');
  const nextBtn = document.getElementById('deck-next');
  const pips = [...shell.querySelectorAll('.deck-pip')];
  const total = cards.length;
  let activeIndex = 0;

  function applyPositions() {
    shell.dataset.active = String(activeIndex);
    cards.forEach((card, index) => {
      const relative = (index - activeIndex + total) % total;
      card.dataset.pos = String(relative);
      const actionBtn = card.querySelector('.add-to-bag-btn');
      if (relative === 0) {
        card.removeAttribute('aria-hidden');
        actionBtn?.removeAttribute('tabindex');
      } else if (!prefersReducedMotion.matches) {
        actionBtn?.setAttribute('tabindex', '-1');
      }
    });

    pips.forEach((pip, index) => {
      const isCurrent = index === activeIndex;
      pip.classList.toggle('is-active', isCurrent);
      pip.setAttribute('aria-selected', String(isCurrent));
    });
  }

  function stepDeck(delta) {
    activeIndex = (activeIndex + delta + total) % total;
    applyPositions();
  }

  prevBtn?.addEventListener('click', () => stepDeck(-1));
  nextBtn?.addEventListener('click', () => stepDeck(1));

  pips.forEach((pip) => {
    pip.addEventListener('click', () => {
      const idx = Number(pip.dataset.goIndex);
      if (Number.isInteger(idx)) {
        activeIndex = idx;
        applyPositions();
      }
    });
  });

  cards.forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('button, a')) return;
      const pos = Number(card.dataset.pos);
      if (pos > 0) {
        activeIndex = Number(card.dataset.index);
        applyPositions();
      }
    });
  });

  // Subtle scroll-linked fan modulation on desktop when not reduced-motion
  if (!prefersReducedMotion.matches) {
    let rafId = 0;
    const section = document.getElementById('collection');

    const updateScrollFan = () => {
      rafId = 0;
      if (!section || prefersReducedMotion.matches) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const fanShift = (progress - 0.5) * 14;
      shell.style.setProperty('--deck-scroll-shift', `${fanShift.toFixed(1)}px`);
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!rafId) rafId = window.requestAnimationFrame(updateScrollFan);
      },
      { passive: true }
    );
  }

  applyPositions();
}

/* 3. Client-Side Bag State & Accessible Focus-Trapped Dialogs */
function createFocusTrap(backdropEl, triggerEl, closeEl) {
  let isOpen = false;

  const getFocusable = () =>
    [
      ...backdropEl.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ),
    ].filter((el) => el.offsetParent !== null);

  function open() {
    if (isOpen) return;
    isOpen = true;
    backdropEl.hidden = false;
    document.body.classList.add('is-modal-open');
    triggerEl?.setAttribute('aria-expanded', 'true');
    const focusables = getFocusable();
    (closeEl || focusables[0])?.focus();
  }

  function close({ returnFocus = true } = {}) {
    if (!isOpen) return;
    isOpen = false;
    backdropEl.hidden = true;
    document.body.classList.remove('is-modal-open');
    triggerEl?.setAttribute('aria-expanded', 'false');
    if (returnFocus) triggerEl?.focus();
  }

  backdropEl.addEventListener('click', (event) => {
    if (event.target === backdropEl) close();
  });

  closeEl?.addEventListener('click', () => close());

  backdropEl.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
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

  return { open, close, get isOpen() { return isOpen; } };
}

function initNavigationAndBag() {
  // Mobile nav drawer
  const navToggle = document.getElementById('nav-toggle');
  const navBackdrop = document.getElementById('mobile-nav-drawer');
  const navClose = document.getElementById('mobile-nav-close');

  if (navToggle && navBackdrop) {
    const navTrap = createFocusTrap(navBackdrop, navToggle, navClose);
    navToggle.addEventListener('click', () => navTrap.open());
    navBackdrop.querySelectorAll('.drawer-link').forEach((link) => {
      link.addEventListener('click', () => navTrap.close({ returnFocus: false }));
    });
  }

  // Bag dialog + live add/remove state
  const bagTrigger = document.getElementById('bag-trigger');
  const bagDialog = document.getElementById('bag-dialog');
  const bagClose = document.getElementById('bag-dialog-close');
  const bagCountEl = document.getElementById('bag-count');
  const bagItemsContainer = document.getElementById('bag-items-container');
  const bagSubtotalEl = document.getElementById('bag-subtotal');
  const bagLiveStatus = document.getElementById('bag-live-status');
  const bagReserveLink = document.getElementById('bag-reserve-link');

  const catalog = {
    'hibiscus-runner': { name: 'Hibiscus Market Runner', lot: 'LOT 14-HB', price: 68 },
    'mango-napkins': { name: 'Mango-Peel Napkin Set (4)', lot: 'LOT 14-MG', price: 46 },
    'fruit-bowl': { name: 'Footed Fruit Bowl', lot: 'LOT 14-FB', price: 54 },
    'annatto-platter': { name: 'Annatto Serving Platter', lot: 'LOT 14-AP', price: 72 },
  };

  const bag = new Map();

  let bagTrap = null;
  if (bagTrigger && bagDialog) {
    bagTrap = createFocusTrap(bagDialog, bagTrigger, bagClose);
    bagTrigger.addEventListener('click', () => bagTrap.open());
    bagReserveLink?.addEventListener('click', () => bagTrap.close({ returnFocus: false }));
  }

  function renderBag() {
    let totalItems = 0;
    let totalPrice = 0;
    bag.forEach((qty, sku) => {
      totalItems += qty;
      totalPrice += (catalog[sku]?.price || 0) * qty;
    });

    if (bagCountEl) bagCountEl.textContent = String(totalItems);
    if (bagSubtotalEl) bagSubtotalEl.textContent = `£${totalPrice}`;

    if (!bagItemsContainer) return;
    if (totalItems === 0) {
      bagItemsContainer.innerHTML =
        '<p class="bag-empty">Your table bag is empty. Pick a dyed cloth or stoneware piece from Batch 14 below.</p>';
      return;
    }

    const rows = [];
    bag.forEach((qty, sku) => {
      const item = catalog[sku];
      if (!item) return;
      rows.push(`
        <div class="bag-item-row">
          <div class="bag-item-info">
            <span class="bag-item-name">${item.name}</span>
            <span class="bag-item-meta">${item.lot} · Qty ${qty} · £${item.price * qty}</span>
          </div>
          <button type="button" class="bag-remove-btn" data-remove-sku="${sku}" aria-label="Remove one ${item.name}">
            Remove
          </button>
        </div>
      `);
    });
    bagItemsContainer.innerHTML = rows.join('');

    bagItemsContainer.querySelectorAll('[data-remove-sku]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.dataset.removeSku;
        const current = bag.get(sku) || 0;
        if (current <= 1) bag.delete(sku);
        else bag.set(sku, current - 1);
        renderBag();
      });
    });
  }

  document.querySelectorAll('[data-add-sku]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sku = btn.dataset.addSku;
      if (!catalog[sku]) return;
      bag.set(sku, (bag.get(sku) || 0) + 1);
      renderBag();

      if (bagTrigger && !prefersReducedMotion.matches) {
        bagTrigger.classList.remove('is-pulsing');
        void bagTrigger.offsetWidth;
        bagTrigger.classList.add('is-pulsing');
      }

      const origText = btn.textContent;
      btn.textContent = 'Added to bag';
      window.setTimeout(() => {
        btn.textContent = origText;
      }, 1100);

      if (bagLiveStatus) {
        bagLiveStatus.textContent = `${catalog[sku].name} added to your Batch 14 bag.`;
      }
    });
  });

  renderBag();
}

/* 4. Inline Dye-Bath Process Player (graceful poster still + video playback when clip is layered in) */
function initProcessDemo() {
  const frame = document.getElementById('vat-media-frame');
  const toggleBtn = document.getElementById('vat-play-toggle');
  if (!frame || !toggleBtn) return;

  const video = frame.querySelector('video');
  if (!video) {
    // Still poster treatment active prior to video file delivery
    toggleBtn.addEventListener('click', () => {
      const expanded = toggleBtn.getAttribute('aria-pressed') === 'true';
      toggleBtn.setAttribute('aria-pressed', String(!expanded));
      toggleBtn.textContent = expanded ? 'Still frame · Vat log' : '85°C · 45 min steep';
    });
    return;
  }

  let userPaused = false;

  const syncButton = () => {
    const playing = !video.paused && !video.ended;
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.textContent = playing ? 'Pause dye vat' : 'Play dye vat';
  };

  toggleBtn.addEventListener('click', () => {
    if (video.paused) {
      userPaused = false;
      video.play().catch(() => {});
    } else {
      userPaused = true;
      video.pause();
    }
    syncButton();
  });

  video.addEventListener('play', syncButton);
  video.addEventListener('pause', syncButton);

  if (!prefersReducedMotion.matches && 'IntersectionObserver' in window) {
    const visObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !userPaused) {
            video.play().catch(() => {});
          } else if (!entry.isIntersecting && !video.paused) {
            video.pause();
          }
        });
      },
      { threshold: 0.35 }
    );
    visObserver.observe(video);
  } else {
    video.pause();
  }

  syncButton();
}

/* 5. Client-Side Batch 15 Alert Form Validation */
function initReserveForm() {
  const form = document.getElementById('reserve-form');
  const emailInput = document.getElementById('reserve-email');
  const prefSelect = document.getElementById('reserve-pref');
  const feedback = document.getElementById('reserve-feedback');
  if (!form || !emailInput || !prefSelect || !feedback) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!isValid) {
      feedback.classList.add('is-error');
      feedback.textContent = 'Please enter a valid email address so we can send your Batch 15 lot card.';
      emailInput.focus();
      return;
    }

    feedback.classList.remove('is-error');
    feedback.textContent = `Recorded for ${email} (${prefSelect.value}). One note will arrive the morning Batch 15 leaves the Bristol kiln.`;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveals();
  initCollectionDeck();
  initNavigationAndBag();
  initProcessDemo();
  initReserveForm();
});
