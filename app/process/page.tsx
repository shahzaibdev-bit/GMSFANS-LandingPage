import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Process } from "@/components/sections/Process";
import { WhyGMS } from "@/components/sections/WhyGMS";
import { Photo } from "@/components/ui/Photo";
import { PROCESS_STEPS } from "@/lib/site";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import type { AnyImageKey } from "@/lib/images";

export const metadata: Metadata = {
  title: "Process · GMS Fans",
  description: "From copper wire to a fan on your ceiling: winding, assembly, testing and dispatch, all in Gujrat.",
};

const DETAIL: { photo: AnyImageKey; body: string }[] = [
  { photo: "copperSpool", body: "Enamelled copper wire arrives on spools, checked by gauge and weighed by the kilo. Copper carries current with less heat than aluminium, which is why a copper motor runs cooler and lasts longer." },
  { photo: "windingHands", body: "Our winding crews wind each stator coil by coil. Even, tight turns are what make a motor quiet and efficient, so this step stays in our own hands." },
  { photo: "factoryLine", body: "Motors, rotors and blades come together on our own line. Every rotor is balanced so the fan turns smoothly without a wobble." },
  { photo: "qualityCheck", body: "Every batch is inspected and run before it is boxed. Anything that fails stays in the factory." },
  { photo: "dispatchBoxes", body: "Boxed fans leave Gujrat on the G.T. Road for dealers across Punjab and Sindh." },
];

export default function ProcessPage() {
  return (
    <>
      <div data-theme="ink">
        <PageHeader label="Process" title={["From copper", "to comfort."]} intro="Five steps, one roof. Scroll through how a GMS fan is made, then read each step in detail." />
      </div>
      <Process />
      <section data-theme="ink" aria-label="Each step in detail" className="page-x py-[var(--space-section)]">
        <ol className="space-y-[clamp(80px,14vh,160px)]">
          {PROCESS_STEPS.map((s, i) => (
            <li key={s.key} className="grid-12 items-center gap-y-8">
              <div className={`col-span-12 md:col-span-5 ${i % 2 ? "md:order-2 md:col-start-8" : ""}`}>
                <Photo k={DETAIL[i].photo} sizes="(min-width: 768px) 40vw, 100vw" />
              </div>
              <div className={`col-span-12 md:col-span-5 ${i % 2 ? "md:order-1 md:col-start-1" : "md:col-start-7"}`}>
                <p className="tnum display text-[64px] leading-none text-copper">{String(s.n).padStart(2, "0")}</p>
                <h2 className="display mt-4 text-[clamp(36px,4vw,64px)]">{s.title}</h2>
                <p className="mt-4 max-w-[25.5rem] text-[17px] text-text/80">{DETAIL[i].body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <WhyGMS />
      <section data-theme="ink" className="page-x pb-[var(--space-section)]">
        <div className="flex flex-wrap gap-3">
          <MagneticButton href="/products" variant="copper">
            Explore fans <Arrow />
          </MagneticButton>
          <MagneticButton href="/dealers" variant="ink-outline">
            Find a dealer
          </MagneticButton>
        </div>
      </section>
    </>
  );
}
