/* Navigation — menu button for phones and tablets (hover states are CSS) */

export function initNavigation(topBar) {
  const toggle = topBar.querySelector('.nav-toggle');
  const nav = topBar.querySelector('.nav');
  const isOpen = () => nav.classList.contains('is-open');

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
  };

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('pointerdown', (e) => {
    if (isOpen() && !topBar.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/**
 * Once the hero and carousel have scrolled away, a round menu button stays in the top-right corner.
 * It opens the same links as the top bar.
 */
export function initFloatingMenu(topBar, firstScreen = topBar) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'float-menu-toggle';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', 'float-menu');
  button.setAttribute('aria-label', 'Menyuni ochish');
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="float-menu-line" d="M4 7h16"/><path class="float-menu-line" d="M4 12h16"/><path class="float-menu-line" d="M4 17h16"/></svg>';

  const panel = document.createElement('nav');
  panel.className = 'float-menu';
  panel.id = 'float-menu';
  panel.setAttribute('aria-label', 'Menyu');
  for (const link of topBar.querySelectorAll('.nav .nav-link')) {
    const copy = document.createElement('a');
    copy.href = link.getAttribute('href');
    copy.textContent = link.textContent;
    copy.className = 'float-menu-link' + (link.classList.contains('nav-link--login') ? ' float-menu-link--login' : '');
    panel.append(copy);
  }
  document.body.append(button, panel);

  const isOpen = () => panel.classList.contains('is-open');
  const setOpen = (open) => {
    panel.classList.toggle('is-open', open);
    button.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
    panel.inert = !open;
  };
  setOpen(false);

  button.addEventListener('click', () => setOpen(!isOpen()));
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('pointerdown', (e) => {
    if (isOpen() && !panel.contains(e.target) && !button.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { setOpen(false); button.focus(); }
  });

  // Shown only after the first screen (hero and carousel) is out of sight
  new IntersectionObserver(([entry]) => {
    const away = !entry.isIntersecting;
    button.classList.toggle('is-visible', away);
    button.tabIndex = away ? 0 : -1;
    if (!away) setOpen(false);
  }).observe(firstScreen);
}
