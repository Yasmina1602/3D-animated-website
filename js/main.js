/* Main entry point — ERA Gate */

import { onReady, prefersReducedMotion, onMediaChange } from './utils/dom.js';
import { fetchProducts } from './api.js';
import { CONFIG } from './config/constants.js';
import { initCarousel } from './components/carousel.js';
import { initProductDialog } from './components/product-dialog.js';
import { initCatalog } from './components/catalog.js';
import { initFloatingMenu, initNavigation } from './components/navigation.js';
import { initServices } from './components/services.js';
import { initPricing } from './components/pricing.js';
import { initContact } from './components/contact.js';
import { initEntranceAnimations } from './animations/entrance.js';

const $ = (s) => document.querySelector(s);

class App {
  constructor() {
    this.u = 1;
    this.resizeTimeout = null;
  }

  init() {
    const reducedMotion = prefersReducedMotion();
    this.updateScaleUnit();

    initNavigation($('.top-bar'));
    initFloatingMenu($('.top-bar'), $('.frame'));
    initServices($('.services'));
    initPricing($('.pricing'));
    initContact($('.contact'));
    if (!reducedMotion) this.startEntranceAnimations();
    window.addEventListener('resize', () => this.handleResize());
    this.loadProducts();
  }

  /** The page itself shows at once; products appear when the server answers. */
  async loadProducts() {
    const message = $('.catalog-message');
    let products;
    try {
      products = await fetchProducts();
    } catch {
      message.textContent = 'Mahsulotlarni yuklab bo‘lmadi. Sahifani yangilab ko‘ring.';
      return;
    }
    if (!products.length) {
      message.textContent = 'Hozircha mahsulot qo‘shilmagan.';
      return;
    }

    this.carousel = initCarousel($('.carousel'), products, { reducedMotion: prefersReducedMotion() });
    this.dialog = initProductDialog(this.carousel);
    initCatalog($('.catalog-grid'), products, (product, img) => this.dialog.open(product, img));
    onMediaChange('(prefers-reduced-motion: reduce)', (reduced) => this.carousel.onReducedMotionChange(reduced));
  }

  /**
   * Desktop: the hero is sized in calc(N * var(--u)) and fits the window,
   * down to a minimum scale. Phones and tablets are laid out in px
   * (css/responsive/stacked.css), so --u only drives small details there.
   */
  updateScaleUnit() {
    const { frame, stackedQuery, carousel } = CONFIG;
    const { innerWidth: w, innerHeight: h } = window;
    this.u = window.matchMedia(stackedQuery).matches
      ? Math.min(w / carousel.stacked.units, 1)
      : Math.max(Math.min(w / frame.width, h / frame.height), frame.minScale);
    document.documentElement.style.setProperty('--u', `${this.u}px`);
  }

  handleResize() {
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      this.updateScaleUnit();
      this.dialog?.onResize();
    }, 50);
  }

  startEntranceAnimations() {
    initEntranceAnimations({
      u: this.u,
      elements: {
        topBar: $('.top-bar'),
        badge: $('.badge'),
        headlineLines: Array.from(document.querySelectorAll('.headline-line')),
        subline: $('.subline'),
        carouselTrack: $('.carousel-track'),
        ctaWrapper: $('.cta-wrapper'),
        doodle: $('.doodle'),
        noteProducts: $('.note-products'),
        arrowProducts: $('.arrow-products'),
        noteLaunch: $('.note-launch'),
        arrowLaunch: $('.arrow-launch'),
      },
    });
  }
}

onReady(() => {
  const app = new App();
  try {
    app.init();
  } finally {
    // Never leave the page hidden if something above throws.
    document.documentElement.classList.remove('is-loading');
  }
  window.eraGate = app; // debugging handle
});
