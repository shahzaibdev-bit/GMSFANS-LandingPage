---
name: GMS Fans: Copper and Air
status: directional (pinned by client brief; documenter refreshes at finish)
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
| `muted` | `#8A93A0` | secondary text on Ink, unfilled manifesto words |

Strategy: **Restrained-committed**. Ink owns whole regions; Copper is light, not paint. No other hues, no purple, no `#000`/`#FFF`, no gradients as decoration. Text on Pearl uses Ink; secondary text on Pearl uses Ink at 70% (never grey). Buttons: Copper with Ink text, or Ink with Pearl text.

The page background **morphs between Ink and Pearl** as sections change (sections declare `data-theme="ink|pearl"`; one ScrollTrigger tweens `--page-bg`/`--page-fg`).

## Type

- **Display:** Clash Display (variable, self-hosted, ITF FFL). 12–16vw in the hero, weight 500–600, tracking −0.04em, leading 0.86. Section display 7–10vw.
- **Body:** Inter 16–18px, leading 1.55, measure 60–70ch.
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
