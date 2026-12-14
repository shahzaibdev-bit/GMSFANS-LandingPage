"use client";

import { useState } from "react";
import { CITIES, PLACEHOLDER } from "@/lib/site";
import { DealerMap } from "@/components/map/DealerMap";
import { RevealLines } from "@/components/ui/Reveal";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";

/** 9 · Dealer map. Pick a city (hover, tap or keyboard) to see who stocks GMS there. */
export function DealerSection({ compact = false }: { compact?: boolean }) {
  const [sel, setSel] = useState("lahore");
  const city = CITIES.find((c) => c.id === sel)!;

  return (
    <section data-theme="ink" aria-labelledby="dealers-title" className={`page-x ${compact ? "pb-[var(--space-section)]" : "py-[var(--space-section)]"}`}>
      <div className="grid-12 items-center gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          {!compact && (
            <>
              <RevealLines as="h2" lines={["From Gujrat", "to your city."]} className="display text-[clamp(44px,6vw,96px)]" />
            </>
          )}
          <span id="dealers-title" className="sr-only">
            Dealer network
          </span>
          <p className={`max-w-[23.5rem] text-[17px] text-text/80 ${compact ? "" : "mt-6"}`}>
            GMS fans reach homes through <span className="placeholder-mark">{PLACEHOLDER.dealerCount}</span> dealers across Punjab and Sindh.
          </p>

          <div aria-live="polite" className="mt-10 rounded-[var(--radius-card)] border border-text/10 bg-graphite/60 p-6">
            <p className="display text-[36px] leading-none">{city.name}</p>
            <p className="mt-4 text-[15px] text-text/75">
              {city.hq ? (
                "Head office and factory: Plot 14-B, Small Industrial Estate, G.T. Road."
              ) : (
                <>
                  {city.dealers !== null ? `${city.dealers} dealers` : <span className="placeholder-mark">{PLACEHOLDER.dealerCount}</span>} stocking GMS
                  fans and spares.
                </>
              )}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <MagneticButton href="/dealers" variant="copper">
              Find a dealer <Arrow />
            </MagneticButton>
            <MagneticButton href="/dealers#become" variant="ink-outline">
              Become a dealer
            </MagneticButton>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <DealerMap selected={sel} onSelect={setSel} className="mx-auto w-full max-w-[620px]" />
        </div>
      </div>
    </section>
  );
}
