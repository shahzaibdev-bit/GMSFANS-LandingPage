import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Manifesto } from "@/components/sections/Manifesto";
import { Numbers } from "@/components/sections/Numbers";
import { Photo } from "@/components/ui/Photo";
import { COMPANY, PLACEHOLDER } from "@/lib/site";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";

export const metadata: Metadata = {
  title: "About · GMS Fans",
  description: "GMS Fans Manufacturing (Pvt.) Ltd. builds copper-motor fans in Gujrat, Punjab, Pakistan.",
};

export default function AboutPage() {
  return (
    <>
      <div data-theme="ink">
        <PageHeader label="About" title={["A fan factory", "in Gujrat."]} intro={`${COMPANY.legal} makes ceiling, pedestal, wall, table and exhaust fans on G.T. Road, Gujrat.`} />
        <section aria-label="Our story" className="page-x pb-[var(--space-section)]">
          <div className="grid-12 gap-y-10">
            <div className="col-span-12 md:col-span-7">
              <Photo k="factoryExterior" sizes="(min-width: 768px) 58vw, 100vw" priority />
            </div>
            <div className="col-span-12 space-y-6 text-[17px] text-text/80 md:col-span-4 md:col-start-9 md:self-end">
              <p>
                Gujrat has made fans for generations. GMS has been part of that since <span className="placeholder-mark">{PLACEHOLDER.yearFounded}</span>, building
                fans the way the city learned to: with copper, by hand, and tested before they go.
              </p>
              <p>
                We wind our own motors, assemble and balance on our own line, and check every batch. That keeps every step that decides how a fan
                sounds and how long it lasts under one roof.
              </p>
              <p>
                Today our fans reach homes through <span className="placeholder-mark">{PLACEHOLDER.dealerCount}</span> dealers across Punjab and Sindh.
              </p>
            </div>
          </div>
        </section>
      </div>
      <Manifesto />
      <Numbers />
      <section data-theme="ink" aria-label="Our people" className="page-x py-[var(--space-section)]">
        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-12 md:col-span-5">
            <h2 className="display text-[clamp(40px,5vw,80px)] leading-[0.95]">The hands behind the breeze.</h2>
            <p className="mt-6 max-w-[23.5rem] text-[17px] text-text/80">Winders, assemblers and testers, most of them from Gujrat itself.</p>
            <div className="mt-10">
              <MagneticButton href="/process" variant="copper">
                See how we work <Arrow />
              </MagneticButton>
            </div>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <Photo k="teamPortrait" sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
        </div>
      </section>
    </>
  );
}
