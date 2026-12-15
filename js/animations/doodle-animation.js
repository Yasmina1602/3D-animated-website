/* Doodle stroke drawing
 * Every hand-drawn path in index.html has pathLength="1", and CSS sets
 * stroke-dasharray: 1, so a stroke is hidden at dashoffset 1 and fully
 * drawn at 0 — no getTotalLength() measuring needed.
 */

const DRAW_EASE = 'cubic-bezier(0.45, 0, 0.25, 1)';

/**
 * Draw a set of strokes in sequence.
 * @param {Iterable<SVGPathElement>|null} paths
 * @param {number} delay     ms before the first stroke starts
 * @param {number} duration  ms per stroke
 * @param {number} stagger   ms between stroke starts (defaults to duration → back-to-back)
 * @returns {Animation[]}
 */
export function drawStrokes(paths, delay, duration, stagger = duration) {
  if (!paths) return [];
  return Array.from(paths, (path, i) =>
    path.animate(
      { strokeDashoffset: ['1', '0'] },
      { delay: delay + i * stagger, duration, easing: DRAW_EASE, fill: 'backwards' }
    )
  );
}
