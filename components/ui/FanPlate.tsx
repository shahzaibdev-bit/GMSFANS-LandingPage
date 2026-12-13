import { FINISHES, type FamilyId, type FinishId } from "@/lib/products";
import { DETAILS, SILHOUETTES } from "@/lib/silhouettes";

/**
 * Product "studio plate": the family silhouette in its finish colour on a graduated stage, with
 * a copper floor line. Used wherever a product needs a picture before real photography exists.
 */
export function FanPlate({
  family,
  finish,
  className = "",
  title,
}: {
  family: FamilyId;
  finish: FinishId;
  className?: string;
  title?: string;
}) {
  const f = FINISHES[finish];
  const dark = finish === "graphite" || finish === "ink";
  const gid = `stage-${family}-${finish}`;
  return (
    <svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={!title}>
      <defs>
        <radialGradient id={gid} cx="50%" cy="38%" r="70%">
          {/* dark finishes stand on a Pearl stage so the fan never disappears */}
          <stop offset="0%" stopColor={dark ? "#F4F1EA" : "#1B2028"} />
          <stop offset="100%" stopColor={dark ? "#C9D6DF" : "#0E1116"} />
        </radialGradient>
      </defs>
      <rect width="200" height="250" fill={`url(#${gid})`} />
      <ellipse cx="100" cy="222" rx="70" ry="6" fill="#0E1116" opacity={dark ? 0.12 : 0.7} />
      <line x1="24" y1="222" x2="176" y2="222" stroke="#C26A3D" strokeOpacity="0.5" strokeWidth="0.75" />
      <g transform="translate(14 22) scale(0.86)">
        <path d={SILHOUETTES[family]} fill={f.body} stroke={dark ? "#8A93A0" : "#0E1116"} strokeOpacity={dark ? 0.5 : 0.25} strokeWidth="1" />
        <path d={DETAILS[family]} fill="none" stroke={dark ? "#C9D6DF" : "#0E1116"} strokeOpacity={dark ? 0.35 : 0.22} strokeWidth="1.4" />
      </g>
    </svg>
  );
}
