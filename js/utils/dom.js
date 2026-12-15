/* DOM Utilities */

export function $(selector, context = document) {
  return context.querySelector(selector);
}

export function $$(selector, context = document) {
  return Array.from(context.querySelectorAll(selector));
}

export function createElement(tag, options = {}) {
  const el = document.createElement(tag);

  if (options.className) {
    el.className = options.className;
  }

  if (options.attributes) {
    Object.entries(options.attributes).forEach(([key, value]) => {
      el.setAttribute(key, value);
    });
  }

  if (options.style) {
    Object.assign(el.style, options.style);
  }

  if (options.text) {
    el.textContent = options.text;
  }

  if (options.html) {
    el.innerHTML = options.html;
  }

  if (options.events) {
    Object.entries(options.events).forEach(([event, handler]) => {
      el.addEventListener(event, handler);
    });
  }

  if (options.parent) {
    options.parent.appendChild(el);
  }

  return el;
}

export function setStyles(el, styles) {
  Object.assign(el.style, styles);
}

export function getComputedStyleValue(el, prop) {
  return getComputedStyle(el).getPropertyValue(prop).trim();
}

export function onReady(callback) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', callback);
  } else {
    callback();
  }
}

export function raf(callback) {
  return requestAnimationFrame(callback);
}

export function cancelRaf(id) {
  cancelAnimationFrame(id);
}

export function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function throttle(fn, limit) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function matchesMedia(query) {
  return window.matchMedia(query).matches;
}

export function onMediaChange(query, callback) {
  const mql = window.matchMedia(query);
  const handler = (e) => callback(e.matches);
  mql.addEventListener?.('change', handler) || mql.addListener?.(handler);
  return () => mql.removeEventListener?.('change', handler) || mql.removeListener?.(handler);
}

export function prefersReducedMotion() {
  return matchesMedia('(prefers-reduced-motion: reduce)');
}
