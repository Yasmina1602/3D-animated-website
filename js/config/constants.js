/* Design Constants & Configuration */

export const CONFIG = {
  // Frame
  frame: {
    width: 1440,
    height: 1080,
  },

  // Colors
  colors: {
    bg: '#F5F8EF',
    forest: '#08482D',
    mint: '#DAE7C7',
    ink: '#101410',
    subline: '#5E5E61',
    white: '#FFFFFF',
  },

  // Typography
  fonts: {
    headline: 'Inter Tight',
    ui: 'Inter',
    notes: 'Caveat',
  },

  // Carousel
  carousel: {
    cardCount: 10,
    centerX: 720,
    pitch: 196,
    speed: 50, // u per second, right → left
    velocityDecay: 0.95, // fraction of fling velocity lost per second
    frameHalfWidth: 706,

    // Phones: carousel uses a 640-unit scale inside a fixed-height band
    mobile: {
      units: 640,
      bandHeight: 250, // px
      maxCardUnits: 400, // tallest edge card (~372u) must fit the band
    },

    // Card geometry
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
      gap: 26,
      // Concave 3D perspective: cards grow toward screen edges
      concaveStrength: 0.05,
    },
  },

  // Media
  media: {
    poster: 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/b7ebb74a-8c8a-4f7e-8f80-55e2d74ecd05.webp',
    video: 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/04fd3d5f-99d7-476e-98a4-46c08518ffb3.mp4',
    gridCols: 5,
    gridRows: 2,
    tileWidth: 384,
    tileHeight: 540,

    // Our own products, shown as still cards spread evenly around the ring.
    // The remaining cards get random, non-repeating tiles from the video grid.
    // `position` is the object-position focal point for the cover crop.
    products: [
      { name: 'Davomat Tizimi', src: 'assets/images/products/davomat.png', position: '50% 20%' },
      { name: 'MEDCONTROL PRO — Klinika CRM', src: 'assets/images/products/klinika-crm.png', position: '0% 0%' },
      { name: 'Mehnat — HR kabinet', src: 'assets/images/products/mehnat-hr.png', position: '0% 0%' },
    ],
  },

  // Animation
  animation: {
    entranceDuration: 1200,
    entranceEasing: 'cubic-bezier(0.2, 0.6, 0.2, 1)',
    staggerDelay: 100,
    clockDuration: 1e9,
  },

  // Breakpoints
  breakpoints: {
    mobile: 820,
  },

  // Z-index layers
  zIndex: {
    frame: 1,
    topbar: 100,
    hero: 50,
    carousel: 40,
    annotations: 60,
    cta: 70,
  },
};

/* Geometry Calculation Helpers
 * All carousel geometry is computed in frame units (u) and converted to
 * pixels by the caller, so the same maths serves desktop and phones.
 */

export function loopLength() {
  const { cardCount, pitch } = CONFIG.carousel;
  return cardCount * pitch;
}

/** Wrap a value into [-loop/2, loop/2) so every card stays on the ring. */
export function wrapOffset(value, loop = loopLength()) {
  return ((((value + loop / 2) % loop) + loop) % loop) - loop / 2;
}

/**
 * Geometry for one card, in frame units.
 * Concave 3D perspective (Step 2 of the expand/collapse feature):
 *   - Cards are LARGEST at the left/right screen edges.
 *   - Cards smoothly scale down toward the centre.
 *   x = 720 + t·(1 + 0.083·(t/706)²)
 *   d = |x − 720| / 706
 *   Concave scale: s = 1 + concaveStrength·d²  (applied to width & height)
 *   edge height = (280 + 92·q^2.6) · s
 *   vertical centre = 687 − 12·d²
 */
