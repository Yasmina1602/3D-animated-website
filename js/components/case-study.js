/* Case study — scrolling presentation shown inside the large product dialog.
 * Opening, closing and focus are handled by product-dialog.js.
 */

const ICONS = {
  face: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V3h9M36 3h9v9M45 36v9h-9M12 45H3v-9"/><path d="M17 18v3M31 18v3M24 19v8h-2M18 33c3.5 3 8.5 3 12 0"/></svg>',
  qr: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3"><path d="M3 12V3h9M36 3h9v9M45 36v9h-9M12 45H3v-9" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 11h9v9h-9zM28 11h9v9h-9zM11 28h9v9h-9zM28 26.5v4M33 28h5M29 36h4M37 33v5"/></svg>',
  chart:
    '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 42h36M12 34V22M21 34V12M30 34V26M39 34V16"/></svg>',
};

const el = (tag, className, ...children) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
};

function picture({ src, width, height, alt = '' }, className = '') {
  const img = el('img', className);
  Object.assign(img, { src, width, height, alt, decoding: 'async' });
  return img;
}

/** Decorative element, hidden from screen readers */
function decoration(className, ...children) {
  const node = el('div', className, ...children);
  node.setAttribute('aria-hidden', 'true');
  return node;
}

/** Screenshot in a browser window; tall ones are cropped until the button is pressed. */
function browserFrame(image, alt) {
  const shot = el('div', 'study-shot', picture({ ...image, alt }));
  const frame = el('div', 'study-frame', decoration('study-bar', el('i'), el('i'), el('i'), el('span')), shot);
  if (!image.ratio) return frame;

  const toggle = el('button', 'study-toggle');
  toggle.type = 'button';
  const setCropped = (cropped) => {
    shot.classList.toggle('is-cropped', cropped);
    shot.style.aspectRatio = cropped ? image.ratio : image.width / image.height;
    toggle.textContent = cropped ? 'To‘liq ko‘rish' : 'Yig‘ish';
    toggle.setAttribute('aria-expanded', String(!cropped));
  };
  toggle.addEventListener('click', () => {
    const cropped = !shot.classList.contains('is-cropped');
    setCropped(cropped);
    if (cropped) frame.scrollIntoView({ block: 'start' });
  });
  setCropped(true);
  frame.append(toggle);
  return frame;
}

function stepSection(step, index, steps) {
  const caption = el(
    'div',
    'study-caption',
    el('p', 'study-number', `${String(index + 1).padStart(2, '0')}.`),
    el('h3', 'study-step-title', step.title),
    el('p', 'study-text', step.text)
  );
  if (index < steps.length - 1) caption.append(decoration('study-line', el('i'), el('i'), el('i')));

  const visual = el('div', 'study-visual', browserFrame(step.image, `${step.title} sahifasi`));
  if (step.detail) visual.append(picture(step.detail, 'study-detail'));
  if (step.phone) visual.append(el('div', 'study-phone', picture(step.phone)));

  const section = el('section', 'study-step', visual, caption);
  section.classList.toggle('study-step--right', index % 2 === 1);
  section.classList.toggle('has-detail', Boolean(step.detail));
  section.classList.toggle('has-phone', Boolean(step.phone));
  return section;
}

/**
 * @param {object} study    entry from config/case-studies.js
 * @param {object} product  product from /api/products
 * @param {Element} form    order form, placed at the end
 */
export function createCaseStudy(study, product, form) {
  const title = el('h2', 'study-title', study.title);
  title.id = 'dialog-title';
  const badge = el('p', 'study-badge', ...study.badge.map((t) => el('span', '', t)));
  const intro = el('div', 'study-intro', badge, title, el('p', 'study-subtitle', study.subtitle));
  if (product.price) intro.append(el('p', 'study-price', product.price));

  const qr = el('div', 'study-qr');
  qr.innerHTML = ICONS[study.icon] ?? ICONS.qr;
  const screen = el('div', 'study-laptop-screen', picture(study.hero));
  const art = decoration('study-art', screen, el('div', 'study-laptop-base'), qr);

  return el(
    'div',
    'study',
    el('header', 'study-header', intro, art),
    ...study.steps.map(stepSection),
    el('section', 'study-order', el('h3', 'study-order-title', 'Tizimga buyurtma bering'), form)
  );
}

/** Order button floating over the presentation; it steps aside only while the form is in view. */
export function createOrderButton(scroller, content, onOrder) {
  const button = el('button', 'btn study-order-button', 'Buyurtma berish');
  button.type = 'button';
  button.addEventListener('click', onOrder);
  const observer = new IntersectionObserver(
    ([entry]) => button.classList.toggle('is-away', entry.isIntersecting),
    { root: scroller, rootMargin: '0px 0px -35% 0px' }
  );
  observer.observe(content.querySelector('.study-order'));
  return button;
}

/** Sections slide in as they enter the scrolling panel. Returns a stop function. */
export function revealOnScroll(scroller, content) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.remove('is-waiting');
        observer.unobserve(target);
      }
    },
    { root: scroller, rootMargin: '0px 0px -12% 0px' }
  );
  for (const section of content.querySelectorAll('.study-step, .study-order')) {
    section.classList.add('is-waiting');
    observer.observe(section);
  }
  return () => observer.disconnect();
}
