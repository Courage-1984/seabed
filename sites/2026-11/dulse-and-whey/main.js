import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Staggered Scroll-Reveal System via IntersectionObserver
  const revealElements = document.querySelectorAll('.reveal-init');
  const pullquotes = document.querySelectorAll('.editorial-pullquote');

  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add('revealed'));
    pullquotes.forEach((pq) => pq.classList.add('in-view'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el, index) => {
      // Sibling stagger delay for items in the same container
      const siblingIndex = Array.from(el.parentElement?.children || []).indexOf(el);
      if (siblingIndex > 0) {
        el.style.transitionDelay = `${siblingIndex * 70}ms`;
      }
      revealObserver.observe(el);
    });

    const pullquoteObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    pullquotes.forEach((pq) => pullquoteObserver.observe(pq));
  }

  // 2. Signature Effect: CSS 3D Card Tilt (Pointer-fine only)
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (isFinePointer && !prefersReducedMotion) {
    const tiltCards = document.querySelectorAll('[data-tilt]');

    tiltCards.forEach((card) => {
      let isHovered = false;

      card.addEventListener('mouseenter', () => {
        isHovered = true;
      });

      card.addEventListener('mousemove', (e) => {
        if (!isHovered) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Limit tilt to +-6.5 degrees
        const rotateX = ((y - centerY) / centerY) * -6.5;
        const rotateY = ((x - centerX) / centerX) * 6.5;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
      });

      card.addEventListener('mouseleave', () => {
        isHovered = false;
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      });
    });
  }

  // 3. Seat Reservation Form Handler (tides.html)
  const reservationForm = document.getElementById('seat-reservation-form');
  const reservationReceipt = document.getElementById('reservation-receipt');

  if (reservationForm && reservationReceipt) {
    reservationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(reservationForm);
      const name = formData.get('guest-name') || 'Guest';
      const sittingDate = formData.get('sitting-date') || 'Upcoming Spring Tide';
      const partySize = formData.get('party-size') || '1';
      const email = formData.get('guest-email') || '';

      const receiptBody = reservationReceipt.querySelector('.receipt-body');
      if (receiptBody) {
        receiptBody.innerHTML = `
          <p>Sitting booked for <strong>${escapeHtml(String(name))}</strong> (${escapeHtml(String(partySize))} seat${partySize === '1' ? '' : 's'}) on <strong>${escapeHtml(String(sittingDate))}</strong>.</p>
          <p>Confirmation and walking tide map sent to <strong>${escapeHtml(String(email))}</strong>. Doors unlock strictly at low-water minus 45 minutes; please arrive on foot via Victoria Road slipway.</p>
        `;
      }
      reservationReceipt.classList.add('show');
      reservationReceipt.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      reservationForm.reset();
    });
  }
});

function escapeHtml(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
