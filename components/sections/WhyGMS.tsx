"use client";

import { useEffect, useRef } from "react";
import { IconCopper, IconDealer, IconInHouse, IconTested } from "@/components/ui/Icons";
import { RevealLines } from "@/components/ui/Reveal";

const REASONS = [
  { Icon: IconCopper, title: "Pure copper", body: "Full copper windings, never aluminium. A motor that runs cooler and lasts longer." },
  { Icon: IconInHouse, title: "Built in-house", body: "Winding, assembly and balancing under one roof, to one standard, in Gujrat." },
  { Icon: IconTested, title: "Tested every batch", body: "Every batch is inspected before it leaves. Rejects stay in the factory." },
  { Icon: IconDealer, title: "Dealer support", body: "Stock, spares and service through our dealers across Pakistan." },
];

/**
 * 7 · Why GMS. Four reasons; each icon draws itself once on enter (stroke dashoffset, 60ms
 * stagger). Hover lifts the card's copper rule and nudges the icon (transform only).
 */
export function WhyGMS() {
  const grid = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const paths = el.querySelectorAll<SVGPathElement>("[data-draw]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    paths.forEach((p) => {
      p.style.strokeDasharray = "1";
      p.style.strokeDashoffset = "1";
    });
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.querySelectorAll<HTMLElement>("li").forEach((li, i) => {
          li.querySelectorAll<SVGPathElement>("[data-draw]").forEach((p, j) => {
            p.style.transition = `stroke-dashoffset 1.1s var(--ease-expo) ${i * 0.08 + j * 0.06}s`;
            p.style.strokeDashoffset = "0";
          });
        });
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section data-theme="ink" aria-labelledby="why-title" className="page-x py-[var(--space-section)]">
      <div className="grid-12 gap-y-6">
        <p className="label col-span-12 text-copper-light">Why GMS</p>
        <RevealLines as="h2" lines={["The difference", "is inside."]} className="display col-span-12 text-[clamp(44px,6vw,96px)] lg:col-span-8" />
        <span id="why-title" className="sr-only">
          Why choose GMS Fans
        </span>
      </div>
      <ul ref={grid} className="mt-16 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-text/10 sm:grid-cols-2 lg:grid-cols-4">
        {REASONS.map(({ Icon, title, body }) => (
          <li key={title} className="group relative flex min-h-[22rem] flex-col justify-between gap-12 bg-ink p-8 transition-colors duration-300 hover:bg-graphite">
            <span className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-copper transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-x-100" />
            <Icon className="size-14 text-copper-light transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-translate-y-1" />
            <div>
              <h3 className="display text-[28px] leading-tight">{title}</h3>
              <p className="mt-3 min-h-[4.6em] text-[16px] text-text/75">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
