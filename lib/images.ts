import type { ImageKey } from "./products";

/**
 * Every raster on the site, in one place. All are placeholders: replace with real GMS photos.
 * `src: null` renders the authored placeholder frame (components/ui/Photo.tsx), visibly marked.
 * When you add a URL, also add its host to next.config.ts → images.remotePatterns (Unsplash and
 * Pexels are already allowed) and list it in IMAGES.md.
 */
export interface SiteImage {
  src: string | null;
  alt: string;
  /** Intrinsic aspect ratio, so the layout never shifts. */
  ratio: number;
  /** What the replacement photo should show. */
  brief: string;
  /** Where the placeholder came from (for IMAGES.md). */
  source: string | null;
}

type ExtraKey =
  | "factoryLine"
  | "copperSpool"
  | "windingHands"
  | "motorCloseup"
  | "qualityCheck"
  | "dispatchBoxes"
  | "factoryExterior"
  | "dealerShop"
  | "teamPortrait";

export const IMAGES: Record<ImageKey | ExtraKey, SiteImage> = {
  ceilingLiving: { src: null, alt: "An off-white GMS ceiling fan turning above a sunlit Pakistani living room", ratio: 4 / 5, brief: "Royal Deluxe 56\" in a modern Pakistani living room, warm afternoon light", source: null },
  ceilingBedroom: { src: null, alt: "A pearl ivory ceiling fan above a quiet bedroom", ratio: 4 / 5, brief: "Eco Breeze 56\" in a bedroom, evening light", source: null },
  pedestalRoom: { src: null, alt: "A graphite pedestal fan beside a sofa", ratio: 4 / 5, brief: "Pedestal fan in a lounge", source: null },
  wallFan: { src: null, alt: "A bracket fan mounted high on a kitchen wall", ratio: 4 / 5, brief: "Bracket fan in a kitchen or shop", source: null },
  tableFan: { src: null, alt: "A silver table fan on a wooden desk", ratio: 4 / 5, brief: "Table fan on a desk", source: null },
  exhaust: { src: null, alt: "An exhaust fan set into a kitchen window", ratio: 4 / 5, brief: "Exhaust fan in a kitchen", source: null },
  boxFan: { src: null, alt: "A louvered box fan on a side table", ratio: 4 / 5, brief: "Box/louver fan", source: null },
  falseCeiling: { src: null, alt: "A flush-mounted fan in an office ceiling", ratio: 4 / 5, brief: "False-ceiling fan in an office", source: null },
  circomatic: { src: null, alt: "A circomatic fan mounted on a shop ceiling", ratio: 4 / 5, brief: "Circomatic fan in a shop", source: null },
  factoryLine: { src: null, alt: "The GMS assembly line in Gujrat", ratio: 3 / 2, brief: "Wide shot of the assembly line", source: null },
  copperSpool: { src: null, alt: "Spools of enamelled copper wire", ratio: 4 / 5, brief: "Copper wire spools, close", source: null },
  windingHands: { src: null, alt: "Hands winding copper wire onto a motor stator", ratio: 4 / 5, brief: "Winding crew at work, hands and copper", source: null },
  motorCloseup: { src: null, alt: "A wound copper stator, close up", ratio: 1, brief: "Finished stator coil, macro", source: null },
  qualityCheck: { src: null, alt: "An inspector testing a finished fan", ratio: 4 / 5, brief: "Quality inspection", source: null },
  dispatchBoxes: { src: null, alt: "Boxed GMS fans stacked for dispatch", ratio: 4 / 5, brief: "Boxed fans loading onto a truck", source: null },
  factoryExterior: { src: null, alt: "The GMS factory on G.T. Road, Gujrat", ratio: 3 / 2, brief: "Factory exterior", source: null },
  dealerShop: { src: null, alt: "A dealer's shop with GMS fans on display", ratio: 4 / 5, brief: "Dealer storefront", source: null },
  teamPortrait: { src: null, alt: "The GMS winding crew", ratio: 3 / 2, brief: "Team portrait", source: null },
};

export type AnyImageKey = keyof typeof IMAGES;
