/* Design constants & carousel geometry */

export const CONFIG = {
  // Desktop frame, in frame units (u)
  frame: {
    width: 1440,
    height: 1020,
    minScale: 0.66, // below this the page scrolls instead of shrinking further
  },

  // Phones, tablets and portrait screens. Keep in sync with css/responsive/stacked.css
  stackedQuery: '(max-width: 1024px), (max-aspect-ratio: 1/1)',

  carousel: {
    minCards: 20, // enough to fill ultrawide screens
    centerX: 720,
    pitch: 196,
    speed: 50, // u per second, right → left
    velocityDecay: 0.95, // fraction of fling velocity lost per second
    frameHalfWidth: 706,

    // Stacked layout: 640-unit scale inside the band set in stacked.css
    stacked: {
      units: 640,
      maxCardUnits: 400, // tallest edge card must fit the band
    },

    card: {
      baseWidth: 170,
      widthGrowth: 48,
      pushFactor: 0.083,
      baseHeight: 280,
      heightGrowth: 92,
      heightPower: 2.6,
      verticalCenterBase: 687,
      verticalCenterShift: 12,
      cornerRadius: 15,
      concaveStrength: 0.05, // cards grow toward the screen edges
      // Size the card is laid out at before the 3D projection (image ratio)
      boxWidth: 220,
      boxHeight: 362,
    },
  },

  clockDuration: 1e9,
};

/* Geometry helpers — everything is in frame units (u); the carousel converts
 * to pixels, so the same maths serves every screen size. */

export function loopLength(cardCount) {
  return cardCount * CONFIG.carousel.pitch;
}

/** Wrap a value into [-loop/2, loop/2) so every card stays on the ring. */
export function wrapOffset(value, loop) {
  return ((((value + loop / 2) % loop) + loop) % loop) - loop / 2;
}

/**
 * Geometry for one card:
 *   x = 720 + t·(1 + 0.083·(t/706)²),  d = |x − 720| / 706
 *   edge height = (280 + 92·q^2.6) · (1 + concaveStrength·d²)
 *   vertical centre = 687 − 12·d²
 */
export function calculateCardGeometry(index, scrollOffset, loop) {
  const { centerX, pitch, frameHalfWidth: R, card } = CONFIG.carousel;

  const t = wrapOffset(index * pitch - scrollOffset, loop);
  const x = centerX + t * (1 + card.pushFactor * (t / R) ** 2);
  const d = Math.abs(x - centerX) / R;

  // Taper width growth past the inner frame so edge cards never overlap.
  const dw = d <= 0.95 ? d : 0.95 + (d - 0.95) * 0.2;
  const concave = 1 + card.concaveStrength * dw * dw;
  const width = card.baseWidth + card.widthGrowth * dw * dw;
  const left = x - width / 2;

  const taper = (q) => (q <= 1.05 ? q : 1.05 + (q - 1.05) * 0.35);
  const edgeHeight = (edgeX) =>
    (card.baseHeight + card.heightGrowth * taper(Math.abs(edgeX - centerX) / R) ** card.heightPower) * concave;

  return {
    left,
    width,
    centerY: card.verticalCenterBase - card.verticalCenterShift * d * d,
    heightLeft: edgeHeight(left),
    heightRight: edgeHeight(left + width),
  };
}

/**
 * Perspective matrix that projects the flat card box onto its place on the
 * cylinder: a trapezoid with vertical edges heightLeft / heightRight. The
 * screenshot itself is foreshortened, not just clipped.
 * Origin is the box's top-left corner (transform-origin: 0 0).
 */
export function cardTransform(g, scale, originX, originY) {
  const { boxWidth, boxHeight } = CONFIG.carousel.card;
  const ratio = g.heightLeft / g.heightRight;
  const perspective = (ratio - 1) / (boxWidth * scale);
  const sx = (g.width * ratio) / boxWidth;
  const sy = g.heightLeft / boxHeight;
  const ty = (-g.heightLeft * scale) / 2;
  const x = originX + g.left * scale;
  const y = originY + g.centerY * scale;
  return (
    `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ` +
    `matrix3d(${sx.toFixed(5)},0,0,${perspective.toFixed(9)},0,${sy.toFixed(5)},0,0,0,0,1,0,0,${ty.toFixed(2)},0,1)`
  );
}
