/**
 * All GMS Fans product data lives here, typed.
 *
 * `null` spec values are placeholders the client must fill: the UI shows them
 * as visibly marked "[…]" boxes, never as invented figures.
 */

export type FamilyId =
  | "ceiling"
  | "bracket"
  | "pedestal"
  | "table"
  | "exhaust"
  | "box"
  | "false-ceiling"
  | "circomatic";

export type FinishId = "off-white" | "pearl-ivory" | "graphite" | "ink" | "antique-copper" | "mist-silver";

export interface Finish {
  id: FinishId;
  name: string;
  /** Body colour of the 3D model. Kept to palette tints (DESIGN.md). */
  body: string;
  /** Blade colour of the 3D model. */
  blade: string;
  /** Card tint the UI shifts toward on hover. */
  tint: string;
}

export interface Family {
  id: FamilyId;
  name: string;
  short: string;
  blurb: string;
  /** Blade count used by the family silhouette and 3D thumbnail. */
  blades: number;
  /** Mount/visual type for the procedural 3D model. */
  model: "ceiling" | "pedestal" | "wall" | "table" | "exhaust" | "box";
}

export interface Spec {
  label: string;
  /** null → placeholder, shown as "[label]". */
  value: string | null;
}

export interface Product {
  slug: string;
  name: string;
  family: FamilyId;
  tagline: string;
  description: string;
  finishes: FinishId[];
  /** Key into IMAGES in lib/images.ts. */
  image: ImageKey;
  sweep: string | null;
  specs: Spec[];
  flagship?: boolean;
  /** Shown in the landing-page carousel. */
  featured?: boolean;
}

export type ImageKey =
  | "ceilingLiving"
  | "ceilingBedroom"
  | "pedestalRoom"
  | "wallFan"
  | "tableFan"
  | "exhaust"
  | "boxFan"
  | "falseCeiling"
  | "circomatic";

export const FINISHES: Record<FinishId, Finish> = {
  "off-white": { id: "off-white", name: "Off-White", body: "#EDEAE3", blade: "#F4F1EA", tint: "#F4F1EA" },
  "pearl-ivory": { id: "pearl-ivory", name: "Pearl Ivory", body: "#E8DED0", blade: "#F4F1EA", tint: "#E8DED0" },
  graphite: { id: "graphite", name: "Graphite", body: "#1B2028", blade: "#2A303A", tint: "#1B2028" },
  ink: { id: "ink", name: "Ink Black", body: "#0E1116", blade: "#1B2028", tint: "#0E1116" },
  "antique-copper": { id: "antique-copper", name: "Antique Copper", body: "#8E4A2A", blade: "#C26A3D", tint: "#C26A3D" },
  "mist-silver": { id: "mist-silver", name: "Mist Silver", body: "#C9D6DF", blade: "#DDE5EB", tint: "#C9D6DF" },
};

export const FAMILIES: Family[] = [
  { id: "ceiling", name: "Ceiling", short: "Ceiling", blurb: "The everyday workhorse: wide sweep, quiet copper motor, built for long summers.", blades: 3, model: "ceiling" },
  { id: "bracket", name: "Bracket / Wall", short: "Wall", blurb: "Mounted high, oscillating wide: kitchens, shops and corridors.", blades: 3, model: "wall" },
  { id: "pedestal", name: "Pedestal", short: "Pedestal", blurb: "Height-adjustable air that goes where you sit.", blades: 3, model: "pedestal" },
  { id: "table", name: "Table", short: "Table", blurb: "Small, close and steady: a desk, a counter, a bedside.", blades: 5, model: "table" },
  { id: "exhaust", name: "Exhaust", short: "Exhaust", blurb: "Pulls heat, steam and smoke out of kitchens and baths.", blades: 5, model: "exhaust" },
  { id: "box", name: "Box / Louver", short: "Box", blurb: "Rotating louvers sweep air across the whole room.", blades: 5, model: "box" },
  { id: "false-ceiling", name: "False ceiling", short: "False ceiling", blurb: "Flush-mounted for offices and low rooms.", blades: 4, model: "ceiling" },
  { id: "circomatic", name: "Circomatic", short: "Circomatic", blurb: "A ceiling-mounted fan that turns in a full circle.", blades: 3, model: "ceiling" },
];

/** Spec helper: every product carries the same keys, so tables line up. */
const specs = (s: Partial<Record<"Sweep" | "Speed" | "Power" | "Air delivery" | "Motor" | "Warranty", string>>): Spec[] =>
  (["Sweep", "Speed", "Power", "Air delivery", "Motor", "Warranty"] as const).map((label) => ({ label, value: s[label] ?? null }));

