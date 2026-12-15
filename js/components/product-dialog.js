/* Product dialog — opens from a carousel card or a catalogue card.
 * The image grows from the clicked picture (FLIP) and shrinks back on close.
 * Closes with the X button, the backdrop, Esc or the browser's Back button.
 */

import { CONFIG } from '../config/constants.js';
import { createOrderForm } from './order-form.js';

const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const OPEN_MS = 560;
const CLOSE_MS = 460;
const RADIUS = 20;
const INFO_WIDTH = 380;
const IMAGE_RATIO = 850 / 1400;

const CLOSE_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

export class ProductDialog {
  constructor(carousel) {
    this.carousel = carousel;
    this.page = document.querySelector('main');
    this.state = 'closed'; // closed | open | closing
    this.timer = null;

    this.onKeyDown = this.onKeyDown.bind(this);
    this.onPopState = () => this.close({ popHistory: false });

    carousel.track.addEventListener('click', (e) => {
      if (!carousel.wasDrag) this.openCard(e.target.closest('.carousel-card'));
    });
    carousel.track.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      this.openCard(e.target.closest('.carousel-card'));
    });
  }

  /* ---------- Open ---------- */

  openCard(cardEl) {
    const card = this.carousel.cards.find((c) => c.el === cardEl);
    if (card) this.open(card.product, card.el, card);
  }

  /**
   * @param {object} product  product from /api/products
   * @param {Element} source  picture the dialog grows from
   * @param {object} [card]   carousel card, when opened from the carousel
   */
  open(product, source, card = null) {
    if (this.state !== 'closed') return;
    this.state = 'open';
    this.source = source;
    this.card = card;
    this.previousFocus = document.activeElement;

    this.carousel.pauseForExpand();
    const first = source.getBoundingClientRect();
    if (card) card.frozen = true;
    source.style.visibility = 'hidden';

    this.build(product);
    this.page.inert = true; // keeps focus and screen readers inside the dialog
    document.addEventListener('keydown', this.onKeyDown);
    history.pushState({ productDialog: true }, '');
    window.addEventListener('popstate', this.onPopState);

    const duration = this.carousel.reducedMotion ? 0 : OPEN_MS;
    this.place(this.sourceLayout(first), 0);
    this.shell.getBoundingClientRect(); // commit the first FLIP frame
    this.place(this.finalLayout(), duration);
    this.backdrop.classList.add('is-visible');
    this.closeBtn.focus({ preventScroll: true });
    this.timer = setTimeout(() => this.shell.classList.add('is-open'), duration * 0.6);
  }

  build(product) {
    this.backdrop = el('div', 'dialog-backdrop');
    this.backdrop.addEventListener('click', () => this.close());
    this.backdrop.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

    this.shell = el('div', 'dialog-shell');
    this.shell.setAttribute('role', 'dialog');
    this.shell.setAttribute('aria-modal', 'true');
    this.shell.setAttribute('aria-labelledby', 'dialog-title');

    this.image = el('img', 'dialog-image');
    this.image.src = product.image;
    this.image.alt = `${product.name} dasturining ko‘rinishi`;

    const title = el('h2', 'dialog-title', product.name);
    title.id = 'dialog-title';
    this.details = el('div', 'dialog-details');
    this.details.append(el('p', 'dialog-description', product.description));
    if (product.features.length) {
      const features = el('ul', 'dialog-features');
      features.append(...product.features.map((f) => el('li', '', f)));
      this.details.append(features);
    }
    const orderBtn = el('button', 'btn dialog-button', 'Buyurtma berish');
    orderBtn.type = 'button';
    orderBtn.addEventListener('click', () => this.showForm(product));
    this.details.append(orderBtn);

    this.info = el('div', 'dialog-info');
    this.info.append(el('p', 'dialog-category', product.category), title);
    if (product.price) this.info.append(el('p', 'dialog-price', product.price));
    this.info.append(this.details);

    this.closeBtn = el('button', 'dialog-close');
    this.closeBtn.type = 'button';
    this.closeBtn.setAttribute('aria-label', 'Yopish');
    this.closeBtn.innerHTML = CLOSE_ICON;
    this.closeBtn.addEventListener('click', () => this.close());

    this.shell.append(this.image, this.info, this.closeBtn);
    document.body.append(this.backdrop, this.shell);
  }

  /* ---------- Order ---------- */

  showForm(product) {
    const form = createOrderForm(product, (orderId) => this.showThanks(orderId));
    this.swapDetails(form);
    form.elements.name.focus({ preventScroll: true });
  }

  showThanks(orderId) {
    if (this.state !== 'open') return; // closed while the order was being sent
    const thanks = el('div', 'order-thanks');
    const title = el('p', 'order-thanks-title', 'Buyurtmangiz qabul qilindi');
    title.tabIndex = -1;
    thanks.append(title, el('p', 'dialog-description', `Buyurtma raqami: ${orderId}. Siz ko‘rsatgan telefon raqamiga qo‘ng‘iroq qilamiz.`));
    const done = el('button', 'btn dialog-button', 'Yopish');
    done.type = 'button';
    done.addEventListener('click', () => this.close());
    thanks.append(done);
    this.swapDetails(thanks);
    title.focus({ preventScroll: true });
  }

  /** Replace the lower part of the text panel and refit the dialog to it. */
  swapDetails(node) {
    this.details.replaceWith(node);
    this.details = node;
    this.info.scrollTop = 0;
    this.place(this.finalLayout(), this.carousel.reducedMotion ? 0 : 320);
  }

  /* ---------- Layout ---------- */

  sourceLayout(rect) {
    return {
      shell: rect,
      image: rect,
      radius: CONFIG.carousel.card.cornerRadius * this.carousel.scale,
    };
  }

  /** Side by side when there is room, otherwise image on top and text below. */
  finalLayout() {
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const centred = (width, height) => ({ left: (vw - width) / 2, top: (vh - height) / 2, width, height });

    if (vw >= 700) {
      const height = Math.min(vh * 0.9, 720, (vw * 0.92 - INFO_WIDTH) / IMAGE_RATIO);
      const image = { width: height * IMAGE_RATIO, height };
      Object.assign(this.info.style, {
        left: `${image.width}px`,
        top: '0',
        width: `${INFO_WIDTH}px`,
        height: `${height}px`,
      });
      return { shell: centred(image.width + INFO_WIDTH, height), image, radius: RADIUS };
    }

    const width = Math.min(vw - 32, 460);
    Object.assign(this.info.style, { left: '0', width: `${width}px`, height: 'auto' });
    // The text gets the room it needs; the image shrinks, but not below a strip.
    const maxHeight = vh * 0.94;
    const textHeight = Math.min(this.info.offsetHeight, maxHeight - Math.min(110, vh * 0.15));
    const height = Math.min(maxHeight, width * 1.1 + textHeight);
    const image = { width, height: height - textHeight };
    Object.assign(this.info.style, { top: `${image.height}px`, height: `${textHeight}px` });
    return { shell: centred(width, height), image, radius: RADIUS };
  }

  place({ shell, image, radius }, duration) {
    const transition = (props) =>
      duration ? props.map((p) => `${p} ${duration}ms ${EASING}`).join(', ') : 'none';
    this.shell.style.transition = transition(['left', 'top', 'width', 'height', 'border-radius']);
    this.image.style.transition = transition(['width', 'height']);
    for (const key of ['left', 'top', 'width', 'height']) this.shell.style[key] = `${shell[key]}px`;
    this.shell.style.borderRadius = `${radius}px`;
    this.image.style.width = `${image.width}px`;
    this.image.style.height = `${image.height}px`;
  }

  /* ---------- Close ---------- */

  close({ popHistory = true } = {}) {
    if (this.state !== 'open') return;
    this.state = 'closing';
    clearTimeout(this.timer);

    window.removeEventListener('popstate', this.onPopState);
    if (popHistory && history.state?.productDialog) history.back();

    const target = this.card ? this.carousel.getCardRect(this.card) : this.source.getBoundingClientRect();
    const duration = this.carousel.reducedMotion ? 0 : CLOSE_MS;
    this.shell.classList.remove('is-open');
    this.backdrop.classList.remove('is-visible');
    this.place(this.sourceLayout(target), duration);
    this.timer = setTimeout(() => this.finishClose(), duration);
  }

  finishClose() {
    this.source.style.visibility = this.card?.hidden ? 'hidden' : '';
    if (this.card) this.card.frozen = false;
    this.shell.remove();
    this.backdrop.remove();
    document.removeEventListener('keydown', this.onKeyDown);

    this.page.inert = false;
    this.previousFocus?.focus({ preventScroll: true });
    this.carousel.resumeAfterExpand();
    this.state = 'closed';
  }

  /* ---------- Events ---------- */

  onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }

  onResize() {
    if (this.state === 'open') this.place(this.finalLayout(), 0);
  }
}

export function initProductDialog(carousel) {
  return new ProductDialog(carousel);
}
