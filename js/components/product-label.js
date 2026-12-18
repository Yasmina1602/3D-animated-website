/* Icon, short name and one-line note laid over a product picture.
 * Used by the catalogue cards and the carousel cards; sizes come from css/components/product-label.css.
 */

import { iconColor, iconSvg } from '../config/product-icons.js';

const span = (className, value = '') => {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = value;
  return el;
};

/** [shade, label] elements to append after the picture inside a positioned box. */
export function createProductLabel(product) {
  const tile = span('product-icon');
  tile.style.backgroundColor = iconColor(product.icon);
  tile.innerHTML = iconSvg(product.icon);

  const words = span('product-label-text');
  words.append(span('product-short', product.shortName || product.name));
  if (product.tagline) words.append(span('product-tagline', product.tagline));

  const label = span('product-label');
  label.append(tile, words);
  return [span('product-shade'), label];
}
