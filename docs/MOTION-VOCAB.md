# Motion vocabulary map

Every effect named in the brief, the exact technique behind it (animation-vocabulary), and its reason in the copper → motor → fan → air story.

| Brief name | Exact term | Technique | Story reason |
|---|---|---|---|
| Copper wire draws the logo | Line drawing | SVG `stroke-dasharray`/`dashoffset` | copper wire is the raw material |
| 0→100 rolling counter | Number ticker (stepped) + tabular numbers | digit columns translated with `translateY`, tabular-nums | the factory counting up |
| Logo splits, circle reveals page | Reveal (clip-path) | `clip-path: circle()` expand | air opening outward |
| Smooth scroll | Momentum scroll | Lenis on GSAP ticker (desktop only) | the motor's inertia |
| Copper dot + lagging ring | Spring follow | motion springs on x/y | — (affordance) |
| Magnetic buttons | Spring attraction + press feedback | spring translate toward pointer; scale squash on press | press = tactile |
| Nav hide/show | Direction-aware transition | translateY by scroll direction | — |
| Menu links stagger | Stagger + reveal | clip-path rise, 60ms stagger | — |
| Page transition | Page transition + reveal | copper clip-path wipe, title rises from mask | copper sweeps the room |
| Scroll progress | Scroll-driven animation | `scaleX` from scroll progress | the copper line |
| Fan tilt to cursor | 3D tilt with spring | spring on rotation, max 8° | the fan responds to you |
| Particles bend from pointer | Repulsion field | per-particle offset in the vertex shader | a hand in the breeze |
| Specular follows mouse | Moving light | point light tracking pointer in 3D | — |
| Exploded view | Scroll-driven animation (scrub) | lerp part transforms by progress | revealing the copper motor |
| Leader lines + labels | Line drawing + clip-path reveal | projected SVG lines, label `clip-path inset` | naming the parts |
| Camera orbit 120° | Orbit (scrubbed) | camera on a circle driven by progress | — |
| Reassemble and snap | Squash & stretch (landing) | overshoot scale ease at snap | the fan completed |
| Parallax layers 0.2/0.5/1 | Parallax | depth-scaled translateY | air at depth |
| Headline letters at depths | Parallax per glyph | per-letter translate by depth factor | — |
| Manifesto word fill | Scroll-driven animation | per-word opacity/colour scrub, Muted → Text | winding, word by word |
| Horizontal process | Scroll-driven horizontal pin | pinned container, scrubbed `x` | the production line |
| Odometer step numbers | Number ticker | digit column `translateY` | — |
| Inner image parallax | Parallax (inner) | image moves slower inside a clipped frame | — |
| PASSED stamp | Pop in with squash & stretch (landing) | scale overshoot + squash | quality |
| Mechanical rolling stats | Number ticker, staggered stop | per-column `translateY`, staggered durations | — |
| Skeleton cards | Skeleton / Shimmer → crossfade | Graphite block + Mist sheen gradient translate | — |
| Carousel drag | Drag with momentum + rubber-banding | motion `drag="x"`, `dragElastic`, inertia | — |
| Cards skew with velocity | Velocity-driven skew | skewX mapped from drag velocity, sprung | air resistance |
| Card 3D tilt | 3D tilt | rotateX/Y from pointer, spring | — |
| Card → detail | Shared element transition | View Transitions API (`view-transition-name`) | the fan comes forward |
| Family silhouette change | Morph | flubber path interpolation | one fan becomes another |
| Quiet changes during morph | Change blindness (deliberate) | swap blade count/finish/size during the morph's peak | — |
| Spec rows reshuffle | Layout animation (FLIP) | motion `layout` | — |
| Progress ring on chip | Stepped progress (timer) | SVG stroke-dashoffset over 5s | — |
| Feature tiles | Stagger | 60ms stagger entrance | — |
| Icons draw | Line drawing | stroke dashoffset once | copper wire |
| Copper light in tile | Pointer-tracked radial light | CSS radial-gradient at `--x/--y` | warm light |
| Velocity marquee | Marquee + velocity skew | translateX loop, scroll velocity factor, skewX | air speed |
| Map pins drop | Pop in with squash & stretch (landing) | translateY drop + squash | dispatch arriving |
| Airflow lines | Line drawing (looping dash) | animated dashoffset along route | air leaving Gujrat |
| Testimonial lines | Reveal | clip-path per line | — |
| Floating labels / underline | Layout + line drawing | label translate/scale, underline `scaleX` | copper wire |
| Submit button | Press feedback → spinner → morph to check | squash, rotate, path draw | — |
| Form disintegration | Particle dissolve | canvas sample → particles blown right | caught in the fan's airflow |
| Thank-you | Reveal (circle clip-path) | `clip-path: circle()` | — |
| Footer letter fill | Hover reveal (per glyph) | clip/fill on glyph under pointer | copper |
| Back-to-top spin | Rotate (hover) | rotate spring | the blade |
