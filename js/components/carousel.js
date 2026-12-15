/* Carousel Component — curved, auto-scrolling, draggable video row
 *
 * Responsibilities kept separate:
 *   - geometry maths  → config/constants.js (calculateCardGeometry, cardClipPath, tileLayout)
 *   - media / sync    → build(), onVideoReady(), syncVideos()
 *   - motion / input  → step(), pointer handlers
 */

import {
  CONFIG,
  calculateCardGeometry,
  cardClipPath,
  tileLayout,
  loopLength,
  assignCardContent,
} from '../config/constants.js';

const PLAY_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';

const MAX_FLING = 4000; // u/s, guards against single-frame spikes
const SYNC_INTERVAL = 250; // ms between drift corrections
const SYNC_TOLERANCE = 0.02; // s — below this, play at normal rate
const SYNC_HARD_SEEK = 0.5; // s — above this, seek instead of nudging

export class Carousel {
  constructor(container, { reducedMotion = false } = {}) {
    this.container = container;
    this.track = container.querySelector('.carousel-track');
    this.reducedMotion = reducedMotion;

    this.cards = [];
    this.videos = [];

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

    // Clock / loop
    this.clock = null;
    this.lastTime = null;
    this.lastSync = 0;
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
    this.track.addEventListener('contextmenu', this.preventDefault);

    if (!reducedMotion) this.start();
  }

  /* ---------- Media ---------- */

  build() {
    const { poster: posterSrc, video: videoSrc } = CONFIG.media;
    const contents = assignCardContent();

    contents.forEach((content, i) => {
      const el = document.createElement('div');
      el.className = 'carousel-card';
      el.dataset.index = String(i);
      el.setAttribute('role', 'button');
      el.tabIndex = 0;

      const icon = document.createElement('span');
      icon.className = 'card-play-icon';
      icon.innerHTML = PLAY_ICON;

      // Product card: one still screenshot, cover-fitted.
      if (content.type === 'product') {
        const { name, src, position } = content.product;
        el.classList.add('carousel-card--product');
        el.setAttribute('aria-label', name);
        const img = document.createElement('img');
        img.className = 'carousel-product';
        img.src = src;
        img.alt = name;
        img.draggable = false;
        img.decoding = 'async';
        img.style.objectPosition = position;
        img.addEventListener('error', () => el.classList.add('is-media-failed'), { once: true });
        el.append(img, icon);
        this.track.appendChild(el);
        this.cards.push({
          index: i,
          type: 'product',
          product: content.product,
          tile: null,
          el,
          img,
          poster: null,
          video: null,
          icon,
          hidden: false,
        });
        return;
      }

      // Video card: its own tile of the shared 5×2 grid.
      el.setAttribute('aria-label', `Product reel ${i + 1}`);
      const poster = document.createElement('img');
      poster.className = 'carousel-poster';
      poster.src = posterSrc;
      poster.alt = '';
      poster.draggable = false;
      poster.decoding = 'async';
      poster.addEventListener('error', () => el.classList.add('is-media-failed'), { once: true });
      el.appendChild(poster);

      let video = null;
      if (!this.reducedMotion) {
        video = document.createElement('video');
        video.className = 'carousel-video';
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.autoplay = true;
        video.preload = 'auto';
        video.disablePictureInPicture = true;
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.setAttribute('aria-hidden', 'true');
        video.tabIndex = -1;
        video.addEventListener('loadeddata', () => this.onVideoReady(video), { once: true });
        video.addEventListener('error', () => this.onVideoError(video), { once: true });
        el.appendChild(video);
        this.videos.push(video);
      }

      el.appendChild(icon);
      this.track.appendChild(el);
      this.cards.push({
        index: i,
        type: 'tile',
        product: null,
        tile: content.tile,
        el,
        img: null,
        poster,
        video,
        icon,
        hidden: false,
      });
    });

    if (this.videos.length) this.loadSharedVideo(videoSrc);
  }

