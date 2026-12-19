/* Admin panel: login, orders, products, settings (contact links, password) */

import { DEFAULT_ICON, PRODUCT_ICONS } from '/js/config/product-icons.js';

const STATUS = { new: 'Yangi', in_progress: 'Jarayonda', done: 'Bajarildi', cancelled: 'Bekor qilindi' };
const POLL_MS = 30000;

const $ = (selector, root = document) => root.querySelector(selector);

/** Build an element. Text is always set as text, never as HTML. */
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.filter((child) => child !== null));
  return node;
}

let orders = [];
let products = [];
let editing = null; // product being edited, or null for a new one

/* ---------- Server ---------- */

async function api(method, url, body) {
  const file = body instanceof Blob;
  let res;
  try {
    res = await fetch(`/api/admin${url}`, {
      method,
      headers: body ? { 'Content-Type': file ? body.type : 'application/json' } : {},
      body: file ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Serverga ulanib bo‘lmadi. Internetni tekshiring.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && url !== '/login') showLogin();
  if (!res.ok) throw new Error(data.error || 'Xatolik yuz berdi.');
  return data;
}

/** Run an action and show its error on the page instead of failing silently. */
async function attempt(action) {
  $('#page-error').textContent = '';
  try {
    await action();
  } catch (error) {
    $('#page-error').textContent = error.message;
    $('#page-error').scrollIntoView({ block: 'nearest' });
  }
}

function onSubmit(form, action) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = $('[type="submit"]', form);
    const error = $('.error', form);
    error.textContent = '';
    button.disabled = true;
    try {
      await action(form);
    } catch (err) {
      error.textContent = err.message;
    } finally {
      button.disabled = false;
    }
  });
}

/* ---------- Views ---------- */

function showLogin() {
  if ($('#product-dialog').open) $('#product-dialog').close();
  $('#panel').hidden = true;
  $('#login').hidden = false;
  $('#login-form').elements.password.focus();
}

async function showPanel() {
  orders = await api('GET', '/orders');
  products = await api('GET', '/products');
  fillContact(await api('GET', '/contact'));
  $('#login').hidden = true;
  $('#panel').hidden = false;
  renderOrders();
  renderProducts();
  showView();
}

