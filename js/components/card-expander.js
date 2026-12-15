/* Card Expander — click-to-expand with FLIP animation
 *
 * Step 3 of the expand/collapse feature:
 *   - Click a card → pause carousel auto-rotation
 *   - FLIP animate the card to ~85% viewport, centred, flattened (rotateY(0))
 *   - Backdrop blur behind the expanded card
 *   - Inside: media stacked with gap: 0, vertical scroll
 *   - Close (X / backdrop / Esc / browser back) → FLIP back to the exact
 *     original slot + 3D angle, resume auto-scroll
 */

import { CONFIG } from '../config/constants.js';

const EXPAND_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EXPAND_DURATION = 620; // ms
const COLLAPSE_DURATION = 520; // ms
const EXPAND_WIDTH_FRAC = 0.86; // % of viewport width
const EXPAND_HEIGHT_FRAC = 0.86; // % of viewport height

export class CardExpander {
  constructor(carousel) {
    this.carousel = carousel;
    this.container = carousel.container;
    this.expandedCard = null;
    this.placeholder = null;
    this.backdrop = null;
    this.expanderEl = null;
    this.isOpen = false;
    this.animating = false;

    // Bind
    this.onCardClick = this.onCardClick.bind(this);
    this.onClose = this.onClose.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onPopState = this.onPopState.bind(this);

    this.container.addEventListener('click', this.onCardClick);
  }

  /* ---------- Open ---------- */

  onCardClick(e) {
    const cardEl = e.target.closest('.carousel-card');
    if (!cardEl || this.isOpen || this.animating) return;

    // Ignore clicks that were drags (movement threshold handled by carousel).
    if (this.carousel.wasDrag) return;

    e.stopPropagation();
    this.expand(cardEl);
  }

  expand(cardEl) {
    const cardData = this.carousel.cards.find((c) => c.el === cardEl);
    if (!cardData) return;

    this.isOpen = true;
    this.animating = true;
    this.expandedCard = cardData;

    // 1. Pause the carousel auto-rotation
    this.carousel.pauseForExpand();

    // 2. Record the card's CURRENT on-screen rect (First)
    const first = cardEl.getBoundingClientRect();

    // 3. Freeze the card: take it out of the per-frame render loop
    cardData.frozen = true;
    cardEl.classList.add('is-expanding');

    // 4. Push a history entry so browser Back closes the expanded view
    try {
      history.pushState({ reelmarkExpanded: true }, '');
    } catch {
      /* ignore */
    }
    window.addEventListener('popstate', this.onPopState);
    document.addEventListener('keydown', this.onKeyDown);

    // 5. Build the backdrop + expanded shell
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'expand-backdrop';
    document.body.appendChild(this.backdrop);

    this.expanderEl = document.createElement('div');
    this.expanderEl.className = 'expand-shell';
    this.expanderEl.setAttribute('role', 'dialog');
    this.expanderEl.setAttribute('aria-modal', 'true');
    this.expanderEl.setAttribute('aria-label', cardData.el.getAttribute('aria-label') || 'Product details');

    // Content inside: main image + full-page screenshot sequence
    const content = this.buildExpandedContent(cardData);
    this.expanderEl.appendChild(content);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'expand-close';
    closeBtn.setAttribute('aria-label', 'Yopish');
    closeBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    closeBtn.addEventListener('click', this.onClose);
    this.expanderEl.appendChild(closeBtn);

    document.body.appendChild(this.expanderEl);

    // 6. FLIP: position shell at the card's current rect, then animate to final
    const finalRect = this.computeFinalRect();
    this.expanderEl.style.left = `${first.left}px`;
    this.expanderEl.style.top = `${first.top}px`;
    this.expanderEl.style.width = `${first.width}px`;
    this.expanderEl.style.height = `${first.height}px`;
    this.expanderEl.style.borderRadius = this.currentCardRadius(cardData) + 'px';

    // Hide the original card while the clone animates
    cardEl.style.visibility = 'hidden';

    // Force layout, then animate to the final rect
    requestAnimationFrame(() => {
      this.expanderEl.style.transition = `left ${EXPAND_DURATION}ms ${EXPAND_EASING}, top ${EXPAND_DURATION}ms ${EXPAND_EASING}, width ${EXPAND_DURATION}ms ${EXPAND_EASING}, height ${EXPAND_DURATION}ms ${EXPAND_EASING}, border-radius ${EXPAND_DURATION}ms ${EXPAND_EASING}`;
      this.expanderEl.style.left = `${finalRect.left}px`;
      this.expanderEl.style.top = `${finalRect.top}px`;
      this.expanderEl.style.width = `${finalRect.width}px`;
      this.expanderEl.style.height = `${finalRect.height}px`;
      this.expanderEl.style.borderRadius = '18px';

      this.backdrop.classList.add('is-visible');
    });

    // Done
    setTimeout(() => {
      this.animating = false;
      this.expanderEl.classList.add('is-open');
    }, EXPAND_DURATION);
  }

  /* ---------- Content ---------- */

