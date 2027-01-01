/**
 * Subtle collapsed-by-default Daily Builds mini-UI (HUD) injected into every site.
 *
 * Encapsulated inside Shadow DOM so site stylesheets never leak into the widget
 * and widget rules never alter the host site's layout, typography, or :root tokens.
 */
class DailyBuildHud extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const dataEl = document.getElementById('daily-build-hud-data');
    if (!dataEl) return;

    let data;
    try {
      data = JSON.parse(dataEl.textContent || '{}');
    } catch {
      return;
    }
    if (!data || !data.slug) return;

    const root = this.attachShadow({ mode: 'open' });
    const buildLabel = `No. ${String(data.buildNumber ?? 0).padStart(3, '0')}`;
    const formattedDate = this.#formatDate(data.created);
    const pageLabel = `${data.pageCount || 1} ${(data.pageCount || 1) === 1 ? 'page' : 'pages'}`;
    const videos = [data.videoPlacement, data.secondaryVideoPlacement].filter(Boolean);
    const fonts = Array.isArray(data.fonts) && data.fonts.length ? data.fonts.join(' + ') : 'Custom stack';
    const tags = Array.isArray(data.tags) ? data.tags : [];
    const pages = Array.isArray(data.pages) ? data.pages : [];
    const shareUrl = data.canonicalUrl || window.location.href;
    const shareTitle = `${data.title || data.slug} — Daily Builds (${buildLabel})`;
    const shareText = data.blurb ? `${shareTitle}: ${data.blurb}` : shareTitle;
    const encUrl = encodeURIComponent(shareUrl);
    const encText = encodeURIComponent(shareText);
    const encSubject = encodeURIComponent(shareTitle);

    root.innerHTML = `
      <style>
        :host {
          all: initial;
          position: fixed;
          right: 14px;
          bottom: max(14px, env(safe-area-inset-bottom, 14px));
          z-index: 2147483000;
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          color: #f3f1ec;
          line-height: 1.4;
          -webkit-font-smoothing: antialiased;
        }
        *, *::before, *::after {
          box-sizing: border-box;
        }
        .hud-wrap {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        .hud-pill {
          appearance: none;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 44px;
          min-width: 44px;
          padding: 0 14px;
          border-radius: 999px;
          border: 1px solid rgba(232, 230, 225, 0.18);
          background: rgba(14, 15, 19, 0.82);
          color: #f3f1ec;
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.04em;
          font-variant-numeric: tabular-nums;
          cursor: pointer;
          opacity: 0.78;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1),
                      transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
                      border-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hud-pill:hover,
        .hud-pill:focus-visible,
        .hud-pill[aria-expanded="true"] {
          opacity: 1;
          border-color: rgba(196, 165, 116, 0.65);
          transform: translateY(-1px);
        }
        .hud-pill:focus-visible {
          outline: 2px solid #c4a574;
          outline-offset: 2px;
        }
        .hud-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #c4a574;
          box-shadow: 0 0 0 2px rgba(196, 165, 116, 0.22);
          flex-shrink: 0;
        }
        .hud-chevron {
          width: 12px;
          height: 12px;
          opacity: 0.75;
          transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hud-pill[aria-expanded="true"] .hud-chevron {
          transform: rotate(180deg);
        }
        .hud-panel {
          position: absolute;
          right: 0;
          bottom: calc(100% + 10px);
          width: min(340px, calc(100vw - 28px));
          max-height: min(76dvh, 510px);
          overflow-y: auto;
          border-radius: 12px;
          border: 1px solid rgba(232, 230, 225, 0.16);
          background: rgba(14, 15, 19, 0.95);
          color: #f3f1ec;
          padding: 14px 15px;
          box-shadow: 0 18px 44px rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          transform-origin: bottom right;
          opacity: 1;
          transform: translateY(0) scale(1);
          transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1),
                      transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hud-panel[hidden] {
          display: none !important;
        }
        .hud-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(232, 230, 225, 0.1);
        }
        .hud-kicker {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          color: #c4a574;
          font-weight: 700;
          margin: 0 0 2px;
        }
        .hud-title {
          font-size: 15px;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
          line-height: 1.25;
        }
        .hud-close {
          appearance: none;
          border: 1px solid rgba(232, 230, 225, 0.14);
          background: rgba(255, 255, 255, 0.05);
          color: #e8e6e1;
          border-radius: 8px;
          min-width: 36px;
          min-height: 36px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 16px;
          line-height: 1;
          flex-shrink: 0;
        }
        .hud-close:hover,
        .hud-close:focus-visible {
          border-color: #c4a574;
          color: #ffffff;
          outline: none;
        }
        .hud-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px 10px;
          padding: 10px 0;
          border-bottom: 1px solid rgba(232, 230, 225, 0.1);
        }
        .hud-stat {
          min-width: 0;
        }
        .hud-stat--wide {
          grid-column: 1 / -1;
        }
        .hud-label {
          display: block;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #9e9a90;
          margin-bottom: 2px;
        }
        .hud-val {
          display: block;
          font-size: 12px;
          font-weight: 500;
          color: #f3f1ec;
          overflow-wrap: break-word;
        }
        .hud-pages,
        .hud-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          padding-top: 9px;
        }
        .hud-page-link {
          text-decoration: none;
          font-size: 11px;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 5px;
          border: 1px solid rgba(232, 230, 225, 0.16);
          background: rgba(255, 255, 255, 0.04);
          color: #e8e6e1;
        }
        .hud-page-link[aria-current="page"],
        .hud-page-link:hover,
        .hud-page-link:focus-visible {
          border-color: #c4a574;
          color: #14110c;
          background: #c4a574;
          outline: none;
        }
        .hud-tag {
          font-size: 11px;
          padding: 2px 7px;
          border-radius: 4px;
          background: rgba(196, 165, 116, 0.12);
          border: 1px solid rgba(196, 165, 116, 0.28);
          color: #dec396;
        }
        .hud-share {
          margin-top: 10px;
          padding-top: 9px;
          border-top: 1px solid rgba(232, 230, 225, 0.1);
        }
        .hud-share-row {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin-top: 5px;
        }
        .hud-share-btn {
          appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 32px;
          padding: 0 9px;
          border-radius: 6px;
          border: 1px solid rgba(232, 230, 225, 0.16);
          background: rgba(255, 255, 255, 0.05);
          color: #f3f1ec;
          text-decoration: none;
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
        }
        .hud-share-btn:hover,
        .hud-share-btn:focus-visible {
          border-color: #c4a574;
          background: rgba(196, 165, 116, 0.18);
          color: #ffffff;
          outline: 2px solid #c4a574;
          outline-offset: 1px;
        }
        .hud-nav {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 6px;
          margin-top: 11px;
          padding-top: 10px;
          border-top: 1px solid rgba(232, 230, 225, 0.1);
        }
        .hud-nav-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 38px;
          padding: 0 9px;
          border-radius: 7px;
          border: 1px solid rgba(232, 230, 225, 0.15);
          background: rgba(255, 255, 255, 0.04);
          color: #f3f1ec;
          text-decoration: none;
          font-size: 11.5px;
          font-weight: 600;
          white-space: nowrap;
        }
        .hud-nav-link--hub {
          background: #c4a574;
          border-color: #c4a574;
          color: #14110c;
        }
        .hud-nav-link:hover,
        .hud-nav-link:focus-visible {
          border-color: #c4a574;
          filter: brightness(1.08);
          outline: 2px solid #c4a574;
          outline-offset: 1px;
        }
        .hud-nav-link[aria-disabled="true"] {
          opacity: 0.35;
          pointer-events: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .hud-pill, .hud-chevron, .hud-panel {
            transition: none !important;
          }
        }
      </style>
      <div class="hud-wrap">
        <div class="hud-panel" id="hud-panel" role="region" aria-label="Daily build info" hidden>
          <div class="hud-head">
            <div>
              <p class="hud-kicker">Daily Builds &middot; ${this.#esc(buildLabel)}</p>
              <p class="hud-title">${this.#esc(data.title || data.slug)}</p>
            </div>
            <button type="button" class="hud-close" id="hud-close" aria-label="Close site info">&times;</button>
          </div>
          <div class="hud-grid">
            <div class="hud-stat">
              <span class="hud-label">Date</span>
              <span class="hud-val">${this.#esc(formattedDate)}</span>
            </div>
            <div class="hud-stat">
              <span class="hud-label">Scope</span>
              <span class="hud-val">${this.#esc(pageLabel)}</span>
            </div>
            <div class="hud-stat">
              <span class="hud-label">Layout Family</span>
              <span class="hud-val">${this.#esc(data.layoutFamily || 'Standard')}</span>
            </div>
            <div class="hud-stat">
              <span class="hud-label">Design Family</span>
              <span class="hud-val">${this.#esc(data.styleFamily || 'Classified')}</span>
            </div>
            <div class="hud-stat hud-stat--wide">
              <span class="hud-label">Typography</span>
              <span class="hud-val">${this.#esc(fonts)}</span>
            </div>
            ${
              data.signatureEffect || videos.length
                ? `<div class="hud-stat hud-stat--wide">
                    <span class="hud-label">Motion &amp; Video</span>
                    <span class="hud-val">${this.#esc(
                      [data.signatureEffect, videos.length ? `Video: ${videos.join(' + ')}` : '']
                        .filter(Boolean)
                        .join(' · ')
                    )}</span>
                  </div>`
                : ''
            }
          </div>
          ${
            pages.length > 1
              ? `<div class="hud-pages" aria-label="Site pages">
                  ${pages
                    .map(
                      (p) =>
                        `<a class="hud-page-link" href="./${this.#esc(p.name)}"${
                          p.name === data.currentPage ? ' aria-current="page"' : ''
                        }>/${this.#esc(p.name)}</a>`
                    )
                    .join('')}
                </div>`
              : ''
          }
          ${
            tags.length
              ? `<div class="hud-tags">${tags.map((t) => `<span class="hud-tag">#${this.#esc(t)}</span>`).join('')}</div>`
              : ''
          }
          <div class="hud-share" aria-label="Share this build">
            <span class="hud-label">Share This Build</span>
            <div class="hud-share-row">
              <button type="button" class="hud-share-btn" id="hud-share-native">Copy Link</button>
              <a class="hud-share-btn" target="_blank" rel="noopener noreferrer" href="https://twitter.com/intent/tweet?text=${encText}&amp;url=${encUrl}">X</a>
              <a class="hud-share-btn" target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}">LinkedIn</a>
              <a class="hud-share-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encText}%20${encUrl}">WhatsApp</a>
              <a class="hud-share-btn" href="mailto:?subject=${encSubject}&amp;body=${encText}%0A%0A${encUrl}">Email</a>
            </div>
          </div>
          <div class="hud-nav">
            <a class="hud-nav-link" ${
              data.prevSlug ? `href="../${this.#esc(data.prevSlug)}/home"` : 'aria-disabled="true"'
            } title="Older build">&larr; Prev</a>
            <a class="hud-nav-link hud-nav-link--hub" href="../">All Builds</a>
            <a class="hud-nav-link" ${
              data.nextSlug ? `href="../${this.#esc(data.nextSlug)}/home"` : 'aria-disabled="true"'
            } title="Newer build">Next &rarr;</a>
          </div>
        </div>
        <button type="button" class="hud-pill" id="hud-toggle" aria-expanded="false" aria-controls="hud-panel" aria-label="Toggle Daily Build stats (${this.#esc(buildLabel)})">
          <span class="hud-dot" aria-hidden="true"></span>
          <span>${this.#esc(buildLabel)}</span>
          <svg class="hud-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m18 15-6-6-6 6"/>
          </svg>
        </button>
      </div>
    `;

    const toggle = root.getElementById('hud-toggle');
    const panel = root.getElementById('hud-panel');
    const closeBtn = root.getElementById('hud-close');
    const shareBtn = root.getElementById('hud-share-native');

    if (shareBtn) {
      if (navigator.share) shareBtn.textContent = 'Share';
      shareBtn.addEventListener('click', async () => {
        if (navigator.share) {
          try {
            await navigator.share({ title: shareTitle, text: data.blurb || shareTitle, url: shareUrl });
            return;
          } catch {
            // Fall back to clipboard copy
          }
        }
        try {
          await navigator.clipboard.writeText(shareUrl);
          shareBtn.textContent = 'Copied!';
        } catch {
          shareBtn.textContent = 'Link Ready';
        }
        window.setTimeout(() => {
          shareBtn.textContent = navigator.share ? 'Share' : 'Copy Link';
        }, 1500);
      });
    }

    const setOpen = (open, returnFocus = false) => {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open && returnFocus) toggle.focus();
    };

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(panel.hidden);
    });

    closeBtn.addEventListener('click', () => setOpen(false, true));

    this._onDocClick = (e) => {
      if (panel.hidden) return;
      const path = e.composedPath ? e.composedPath() : [];
      if (!path.includes(this)) setOpen(false, false);
    };
    this._onKeyDown = (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        e.stopPropagation();
        setOpen(false, true);
      }
    };

    document.addEventListener('click', this._onDocClick);
    document.addEventListener('keydown', this._onKeyDown);
  }

  disconnectedCallback() {
    if (this._onDocClick) document.removeEventListener('click', this._onDocClick);
    if (this._onKeyDown) document.removeEventListener('keydown', this._onKeyDown);
  }

  #esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  #formatDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '—';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
}

if (!customElements.get('daily-build-hud')) {
  customElements.define('daily-build-hud', DailyBuildHud);
}
