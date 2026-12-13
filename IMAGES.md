# Images

**Every image on this site is a placeholder: replace with real GMS photos.**

No stock photos are wired in yet. Each slot renders an authored placeholder plate (Graphite, fine
hatching, the subject drawn in copper line) that is visibly marked *"replace with real GMS photo"*
and holds the final aspect ratio, so swapping in a real photo causes no layout shift.

## How to replace one

1. Put the photo in `public/images/` (or use a hosted URL; Unsplash and Pexels hosts are already
   allowed in `next.config.ts`; add any other host to `images.remotePatterns`).
2. In `lib/images.ts`, set that key's `src` (for example `"/images/royal-deluxe-living.jpg"`) and
   update `source`.
3. Keep the aspect ratio listed below, or update `ratio` to the photo's real ratio.

`next/image` serves AVIF/WebP at the right size, a skeleton shimmers until load, and a warm
sepia grade keeps mixed photos consistent with the palette.

Product cards and product pages use drawn studio plates (`components/ui/FanPlate.tsx`) and, for
ceiling fans, the live 3D model. Real product cut-outs can replace the plates later.

## Slots (18)

| Key | What the photo should show | Alt text | Ratio | Current |
| --- | --- | --- | --- | --- |
| `ceilingLiving` | Royal Deluxe 56" in a modern Pakistani living room, warm afternoon light | An off-white GMS ceiling fan turning above a sunlit Pakistani living room | 4:5 | placeholder plate |
| `ceilingBedroom` | Eco Breeze 56" in a bedroom, evening light | A pearl ivory ceiling fan above a quiet bedroom | 4:5 | placeholder plate |
| `pedestalRoom` | Pedestal fan in a lounge | A graphite pedestal fan beside a sofa | 4:5 | placeholder plate |
| `wallFan` | Bracket fan in a kitchen or shop | A bracket fan mounted high on a kitchen wall | 4:5 | placeholder plate |
| `tableFan` | Table fan on a desk | A silver table fan on a wooden desk | 4:5 | placeholder plate |
| `exhaust` | Exhaust fan in a kitchen | An exhaust fan set into a kitchen window | 4:5 | placeholder plate |
| `boxFan` | Box/louver fan | A louvered box fan on a side table | 4:5 | placeholder plate |
| `falseCeiling` | False-ceiling fan in an office | A flush-mounted fan in an office ceiling | 4:5 | placeholder plate |
| `circomatic` | Circomatic fan in a shop | A circomatic fan mounted on a shop ceiling | 4:5 | placeholder plate |
| `factoryLine` | Wide shot of the assembly line | The GMS assembly line in Gujrat | 1.50 | placeholder plate |
| `copperSpool` | Copper wire spools, close | Spools of enamelled copper wire | 4:5 | placeholder plate |
| `windingHands` | Winding crew at work, hands and copper | Hands winding copper wire onto a motor stator | 4:5 | placeholder plate |
| `motorCloseup` | Finished stator coil, macro | A wound copper stator, close up | 1.00 | placeholder plate |
| `qualityCheck` | Quality inspection | An inspector testing a finished fan | 4:5 | placeholder plate |
| `dispatchBoxes` | Boxed fans loading onto a truck | Boxed GMS fans stacked for dispatch | 4:5 | placeholder plate |
| `factoryExterior` | Factory exterior | The GMS factory on G.T. Road, Gujrat | 1.50 | placeholder plate |
| `dealerShop` | Dealer storefront | A dealer's shop with GMS fans on display | 4:5 | placeholder plate |
| `teamPortrait` | Team portrait | The GMS winding crew | 1.50 | placeholder plate |
