/* Order form inside the product dialog */

import { sendOrder } from '../api.js';

function field({ label, name, tag = 'input', ...attributes }) {
  const wrap = document.createElement('label');
  wrap.className = 'order-field';
  const control = document.createElement(tag);
  control.name = name;
  for (const [key, value] of Object.entries(attributes)) control.setAttribute(key, value);
  wrap.append(label, control);
  return wrap;
}

/**
 * @param {object} product
 * @param {(orderId: number) => void} onSent
 */
export function createOrderForm(product, onSent) {
  const form = document.createElement('form');
  form.className = 'order-form';

  // Hidden from people; bots that fill in every field give themselves away.
  const trap = field({ label: 'Website', name: 'website', tabindex: '-1', autocomplete: 'off' });
  trap.className = 'order-trap';
  trap.setAttribute('aria-hidden', 'true');

  const error = document.createElement('p');
  error.className = 'order-error';
  error.setAttribute('role', 'alert');

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'btn dialog-button';
  submit.textContent = 'Buyurtmani yuborish';

  form.append(
    field({ label: 'Ismingiz', name: 'name', autocomplete: 'name', required: '', minlength: 2, maxlength: 80 }),
    field({
      label: 'Telefon raqamingiz',
      name: 'phone',
      type: 'tel',
      autocomplete: 'tel',
      required: '',
      maxlength: 25,
      placeholder: '+998 90 123 45 67',
    }),
    field({ label: 'Izoh (ixtiyoriy)', name: 'comment', tag: 'textarea', rows: 2, maxlength: 1000 }),
    trap,
    error,
    submit
  );

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submit.disabled) return;
    error.textContent = '';
    submit.disabled = true;
    submit.textContent = 'Yuborilmoqda…';
    try {
      const values = Object.fromEntries(new FormData(form));
      onSent(await sendOrder({ ...values, productId: product.id }));
    } catch (err) {
      error.textContent = err.message;
      submit.disabled = false;
      submit.textContent = 'Buyurtmani yuborish';
      error.scrollIntoView({ block: 'nearest' });
    }
  });

  return form;
}
