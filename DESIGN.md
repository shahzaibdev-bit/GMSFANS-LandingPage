# GMS Fans & Home Appliances

The agreed scheme is B in the [palette study](docs/GMS-palettes.png).

| Colour | Hex | Role |
| --- | --- | --- |
| Signal red | #CB162B | Hero, product studios, active controls and selective emphasis |
| Warm white | #FAF9F6 | Reading surface and typography over dark backgrounds |
| Black | #19181A | Copy, primary dark controls, menu lettering and footer |

Use the unmodified colours of the registered emblem. The site uses Anton for compact headings, Instrument Serif Italic for short emphasis, DM Sans for body and UI, and monospace for labels. The three web fonts are served locally.

## Movement

Use a left-side three-line menu, a full-height dialog with numbered rows and focus-driven image previews, a quiet header over the autoplay studio film and a large reactive GMS FANS footer. Keep actions available to keyboard and touch users. Fine-pointer enhancements and route animations are optional. Touch retains native scrolling.

| Surface | React Bits components |
| --- | --- |
| Hero | SplitText and Antigravity |
| Menu | GradualBlur and FoldText |
| Buttons and feedback | Magnet, SpotlightCard, TargetCursor, ClickSpark and StatusMark |
| Desktop pointer | SwarmCursor with a lightweight 2D renderer |
| Homepage and shared content | LogoLoop, AnimatedContent, ScrollReveal, CircularText, CountUp and ScrollFloat |
| Manufacturing | BlurText, ParticleText, Strands and ScrollExpand |
| Company | FlexCarousel with a scrollable photo fallback |
| Footer | TechText |

GSAP, ScrollTrigger, Motion and Lenis coordinate the transitions. See [reference study](docs/Reference-study.md) for measured behaviour and GMS design choices.