export function calculateCardGeometry(index, scrollOffset) {
  const { centerX, pitch, frameHalfWidth: R, card } = CONFIG.carousel;

  const t = wrapOffset(index * pitch - scrollOffset);
  const x = centerX + t * (1 + card.pushFactor * (t / R) ** 2);
  const d = Math.abs(x - centerX) / R;

  // Taper width growth past the inner frame so edge cards never overlap,
  // while keeping concave height growth toward the outer cylinder edges.
  const dw = d <= 0.95 ? d : 0.95 + (d - 0.95) * 0.2;
  const concave = 1 + card.concaveStrength * dw * dw;
  const width = card.baseWidth + card.widthGrowth * dw * dw;
  const left = x - width / 2;
  const right = x + width / 2;

  const qL = Math.abs(left - centerX) / R;
  const qR = Math.abs(right - centerX) / R;
  // Exact spec curve inside the 1440 frame; softly taper beyond d > 1.05 on widescreens.
  const taper = (q) => (q <= 1.05 ? q : 1.05 + (q - 1.05) * 0.35);
  const heightLeft = (card.baseHeight + card.heightGrowth * taper(qL) ** card.heightPower) * concave;
  const heightRight = (card.baseHeight + card.heightGrowth * taper(qR) ** card.heightPower) * concave;

  const centerY = card.verticalCenterBase - card.verticalCenterShift * d * d;
  const height = Math.max(heightLeft, heightRight);

  return {
    index,
    t,
    x,
    d,
    concave,
    left,
    top: centerY - height / 2,
    width,
    height,
    heightLeft,
    heightRight,
  };
}

const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Rounded quad for clip-path: path(), in the card's local pixel space.
 * Both vertical edges are centred on the card's vertical centre, so the
 * taller outer edge makes the top and bottom edges slant (cylinder look).
 */
export function cardClipPath(geometry, scale) {
  const w = geometry.width * scale;
  const H = geometry.height * scale;
  const hL = geometry.heightLeft * scale;
  const hR = geometry.heightRight * scale;
  const r = Math.min(CONFIG.carousel.card.cornerRadius * scale, w / 2, Math.min(hL, hR) / 2);

  const yLt = (H - hL) / 2;
  const yLb = yLt + hL;
  const yRt = (H - hR) / 2;
  const yRb = yRt + hR;
  const sT = (yRt - yLt) / w; // top-edge slope
  const sB = (yRb - yLb) / w; // bottom-edge slope

  return [
    `M0 ${r2(yLt + r)}`,
    `Q0 ${r2(yLt)} ${r2(r)} ${r2(yLt + sT * r)}`,
    `L${r2(w - r)} ${r2(yRt - sT * r)}`,
    `Q${r2(w)} ${r2(yRt)} ${r2(w)} ${r2(yRt + r)}`,
    `L${r2(w)} ${r2(yRb - r)}`,
    `Q${r2(w)} ${r2(yRb)} ${r2(w - r)} ${r2(yRb - sB * r)}`,
    `L${r2(r)} ${r2(yLb + sB * r)}`,
    `Q0 ${r2(yLb)} 0 ${r2(yLb - r)}`,
    'Z',
  ].join(' ');
}

/**
 * Decide what each card shows: product slots are spread evenly around the
 * ring (10 cards, 3 products → cards 0, 3, 7); every other card gets a
 * random, non-repeating video tile, re-drawn on each page load.
 * @returns {Array<{type: 'product', product: object} | {type: 'tile', tile: number}>}
 */
export function assignCardContent(cardCount = CONFIG.carousel.cardCount) {
  const { products, gridCols, gridRows } = CONFIG.media;
  const productSlots = new Map();
  products.slice(0, cardCount).forEach((p, i) => {
    productSlots.set(Math.round((i * cardCount) / products.length), p);
  });

  const tiles = Array.from({ length: gridCols * gridRows }, (_, i) => i);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  let next = 0;
  return Array.from({ length: cardCount }, (_, i) =>
    productSlots.has(i)
      ? { type: 'product', product: productSlots.get(i) }
      : { type: 'tile', tile: tiles[next++ % tiles.length] }
  );
}

/**
 * Size/offset of the shared 5×2 media grid so the card shows only its tile,
 * cover-fitted (DESIGN_PROMPT.md "Card media"):
 *   tile height = max(card height, card width / 0.7111), tile ratio 384:540.
 * Inputs and outputs are in pixels.
 */
export function tileLayout(tileIndex, cardWidth, cardHeight) {
  const { gridCols, gridRows, tileWidth, tileHeight } = CONFIG.media;
  const ratio = tileWidth / tileHeight; // 0.7111
  const th = Math.max(cardHeight, cardWidth / ratio);
  const tw = th * ratio;
  const col = tileIndex % gridCols;
  const row = Math.floor(tileIndex / gridCols) % gridRows;

  return {
    width: tw * gridCols,
    height: th * gridRows,
    left: -col * tw - (tw - cardWidth) / 2,
    top: -row * th - (th - cardHeight) / 2,
  };
}