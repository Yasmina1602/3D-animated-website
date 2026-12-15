/* Card Expander — click-to-expand with FLIP animation
 *
 *   - Click (or Enter/Space) on a card → pause carousel auto-rotation
 *   - FLIP animate the card from its curved slot to a centred view
 *   - Blurred backdrop behind the expanded card; clicking backdrop / X / Esc / Back
 *     reverses the FLIP back to the card's exact slot and resumes the carousel
 */

import { CONFIG } from '../config/constants.js';

const EXPAND_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EXPAND_DURATION = 560; // ms
const COLLAPSE_DURATION = 460; // ms
const MAX_VIEWPORT_WIDTH_FRAC = 0.88;
const MAX_VIEWPORT_HEIGHT_FRAC = 0.86;
const TRANSITION_PROPS = ['left', 'top', 'width', 'height', 'border-radius'];

export class CardExpander {
  constructor(carousel) {
    this.carousel = carousel;
    this.container = carousel.container;
    this.expandedCard = null;
    this.backdrop = null;
    this.expanderEl = null;
    this.closeBtn = null;
    this.previousFocus = null;
    this.isOpen = false;
    this.closing = false;
    this.animTimer = null;

    this.onCardClick = this.onCardClick.bind(this);
    this.onCardKeyDown = this.onCardKeyDown.bind(this);
    this.onClose = this.onClose.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onPopState = this.onPopState.bind(this);

    this.container.addEventListener('click', this.onCardClick);
    this.container.addEventListener('keydown', this.onCardKeyDown);
  }

  /* ---------- Open ---------- */

  onCardClick(e) {
    const cardEl = e.target.closest('.carousel-card');
    if (!cardEl || this.isOpen || this.closing) return;
    if (this.carousel.wasDrag) return;

    e.stopPropagation();
    this.expand(cardEl);
  }

  onCardKeyDown(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const cardEl = e.target.closest('.carousel-card');
    if (!cardEl || this.isOpen || this.closing) return;

    e.preventDefault();
    this.expand(cardEl);
  }

  expand(cardEl) {
    const cardData = this.carousel.cards.find((c) => c.el === cardEl);
    if (!cardData) return;

    this.isOpen = true;
    this.closing = false;
    this.expandedCard = cardData;
    this.previousFocus = document.activeElement;
    clearTimeout(this.animTimer);

    // 1. Pause carousel rotation while expanded
    this.carousel.pauseForExpand();

    // 2. Capture the card's current viewport rect (First) and freeze its slot
    const first = cardEl.getBoundingClientRect();
    cardData.frozen = true;
    cardEl.classList.add('is-expanding');
    cardEl.style.visibility = 'hidden';

    // 3. History entry so browser Back closes the expanded card
    try {
      history.pushState({ reelmarkExpanded: true }, '');
    } catch {
      /* ignore */
    }
    window.addEventListener('popstate', this.onPopState);
    document.addEventListener('keydown', this.onKeyDown);

    // 4. Build backdrop + shell + sibling close button
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'expand-backdrop';
    this.backdrop.addEventListener('click', this.onClose);

    this.expanderEl = document.createElement('div');
    this.expanderEl.className = 'expand-shell';
    this.expanderEl.setAttribute('role', 'dialog');
    this.expanderEl.setAttribute('aria-modal', 'true');
    this.expanderEl.setAttribute('aria-label', cardEl.getAttribute('aria-label') || 'Preview');
    this.expanderEl.appendChild(this.buildExpandedContent(cardData));

    this.closeBtn = document.createElement('button');
    this.closeBtn.type = 'button';
    this.closeBtn.className = 'expand-close';
    this.closeBtn.setAttribute('aria-label', 'Close');
    this.closeBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    this.closeBtn.addEventListener('click', this.onClose);

    document.body.append(this.backdrop, this.expanderEl, this.closeBtn);

    // 5. FLIP from card's current rect to centred target rect
    const finalRect = this.computeFinalRect(cardData);
    const reduced = this.carousel.reducedMotion;
    const duration = reduced ? 0 : EXPAND_DURATION;

    if (reduced) {
      this.applyRect(finalRect, 18);
      this.backdrop.classList.add('is-visible');
      this.expanderEl.classList.add('is-open');
      this.closeBtn.focus({ preventScroll: true });
      return;
    }

    this.applyRect(first, this.currentCardRadius());
    this.expanderEl.getBoundingClientRect(); // commit initial FLIP frame

    requestAnimationFrame(() => {
      if (!this.expanderEl || this.closing) return;
      this.setTransition(duration);
      this.applyRect(finalRect, 18);
      this.backdrop.classList.add('is-visible');
    });

    this.animTimer = setTimeout(() => {
      this.expanderEl?.classList.add('is-open');
      this.closeBtn?.focus({ preventScroll: true });
    }, duration);
  }

