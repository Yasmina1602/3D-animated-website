/* "Narxlar": tariffs as a stack of cards. Picking a tariff brings its card to the front. */

import { PLANS, PERIODS, YEARLY_DISCOUNT, planPrice } from '../config/pricing.js';
import { serviceTitle } from '../config/services.js';
import { requestDialog } from './services.js';

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

const CHECK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5 8 14l7.5-8"/></svg>';
const ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 14 14 6M7.5 6H14v6.5"/></svg>';
const LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20V8L12 3l8.5 5v12M8 20v-9.2l4-2.4 4 2.4V20M12 13v7"/></svg>';
const CHIP = `<svg class="plan-card-chip" viewBox="0 0 46 36" aria-hidden="true">
  <defs><linearGradient id="chip-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DC9A"/><stop offset=".5" stop-color="#C9A24E"/><stop offset="1" stop-color="#E9CF86"/></linearGradient></defs>
  <rect x=".5" y=".5" width="45" height="35" rx="7" fill="url(#chip-gold)" stroke="#A8843A" stroke-opacity=".5"/>
  <path d="M0 12h14m18 0h14M0 24h14m18 0h14M14 0v36m18-36v36M14 12h18v12H14z" fill="none" stroke="#8C6B28" stroke-opacity=".45"/></svg>`;
const WAVES = '<svg class="plan-card-wave" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6.5a5 5 0 0 1 0 7M9.5 4a8.5 8.5 0 0 1 0 12M13 2a12 12 0 0 1 0 16"/></svg>';

/** Fine contour lines, like the guilloche on a bank card. */
function guilloche() {
  const lines = [];
  for (let i = 0; i < 26; i += 1) {
    const y = -40 + i * 13;
    const a = 34 + i * 1.6;
    lines.push(`<path d="M-20 ${y} C 90 ${y - a}, 150 ${y + a * 1.8}, 250 ${y + 40} S 380 ${y - a}, 440 ${y + 70}"/>`);
  }
  return `<svg class="plan-card-lines" viewBox="0 0 400 252" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${lines.join('')}</svg>`;
}

const formatPrice = (sum) => sum.toLocaleString('ru-RU').replace(/ |\s/g, ' ');
/** "490 ming", "1,29 mln": short enough for the card. */
const shortPrice = (sum) => (sum >= 1_000_000
  ? `${(sum / 1_000_000).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} mln`
  : `${Math.round(sum / 1000)} ming`);

function planCard(plan, index, select) {
  const card = el('button', `plan-card plan-card--${plan.look}`);
  card.type = 'button';
  card.dataset.plan = plan.key;
  card.setAttribute('aria-label', `${plan.title} tarifini tanlash`);
  card.innerHTML = `${guilloche()}
    <span class="plan-card-brand"><span class="plan-card-logo">${LOGO}</span>${plan.title}</span>
    <span class="plan-card-tech">${CHIP}${WAVES}</span>
    <span class="plan-card-number">•••• &nbsp;000${index + 1}</span>
    <span class="plan-card-price"></span>`;
  card.addEventListener('click', () => select(plan.key));
  return card;
}

