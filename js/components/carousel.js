/* Carousel — curved, auto-scrolling, draggable row of product screenshots
 *
 *   - geometry maths  → config/constants.js
 *   - motion / input  → step(), pointer handlers
 */

import { CONFIG, calculateCardGeometry, cardTransform, loopLength } from '../config/constants.js';
import { createProductLabel } from './product-label.js';

const MAX_FLING = 4000; // u/s, guards against single-frame spikes

export class Carousel {
  constructor(container, products, { reducedMotion = false } = {}) {
    this.container = container;
    this.track = container.querySelector('.carousel-track');
    this.reducedMotion = reducedMotion;
    this.products = products;
    // Whole rounds of the products, at least minCards, so the ring has no seam
    this.cardCount = Math.ceil(CONFIG.carousel.minCards / products.length) * products.length;
    this.loop = loopLength(this.cardCount);
    this.cards = [];

    // Pixel mapping from frame units → container pixels
    this.scale = 1;
    this.originX = 0;
    this.originY = 0;
    this.viewWidth = 0;

    // Motion state (frame units)
    this.offset = 0;
    this.velocity = 0;
    this.drag = null;
    this.wasDrag = false;
    this.pausedForExpand = false;
    this.inView = true;

    this.clock = null;
    this.lastTime = null;
    this.rafId = null;

    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.preventDefault = (e) => e.preventDefault();

    this.build();
    this.measure();
    this.render();
    this.track.addEventListener('pointerdown', this.onPointerDown);
    this.track.addEventListener('dragstart', this.preventDefault);

    // Don't spend battery on a row that is scrolled out of view.
    this.observer = new IntersectionObserver((entries) => {
      this.inView = entries[entries.length - 1].isIntersecting;
    });
    this.observer.observe(container);

    // Re-measure whenever the band changes size: window resize, rotation, or
    // stylesheets that finish loading after this module has run.
    this.resizeObserver = new ResizeObserver(() => {
      this.measure();
      this.render();
    });
    this.resizeObserver.observe(container);

    if (!reducedMotion) this.start();
  }

  build() {
    for (let i = 0; i < this.cardCount; i++) {
      const product = this.products[i % this.products.length];
      const el = document.createElement('div');
      el.className = 'carousel-card';
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', product.name);
      el.tabIndex = 0;

      const img = document.createElement('img');
      img.className = 'carousel-product';
      img.src = product.image;
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      img.addEventListener('error', () => el.classList.add('is-media-failed'), { once: true });

      el.append(img, ...createProductLabel(product));
      this.track.appendChild(el);
      this.cards.push({ index: i, product, el, hidden: false, frozen: false });
    }
  }

  /* ---------- Geometry → DOM ---------- */

  measure() {
    const rect = this.container.getBoundingClientRect();
    const { centerX, card, stacked } = CONFIG.carousel;

    this.viewWidth = rect.width;
    if (window.matchMedia(CONFIG.stackedQuery).matches) {
      // Centred in the band; never taller than the band.
      this.scale = Math.min(rect.width / stacked.units, rect.height / stacked.maxCardUnits);
      this.originY = rect.height / 2 - card.verticalCenterBase * this.scale;
    } else {
      this.scale = rect.height / CONFIG.frame.height;
      this.originY = 0;
    }
    this.originX = rect.width / 2 - centerX * this.scale;

    // Layout size is fixed here; per frame only the transform changes.
    for (const { el } of this.cards) {
      el.style.width = `${card.boxWidth * this.scale}px`;
      el.style.height = `${card.boxHeight * this.scale}px`;
      el.style.borderRadius = `${card.cornerRadius * this.scale}px`;
    }
  }