export const PRODUCTS: Product[] = [
  {
    slug: "royal-deluxe-56",
    name: "Royal Deluxe 56\"",
    family: "ceiling",
    tagline: "Full copper motor. Off-White.",
    description:
      "Our flagship ceiling fan. A full copper motor wound in Gujrat, balanced blades and a finish that sits quietly in any room.",
    finishes: ["off-white", "pearl-ivory", "antique-copper"],
    image: "ceilingLiving",
    sweep: "56\"",
    specs: specs({ Sweep: "56\" (1400 mm)", Motor: "Full copper, wound in-house" }),
    flagship: true,
    featured: true,
  },
  {
    slug: "eco-breeze-56",
    name: "Eco Breeze 56\"",
    family: "ceiling",
    tagline: "Efficient. Pearl Ivory.",
    description:
      "Built to draw less power through long nights. Same copper winding, a lighter footprint on the bill.",
    finishes: ["pearl-ivory", "off-white", "mist-silver"],
    image: "ceilingBedroom",
    sweep: "56\"",
    specs: specs({ Sweep: "56\" (1400 mm)", Motor: "Copper, wound in-house" }),
    flagship: true,
    featured: true,
  },
  {
    slug: "pedestal-pro-24",
    name: "Pedestal Pro 24\"",
    family: "pedestal",
    tagline: "Height you set. Air you aim.",
    description: "A steady stand, a wide oscillation and a copper motor that keeps going through the afternoon.",
    finishes: ["graphite", "off-white"],
    image: "pedestalRoom",
    sweep: "24\"",
    specs: specs({ Sweep: "24\"", Motor: "Copper, wound in-house" }),
    featured: true,
  },
  {
    slug: "bracket-wall-18",
    name: "Bracket Wall 18\"",
    family: "bracket",
    tagline: "High on the wall, wide across the room.",
    description: "For kitchens, shops and corridors where floor space is short and the air has to reach every corner.",
    finishes: ["off-white", "graphite"],
    image: "wallFan",
    sweep: "18\"",
    specs: specs({ Sweep: "18\"", Motor: "Copper, wound in-house" }),
    featured: true,
  },
  {
    slug: "table-breeze-16",
    name: "Table Breeze 16\"",
    family: "table",
    tagline: "Close, quiet, steady.",
    description: "A compact fan for the desk, the counter or the bedside table.",
    finishes: ["mist-silver", "ink"],
    image: "tableFan",
    sweep: "16\"",
    specs: specs({ Sweep: "16\"", Motor: "Copper, wound in-house" }),
    featured: true,
  },
  {
    slug: "exhaust-clear-10",
    name: "Exhaust Clear 10\"",
    family: "exhaust",
    tagline: "Heat out. Fresh air in.",
    description: "Pulls steam, smoke and heat out of kitchens and bathrooms.",
    finishes: ["off-white"],
    image: "exhaust",
    sweep: "10\"",
    specs: specs({ Sweep: "10\"", Motor: "Copper, wound in-house" }),
    featured: true,
  },
  {
    slug: "louver-box-14",
    name: "Louver Box 14\"",
    family: "box",
    tagline: "Rotating louvers, room-wide sweep.",
    description: "A box fan whose louvers turn so the air crosses the whole room.",
    finishes: ["off-white", "mist-silver"],
    image: "boxFan",
    sweep: "14\"",
    specs: specs({ Sweep: "14\"", Motor: "Copper, wound in-house" }),
    featured: true,
  },
  {
    slug: "circomatic-ring-18",
    name: "Circomatic Ring 18\"",
    family: "circomatic",
    tagline: "Turns a full circle overhead.",
    description: "Mounted on the ceiling, it rotates through 360° so every seat gets the air.",
    finishes: ["off-white", "graphite"],
    image: "circomatic",
    sweep: "18\"",
    specs: specs({ Sweep: "18\"", Motor: "Copper, wound in-house" }),
    featured: true,
  },
  {
    slug: "flush-56",
    name: "Flush 56\"",
    family: "false-ceiling",
    tagline: "Flat to the ceiling. Full sweep.",
    description: "A flush-mounted fan for offices and rooms with low or false ceilings.",
    finishes: ["off-white", "pearl-ivory"],
    image: "falseCeiling",
    sweep: "56\"",
    specs: specs({ Sweep: "56\" (1400 mm)", Motor: "Copper, wound in-house" }),
  },
  {
    slug: "royal-classic-48",
    name: "Royal Classic 48\"",
    family: "ceiling",
    tagline: "The Royal motor, a smaller room.",
    description: "The same copper motor as the Royal Deluxe, sized for bedrooms and small lounges.",
    finishes: ["off-white", "antique-copper", "graphite"],
    image: "ceilingBedroom",
    sweep: "48\"",
    specs: specs({ Sweep: "48\" (1200 mm)", Motor: "Full copper, wound in-house" }),
  },
  {
    slug: "pedestal-compact-18",
    name: "Pedestal Compact 18\"",
    family: "pedestal",
    tagline: "Light enough to carry room to room.",
    description: "A lighter pedestal for bedrooms and study corners.",
    finishes: ["off-white", "mist-silver"],
    image: "pedestalRoom",
    sweep: "18\"",
    specs: specs({ Sweep: "18\"", Motor: "Copper, wound in-house" }),
  },
  {
    slug: "exhaust-duty-12",
    name: "Exhaust Duty 12\"",
    family: "exhaust",
    tagline: "For bigger kitchens and workshops.",
    description: "A heavier exhaust for spaces that run hot all day.",
    finishes: ["graphite", "off-white"],
    image: "exhaust",
    sweep: "12\"",
    specs: specs({ Sweep: "12\"", Motor: "Copper, wound in-house" }),
  },
];

export const familyById = (id: FamilyId) => FAMILIES.find((f) => f.id === id)!;
export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
/** Featured fans, ordered so no two neighbours share a family (a carousel should show range). */
export const featuredProducts = () => {
  const pool = PRODUCTS.filter((p) => p.featured);
  const out: Product[] = [];
  while (pool.length) {
    const prev = out[out.length - 1]?.family;
    const i = pool.findIndex((p) => p.family !== prev);
    out.push(pool.splice(i === -1 ? 0 : i, 1)[0]);
  }
  return out;
};
export const relatedProducts = (p: Product, n = 3) =>
  [...PRODUCTS.filter((q) => q.slug !== p.slug && q.family === p.family), ...PRODUCTS.filter((q) => q.slug !== p.slug && q.family !== p.family)].slice(0, n);
