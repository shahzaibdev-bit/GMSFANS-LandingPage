import type { FamilyId } from "./products";

/**
 * One closed outline per fan family, in a 200×200 box. Each is a single contour so flubber can
 * morph any family into any other (Families section). Interior detail lives in DETAILS and is
 * swapped mid-morph, while the outline is in motion (deliberate change blindness).
 */

type Pt = [number, number];

const arc = (cx: number, cy: number, r: number, from: number, to: number, steps = 40, ry = r): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]);
  }
  return out;
};

const toPath = (pts: Pt[]) =>
  "M" + pts.map(([x, y]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`).join(" L") + " Z";

const ceiling: Pt[] = [
  [88, 22], [112, 22], [108, 34], [102, 34], [102, 82],
  [122, 84], [186, 92], [192, 97], [186, 102], [124, 104],
  ...arc(100, 104, 22, 0, 180, 16, 13),
  [76, 104], [14, 102], [8, 97], [14, 92], [78, 84],
  [98, 82], [98, 34], [92, 34],
];

const pedestal: Pt[] = [
  ...arc(100, 70, 56, 94, 446, 56),
  [104, 176], [146, 180], [148, 188], [52, 188], [54, 180], [96, 176],
];

const wall: Pt[] = [
  ...arc(114, 92, 56, 186, 534, 56),
  [30, 98], [30, 150], [16, 150], [16, 34], [30, 34], [30, 86],
];

const table: Pt[] = [
  ...arc(100, 74, 54, 96, 444, 56),
  [106, 150], [140, 166], [146, 182], [54, 182], [60, 166], [94, 150],
];

const exhaust: Pt[] = [
  [26, 34], [34, 26], [166, 26], [174, 34], [174, 166], [166, 174], [34, 174], [26, 166],
];

const box: Pt[] = [
  [74, 30], [74, 20], [126, 20], [126, 30],
  [156, 30], [164, 38], [164, 170], [156, 178], [44, 178], [36, 170], [36, 38], [44, 30],
];

const falseCeiling: Pt[] = [
  [22, 46], [46, 22], [154, 22], [178, 46], [178, 154], [154, 178], [46, 178], [22, 154],
];

// circomatic: rod from the canopy into the top of a flat rotating ring
const circ: Pt[] = (() => {
  const ring = arc(100, 120, 78, -84, 264, 64, 26);
  return [[86, 18], [114, 18], [110, 32], [103, 32], [103, 95], ...ring, [97, 95], [97, 32], [90, 32]];
})();

export const SILHOUETTES: Record<FamilyId, string> = {
  ceiling: toPath(ceiling),
  bracket: toPath(wall),
  pedestal: toPath(pedestal),
  table: toPath(table),
  exhaust: toPath(exhaust),
  box: toPath(box),
  "false-ceiling": toPath(falseCeiling),
  circomatic: toPath(circ),
};

/** Interior line detail per family (stroke only). */
export const DETAILS: Record<FamilyId, string> = {
  ceiling: "M80 96 C90 92 110 92 120 96 M100 34 L100 82",
  bracket: "M114 92 m-40 0 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0 M114 92 l26 -18 M114 92 l-4 31 M114 92 l-28 -12",
  pedestal: "M100 70 m-40 0 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0 M100 70 l26 -18 M100 70 l-4 31 M100 70 l-28 -12",
  table: "M100 74 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0 M100 74 l20 -20 M100 74 l20 20 M100 74 l-20 20 M100 74 l-20 -20",
  exhaust: "M100 100 m-56 0 a56 56 0 1 0 112 0 a56 56 0 1 0 -112 0 M100 100 l34 -24 M100 100 l12 40 M100 100 l-36 14 M100 100 l-6 -42",
  box: "M52 58 H148 M52 82 H148 M52 106 H148 M52 130 H148 M52 154 H148",
  "false-ceiling": "M100 100 m-50 0 a50 50 0 1 0 100 0 a50 50 0 1 0 -100 0 M100 100 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0",
  circomatic: "M40 120 C60 136 140 136 160 120 M100 96 L100 112",
};
