---
name: GMS Fans: Copper and Air
status: documented (refreshed at finish; matches the shipped code)
---

# Design: "Copper and Air"

One sentence of physical scene: a family in a hot Punjabi afternoon, lights low to keep the room cool, scrolling on a phone in a dim room. That is why the ground is **Ink**: dark, deep, still, with warm copper light and cool mist air moving through it. **Pearl** daylight sections arrive as pauses, like opening a window.

## Colour (the only colours allowed)

| Token | Hex | Role |
|---|---|---|
| `ink` | `#0E1116` | dark ground (default page background) |
| `graphite` | `#1B2028` | dark surfaces, skeletons, cards on Ink |
| `pearl` | `#F4F1EA` | light ground (numbers, testimonials) |
| `mist` | `#C9D6DF` | air: particles, airflow lines, shimmer |
| `copper` | `#C26A3D` | the only accent, ≤10% of any screen |
| `copper-light` | `#E39A6B` | highlights on copper, specular, hover lines |
| `text` | `#EDEAE3` | text on Ink |
| `muted` | `#8A93A0` | secondary text on Ink, outline wordmarks |

Strategy: **Restrained-committed**. Ink owns whole regions; Copper is light, not paint. No other hues, no purple, no `#000`/`#FFF`, no gradients as decoration. Text on Pearl uses Ink; secondary text on Pearl uses Ink at 70% (never grey). Buttons: Copper with Ink text, or Ink with Pearl text.

The page background **morphs between Ink and Pearl** as sections change. Sections declare `data-theme="ink|pearl"`; at each boundary a scrubbed ScrollTrigger fades a fixed Pearl layer behind the page (opacity only, never a full-page repaint). Pearl sections set their own Ink text.

## Type

- **Display:** Clash Display (variable, self-hosted, ITF FFL). 12–16vw in the hero, weight 500–600, tracking −0.04em, leading 0.86, **word-spacing +0.14em** (at −0.04em tracking the face's narrow space closes up and words merge). Section display 7–10vw. No kicker labels above headings: the heading names the section.
- **Body:** Inter 16–18px, leading 1.55, `font-display: optional` (preloaded; a late swap would re-wrap paragraphs). Measures are set in `rem`, never `ch`: a `ch` changes when the web font swaps in, which re-wraps text and shifts the layout (measured).
- **Numbers:** `font-variant-numeric: tabular-nums` wherever numbers animate (counter, odometer, stats, map counts).
- **Labels:** Inter 12–13px, uppercase, tracking +0.08em, used for leader-line labels and spec keys only (no eyebrow kickers above headings).

## Grid

12 columns, `--gutter: clamp(16px, 2vw, 32px)`, page margin `clamp(20px, 4vw, 64px)`. Editorial asymmetry: copy blocks sit on columns 1–5 or 8–12, never centred by default. One spacing rhythm: `--space-section: clamp(120px, 18vh, 240px)`.

## Motion

| Kind | Easing | Duration |
|---|---|---|
| Entrances, reveals | expo-out `cubic-bezier(0.16, 1, 0.3, 1)` / quint-out `cubic-bezier(0.22, 1, 0.36, 1)` | 600–900ms |
| Micro (hover, press) | quint-out | 150–250ms |
| Drag, tilt, cursor | springs (stiffness 300–500, damping 25–40) | — |
| Page transitions | expo-in-out | ~800ms |
| Scroll scenes | scrubbed to scroll | — |

- Stagger 40–80ms. Entrances play once.
- Squash and stretch only on press and landing moments.
- Every animation interruptible; DOM animation uses transform, opacity, clip-path only.
- `prefers-reduced-motion`: still renders instead of 3D scroll scenes, crossfades instead of morphs, no particles, static numbers.

## Signature motifs

- **Copper wire line:** a single 1.5px copper stroke that draws (preloader logo, leader lines, progress lines, map routes).
- **Mist air:** small soft points drifting downward and away from the copper source.
- **Clip-path wipe:** text and pages reveal through a rising rectangular mask, never a fade alone.

## As built (finish pass)

### Surfaces

| Route | What it is |
|---|---|
| `/` | Hero (3D fan: scroll explode, orbit, reassemble) · Manifesto word fill · Process (pinned horizontal, 3D) · Numbers (Pearl, odometers) · Featured carousel · Families morph · Why GMS · Velocity marquee · Dealer map · Testimonials (Pearl) · Contact (disintegration) · Footer |
| `/products` | Family filter chips (`?family=`), FLIP grid, cards that morph into product pages |
| `/products/[slug]` | 360° 3D viewer for ceiling fans (drag, arrow keys, idle turn, live finish swap); studio plate for other families; spec table; related fans |
| `/process` | Horizontal process scrub, then each step in detail |
| `/about` | Story (placeholders marked), manifesto, numbers, team |
| `/dealers` | Map, dealer perks, dealer application (form preset to dealer) |
| `/contact` | Form, factory address, Google Maps link (no embed, no third-party cookies) |

### Signature components

- `FanModel`: procedural fan built from separate meshes. `GLBFan` is the swap slot for a real Draco model.
- `FanPlate`: product studio plate drawn from single-contour family silhouettes (`lib/silhouettes.ts`), which also feed the flubber morph. Dark finishes stand on a Pearl stage.
- `Photo`: every raster. Until a `src` exists it shows a placeholder plate marked "replace with real GMS photo" (see IMAGES.md).
- `Odometer`: tabular fixed-width columns; fractional roll with a correct decimal carry.
- `DealerMap`: line map with airflow arcs from Gujrat; cities are real buttons.
- `disintegrate()`: redraws the form's ink onto a canvas and blows it away as particles.

### Accessibility decisions

- Placeholders on Pearl switch to Ink text in a copper dashed frame, because copper-light on Pearl fails AA.
- Unread manifesto words rest at 42% opacity (accents at 66%), so they stay at least 3:1 as large text. Screen readers get the sentence once.
- Outline text paints a double-width stroke under an Ink fill (`paint-order: stroke fill`). This hides the variable font's overlapping contours.
- Every animation has a reduced-motion path:
  - hero and process become static
  - auto-advance stops
  - odometers show their final values
  - the form fades instead of disintegrating
  - the card morph becomes a plain navigation
- Verified:
  - axe WCAG 2.2 AA clean on every route at 390 and 1440 (`scripts/audit.mjs`, throttled 3G)
  - CLS 0.01 or lower on every route
  - no horizontal overflow at 320
  - interruptions tested: wipe retarget, menu close mid-open, rapid testimonial clicks