  /* ---------- Content ---------- */

  buildExpandedContent(cardData) {
    if (cardData.product) {
      const wrap = document.createElement('div');
      wrap.className = 'expand-content';

      const img = document.createElement('img');
      img.src = cardData.product.src;
      img.alt = cardData.product.name;
      img.className = 'expand-media';
      wrap.appendChild(img);
      return wrap;
    }

    // Video tile card: render only this card's single tile from the shared 5×2 grid
    const stage = document.createElement('div');
    stage.className = 'expand-tile-stage';

    const { gridCols, gridRows } = CONFIG.media;
    const tile = cardData.tile ?? 0;
    const col = tile % gridCols;
    const row = Math.floor(tile / gridCols) % gridRows;
    const tileCss = `width:${gridCols * 100}%;height:${gridRows * 100}%;left:${-col * 100}%;top:${-row * 100}%;`;

    if (cardData.poster) {
      const poster = document.createElement('img');
      poster.src = cardData.poster.src;
      poster.alt = '';
      poster.className = 'expand-tile-media expand-tile-poster';
      poster.style.cssText = tileCss;
      stage.appendChild(poster);
    }

    if (cardData.video && !this.carousel.reducedMotion) {
      const vid = document.createElement('video');
      vid.src = cardData.video.currentSrc || cardData.video.src;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.loop = true;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.disablePictureInPicture = true;
      vid.className = 'expand-tile-media expand-tile-video';
      vid.style.cssText = tileCss;

      const revealVideo = () => {
        if (cardData.video?.readyState >= 2) {
          vid.currentTime = cardData.video.currentTime;
        }
        vid.classList.add('is-ready');
        vid.play()?.catch(() => {});
      };

      if (vid.readyState >= 2) {
        revealVideo();
      } else {
        vid.addEventListener('loadeddata', revealVideo, { once: true });
      }
      stage.appendChild(vid);
    }

    return stage;
  }

  /* ---------- Close ---------- */

  onClose() {
    this.close({ popHistory: true });
  }

  close({ popHistory = true } = {}) {
    if (!this.isOpen || this.closing) return;
    this.isOpen = false;
    this.closing = true;
    clearTimeout(this.animTimer);

    // Detach popstate before popping so history.back() doesn't re-enter close()
    window.removeEventListener('popstate', this.onPopState);
    if (popHistory && history.state?.reelmarkExpanded) {
      try {
        history.back();
      } catch {
        /* ignore */
      }
    }

    const cardData = this.expandedCard;
    const cardEl = cardData?.el;
    const targetRect = cardData ? this.carousel.getCardRect(cardData) : null;
    const reduced = this.carousel.reducedMotion;

    if (!cardEl || !targetRect || reduced) {
      this.finishClose();
      return;
    }

    // Freeze current animated box before reversing transition back to the card slot
    const current = this.expanderEl.getBoundingClientRect();
    this.expanderEl.classList.remove('is-open');
    this.setTransition(0);
    this.applyRect(current, parseFloat(getComputedStyle(this.expanderEl).borderRadius) || 18);
    this.expanderEl.getBoundingClientRect();

    requestAnimationFrame(() => {
      if (!this.expanderEl) return;
      this.setTransition(COLLAPSE_DURATION);
      this.applyRect(targetRect, this.currentCardRadius());
      this.backdrop?.classList.remove('is-visible');
    });

    this.animTimer = setTimeout(() => this.finishClose(), COLLAPSE_DURATION);
  }

