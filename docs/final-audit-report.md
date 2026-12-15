# Final Audit Report — Reelmark Hero

Date: 2026-12-12 · Scope: whole project, against `design_prompt.md` and `Coding_Workflow_Prompt.md`.

## 0. Correction to the previous checkpoint

`docs/implementation-progress.md` previously marked all 10 steps as **verified**. That was wrong: no browser test had been run. The first real render (headless Chrome, 1440×1080) showed:

- no headline
- no carousel cards
- a broken nav
- an off-screen CTA ring

All results below come from real test runs.

## 1. Issues found

| # | Area | Issue (confirmed in browser or by code inspection) |
|---|------|------|
| 1 | Carousel geometry | Card offsets were never wrapped per card, so cards drifted thousands of px off-screen and the loop was not seamless. |
| 2 | Carousel geometry | `generateClipPath` read an undefined `cornerRadius`, producing a `NaN` path that the browser silently dropped (no clipping, no rounding). |
| 3 | Carousel geometry | `left` was set to the card's centre, not its left edge. Both edge heights started at y=0, so there was no slanted top edge and no centring on `687 − 12·d²`. |
| 4 | Carousel media | Tile crop scaled a 100%-sized `object-fit: cover` element instead of sizing the 5×2 grid per the spec. `reset.css`'s `max-width:100%` also clamped the media. |
| 5 | Carousel motion | Drag direction was inverted. Momentum lost 5%/s instead of 95%/s. |
| 6 | Carousel motion | The clock keyframe `translateX(1)` was invalid (console warning) and animated `transform` on `<html>`. |
| 7 | Carousel motion | `destroy()` removed listeners that were never registered (new `.bind()` each time), so the handlers leaked. |
| 8 | Video | `loadeddata` was attached after `loadedmetadata`, so a fast load never faded in. |
| 9 | Video | 10 separate `.mp4` requests for a 3 MB file sent without `Cache-Control`. |
| 10 | Video sync | Sync hard-seeked every 1s. Under load the videos stayed in a seeking state (measured: 1/10 ready, 0.24–0.43s drift). |
| 11 | Layout | The frame was double-scaled: elements sized in `calc(N*var(--u))` **and** `transform: scale(u)` on `.frame-inner`. |
| 12 | CSS | `.headline` had `opacity:0; filter:blur(8px)` with no animation, so the headline was permanently invisible. |
| 13 | CSS | `.cta-ring` was positioned at the CTA coordinates inside a wrapper already at those coordinates, which put it off-screen. |
| 14 | CSS | `doodleEntrance` keyframes didn't exist, so the doodle stayed at `opacity:0`. Note keyframes used an undefined `--rotate`, so notes lost their 16°/24° rotation. |
| 15 | CSS | Duplicate, conflicting component rules in `typography.css`, `layout.css`, `desktop.css` and the component files. Three competing entrance systems existed: CSS keyframes, JS inline delays and WAAPI. |
| 16 | CSS (mobile) | The subline entrance kept `translateX(-50%)` on a static element, shifting it off-centre. Ring and button stacked vertically. The "Zero cost" note was placed at the page top. Text sized in `u` came out around 10px on phones. The mobile carousel used the desktop centre (720u), so it rendered off-screen. |
| 17 | HTML | Nav had "·" separators (not in the reference). Log in / Sign up lacked the `btn-login`/`btn-signup` classes, so the 92×40 / 97×40 sizes never applied. The logo was a sun-like icon, not a leaf. |
| 18 | HTML | Google Fonts URL requested an `opsz` axis for Inter Tight (it has none). `aria-hidden` hid the subline from screen readers. `/favicon.ico` returned 404. |
| 19 | JS | `entrance.js` exported `createEntranceTimeline`, which calls `new AnimationTimeline()` (a TypeError if used). `navigation.js` `destroy()` was a no-op. `main.js` destroyed the carousel twice and iterated modules without a null guard. |
| 20 | Files | Files had no newline at EOF. `README.md` was missing. |

## 2. Issues fixed

All 20 above. Main changes:

- **Geometry** (`js/config/constants.js`): implemented to the spec formulas.
  - `calculateCardGeometry` wraps each card to ±980u.
  - `cardClipPath` draws a rounded quad with both edges centred vertically.
  - `tileLayout` follows the spec: tile height = max(card h, card w / 0.7111).
- **Carousel** (`js/components/carousel.js`):
  - Pixel mapping covers both desktop and phones (640-unit scale in a 250px band).
  - Motion is driven by a WAAPI clock (`animate([], {duration: 1e9})`).
  - Drag is 1:1 with the pointer, and fling velocity loses 95% per second.
  - Listeners are stored so they can be removed.
  - The clip is fetched **once** and shared as a blob URL, with fallbacks: direct URL, then poster, then mint background.
  - Sync nudges `playbackRate` and hard-seeks only above 0.5s of drift.