  buildExpandedContent(cardData) {
    const wrap = document.createElement('div');
    wrap.className = 'expand-content';

    const { product } = cardData;
    if (product) {
      // Product card: main image + UI sequence from assets/images/products/
      const heroImg = document.createElement('img');
      heroImg.src = product.src;
      heroImg.alt = product.name;
      heroImg.className = 'expand-media';
      wrap.appendChild(heroImg);

      // Full-page screenshot sequence (if configured)
      const seq = product.sequence || [];
      seq.forEach((src, i) => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = `${product.name} — ${i + 1}`;
        img.className = 'expand-media';
        wrap.appendChild(img);
      });
    } else {
      // Video tile card: show its video/poster, cover-fit
      const poster = cardData.poster;
      if (poster) {
        const img = document.createElement('img');
        img.src = poster.src;
        img.className = 'expand-media';
        wrap.appendChild(img);
      }
      if (cardData.video) {
        const vid = document.createElement('video');
        vid.src = cardData.video.src;
        vid.muted = true;
        vid.loop = true;
        vid.autoplay = true;
        vid.playsInline = true;
        vid.className = 'expand-media expand-media--video';
        vid.addEventListener('loadeddata', () => vid.play()?.catch(() => {}), { once: true });
        wrap.appendChild(vid);
      }
    }

    return wrap;
  }

  /* ---------- Close ---------- */

  onClose() {
    if (!this.isOpen || this.animating) return;
    this.animating = true;
    this.isOpen = false;

    const cardData = this.expandedCard;
    const cardEl = cardData?.el;

    // If the user navigated back via history, pop the extra entry
    if (history.state?.reelmarkExpanded) {
      try {
        history.back();
      } catch {
        /* ignore */
      }
    }

    // Unfreeze the card first so we know its target rect
    if (cardEl) {
      cardEl.style.visibility = '';
    }

    const last = this.expanderEl.getBoundingClientRect();

    // Get the card's CURRENT slot rect (carousel may have moved slightly —
    // geometry is frozen during expand, so it's the same as at expand time)
    const first = cardEl ? cardEl.getBoundingClientRect() : null;

    if (!cardEl || !first) {
      this.cleanup();
      return;
    }

    // FLIP back: animate the shell from its current rect to the card's slot
    this.expanderEl.classList.remove('is-open');
    this.expanderEl.style.transition = `left ${COLLAPSE_DURATION}ms ${EXPAND_EASING}, top ${COLLAPSE_DURATION}ms ${EXPAND_EASING}, width ${COLLAPSE_DURATION}ms ${EXPAND_EASING}, height ${COLLAPSE_DURATION}ms ${EXPAND_EASING}, border-radius ${COLLAPSE_DURATION}ms ${EXPAND_EASING}`;
    this.expanderEl.style.left = `${first.left}px`;
    this.expanderEl.style.top = `${first.top}px`;
    this.expanderEl.style.width = `${first.width}px`;
    this.expanderEl.style.height = `${first.height}px`;
    this.expanderEl.style.borderRadius = this.currentCardRadius(cardData) + 'px';

    this.backdrop.classList.remove('is-visible');

    setTimeout(() => {
      if (cardEl) cardEl.classList.remove('is-expanding');
      if (cardData) cardData.frozen = false;
      this.cleanup();
    }, COLLAPSE_DURATION);
  }

  cleanup() {
    this.expanderEl?.remove();
    this.backdrop?.remove();
    this.expanderEl = null;
    this.backdrop = null;
    this.expandedCard = null;
    this.animating = false;
    document.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('popstate', this.onPopState);

    // Resume the carousel auto-scroll
    this.carousel.resumeAfterExpand();
  }

  /* ---------- Helpers ---------- */

  computeFinalRect() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = vw * EXPAND_WIDTH_FRAC;
    const h = vh * EXPAND_HEIGHT_FRAC;
    return {
      left: (vw - w) / 2,
      top: (vh - h) / 2,
      width: w,
      height: h,
    };
  }

  /** Current border-radius of the card in px (matches clip-path rounding). */
  currentCardRadius(cardData) {
    const scale = this.carousel.scale || 1;
    return CONFIG.carousel.card.cornerRadius * scale;
  }

  onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      this.onClose();
    }
  }

  onPopState() {
    // Browser Back pressed while expanded → close
    if (this.isOpen) {
      this.isOpen = false;
      this.onCloseFromBack();
    }
  }

  onCloseFromBack() {
    // Same as onClose but without popping history again
    if (this.animating) return;
    this.animating = true;

    const cardData = this.expandedCard;
    const cardEl = cardData?.el;
    if (cardEl) cardEl.style.visibility = '';
    const first = cardEl ? cardEl.getBoundingClientRect() : null;

    if (!cardEl || !first) {
      this.cleanup();
      return;
    }

    this.expanderEl.classList.remove('is-open');
    this.expanderEl.style.transition = `left ${COLLAPSE_DURATION}ms ${EXPAND_EASING}, top ${COLLAPSE_DURATION}ms ${EXPAND_EASING}, width ${COLLAPSE_DURATION}ms ${EXPAND_EASING}, height ${COLLAPSE_DURATION}ms ${EXPAND_EASING}, border-radius ${COLLAPSE_DURATION}ms ${EXPAND_EASING}`;
    this.expanderEl.style.left = `${first.left}px`;
    this.expanderEl.style.top = `${first.top}px`;
    this.expanderEl.style.width = `${first.width}px`;
    this.expanderEl.style.height = `${first.height}px`;
    this.expanderEl.style.borderRadius = this.currentCardRadius(cardData) + 'px';

    this.backdrop.classList.remove('is-visible');

    setTimeout(() => {
      if (cardEl) cardEl.classList.remove('is-expanding');
      if (cardData) cardData.frozen = false;
      this.cleanup();
    }, COLLAPSE_DURATION);
  }

  destroy() {
    this.container.removeEventListener('click', this.onCardClick);
    document.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('popstate', this.onPopState);
    this.cleanup();
  }
}

export function initCardExpander(carousel) {
  return new CardExpander(carousel);
}