  finishClose() {
    const cardData = this.expandedCard;
    const cardEl = cardData?.el;
    if (cardEl) {
      cardEl.style.visibility = cardData.hidden ? 'hidden' : '';
      cardEl.classList.remove('is-expanding');
    }
    if (cardData) {
      cardData.frozen = false;
    }

    const restoreTarget = this.previousFocus;
    this.cleanup();
    if (restoreTarget && document.contains(restoreTarget)) {
      restoreTarget.focus({ preventScroll: true });
    }
  }

  cleanup() {
    clearTimeout(this.animTimer);
    this.animTimer = null;
    this.expanderEl?.remove();
    this.backdrop?.remove();
    this.closeBtn?.remove();
    this.expanderEl = null;
    this.backdrop = null;
    this.closeBtn = null;
    this.expandedCard = null;
    this.previousFocus = null;
    this.isOpen = false;
    this.closing = false;
    document.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('popstate', this.onPopState);
    this.carousel.resumeAfterExpand();
  }

  /* ---------- Geometry & Events ---------- */

  computeFinalRect(cardData) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxW = vw * MAX_VIEWPORT_WIDTH_FRAC;
    const maxH = vh * MAX_VIEWPORT_HEIGHT_FRAC;

    let ratio = CONFIG.media.tileWidth / CONFIG.media.tileHeight;
    let capW = maxW;
    let capH = Math.min(maxH, 780);

    if (cardData?.product) {
      const nw = cardData.img?.naturalWidth || 960;
      const nh = cardData.img?.naturalHeight || 600;
      ratio = nw / nh;
      capW = Math.min(maxW, Math.max(nw * 1.55, 720));
      capH = Math.min(maxH, Math.max(nh * 1.55, 520));
    }

    let w = capH * ratio;
    let h = capH;
    if (w > capW) {
      w = capW;
      h = w / ratio;
    }

    return {
      left: (vw - w) / 2,
      top: (vh - h) / 2,
      width: w,
      height: h,
    };
  }

  applyRect(rect, radiusPx) {
    const s = this.expanderEl.style;
    s.left = `${rect.left.toFixed(2)}px`;
    s.top = `${rect.top.toFixed(2)}px`;
    s.width = `${rect.width.toFixed(2)}px`;
    s.height = `${rect.height.toFixed(2)}px`;
    s.borderRadius = `${radiusPx.toFixed(2)}px`;
  }

  setTransition(durationMs) {
    this.expanderEl.style.transition =
      durationMs > 0
        ? TRANSITION_PROPS.map((prop) => `${prop} ${durationMs}ms ${EXPAND_EASING}`).join(', ')
        : 'none';
  }

  currentCardRadius() {
    return CONFIG.carousel.card.cornerRadius * (this.carousel.scale || 1);
  }

  onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      this.close({ popHistory: true });
    }
  }

  onPopState() {
    if (this.isOpen) {
      this.close({ popHistory: false });
    }
  }

  onResize() {
    if (!this.isOpen || this.closing || !this.expanderEl) return;
    this.setTransition(0);
    this.applyRect(this.computeFinalRect(this.expandedCard), 18);
  }

  destroy() {
    this.container.removeEventListener('click', this.onCardClick);
    this.container.removeEventListener('keydown', this.onCardKeyDown);
    this.cleanup();
  }
}

export function initCardExpander(carousel) {
  return new CardExpander(carousel);
}
