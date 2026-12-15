/* Entrance — one-time Web Animations sequence (DESIGN_PROMPT.md "Motion")
 * Order: nav drops in → badge pops → headline lines rise out of a blur →
 * subline → card row rises in → button scales in → doodle strokes draw →
 * notes fade in.
 *
 * Moves use the individual `translate` / `scale` properties so they never
 * overwrite an element's own `transform` (e.g. the rotated notes).
 * fill: 'backwards' holds the first frame during the delay, then hands
 * control back to the stylesheet once each animation finishes.
 */

import { drawStrokes } from './doodle-animation.js';

const EASE_OUT = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
const EASE_POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

/**
 * @param {{ elements: Record<string, Element|Element[]|null>, u?: number }} options
 * @returns {Animation[]}
 */
export function initEntranceAnimations({ elements: el, u = 1 }) {
  const animations = [];
  const px = (n) => `${(n * u).toFixed(2)}px`;
  const run = (target, keyframes, delay, duration, easing = EASE_OUT) => {
    if (!target) return;
    animations.push(target.animate(keyframes, { delay, duration, easing, fill: 'backwards' }));
  };

  run(el.topBar, { opacity: [0, 1], translate: [`0 ${px(-18)}`, '0 0'] }, 0, 700);
  run(el.badge, { opacity: [0, 1], scale: ['0.8', '1'] }, 150, 650, EASE_POP);

  (el.headlineLines || []).forEach((line, i) => {
    run(
      line,
      { opacity: [0, 1], translate: [`0 ${px(36)}`, '0 0'], filter: ['blur(14px)', 'blur(0px)'] },
      300 + i * 130,
      900
    );
  });

  run(el.subline, { opacity: [0, 1], translate: [`0 ${px(16)}`, '0 0'] }, 650, 800);
  run(el.carouselTrack, { opacity: [0, 1], translate: [`0 ${px(90)}`, '0 0'] }, 800, 1100);
  run(el.ctaWrapper, { opacity: [0, 1], scale: ['0.85', '1'] }, 1150, 650, EASE_POP);

  animations.push(...drawStrokes(el.doodle?.querySelectorAll('.stroke'), 1350, 380, 140));

  run(el.noteProducts, { opacity: [0, 1] }, 1450, 600, 'ease-out');
  animations.push(...drawStrokes(el.arrowProducts?.querySelectorAll('.stroke'), 1650, 700, 640));

  run(el.noteLaunch, { opacity: [0, 1] }, 1550, 600, 'ease-out');
  animations.push(...drawStrokes(el.arrowLaunch?.querySelectorAll('.stroke'), 1750, 450, 400));

  // Content was hidden by the inline <head> script until the first frames existed.
  document.documentElement.classList.remove('is-loading');

  return animations;
}
