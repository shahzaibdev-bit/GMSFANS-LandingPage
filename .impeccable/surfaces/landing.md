# Surface brief: Landing page (`/`)

- **Scope:** `/` (app/page.tsx) plus the global shell (preloader, cursor, nav, transitions). Sister pages inherit the world.
- **Mode:** Persuade.
- **Audience:** households choosing a fan (primary); dealers (secondary).
- **Job:** believe that GMS fans are better because GMS winds its own copper motors, then go to a fan or a dealer.
- **Proof:** the process itself (copper → winding → assembly → quality → dispatch), the exploded motor, 99.9% copper. All counts are placeholders.
- **Primary action:** Explore fans (Copper button). Secondary: Become a dealer (Ink/Pearl button).
- **Constraints:** palette, type, section list and motion rules pinned by the client brief; ≤10% copper per screen; reduced-motion fallbacks; mid-range Android performance.

## Direction contract

**THESIS:** The fan is a machine that turns copper into air, so the page is that machine: scroll is the motor, and every section is one stage from copper to air. It refuses the category default of a product grid on a white catalogue page with a stock "breeze" photo.

**OWN-WORLD:** A deep Ink studio at night with one warm copper light source; cool Mist particles are the only moving air. Editorial 12-column grid with oversized Clash Display set tight; copper appears only as wire, light and the primary button. Pearl daylight bands arrive as pauses. Lines are one 1.5px copper stroke; no cards with drop shadows, no glass, no gradients.

**STORY:** The visitor sees a real fan running, tilts it, scrolls it apart and sees the copper inside, follows the copper through the factory, sees the numbers, picks a fan family, finds a dealer, and contacts the factory.

**FIRST VIEWPORT:** Full-bleed Ink. The procedural ceiling fan hangs centre-right, blades turning, Mist falling from them. "Pure copper. Pure air." in Clash Display at 13vw breaks across two lines, left-aligned on columns 1–9, with letters at different depths. Below left (columns 1–4): the sub line and two buttons, "Explore fans" (Copper) first and "Become a dealer" (Ink, Pearl outline) second. A thin copper scroll-progress line runs along the top.

**FORM:** Client-pinned scroll-driven 3D product story. seed: none (pinned): "an Awwwards 'Site of the Day'-level, 3D, scroll-driven, art-directed marketing site… visual concept 'copper and air': an editorial grid, oversized type, deep Ink darkness, warm copper light, cool mist air."

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Signature interaction: the scroll-scrubbed exploded view of the fan, which reveals the glowing copper windings.

## Open decisions

- Real photography, real `.glb` model and all bracketed placeholders.
- taste-skill was not installed (skipped for safety: it runs an automatic Stop hook and makes network calls). Its push beyond the generic is carried here by impeccable's direction contract and Emil's craft skills.