- **Entrance** (`js/animations/entrance.js`): a single one-time Web Animations sequence in the spec's order. It uses `translate`/`scale` so it never overrides transforms. Strokes use `pathLength="1"`, and an inline head guard prevents a flash of unstyled content.
- **CSS**: every rule now has one home. `desktop.css` is intentionally empty. `mobile.css` follows the Phones section, with px sizes for readability.
- **HTML**: nav matches the reference, buttons have the correct classes and sizes, the logo is a leaf, the arrows are separate SVGs (the "Be seen" arrow starts below the note), and the fonts URL and favicon are fixed.

## 3. Remaining issues / deliberate deviations

1. **Slow networks**: the shared clip downloads in full before playback starts. On this machine the 3 MB file took **106s** (measured with curl). Posters show meanwhile, as the spec intends, but videos appear late on slow links. This is a trade-off for "downloads once".
2. **Phone carousel scale**: it uses `min(width/640, 250/400)`, so the tallest edge card always fits the 250px band. At widths ≥ 625px this is slightly smaller than a pure 640-unit scale.
3. **Phone "Zero cost" note**: placed under the button and rotated −6°. The spec gives no phone coordinates for it.
4. **Phone headline**: at 390px the headline wraps to 3 lines ("Reels" alone on the last line) within the required 38–56px clamp.
5. **Reduced motion toggled off at runtime**: no videos appear until reload, because none were created while reduced motion was on.
6. **Browser coverage**: only Chromium (Chrome headless) was tested. Firefox and Safari were **not** tested. `clip-path: path()`, the individual `translate`/`scale` properties and the `dvh` unit are supported in their current versions, but this is unverified here.
7. **Unused helpers**: `js/utils/math.js` and parts of `js/utils/dom.js` are unused. They are harmless and were left in place.

## 4. Files modified

`index.html`, `README.md` (new), `css/typography.css`, `css/layout.css`, `css/variables.css`, `css/components/{navigation,hero,carousel,buttons,annotations}.css`, `css/responsive/{desktop,mobile}.css`, `js/main.js`, `js/config/constants.js`, `js/components/{carousel,navigation}.js`, `js/animations/{entrance,doodle-animation}.js`, `docs/architecture.md`, `docs/implementation-progress.md`, `docs/final-audit-report.md` (new). All text files end with a newline.

## 5. Actual test results

Tools used:

- Python `http.server` on 127.0.0.1:8765.
- Chrome 64-bit headless, driven over the DevTools Protocol by a Node 20 script.
- Network-dependent video tests served the clip from a local copy via `Fetch.fulfillRequest`, because the live CDN download took 106s.

| Check | Result |
|---|---|
| Console errors / exceptions (desktop, phone, 820px, reduced motion, media blocked) | **0** (before the fixes: invalid keyframe warning and favicon 404) |
| Layout at 1440×1080: logo, nav, Log in, Sign up, badge, headline, subline, CTA, doodle | Exact spec coordinates: (37,36), x=505, 92×40@(1211,29), 97×40@(1304,29), 292×37@(575,115), top 176, top 394, 190×74@(626,901), (263,377) |
| Fonts loaded | Inter 400/500, Inter Tight 700, Caveat 600 |
| Horizontal / vertical overflow | 0 at 1440×1080, 390×844, 820×1180 and 1100×700 |
| Auto-scroll | 50–51.7 u/s, right → left |
| Mouse drag 300px | 301.7u of carousel movement (1:1); cursor `grabbing` during drag, `grab` after |
| Fling decay | 4.5–5% of velocity left after 1s (spec: lose about 95%/s); 0 after 3.5s, then auto-scroll continues |
| Touch drag (phone emulation) | 120px finger move → 192–195u (0.609 scale), correct direction |
| Video | 1 `.mp4` request; 10/10 ready, playing and faded in; drift between clocks 35–65ms |
| Reduced motion | 0 video elements, 0 `.mp4` requests, no auto-scroll, no animations, content visible |
| Video blocked | 10/10 posters shown, carousel keeps running, no exceptions |
| Video and poster blocked | 10/10 cards fall back to mint `#DAE7C7`, no exceptions |
| Resize 1440×1080 → 1100×700 | `--u` = 0.648 (correct), frame centred, carousel rescaled |
| `destroy()` | 0 cards and 0 running animations left |
| Visual | Desktop screenshot matches `images/animation3.jpg`; phone layout matches the Phones section |

## 6. Final project status

**Working, with the documented deviations in §3.** No known critical errors. Chromium-only verification. Firefox and Safari still need a manual check before calling it fully complete.

## 7. Change after the audit: product cards (user request, 2026-12-12)

- The 3 screenshots from `images/products/` were copied to `assets/images/products/` (`davomat.png`, `klinika-crm.png`, `mehnat-hr.png`); the originals are untouched.
- They appear as still cards spread evenly around the ring (cards 0, 3, 7), cover-fitted, with a focal point set per image in `CONFIG.media.products`. The other 7 cards show **random, non-repeating** video tiles, re-drawn on each page load (`assignCardContent` in `js/config/constants.js`).
- The screenshots contain real names, photos and a demo login/password. At the user's request they are used **as they are**.
- This deviates from `design_prompt.md`, where all ten cards play video tiles.
- Re-tested: 0 console errors; 7/7 videos ready and in sync (31–99ms); auto-scroll, drag, fling, reduced motion, fallbacks and overflow unchanged.
