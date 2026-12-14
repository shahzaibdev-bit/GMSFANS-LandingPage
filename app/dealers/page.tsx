import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { DealerSection } from "@/components/sections/DealerSection";
import { Contact } from "@/components/sections/Contact";
import { Photo } from "@/components/ui/Photo";
import { PLACEHOLDER } from "@/lib/site";

export const metadata: Metadata = {
  title: "Dealers · GMS Fans",
  description: "Find a GMS Fans dealer across Punjab and Sindh, or apply to stock GMS fans in your shop.",
};

const PERKS = [
  { t: "Fans customers ask for", b: "Copper motors and a name that holds up through Pakistani summers." },
  { t: "Direct from the factory", b: "Stock straight from Gujrat, with spares on hand." },
  { t: "Warranty we stand behind", b: `${PLACEHOLDER.warrantyYears} on motors, honoured through your shop.` },
];

export default function DealersPage() {
  return (
    <>
      <div data-theme="ink">
        <PageHeader title={["Find GMS", "near you."]} intro="Pick your city on the map to see who stocks GMS. Not listed yet? Call us and we will point you to the nearest dealer." />
      </div>
      <DealerSection compact />
      <section data-theme="ink" id="become" aria-labelledby="become-title" className="page-x py-[var(--space-section)]">
        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-12 md:col-span-6">
            <h2 id="become-title" className="display text-[clamp(44px,6vw,96px)] leading-[0.95]">
              Stock the fan people ask for by name.
            </h2>
          </div>
          <div className="col-span-12 md:col-span-5 md:col-start-8">
            <Photo k="dealerShop" sizes="(min-width: 768px) 40vw, 100vw" />
          </div>
        </div>
        <dl className="mt-16 border-t border-text/10">
          {PERKS.map((p) => (
            <div key={p.t} className="grid-12 gap-y-3 border-b border-text/10 py-8">
              <dt className="display col-span-12 text-[clamp(26px,2.6vw,40px)] leading-tight md:col-span-6">{p.t}</dt>
              <dd className="col-span-12 max-w-[26rem] text-[17px] text-text/75 md:col-span-5 md:col-start-8 md:self-center">{p.b}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Contact defaultRole="dealer" title={["Apply to", "stock GMS."]} sectionId="apply" />
    </>
  );
}
