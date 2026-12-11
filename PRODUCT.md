# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS 4, React Three Fiber + drei + postprocessing, GSAP + ScrollTrigger, Lenis, Motion (motion/react), flubber. Bun as package manager. Deploy target: Vercel. (Pinned by the client brief.)

## Users

**Primary: households buying a fan** (confirmed: "customers first"). Pakistani families choosing a ceiling, pedestal or bracket fan before summer, usually comparing brands on a phone, often on mobile data, then buying through a local dealer. Their job: pick a fan that will run quietly and last through years of 45 °C summers and load-shedding, and know where to buy it.

**Secondary: dealers and retailers** in Lahore, Gujranwala, Gujrat, Sindh and beyond who want a brand with reliable quality and support. Their job: decide whether to stock GMS and contact the factory.

## Product Purpose

GMS Fans Manufacturing (Pvt.) Ltd. makes electric fans fully in-house in Gujrat, Punjab. The site shows why a GMS fan is worth choosing (pure copper motors, wound, built and tested in one factory) and routes visitors to a fan, a dealer or the factory. Success: a customer can find a fan family and a dealer within a minute; a dealer can reach the factory in two taps.

## Positioning

Fully vertical manufacturing: 99.9% pure enamelled copper wire bought by the kilogram by gauge, motors hand-wound by GMS's own winding crews, assembled and balanced on GMS's own line, every batch inspected. Most competitors buy motors in; GMS winds its own. Tagline: **"Pure copper. Pure air."**

## Operating Context

- Factory: Plot 14-B, Small Industrial Estate, G.T. Road, Gujrat, Punjab, Pakistan.
- Distribution: through dealers across Pakistan (Lahore, Gujranwala, Gujrat, Sindh).
- Product families: Ceiling · Bracket/wall · Pedestal · Table · Exhaust · Box/louver · False ceiling · Circomatic.
- Flagships: Royal Deluxe 56" (Off-White, full copper motor) · Eco Breeze 56" (Pearl Ivory, efficient).
- Process story, in order: copper → winding → assembly and balancing → quality inspection → dispatch.
- Visitors arrive mostly on phones; many are on mid-range Android devices.

## Capabilities and Constraints

- Marketing site only: no e-commerce, no pricing, no backend yet. Forms validate client-side and log the payload (TODO: API route).
- All product data lives in one typed file: `lib/products.ts`.
- Undecided facts, shown as visibly marked placeholders, never invented: **[year founded] [dealer count] [fans per year] [phone/WhatsApp] [email] [warranty years] [dealer testimonials]**.
- Product specs (sweep, speed, power, air delivery) are not supplied; any figures in `lib/products.ts` are marked as placeholders.

## Brand Commitments

- Name: "GMS Fans" (legal: GMS Fans Manufacturing (Pvt.) Ltd.).
- Voice: confident, warm, short sentences, no buzzwords.
- Palette, typography and motion are pinned by the client brief (see DESIGN.md).

## Evidence on Hand

- No real photography yet: royalty-free placeholders, each listed in `IMAGES.md` and marked "replace with real GMS photo".
- No real 3D model yet: a procedural fan, with a slot for a Draco-compressed `.glb`.
- No testimonials, dealer counts, production figures or warranty terms: placeholders only. Do not fabricate.

## Product Principles

1. Show the making, not adjectives: every claim is backed by a step in the copper → motor → fan → air story.
2. Customers first: the path to "which fan, where to buy" is never more than one scroll or tap away.
3. Honest placeholders beat invented proof.
4. Fast on a mid-range phone on mobile data: spectacle degrades gracefully.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, keyboard access to every control (including the carousel and map), visible focus, landmarks, `prefers-reduced-motion` honoured with still renders and crossfades. Copy should survive long Urdu/English strings.
