/**
 * Authored line icons, one stroke weight (1.5), drawn in copper. Every path carries
 * pathLength=1 so the "draw once" animation can use dashoffset 1 → 0 at any size.
 */
const p = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  pathLength: 1,
  "data-draw": true,
};

export function IconCopper({ className = "" }: { className?: string }) {
  // a coil of wire on a spool
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M10 10h28M10 38h28M14 10v28M34 10v28" {...p} />
      <path d="M14 16c6 3 14 3 20 0M14 22c6 3 14 3 20 0M14 28c6 3 14 3 20 0M14 34c6 3 14 3 20 0" {...p} />
    </svg>
  );
}

export function IconInHouse({ className = "" }: { className?: string }) {
  // factory with a fan in the gable
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M6 40V22l10 6v-6l10 6v-6l10 6V10h6v30H6Z" {...p} />
      <path d="M14 34h6M26 34h6" {...p} />
    </svg>
  );
}

export function IconTested({ className = "" }: { className?: string }) {
  // a gauge needle at pass
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M8 32a16 16 0 1 1 32 0" {...p} />
      <path d="M24 32 33 20" {...p} />
      <path d="M17 40l5 3 9-9" {...p} />
    </svg>
  );
}

export function IconDealer({ className = "" }: { className?: string }) {
  // two hands meeting over a box
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M8 26l8-8 8 4 8-4 8 8" {...p} />
      <path d="M16 18l8 8M32 18l-8 8" {...p} />
      <path d="M12 30h24v10H12z" {...p} />
    </svg>
  );
}

export function IconPin({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" {...p} />
      <circle cx="12" cy="9.5" r="2.5" {...p} />
    </svg>
  );
}

export function IconWhatsApp({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z" {...p} />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-.8.8c-1-.4-2-1.4-2.4-2.4l.8-.8-1-2L9 9.5Z" {...p} />
    </svg>
  );
}
