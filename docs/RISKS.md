# Build risks (self-grilled)

Grilling skill, run on myself: each risk as a question with my recommended answer, and the de-risking step.

❓ **Q1: 3D performance.** Can a procedural fan with PBR, bloom and thousands of particles hold 60fps on a mid-range Android phone?

➡️ Only with budgets. **De-risk:** DPR capped at `[1, 2]` (1.5 on mobile); `frameloop="demand"` plus an IntersectionObserver that stops `invalidate()` when the canvas is off-screen; one shared `<Canvas>` per scene, never per card; instanced `Points` with a fixed buffer (2,400 desktop, 700 mobile, 0 on reduced motion); bloom only on desktop with `mipmapBlur` and a luminance threshold so only copper glows; geometry merged per part; no real-time shadows (baked contact shadow). Detect low-end GPUs with drei's `PerformanceMonitor` and step quality down.

---

❓ **Q2: Exploded view.** Will the explode read as engineering rather than chaos, and can it reassemble cleanly on reverse scroll?

➡️ Yes, if it is one deterministic function of scroll progress, not a timeline of tweens. **De-risk:** each part has `home` and `exploded` transforms; position = `lerp(home, exploded, ease(segment(p)))`, so scrubbing backwards is exact by construction. Leader lines are DOM SVG lines projected from 3D anchor points each frame (`Vector3.project`), so labels stay crisp. The snap at 85–100% uses an overshoot ease on scale for squash and stretch, still a pure function of p.

---

❓ **Q3: Particle disintegration (contact form).** Can we sample a DOM card into particles without html2canvas or a big dependency?

➡️ Don't rasterise the DOM. **De-risk:** we already know the card's geometry: draw an approximation onto a 2D canvas (card rect, field rects, label text with `fillText`) at the card's exact bounding box, sample its pixels on a grid (step 3–4px) to make ~6–10k particles, hide the real card under the canvas, then animate particles with a curl-ish wind to the right on a single `requestAnimationFrame` loop (typed arrays, no objects). Reverse = the same arrays played back toward their origins. Reduced motion = crossfade.

---

❓ **Q4: Scroll pinning on mobile.** Will a 300vh pinned 3D scene and a horizontal process scroll fight with iOS Safari's address bar and touch momentum?

➡️ They will unless we stay native. **De-risk:** no Lenis on touch (native scroll); `ScrollTrigger.config({ ignoreMobileResize: true })` and `normalizeScroll` off; pin heights in `svh`; `pinType: "transform"` only where needed; horizontal process uses `anticipatePin: 1` and a scrubbed `xPercent` tween with `invalidateOnRefresh`. Below 768px, the process becomes a vertical stack with per-panel scrubbed scenes instead of a horizontal pin.

---

❓ **Q5: Shared element transitions.** Can a card image fly into `/products/[slug]` across a route change in the App Router?

➡️ Motion's `layoutId` only works inside one React tree, so across routes use the **View Transitions API** with `view-transition-name` set on the card image and the detail hero image, triggered by wrapping `router.push` in `document.startViewTransition`. Fallback (Firefox/old Safari): the copper wipe page transition. Inside a page (the /products grid filter), motion `layoutId` and `layout` handle FLIP.

---

Further watch items: font loading shift (preload the variable woff2, `size-adjust` fallback), images (explicit `sizes` and aspect ratios), the preloader blocking LCP (cap at 2.2s and skip on repeat visits within the session).