  /**
   * Download the clip once and give all ten <video> elements the same
   * blob URL. The CDN sends no Cache-Control header, so ten plain src
   * attributes can mean ten separate downloads (3 MB each).
   * Falls back to the direct URL if fetch/CORS fails.
   */
  async loadSharedVideo(src) {
    let url = src;
    this.fetchController = new AbortController();
    try {
      const res = await fetch(src, { mode: 'cors', signal: this.fetchController.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      if (this.destroyed) return;
      this.blobUrl = URL.createObjectURL(blob);
      url = this.blobUrl;
    } catch {
      // Aborted, offline or CORS failure → direct URL (browser HTTP cache may still help).
    }
    this.fetchController = null;
    if (this.destroyed) return;
    this.videos.forEach((v) => {
      v.src = url;
    });
  }

  onVideoReady(video) {
    // Join the timeline of any video already playing, then fade in.
    const ref = this.videos.find((v) => v !== video && v.readyState >= 2 && !v.paused);
    if (ref) video.currentTime = ref.currentTime;
    video.classList.add('is-ready');
    if (!this.reducedMotion) video.play()?.catch(() => {});
  }

  onVideoError(video) {
    // Poster stays visible underneath; drop the broken element.
    this.videos = this.videos.filter((v) => v !== video);
    const card = this.cards.find((c) => c.video === video);
    if (card) card.video = null;
    video.remove();
  }

  /**
   * Keep all clips on the reference clip's timestamp. Small drift is
   * corrected by nudging playbackRate (no seek, so no stall); only a
   * large drift triggers a hard seek.
   */
  syncVideos() {
    const playing = this.videos.filter((v) => v.readyState >= 2 && !v.paused && !v.seeking);
    if (playing.length < 2) return;
    const ref = playing[0];
    ref.playbackRate = 1;
    const t = ref.currentTime;
    const dur = ref.duration || 5;
    for (let i = 1; i < playing.length; i++) {
      const v = playing[i];
      let diff = t - v.currentTime; // > 0: v is behind
      if (diff > dur / 2) diff -= dur; // loop wrap-around
      else if (diff < -dur / 2) diff += dur;

      if (Math.abs(diff) > SYNC_HARD_SEEK) {
        v.currentTime = t;
        v.playbackRate = 1;
      } else if (Math.abs(diff) > SYNC_TOLERANCE) {
        v.playbackRate = 1 + Math.max(-0.15, Math.min(0.15, diff * 1.5));
      } else {
        v.playbackRate = 1;
      }
    }
  }

  /* ---------- Geometry → DOM ---------- */

  measure() {
    const rect = this.container.getBoundingClientRect();
    const { centerX, card } = CONFIG.carousel;
    const { units, maxCardUnits } = CONFIG.carousel.mobile;
    const isMobile = window.matchMedia(`(max-width: ${CONFIG.breakpoints.mobile}px)`).matches;

    this.viewWidth = rect.width;
    if (isMobile) {
      // 640-unit scale, centred in the band; never taller than the band.
      this.scale = Math.min(rect.width / units, rect.height / maxCardUnits);
      this.originX = rect.width / 2 - centerX * this.scale;
      this.originY = rect.height / 2 - card.verticalCenterBase * this.scale;
    } else {
      // Container spans 100vw horizontally and 1080u vertically inside .frame-inner.
      this.scale = rect.height / CONFIG.frame.height;
      this.originX = rect.width / 2 - centerX * this.scale;
      this.originY = 0;
    }
    this.container.style.setProperty('--card-scale', String(this.scale));
  }

  renderCard(c, { force = false } = {}) {
    const s = this.scale;
    const g = calculateCardGeometry(c.index, this.offset);
    const x = this.originX + g.left * s;
    const w = g.width * s;

    const visible = x + w > -1 && x < this.viewWidth + 1;
    if (!visible && !force) {
      if (!c.hidden) {
        c.el.style.visibility = 'hidden';
        c.hidden = true;
      }
      return;
    }
    if (visible && c.hidden) {
      c.el.style.visibility = '';
      c.hidden = false;
    }

    const y = this.originY + g.top * s;
    const h = g.height * s;
    const style = c.el.style;
    style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    style.width = `${w.toFixed(2)}px`;
    style.height = `${h.toFixed(2)}px`;
    style.clipPath = `path('${cardClipPath(g, s)}')`;

    // Fade/blur only near the offscreen wrap seam on ultrawide displays;
    // visible screen-edge progressive blur is handled by .carousel-edge layers.
    const halfLoop = loopLength() / 2;
    const seamStart = halfLoop * 0.9;
    const seamP = Math.max(0, Math.min(1, (Math.abs(g.t) - seamStart) / (halfLoop - seamStart)));
    if (seamP > 0.005) {
      const smooth = seamP * seamP * (3 - 2 * seamP);
      style.opacity = (1 - smooth).toFixed(3);
    } else if (style.opacity) {
      style.opacity = '';
    }

    if (c.poster) {
      const m = tileLayout(c.tile, w, h);
      const mediaCss = `left:${m.left.toFixed(2)}px;top:${m.top.toFixed(2)}px;width:${m.width.toFixed(2)}px;height:${m.height.toFixed(2)}px`;
      c.poster.style.cssText = mediaCss;
      if (c.video) c.video.style.cssText = mediaCss;
    }

    // Play icon sits at the bottom-left, inside the slanted lower edge.
    const lowerGap = (g.height - g.heightLeft) / 2;
    c.icon.style.bottom = `${((lowerGap + 14) * s).toFixed(2)}px`;
    c.icon.style.left = `${(14 * s).toFixed(2)}px`;
  }

  render() {
    for (const c of this.cards) {
      if (c.frozen) continue; // card is expanded; its slot is frozen
      this.renderCard(c);
    }
  }

  /** Recompute a card's slot transform and return its viewport rect. */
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
      // Long-running Web Animations clock; the scroll is derived from its time.
      this.clock = document.documentElement.animate([], { duration: CONFIG.animation.clockDuration });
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

    if (!this.drag && !this.pausedForExpand) {
      const { speed, velocityDecay } = CONFIG.carousel;
      this.offset += (speed + this.velocity) * dt;
      this.velocity *= Math.pow(1 - velocityDecay, dt);
      if (Math.abs(this.velocity) < 0.5) this.velocity = 0;
    }
    this.offset %= loopLength(); // keep the number small; geometry wraps per card

    this.render();

    if (t - this.lastSync > SYNC_INTERVAL) {
      this.lastSync = t;
      this.syncVideos();
    }
  }

  /* ---------- Expand/Collapse support (used by CardExpander) ---------- */

  /** Pause auto-scroll + fling while a card is expanded. */
  pauseForExpand() {
    this.pausedForExpand = true;
    this.velocity = 0;
    this.drag = null;
    this.removeWindowListeners();
  }

  /** Resume auto-scroll after the expanded card closes. */
  resumeAfterExpand() {
    this.pausedForExpand = false;
    this.lastTime = null; // avoid a dt jump when the loop resumes
  }

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    if (this.clock) this.clock.cancel();
    this.clock = null;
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
    const dx = e.clientX - this.drag.lastX;
    const du = dx / this.scale; // 1:1 with the pointer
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
    if (performance.now() - this.drag.lastT > 100) this.velocity = 0;
    if (!this.rafId) this.velocity = 0;
    this.wasDrag = this.drag.moved === true;
    this.drag = null;
    this.container.classList.remove('is-dragging');
    this.removeWindowListeners();
  }

  removeWindowListeners() {
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }

  /* ---------- App hooks ---------- */

  onResize() {
    this.measure();
    this.render();
  }

  onReducedMotionChange(reduced) {
    this.reducedMotion = reduced;
    if (reduced) {
      this.stop();
      this.videos.forEach((v) => v.pause());
    } else {
      this.videos.forEach((v) => v.play()?.catch(() => {}));
      this.start();
    }
  }

  destroy() {
    this.destroyed = true;
    this.fetchController?.abort();
    this.stop();
    this.removeWindowListeners();
    this.track.removeEventListener('pointerdown', this.onPointerDown);
    this.track.removeEventListener('dragstart', this.preventDefault);
    this.track.removeEventListener('contextmenu', this.preventDefault);
    this.videos.forEach((v) => {
      v.pause();
      v.removeAttribute('src');
      v.load();
    });
    if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
    this.blobUrl = null;
    this.track.replaceChildren();
    this.cards = [];
    this.videos = [];
  }
}

export function initCarousel(container, options) {
  return new Carousel(container, options);
}