function showView() {
  const view = ['orders', 'products', 'settings'].find((v) => `#${v}` === location.hash) || 'orders';
  $('#page-error').textContent = '';
  for (const button of document.querySelectorAll('[data-view]')) {
    const current = button.dataset.view === view;
    $(`#${button.dataset.view}`).hidden = !current;
    if (current) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
}

/* ---------- Orders ---------- */

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' }); // 15.12.2026, 14:30

function renderOrders() {
  const newCount = orders.filter((o) => o.status === 'new').length;
  $('#new-count').textContent = newCount;
  $('#new-count').hidden = newCount === 0;
  document.title = `${newCount ? `(${newCount}) ` : ''}ERA Gate — Admin panel`;

  const filter = $('#order-filter').value;
  const shown = orders.filter((o) => filter === 'all' || o.status === filter);
  $('#order-list').replaceChildren(
    ...(shown.length ? shown.map(orderRow) : [h('li', { className: 'empty' }, orders.length ? 'Bu holatda buyurtma yo‘q.' : 'Hali buyurtma tushmagan.')])
  );
}

function orderRow(order) {
  const select = h(
    'select',
    {
      'aria-label': `${order.id}-buyurtma holati`,
      onchange: () =>
        attempt(async () => {
          const status = select.value;
          select.value = order.status; // stays as it was if saving fails
          await api('PATCH', `/orders/${order.id}`, { status });
          order.status = status;
          renderOrders();
        }),
    },
    ...Object.entries(STATUS).map(([value, label]) => h('option', { value }, label))
  );
  select.value = order.status;

  return h(
    'li',
    { className: `row order${order.status === 'new' ? ' is-new' : ''}` },
    h('div', {}, h('span', { className: 'row-title' }, order.product_name), h('small', {}, `№ ${order.id}, ${dateFormat.format(new Date(order.created_at))}`)),
    h('div', {}, h('span', {}, order.name), h('br'), h('a', { className: 'phone', href: `tel:${order.phone.replace(/[^\d+]/g, '')}` }, order.phone)),
    h(
      'div',
      { className: 'row-actions' },
      select,
      h(
        'button',
        {
          type: 'button',
          className: 'link link--danger',
          onclick: () => {
            if (!confirm(`№ ${order.id} buyurtma butunlay o‘chirilsinmi?`)) return;
            attempt(async () => {
              await api('DELETE', `/orders/${order.id}`);
              orders = orders.filter((o) => o !== order);
              renderOrders();
            });
          },
        },
        'O‘chirish'
      )
    ),
    order.comment ? h('p', { className: 'order-comment' }, order.comment) : null
  );
}

/** Pick up new orders while the panel is open, without disturbing an open status list. */
async function pollOrders() {
  if ($('#panel').hidden || document.hidden || document.activeElement?.closest('#order-list select')) return;
  try {
    orders = await api('GET', '/orders');
    renderOrders();
  } catch {
    // Temporary network problem: the next poll tries again.
  }
}

/* ---------- Products ---------- */

function renderProducts() {
  products.sort((a, b) => a.position - b.position || a.id - b.id);
  $('#product-list').replaceChildren(
    ...(products.length ? products.map(productRow) : [h('li', { className: 'empty' }, 'Hali mahsulot yo‘q.')])
  );
}

function productRow(product) {
  return h(
    'li',
    { className: `row product${product.active ? '' : ' is-hidden'}` },
    h('img', { src: product.image, alt: '', loading: 'lazy' }),
    h(
      'div',
      {},
      h('span', { className: 'row-title' }, product.name),
      h('small', {}, [product.category, product.price, product.active ? '' : 'saytda yashirilgan'].filter(Boolean).join(', '))
    ),
    h(
      'div',
      { className: 'row-actions' },
      h('button', { type: 'button', className: 'link', onclick: () => openProductForm(product) }, 'Tahrirlash'),
      h(
        'button',
        {
          type: 'button',
          className: 'link link--danger',
          onclick: () => {
            if (!confirm(`“${product.name}” butunlay o‘chirilsinmi? Vaqtincha olib turish uchun uni tahrirlab, yashiring.`)) return;
            attempt(async () => {
              await api('DELETE', `/products/${product.id}`);
              products = products.filter((p) => p !== product);
              renderProducts();
            });
          },
        },
        'O‘chirish'
      )
    )
  );
}

function openProductForm(product) {
  editing = product;
  const form = $('#product-form');
  const fields = form.elements;
  form.reset();
  $('.error', form).textContent = '';
  $('#product-form-title').textContent = product ? product.name : 'Yangi mahsulot';
  fields.name.value = product?.name ?? '';
  fields.category.value = product?.category ?? '';
  fields.shortName.value = product?.shortName ?? '';
  fields.tagline.value = product?.tagline ?? '';
  if (!fields.icon.options.length) {
    for (const [key, { label }] of Object.entries(PRODUCT_ICONS)) fields.icon.add(new Option(label, key));
  }
  fields.icon.value = product?.icon || DEFAULT_ICON;
  fields.description.value = product?.description ?? '';
  fields.features.value = (product?.features ?? []).join('\n');
  fields.price.value = product?.price ?? '';
  fields.position.value = product?.position ?? Math.max(0, ...products.map((p) => p.position)) + 1;
  fields.active.checked = product?.active ?? true;
  fields.file.required = !product;
  showImage(product?.image);
  $('#product-dialog').showModal();
}

function showImage(src) {
  const img = $('#product-image');
  if (img.src.startsWith('blob:')) URL.revokeObjectURL(img.src);
  if (src) img.src = src;
  else img.removeAttribute('src');
}

async function saveProduct(form) {
  const fields = form.elements;
  const file = fields.file.files[0];
  const image = file ? (await api('POST', '/images', file)).image : editing?.image;
  const data = {
    name: fields.name.value,
    category: fields.category.value,
    shortName: fields.shortName.value,
    tagline: fields.tagline.value,
    icon: fields.icon.value,
    description: fields.description.value,
    features: fields.features.value.split('\n'),
    price: fields.price.value,
    position: Number(fields.position.value),
    active: fields.active.checked,
    image,
  };
  const saved = editing ? await api('PUT', `/products/${editing.id}`, data) : await api('POST', '/products', data);
  products = [...products.filter((p) => p.id !== saved.id), saved];
  renderProducts();
  $('#product-dialog').close();
}

/* ---------- Start ---------- */

$('#order-filter').append(h('option', { value: 'all' }, 'Hammasi'), ...Object.entries(STATUS).map(([value, label]) => h('option', { value }, label)));
$('#order-filter').addEventListener('change', renderOrders);

for (const button of document.querySelectorAll('[data-view]')) {
  button.addEventListener('click', () => {
    location.hash = button.dataset.view;
  });
}
window.addEventListener('hashchange', showView);

onSubmit($('#login-form'), async (form) => {
  await api('POST', '/login', { password: form.elements.password.value });
  form.reset();
  await showPanel();
});

$('#logout').addEventListener('click', () =>
  attempt(async () => {
    await api('POST', '/logout');
    showLogin();
  })
);

$('#add-product').addEventListener('click', () => openProductForm(null));
$('#product-cancel').addEventListener('click', () => $('#product-dialog').close());
$('#product-form').elements.file.addEventListener('change', (e) => {
  const file = e.target.files[0];
  showImage(file ? URL.createObjectURL(file) : editing?.image);
});
onSubmit($('#product-form'), saveProduct);

/* ---------- Contact links ---------- */

function fillContact(contact) {
  const form = $('#contact-form');
  // Stored as bare usernames; shown with "@" so they read like the site does
  form.elements.telegram.value = contact.telegram ? `@${contact.telegram}` : '';
  form.elements.instagram.value = contact.instagram ? `@${contact.instagram}` : '';
  form.elements.phone.value = contact.phone;
}

onSubmit($('#contact-form'), async (form) => {
  $('.success', form).textContent = '';
  const { telegram, instagram, phone } = form.elements;
  fillContact(await api('PUT', '/contact', { telegram: telegram.value, instagram: instagram.value, phone: phone.value }));
  $('.success', form).textContent = 'Saqlandi. Saytda darhol ko‘rinadi.';
});

onSubmit($('#password-form'), async (form) => {
  $('.success', form).textContent = '';
  await api('POST', '/password', { current: form.elements.current.value, next: form.elements.next.value });
  form.reset();
  $('.success', form).textContent = 'Parol o‘zgartirildi.';
});

setInterval(pollOrders, POLL_MS);
document.addEventListener('visibilitychange', pollOrders);

showPanel().catch((error) => {
  if ($('#login').hidden) {
    showLogin();
    $('.error', $('#login-form')).textContent = error.message;
  }
});
