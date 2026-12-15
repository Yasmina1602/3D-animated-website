/* Navigation Component
 * Hover/focus states are pure CSS (components/navigation.css, buttons.css),
 * so no listeners are attached here; the module only exposes the elements.
 * The previous version added focus/blur listeners whose destroy() could not
 * remove them (new anonymous functions were passed to removeEventListener).
 */

export function initNavigation(topBar) {
  if (!topBar) return null;

  return {
    topBar,
    nav: topBar.querySelector('.nav'),
    logo: topBar.querySelector('.logo'),
    authButtons: topBar.querySelector('.auth-buttons'),
    destroy() {},
  };
}
