/* "Yechimlar": IT services and a request form in a small dialog */

import { SERVICES, CUSTOM_SERVICE } from '../config/services.js';
import { createOrderForm } from './order-form.js';

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

const ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5.5 15.5 10 11 14.5"/></svg>';
const CHECK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5 8 14l7.5-8"/></svg>';
const CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

function requestButton(label, service, open) {
  const button = el('button', 'btn service-request');
  button.type = 'button';
  button.innerHTML = `<span>${label}</span>${ARROW}`;
  button.addEventListener('click', () => open(service, button));
  return button;
}

function serviceCard(service, open) {
  const card = el('li', 'service-card');
  card.style.setProperty('--accent', service.color);

  const art = el('div', 'service-art');
  art.innerHTML = service.art.svg;
  art.style.background = service.art.background;
  const icon = el('span', 'service-icon');
  icon.innerHTML = service.icon;
  art.append(icon);

  const body = el('div', 'service-body');
  const items = el('ul', 'service-items');
  for (const item of service.items) {
    const li = el('li');
    li.innerHTML = CHECK;
    li.append(item);
    items.append(li);
  }
  body.append(el('p', 'service-tag', service.tag), el('h3', 'service-title', service.title), el('p', 'service-text', service.text), items,
    requestButton('Murojaat qoldirish', service, open));
  card.append(art, body);
  return card;
}

function customCard(open) {
  const card = el('li', 'service-card service-card--custom');
  const body = el('div', 'service-body');
  const mark = el('span', 'service-custom-mark');
  mark.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5v8M24 35v8M5 24h8M35 24h8M10.6 10.6l5.7 5.7M31.7 31.7l5.7 5.7M37.4 10.6l-5.7 5.7M16.3 31.7l-5.7 5.7"/><circle cx="24" cy="24" r="6"/></svg>';
  body.append(mark, el('h3', 'service-title', CUSTOM_SERVICE.title), el('p', 'service-text', CUSTOM_SERVICE.text),
    requestButton('Vazifani yozish', CUSTOM_SERVICE, open));
  card.append(body);
  return card;
}

/** Small modal with the request form: one for the page, shared with the pricing section. */
let openRequest = null;
export function requestDialog() {
  openRequest ??= createRequestDialog();
  return openRequest;
}

function createRequestDialog() {
  const dialog = el('dialog', 'service-dialog');
  dialog.setAttribute('aria-labelledby', 'service-dialog-title');
  let opener = null;

  const close = el('button', 'service-dialog-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Yopish');
  close.innerHTML = CLOSE;
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // the backdrop
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  document.body.append(dialog);

  const content = el('div', 'service-dialog-body');
  dialog.append(close, content);

  return (service, button, { eyebrow = 'Murojaat', text = 'Ism va telefon raqamingizni qoldiring, mutaxassisimiz bog‘lanadi.' } = {}) => {
    opener = button;
    const title = el('h2', 'service-dialog-title', service.title);
    title.id = 'service-dialog-title';
    const form = createOrderForm({ service: service.key }, (orderId) => {
      const thanks = el('div', 'order-thanks');
      const heading = el('p', 'order-thanks-title', 'Murojaatingiz qabul qilindi');
      heading.tabIndex = -1;
      const done = el('button', 'btn dialog-button', 'Yopish');
      done.type = 'button';
      done.addEventListener('click', () => dialog.close());
      thanks.append(heading, el('p', 'service-dialog-text', `Murojaat raqami: ${orderId}. Siz ko‘rsatgan telefon raqamiga qo‘ng‘iroq qilib, tafsilotlarni kelishamiz.`), done);
      form.replaceWith(thanks);
      heading.focus();
    }, { submitLabel: 'Murojaatni yuborish', commentLabel: 'Vazifa haqida qisqacha (ixtiyoriy)' });
    content.replaceChildren(el('p', 'service-dialog-eyebrow', eyebrow), title, el('p', 'service-dialog-text', text), form);
    dialog.showModal();
    form.elements.name.focus();
  };
}

export function initServices(root) {
  const open = requestDialog();
  const grid = root.querySelector('.services-grid');
  grid.append(...SERVICES.map((s) => serviceCard(s, open)), customCard(open));
}