  renderCard(c, { force = false } = {}) {
    const s = this.scale;
    const g = calculateCardGeometry(c.index, this.offset, this.loop);
    const x = this.originX + g.left * s;

    const visible = x + g.width * s > -1 && x < this.viewWidth + 1;
    if (visible === c.hidden) {
      c.hidden = !visible;
      if (!c.frozen) c.el.style.visibility = visible ? '' : 'hidden';
    }
    if (visible || force) c.el.style.transform = cardTransform(g, s, this.originX, this.originY);
  }

  render() {
    for (const c of this.cards) {
      if (!c.frozen) this.renderCard(c);
    }
  }

  /** Recompute a card's slot and return its viewport rect. */
  getCardRect(card) {
    this.renderCard(card, { force: true });
    return card.el.getBoundingClientRect();
  }

  /* ---------- Motion ---------- */

  now() {
    const t = this.clock?.currentTime;
    return typeof t === 'number' ? t : performance.now();
  }

  start() {
    if (this.rafId) return;
    if (!this.clock) {
      this.clock = document.documentElement.animate([], { duration: CONFIG.clockDuration });
    }
    this.lastTime = null;
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      this.step();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  step() {
    const t = this.now();
    const dt = this.lastTime === null ? 0 : Math.min((t - this.lastTime) / 1000, 0.1);
    this.lastTime = t;
    if (!this.inView || this.pausedForExpand) return;

    if (!this.drag) {
      const { speed, velocityDecay } = CONFIG.carousel;
      // Hold still while a card has keyboard focus, so it can't drift away.
      const auto = this.track.querySelector(':focus-visible') ? 0 : speed;
      this.offset += (auto + this.velocity) * dt;
      this.velocity *= Math.pow(1 - velocityDecay, dt);
      if (Math.abs(this.velocity) < 0.5) this.velocity = 0;
    }
    this.offset %= this.loop;
    this.render();
  }

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.clock?.cancel();
    this.clock = null;
  }

  /* ---------- Used by ProductDialog ---------- */

  pauseForExpand() {
    this.pausedForExpand = true;
    this.velocity = 0;
    this.endDrag();
  }

  resumeAfterExpand() {
    this.pausedForExpand = false;
    this.lastTime = null; // avoid a dt jump when the loop resumes
  }

  /* ---------- Input ---------- */

  onPointerDown(e) {
    if (this.drag) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!e.target.closest('.carousel-card')) return;

    this.drag = { id: e.pointerId, lastX: e.clientX, lastT: performance.now(), startX: e.clientX, moved: false };
    this.wasDrag = false;
    this.velocity = 0;
    this.container.classList.add('is-dragging');
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    e.preventDefault();
  }

  onPointerMove(e) {
    if (!this.drag || e.pointerId !== this.drag.id) return;
    const now = performance.now();
    const du = (e.clientX - this.drag.lastX) / this.scale; // 1:1 with the pointer
    const dt = (now - this.drag.lastT) / 1000;

    this.offset -= du;
    if (Math.abs(e.clientX - this.drag.startX) > 6) this.drag.moved = true;
    if (dt > 0) {
      const v = Math.max(-MAX_FLING, Math.min(MAX_FLING, -du / dt));
      this.velocity = this.velocity * 0.3 + v * 0.7; // light smoothing
    }
    this.drag.lastX = e.clientX;
    this.drag.lastT = now;

    if (!this.rafId) this.render(); // reduced motion: no loop running
  }

  onPointerUp(e) {
    if (!this.drag || e.pointerId !== this.drag.id) return;
    // A pause before release means no fling.
    if (!this.rafId || performance.now() - this.drag.lastT > 100) this.velocity = 0;
    this.wasDrag = this.drag.moved;
    this.endDrag();
  }

  endDrag() {
    this.drag = null;
    this.container.classList.remove('is-dragging');
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }

  /* ---------- App hooks ---------- */

  onReducedMotionChange(reduced) {
    this.reducedMotion = reduced;
    if (reduced) this.stop();
    else this.start();
  }
}

export function initCarousel(container, products, options) {
  return new Carousel(container, products, options);
}
