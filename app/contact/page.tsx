import type { Metadata } from "next";
import { Contact } from "@/components/sections/Contact";
import { DealerMapHQ } from "@/components/map/DealerMapHQ";
import { COMPANY } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact · GMS Fans",
  description: "Contact GMS Fans in Gujrat: enquiries from customers and dealers.",
};

export default function ContactPage() {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COMPANY.mapQuery)}`;
  return (
    <>
      <div className="pt-[clamp(72px,12vh,120px)]">
        <Contact standalone />
      </div>
      <section data-theme="ink" aria-label="Visit the factory" className="page-x pb-[var(--space-section)]">
        <div className="grid-12 items-center gap-y-10 border-t border-text/10 pt-16">
          <div className="col-span-12 md:col-span-5">
            <h2 className="display text-[clamp(36px,4vw,64px)] leading-[0.95]">Visit the factory.</h2>
            <address className="mt-6 not-italic text-[17px] text-text/80">
              {COMPANY.address.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
            <a href={maps} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-copper-light underline-offset-4 hover:underline">
              Open in Google Maps
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M4 10 10 4M5 4h5v5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <DealerMapHQ />
          </div>
        </div>
      </section>
    </>
  );
}
