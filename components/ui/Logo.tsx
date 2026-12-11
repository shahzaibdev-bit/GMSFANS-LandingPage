/**
 * GMS wordmark drawn as a single copper wire (monoline strokes), so the preloader can draw it
 * with stroke-dashoffset. Placeholder mark until the real logo is supplied.
 */
export const LOGO_PATHS = {
  G: "M73.4 32 A28 28 0 1 0 80 50 L58 50",
  M: "M100 78 L100 22 L126 60 L152 22 L152 78",
  S: "M210 31 C204 21 178 20 176 34 C174 48 212 46 212 63 C212 80 181 81 174 69",
} as const;

export function Logo({
  className = "",
  strokeWidth = 5,
  title = "GMS Fans",
}: {
  className?: string;
  strokeWidth?: number;
  title?: string;
}) {
  return (
    <svg viewBox="20 14 200 72" className={className} role="img" aria-label={title} fill="none">
      {Object.entries(LOGO_PATHS).map(([k, d]) => (
        <path key={k} d={d} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
