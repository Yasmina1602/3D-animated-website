/* "Biz bilan bog'laning": Telegram, Instagram and phone from the admin panel (GET /api/contact) */

const ICONS = {
  telegram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4 3.5 11.2c-.8.3-.8 1.4 0 1.7L8 14.5l1.8 5.4c.2.7 1.1.9 1.6.4l2.6-2.5 4.6 3.4c.6.4 1.4.1 1.6-.6L23 5.3C23.2 4.4 22 3.6 21 4Z" fill="currentColor" stroke="none"/><path d="m8 14.5 9.5-6.5-7 7.6" fill="none" stroke="#229ED9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11.5 11.5 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5Z"/></svg>',
};

const CHANNELS = [
  { key: 'telegram', label: 'Telegram', href: (v) => `https://t.me/${v}`, text: (v) => `@${v}`, external: true },
  { key: 'instagram', label: 'Instagram', href: (v) => `https://www.instagram.com/${v}/`, text: (v) => `@${v}`, external: true },
  { key: 'phone', label: 'Telefon', href: (v) => `tel:${v.replace(/[^\d+]/g, '')}`, text: (v) => v, external: false },
];

/** Round icon link; the name or number shows in a small tip on hover and focus. */
function channelLink(channel, value) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.className = `contact-link contact-link--${channel.key}`;
  a.href = channel.href(value);
  a.setAttribute('aria-label', `${channel.label}: ${channel.text(value)}`);
  if (channel.external) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  a.innerHTML = ICONS[channel.key];
  const tip = document.createElement('span');
  tip.className = 'contact-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.textContent = channel.text(value);
  a.append(tip);
  li.append(a);
  return li;
}

export async function initContact(root) {
  const list = root.querySelector('.contact-links');
  root.querySelector('.footer-year').textContent = String(new Date().getFullYear());

  let contact = {};
  try {
    const res = await fetch('/api/contact');
    if (res.ok) contact = await res.json();
  } catch {
    // Offline: the bar stays without icons
  }
  const items = CHANNELS.filter((c) => contact[c.key]).map((c) => channelLink(c, contact[c.key]));
  list.replaceChildren(...items);
  list.hidden = items.length === 0;
}
