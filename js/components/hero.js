/* Hero Component */

export function initHero(elements) {
  const { badge, headline, subline } = elements;

  // No complex interactions needed for hero text elements
  // Animations handled via CSS and entrance.js

  return {
    badge,
    headline,
    subline,
    onResize(u) {
      // Hero elements use CSS variables for positioning
      // No JS updates needed on resize
    },
    onReducedMotionChange(reduced) {
      // CSS handles reduced motion via media queries
    },
  };
}
