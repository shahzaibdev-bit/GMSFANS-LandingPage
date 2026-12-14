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
 * 7 · Why GMS. An editorial ledger, not a card grid: each reason is a full-width row with the
 * claim set large and the proof beside it. A copper wire draws along each rule as it enters
 * (scaleX, 80ms stagger) and the line icon draws itself with it. Hover warms the row's claim.
 */
export function WhyGMS() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el?.setAttribute("data-on", "1");
      return;
    }
    el.querySelectorAll<SVGPathElement>("[data-draw]").forEach((p) => {
      p.style.strokeDasharray = "1";
      p.style.strokeDashoffset = "1";
    });
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.setAttribute("data-on", "1");
        el.querySelectorAll<HTMLElement>("li").forEach((li, i) => {
          li.querySelectorAll<SVGPathElement>("[data-draw]").forEach((p, j) => {
            p.style.transition = `stroke-dashoffset 1.1s var(--ease-expo) ${0.2 + i * 0.08 + j * 0.06}s`;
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
        <RevealLines as="h2" lines={["The difference", "is inside."]} className="display col-span-12 text-[clamp(44px,6vw,96px)] lg:col-span-8" />
        <span id="why-title" className="sr-only">
          Why choose GMS Fans
        </span>
      </div>
      <ol ref={list} className="why-ledger mt-16">
        {REASONS.map(({ Icon, title, body }, i) => (
          <li key={title} className="group relative grid-12 items-center gap-y-4 py-9" style={{ ["--i" as string]: i }}>
            <span aria-hidden className="why-rule absolute inset-x-0 top-0 h-px origin-left bg-copper" />
            <Icon className="col-span-2 size-12 text-copper-light md:col-span-1" />
            <h3 className="display col-span-10 text-[clamp(30px,3.6vw,56px)] leading-none transition-colors duration-200 group-hover:text-copper-light md:col-span-6">
              {title}
            </h3>
            <p className="col-span-12 max-w-[26rem] text-[17px] text-text/75 md:col-span-4 md:col-start-9">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
