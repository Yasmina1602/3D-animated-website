/* Annotations Component */

export function initAnnotations(elements) {
  const { doodle, beSeenNote, zeroCostNote, annotations } = elements;

  // Annotations are purely visual, no interactions
  // Animations handled via CSS and doodle-animation.js

  return {
    doodle,
    beSeenNote,
    zeroCostNote,
    annotations,
    onResize(u) {
      // Annotations use CSS variables for positioning
      // No JS updates needed on resize
    },
    onReducedMotionChange(reduced) {
      // CSS handles reduced motion via media queries
    },
  };
}
