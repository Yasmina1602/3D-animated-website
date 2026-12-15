# Reelmark Hero - Architecture Document

## Project Overview
Single-file landing hero for Reelmark ("Captivate Crowds with Snackable Reels") - a short-form video creator marketplace.

## Design Specifications (from DESIGN_PROMPT.md)

### Frame
- **Canvas:** 1440×1080 frame, centered and contained
- **Scale unit:** `--u = min(100vw/1440, 100vh/1080)`

### Colors
- **Page background:** `#F5F8EF` (warm off-white)
- **Forest green (accents):** `#08482D`
- **Mint badge:** `#DAE7C7`
- **Headline ink:** `#101410`
- **Subline:** `#5E5E61`

### Typography
- **Headline:** Inter Tight 700, 88u/92u line-height, tracking −0.035em (−0.022em line 2)
- **UI:** Inter 400/500
- **Notes:** Caveat 600, forest green

### Layout Components (1440×1080)

#### Top Bar
- **Logo:** Green leaf mark + "Reelmark" at (37, 36)
- **Navigation:** Brands · Creators · Pricing · Use Cases · Contact at x=505, gap=31u, Inter 16.4u
- **Buttons:** "Log in" pill (92×40) at (1211, 29), "Sign up" pill (97×40) at (1304, 29)

#### Badge
- Mint pill 292×37 at (575, 115): "Trusted by 120,000+ indie makers"

#### Headline
- Centered, top 176: "Captivate Crowds / with Snackable Reels" (two lines)

#### Subline
- Centered, top 394, 20.8u/32u, three lines

#### Annotations (Hand-drawn)
- "//" doodle at (263, 377)
- "Be seen / with clips" rotated 16° at (1212, 310) with curving arrow
- "Zero cost" rotated 24° at (521, 937) with small arrow
- Doodle strokes draw themselves in
- "Be seen" arrow starts below note, curls down to cards

#### Carousel (Curved Video Cards)
- **10 cards** scrolling right → left at ~50u/s, seamless loop
- **Draggable:** pointer/touch, 1:1 drag, momentum coasting (95% decay/sec)
- **Cursor:** grab/grabbing
- **Cylindrical geometry:**
  - Normalized distance: d = |x − 720| / 706
  - Width = (170 + 48·d²)u
  - Pitch: 196u, centers pushed outward: x = 720 + t·(1 + 0.083·(t/706)²)
  - Edge height = (280 + 92·q^2.6)u
  - Vertical center = (687 − 12·d²)u
  - Center cards: 170×280, edge cards: ~370u tall
- **Rendering:** Rounded quad clip-path (15u corners), recomputed per frame
- **Details:** Frosted play icon bottom-left, clipped by frame edges

#### CTA Button
- Forest-green "Make a Reel" pill (172×58) inside dashed green outline ring (190×74) at (626, 901)

### Card Media
- **Single 5×2 grid** (10 tiles, 384×540 each)
- **Poster:** CloudFront URL
- **Video:** CloudFront MP4 (1280×720, 5s, muted, loops)
- **Sync:** Same src, same timestamp, fade in on first frame ready
- **Clock:** Web Animations long-running clock (1e9 duration)

### Motion
- **Entrance:** Web Animations sequence (nav, badge, headline lines, subline, cards, button, doodles, notes)
- **Reduced motion:** No entrance, no video

### Responsive (≤820px)
- Top: logo + Sign up pill
- Stacked centered copy (badge, headline clamp 38-56px, subline)
- Carousel scaled to 640-unit scale, 250px tall band
- Bottom: button + "Zero cost" note

## Module Architecture