export function initPricing(root) {
  const stack = root.querySelector('.pricing-stack');
  const tabs = root.querySelector('.pricing-tabs');
  const info = root.querySelector('.pricing-info-main');
  const periodSwitch = root.querySelector('.pricing-period');
  root.querySelector('.pricing-discount').textContent = `−${Math.round(YEARLY_DISCOUNT * 100)}%`;

  let current = PLANS[0].key;
  let period = 'monthly';

  const cards = PLANS.map((plan, i) => planCard(plan, i, (key) => select(key, true)));
  stack.append(...cards);

  const tabButtons = PLANS.map((plan) => {
    const tab = el('button', 'pricing-tab', plan.title);
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    tab.id = `pricing-tab-${plan.key}`;
    tab.setAttribute('aria-controls', 'pricing-info');
    tab.addEventListener('click', () => select(plan.key, true));
    return tab;
  });
  tabs.append(el('span', 'pricing-tab-thumb'), ...tabButtons);

  // Arrow keys move between tariffs, as in any tab list
  tabs.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (PLANS.findIndex((p) => p.key === current) + step + PLANS.length) % PLANS.length;
    select(PLANS[i].key, true);
    tabButtons[i].focus();
  });

  const name = el('h3', 'pricing-name');
  const tagline = el('p', 'pricing-tagline');
  const price = el('p', 'pricing-price');
  const note = el('p', 'pricing-note');
  const list = el('ul', 'pricing-features');
  const cta = el('button', 'btn pricing-cta');
  cta.type = 'button';
  const body = el('div', 'pricing-info-body');
  body.append(name, tagline, price, note, list);
  info.append(body, cta);

  cta.addEventListener('click', () => {
    const plan = PLANS.find((p) => p.key === current);
    const key = `tarif-${plan.key}-${period}`;
    requestDialog()({ key, title: serviceTitle(key) }, cta, {
      eyebrow: 'Tarifga ulanish',
      text: `${formatPrice(planPrice(plan, period))} so‘m / oy. Ism va telefon raqamingizni qoldiring, menejer bog‘lanib, ulanishni kelishadi.`,
    });
  });

  function render() {
    const plan = PLANS.find((p) => p.key === current);
    const order = [current, ...PLANS.map((p) => p.key).filter((k) => k !== current)];
    cards.forEach((card) => {
      const pos = order.indexOf(card.dataset.plan);
      card.dataset.pos = String(pos);
      card.tabIndex = pos === 0 ? -1 : 0; // the front card is already chosen
      const p = PLANS.find((x) => x.key === card.dataset.plan);
      card.querySelector('.plan-card-price').textContent = shortPrice(planPrice(p, period));
    });
    const index = PLANS.indexOf(plan);
    tabs.style.setProperty('--index', index);
    tabButtons.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    info.setAttribute('aria-labelledby', tabButtons[index].id);

    name.textContent = plan.title;
    tagline.textContent = plan.tagline;
    price.innerHTML = `<span class="pricing-amount">${formatPrice(planPrice(plan, period))}</span><span class="pricing-unit">so‘m / oy</span>`;
    note.textContent = period === 'yearly'
      ? `Yiliga ${formatPrice(planPrice(plan, period) * 12)} so‘m, ${Math.round(YEARLY_DISCOUNT * 100)}% tejaysiz`
      : 'Har oy to‘lanadi, istalgan vaqtda to‘xtatish mumkin';
    list.replaceChildren(...plan.features.map((text) => {
      const li = el('li', 'pricing-feature');
      li.innerHTML = CHECK;
      li.append(text);
      return li;
    }));
    cta.innerHTML = `${plan.title} tarifini tanlash ${ARROW}`;
  }

  function select(key, animate) {
    if (key === current && animate) return;
    current = key;
    if (animate) {
      // Text fades out, changes, and fades back in while the cards move
      body.classList.add('is-changing');
      setTimeout(() => { render(); body.classList.remove('is-changing'); }, 160);
    } else {
      render();
    }
    moveCards();
  }

  function moveCards() {
    const order = [current, ...PLANS.map((p) => p.key).filter((k) => k !== current)];
    cards.forEach((card) => { card.dataset.pos = String(order.indexOf(card.dataset.plan)); });
  }

  periodSwitch.addEventListener('click', (e) => {
    const button = e.target.closest('[data-period]');
    if (!button || button.dataset.period === period) return;
    period = button.dataset.period;
    periodSwitch.querySelectorAll('[data-period]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    periodSwitch.style.setProperty('--index', Object.keys(PERIODS).indexOf(period));
    body.classList.add('is-changing');
    setTimeout(() => { render(); body.classList.remove('is-changing'); }, 160);
  });

  render();
}
