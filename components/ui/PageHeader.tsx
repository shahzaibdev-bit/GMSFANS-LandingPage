import { RevealLines } from "./Reveal";

/** Inner-page header: label, a display title that rises out of its mask, and an intro line. */
export function PageHeader({ label, title, intro, children }: { label: string; title: string[]; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="page-x pb-16 pt-[clamp(128px,22vh,220px)]">
      <div className="grid-12 gap-y-8">
        <p className="label col-span-12 text-copper-light">{label}</p>
        <RevealLines as="h1" lines={title} className="display col-span-12 text-[clamp(52px,9vw,168px)] leading-[0.92] lg:col-span-10" />
        {intro && <p className="col-span-12 max-w-[27rem] text-[18px] text-text/80 md:col-span-6">{intro}</p>}
        {children}
      </div>
    </header>
  );
}
