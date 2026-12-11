/** Company facts and placeholders. Bracketed values are placeholders the client fills. */

export const PLACEHOLDER = {
  yearFounded: "[year founded]",
  dealerCount: "[dealer count]",
  fansPerYear: "[fans per year]",
  phone: "[phone/WhatsApp]",
  email: "[email]",
  warrantyYears: "[warranty years]",
  testimonials: "[dealer testimonials]",
} as const;

export const COMPANY = {
  brand: "GMS Fans",
  legal: "GMS Fans Manufacturing (Pvt.) Ltd.",
  tagline: "Pure copper. Pure air.",
  address: ["Plot 14-B, Small Industrial Estate", "G.T. Road, Gujrat", "Punjab, Pakistan"],
  /** TODO(client): real WhatsApp number in international format, e.g. 923001234567. */
  whatsapp: null as string | null,
  phone: null as string | null,
  email: null as string | null,
  mapQuery: "Small Industrial Estate, G.T. Road, Gujrat, Punjab, Pakistan",
};

export interface City {
  id: string;
  name: string;
  /** Position on the 1000×1000 Pakistan line map (see components/map/PakistanMap). */
  x: number;
  y: number;
  /** null → placeholder "[dealer count]". */
  dealers: number | null;
  hq?: boolean;
}

/** Approximate positions on the simplified map outline. */
export const CITIES: City[] = [
  { id: "gujrat", name: "Gujrat", x: 618, y: 300, dealers: null, hq: true },
  { id: "lahore", name: "Lahore", x: 660, y: 378, dealers: null },
  { id: "gujranwala", name: "Gujranwala", x: 640, y: 338, dealers: null },
  { id: "islamabad", name: "Islamabad", x: 565, y: 250, dealers: null },
  { id: "faisalabad", name: "Faisalabad", x: 590, y: 398, dealers: null },
  { id: "multan", name: "Multan", x: 520, y: 490, dealers: null },
  { id: "hyderabad", name: "Hyderabad", x: 330, y: 790, dealers: null },
  { id: "karachi", name: "Karachi", x: 268, y: 832, dealers: null },
  { id: "sukkur", name: "Sukkur", x: 380, y: 640, dealers: null },
];

export const NAV_LINKS = [
  { href: "/products", label: "Fans" },
  { href: "/process", label: "Process" },
  { href: "/about", label: "About" },
  { href: "/dealers", label: "Dealers" },
  { href: "/contact", label: "Contact" },
] as const;

export const PROCESS_STEPS = [
  { n: 1, key: "copper", title: "Copper", line: "99.9% pure enamelled copper wire, weighed by the kilo, by gauge." },
  { n: 2, key: "winding", title: "Winding", line: "Every motor hand-wound by our own winding crews." },
  { n: 3, key: "assembly", title: "Assembly", line: "Assembled and balanced on our own line." },
  { n: 4, key: "quality", title: "Quality", line: "Every batch inspected. Rejects never leave." },
  { n: 5, key: "dispatch", title: "Dispatch", line: "Sent to dealers across Pakistan." },
] as const;
