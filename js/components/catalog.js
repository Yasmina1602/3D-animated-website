/* Catalogue — grid of all products under the hero */

import { iconColor } from '../config/product-icons.js';
import { createProductLabel } from './product-label.js';

const text = (className, value) => {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = value;
  return el;
};

const ARROW =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/** Description cut after a few lines, fading under a blur with a "Batafsil" button on top. */
function details(description) {
  const box = text('catalog-text', '');
  const more = text('catalog-fade-more', 'Batafsil');
  more.insertAdjacentHTML('beforeend', ARROW);
  const slot = text('catalog-more-slot', '');
  slot.append(more);
  box.append(text('catalog-description', description), text('catalog-fade', ''), slot);
  return box;
}

export function initCatalog(grid, products, openProduct) {
  for (const product of products) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'catalog-card';

    const img = document.createElement('img');
    img.className = 'catalog-image';
    img.src = product.image;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';

    // Picture with the icon, short name and one-line note on top of it
    const shot = document.createElement('span');
    shot.className = 'catalog-shot';
    shot.append(img, ...createProductLabel(product));
    button.style.setProperty('--accent', iconColor(product.icon));

    button.append(
      shot,
      text('catalog-category', product.category),
      text('catalog-name', product.name),
      details(product.description)
    );
    if (product.price) button.append(text('catalog-price', product.price));
    button.addEventListener('click', () => openProduct(product, img));

    const item = document.createElement('li');
    item.appendChild(button);
    grid.appendChild(item);
  }
}
