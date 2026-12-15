/* Catalogue — grid of all products under the hero */

const text = (className, value) => {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = value;
  return el;
};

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

    button.append(
      img,
      text('catalog-category', product.category),
      text('catalog-name', product.name),
      text('catalog-description', product.description)
    );
    if (product.price) button.append(text('catalog-price', product.price));
    button.addEventListener('click', () => openProduct(product, img));

    const item = document.createElement('li');
    item.appendChild(button);
    grid.appendChild(item);
  }
}
