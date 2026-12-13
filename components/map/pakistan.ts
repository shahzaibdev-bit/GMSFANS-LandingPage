/**
 * Simplified Pakistan outline on a 1000×1000 canvas: a recognisable silhouette for a line map,
 * not a survey-grade boundary. City positions in lib/site.ts use the same space.
 */
export const PAKISTAN_OUTLINE =
  "M600 40 L652 52 L690 82 L722 128 L712 176 L738 226 L716 262 L694 300 L700 334 L712 372 L690 412 L650 462 L606 512 L566 556 L524 604 L478 650 L452 700 L428 760 L392 812 L350 860 L300 872 L258 852 L222 862 L176 852 L120 858 L72 864 L40 832 L58 772 L92 712 L64 648 L118 606 L196 584 L258 546 L324 506 L372 448 L414 388 L438 330 L428 276 L466 234 L498 178 L536 126 L562 82 Z";

/** The dispatch road: Gujrat down the G.T. Road and M-5 to Karachi. */
export const DISPATCH_ROUTE = ["gujrat", "gujranwala", "lahore", "faisalabad", "multan", "sukkur", "hyderabad", "karachi"] as const;

/** A gentle airflow arc between two points (quadratic, bowed to one side). */
export function arcPath(x1: number, y1: number, x2: number, y2: number, bow = 0.18) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cx = mx - dy * bow;
  const cy = my + dx * bow;
  return `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`;
}