### CSS Modules
```
css/
├── reset.css          # CSS reset
├── variables.css      # Design tokens (colors, fonts, spacing, --u unit)
├── typography.css     # Font loading, headline, UI, note styles
├── layout.css         # Frame, container, positioning system
├── components/
│   ├── navigation.css # Top bar, logo, nav links, auth buttons
│   ├── hero.css       # Badge, headline, subline
│   ├── carousel.css   # Carousel container, cards, geometry
│   ├── buttons.css    # CTA button, dashed ring
│   └── annotations.css # Hand-drawn notes, doodles, arrows
└── responsive/
    ├── desktop.css    # ≥820px styles
    └── mobile.css     # ≤820px styles
```

### JavaScript Modules
```
js/
├── main.js                    # Entry point, module initialization
├── config/
│   └── constants.js           # All design constants, geometry formulas
├── core/
│   └── app.js                 # App lifecycle, resize handling
├── components/
│   ├── navigation.js          # Navigation interactions
│   ├── hero.js                # Hero content management
│   ├── carousel.js            # Carousel core (geometry, rendering)
│   └── annotations.js         # Doodle/annotation rendering
├── animations/
│   ├── entrance.js            # Entrance animation sequence
│   ├── carousel-motion.js     # Auto-scroll, drag, momentum
│   └── doodle-animation.js    # Stroke drawing animations
└── utils/
    ├── dom.js                 # DOM helpers
    └── math.js                # Geometry calculations
```

## Implementation Phases (per Coding_Workflow_Prompt.md)

1. **Project Analysis** ✓ (this document)
2. **Project Foundation** - index.html, CSS reset, variables, typography, JS entry
3. **Static HTML Structure** - Navigation, badge, headline, subline, carousel container, annotations, button
4. **CSS Implementation** - Module by module
5. **Carousel Media** - Shared video, sync, poster, tile cropping
6. **Carousel Geometry** - Card positions, cylindrical geometry, clip-paths
7. **Carousel Interactions** - Auto-scroll, drag, momentum, looping
8. **Animations** - Entrance, headline, nav, cards, button, doodles, notes
9. **Responsiveness** - Desktop and mobile layouts
10. **Integration & Testing** - Connect modules, verify

## External Assets
- **Fonts:** Inter Tight 700, Inter 400/500, Caveat 600 (Google Fonts)
- **Poster:** https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/b7ebb74a-8c8a-4f7e-8f80-55e2d74ecd05.webp
- **Video:** https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/04fd3d5f-99d7-476e-98a4-46c08518ffb3.mp4

## Acceptance Criteria
- Headline centered above arched card row at specified coordinates
- Card row drifts left, draggable with momentum
- Each card plays different clip, edge cards taller/leaning
- No real brand logos
- Works on desktop (1440×1080) and mobile (≤820px)
- Reduced motion respected
## Implementation Notes (updated after final audit, 2026-12-12)

- **One home per rule.** Component styles live only in `css/components/*`; `typography.css` holds base text settings and `layout.css` the frame. `desktop.css` is intentionally empty because the base styles describe the 1440×1080 frame.
- **No frame transform.** `--u` is written in px by `js/main.js`; elements are sized in `calc(N * var(--u))`. (A `transform: scale(u)` on top of that double-scaled the page.)
- **Geometry** (`js/config/constants.js`) works in frame units: `calculateCardGeometry` wraps each card's offset into ±980u so the ring of 10 cards loops seamlessly; `cardClipPath` centres both edges vertically (slanted top and bottom); `tileLayout` implements the 5×2 tile crop.
- **Carousel** (`js/components/carousel.js`) maps frame units to pixels with `scale/originX/originY` (desktop: full frame; phones: 640-unit scale in the 250px band). Motion is driven by a Web Animations clock (`document.documentElement.animate([], {duration: 1e9})`).
- **Media** is fetched once and shared as a blob URL. Sync nudges `playbackRate`; it hard-seeks only above 0.5s of drift.
- **Entrance** (`js/animations/entrance.js`) is a single WAAPI sequence using `translate`/`scale` so it never overrides element transforms. An inline `<head>` script hides the frame until the sequence starts (2.5s failsafe).
