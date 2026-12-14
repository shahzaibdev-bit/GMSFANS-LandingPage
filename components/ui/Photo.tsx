"use client";

import Image from "next/image";
import { forwardRef, useState } from "react";
import { IMAGES, type AnyImageKey } from "@/lib/images";

/**
 * Every photo on the site. Holds its aspect ratio (zero layout shift), shows a Graphite skeleton
 * with a Mist shimmer until loaded, then crossfades. With no `src` yet it renders an authored
 * placeholder plate, visibly marked "replace with real GMS photo".
 *
 * `inner` receives the moving layer for inner parallax (the image moves inside its frame).
 */
export const Photo = forwardRef<
  HTMLDivElement,
  {
    k: AnyImageKey;
    sizes: string;
    className?: string;
    priority?: boolean;
    /** Scale of the inner layer so parallax never reveals an edge. */
    overscan?: number;
    innerRef?: React.Ref<HTMLDivElement>;
    /** Override the intrinsic ratio (e.g. to fill a fixed frame). */
    fill?: boolean;
    tone?: "ink" | "pearl";
  }
>(function Photo({ k, sizes, className = "", priority, overscan = 1, innerRef, fill, tone = "ink" }, ref) {
  const img = IMAGES[k];
  const [loaded, setLoaded] = useState(false);
  const style = fill ? undefined : { aspectRatio: String(img.ratio) };

  return (
    <div ref={ref} className={`relative overflow-hidden ${fill ? "h-full w-full" : ""} ${className}`} style={style}>
      <div
        ref={innerRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: overscan !== 1 ? `scale(${overscan})` : undefined }}
      >
        {img.src ? (
          <>
            <div className={`skeleton absolute inset-0 transition-opacity duration-500 ${loaded ? "opacity-0" : "opacity-100"}`} />
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes={sizes}
              priority={priority}
              onLoad={() => setLoaded(true)}
              className={`object-cover transition-opacity duration-700 ease-[var(--ease-expo)] ${loaded ? "opacity-100" : "opacity-0"}`}
              style={{ filter: "sepia(0.18) saturate(0.9) contrast(1.04)" }}
            />
          </>
        ) : (
          <PlaceholderPlate k={k} tone={tone} />
        )}
      </div>
      {!img.src && (
        // Brief pinned top, mark pinned bottom: when the web font swaps in and the brief re-wraps,
        // only its own height changes, so nothing moves (a bottom-anchored stack shifted upward).
        <div aria-hidden className="pointer-events-none absolute inset-3">
          <span className={`absolute inset-x-0 top-0 text-[11px] leading-tight ${tone === "ink" ? "text-muted" : "text-ink/70"}`}>{img.brief}</span>
          <span className="placeholder-mark absolute bottom-0 left-0 text-[10px]">replace with real GMS photo</span>
        </div>
      )}
      {!img.src && (
        <span role="img" aria-label={`${img.alt} (placeholder photo)`} className="absolute inset-0" />
      )}
    </div>
  );
});

/** Authored stand-in: Graphite plate, fine Mist hatching, the subject drawn as copper line. */
function PlaceholderPlate({ k, tone }: { k: AnyImageKey; tone: "ink" | "pearl" }) {
  const id = `hatch-${k}`;
  const ink = tone === "ink";
  return (
    <div className={`absolute inset-0 ${ink ? "bg-graphite" : "bg-[#E7E2D8]"}`}>
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
            <line x1="0" y1="0" x2="0" y2="9" stroke={ink ? "#C9D6DF" : "#0E1116"} strokeOpacity={ink ? 0.07 : 0.07} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <SubjectGlyph k={k} className="h-[38%] w-[38%] text-copper" />
      </div>
    </div>
  );
}

function SubjectGlyph({ k, className }: { k: AnyImageKey; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, vectorEffect: "non-scaling-stroke" as const };
  let d: React.ReactNode;
  switch (k) {
    case "copperSpool":
      d = (
        <>
          <ellipse cx="50" cy="22" rx="30" ry="9" {...common} />
          <ellipse cx="50" cy="78" rx="30" ry="9" {...common} />
          <path d="M20 22v56M80 22v56" {...common} />
          {[32, 40, 48, 56, 64].map((y) => (
            <path key={y} d={`M22 ${y}c18 6 38 6 56 0`} {...common} />
          ))}
        </>
      );
      break;
    case "windingHands":
    case "motorCloseup":
      d = (
        <>
          <circle cx="50" cy="50" r="34" {...common} />
          <circle cx="50" cy="50" r="16" {...common} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const x = Math.round((50 + Math.cos(a) * 25) * 100) / 100;
            const y = Math.round((50 + Math.sin(a) * 25) * 100) / 100;
            return <ellipse key={i} cx={x} cy={y} rx="5" ry="8" transform={`rotate(${i * 30 + 90} ${x} ${y})`} {...common} />;
          })}
        </>
      );
      break;
    case "dispatchBoxes":
      d = (
        <>
          <path d="M18 40h40v28H18zM58 48h14l10 10v10H58z" {...common} />
          <circle cx="30" cy="72" r="5" {...common} />
          <circle cx="70" cy="72" r="5" {...common} />
          <path d="M24 46h28M24 54h20" {...common} />
        </>
      );
      break;
    case "qualityCheck":
      d = (
        <>
          <circle cx="50" cy="50" r="30" {...common} />
          <path d="M36 51l10 10 19-22" {...common} />
        </>
      );
      break;
    case "factoryLine":
    case "factoryExterior":
      d = <path d="M14 80V46l18 10V46l18 10V46l18 10V30h10v50zM14 80h72" {...common} />;
      break;
    case "dealerShop":
      d = <path d="M18 40h64l-6-14H24zM22 40v40h56V40M42 80V60h16v20" {...common} />;
      break;
    case "teamPortrait":
      d = (
        <>
          <circle cx="36" cy="40" r="9" {...common} />
          <circle cx="64" cy="40" r="9" {...common} />
          <path d="M20 76c2-12 10-18 16-18s14 6 16 18M48 76c2-12 10-18 16-18s14 6 16 18" {...common} />
        </>
      );
      break;
    default:
      d = (
        <>
          <path d="M50 18v14" {...common} />
          <ellipse cx="50" cy="38" rx="9" ry="6" {...common} />
          <path d="M41 38c-14 1-27 4-34 8M59 38c14 1 27 4 34 8M50 44c0 10-3 22-8 30" {...common} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${30 + i * 20} 60v${14 + (i % 2) * 6}`} {...common} strokeOpacity={0.35} />
          ))}
        </>
      );
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {d}
    </svg>
  );
}
