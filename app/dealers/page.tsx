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
        <PageHeader label="Dealers" title={["Find GMS", "near you."]} intro="Pick your city on the map to see who stocks GMS. Not listed yet? Call us and we will point you to the nearest dealer." />
      </div>
      <DealerSection compact />
      <section data-theme="ink" id="become" aria-labelledby="become-title" className="page-x py-[var(--space-section)]">
        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-12 md:col-span-6">
            <p className="label mb-5 text-copper-light">Become a dealer</p>
            <h2 id="become-title" className="display text-[clamp(44px,6vw,96px)] leading-[0.95]">
              Stock the fan people ask for by name.
            </h2>
          </div>
          <div className="col-span-12 md:col-span-5 md:col-start-8">
            <Photo k="dealerShop" sizes="(min-width: 768px) 40vw, 100vw" />
          </div>
        </div>
        <ul className="mt-16 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-text/10 md:grid-cols-3">
          {PERKS.map((p) => (
            <li key={p.t} className="bg-ink p-8">
              <h3 className="display text-[26px] leading-tight">{p.t}</h3>
              <p className="mt-3 text-text/75">{p.b}</p>
            </li>
          ))}
        </ul>
      </section>
      <Contact defaultRole="dealer" title={["Apply to", "stock GMS."]} sectionId="apply" />
    </>
  );
}
