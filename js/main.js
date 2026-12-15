/* Main Entry Point - Reelmark Hero */

import { onReady, prefersReducedMotion, onMediaChange } from './utils/dom.js';
import { CONFIG } from './config/constants.js';
import { initCarousel } from './components/carousel.js';
import { initCardExpander } from './components/card-expander.js';
import { initNavigation } from './components/navigation.js';
import { initHero } from './components/hero.js';
import { initAnnotations } from './components/annotations.js';
import { initEntranceAnimations } from './animations/entrance.js';

class ReelmarkHero {
  constructor() {
    this.u = 1;
    this.reducedMotion = false;
    this.modules = {};
    this.elements = {};
    this.resizeTimeout = null;
    this.removeMotionListener = null;
    this.handleResize = this.handleResize.bind(this);
  }

  init() {
    this.reducedMotion = prefersReducedMotion();
    this.updateScaleUnit();
    this.collectElements();
    this.initModules();

    if (this.reducedMotion) {
      document.documentElement.classList.remove('is-loading');
    } else {
      this.startEntranceAnimations();
    }

    this.removeMotionListener = onMediaChange('(prefers-reduced-motion: reduce)', (reduced) => {
      this.reducedMotion = reduced;
      this.forEachModule((m) => m.onReducedMotionChange?.(reduced));
    });
    window.addEventListener('resize', this.handleResize);
  }

  /**
   * --u = min(100vw/1440, 100vh/1080) on desktop. Elements are sized in
   * calc(N * var(--u)), so the frame itself is never transform-scaled.
   * Phones use a 640-unit width.
   */
  updateScaleUnit() {
    const { frame, breakpoints, carousel } = CONFIG;
    const isMobile = window.innerWidth <= breakpoints.mobile;
    const frameWidth = isMobile ? carousel.mobile.units : frame.width;
    this.u = Math.min(window.innerWidth / frameWidth, window.innerHeight / frame.height);
    document.documentElement.style.setProperty('--u', `${this.u}px`);
  }

  handleResize() {
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      this.updateScaleUnit();
      this.forEachModule((m) => m.onResize?.(this.u));
    }, 50);
  }

  forEachModule(fn) {
    Object.values(this.modules).forEach((m) => {
      if (m) fn(m);
    });
  }

  collectElements() {
    const $ = (s) => document.querySelector(s);
    this.elements = {
      topBar: $('.top-bar'),
      badge: $('.badge'),
      headline: $('.headline'),
      headlineLines: Array.from(document.querySelectorAll('.headline-line')),
      subline: $('.subline'),
      annotations: $('.annotations'),
      doodle: $('.doodle'),
      noteBeSeen: $('.note-be-seen'),
      arrowBeSeen: $('.arrow-be-seen'),
      noteZeroCost: $('.note-zero-cost'),
      arrowZeroCost: $('.arrow-zero-cost'),
      carousel: $('.carousel'),
      carouselTrack: $('.carousel-track'),
      ctaWrapper: $('.cta-wrapper'),
    };
  }

  initModules() {
    const el = this.elements;
    this.modules.navigation = initNavigation(el.topBar);
    this.modules.hero = initHero(el);
    this.modules.annotations = initAnnotations(el);
    if (el.carousel && el.carouselTrack) {
      this.modules.carousel = initCarousel(el.carousel, { reducedMotion: this.reducedMotion });
      this.modules.cardExpander = initCardExpander(this.modules.carousel);
    }
  }

  startEntranceAnimations() {
    initEntranceAnimations({ elements: this.elements, u: this.u });
  }

  destroy() {
    window.removeEventListener('resize', this.handleResize);
    this.removeMotionListener?.();
    clearTimeout(this.resizeTimeout);
    this.forEachModule((m) => m.destroy?.());
    this.modules = {};
  }
}

onReady(() => {
  const app = new ReelmarkHero();
  try {
    app.init();
  } finally {
    // Never leave the page hidden if something above throws.
    document.documentElement.classList.remove('is-loading');
  }
  window.reelmarkHero = app; // debugging handle
});
