"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { PLACEHOLDER } from "@/lib/site";
import { Arrow } from "@/components/ui/MagneticButton";

/**
 * 10 · Testimonials. Every quote is a visibly marked placeholder until real dealer words exist:
 * nothing here is invented. One quote at a time; lines rise out of a mask on change (exit up,
 * enter from below, mode="wait"), 600ms, expo-out.
 */
const QUOTES = [
  { quote: `${PLACEHOLDER.testimonials}: a dealer on why customers come back for GMS.`, who: "[dealer name]", where: "[shop, city]" },
  { quote: `${PLACEHOLDER.testimonials}: a dealer on spares, service and delivery times.`, who: "[dealer name]", where: "[shop, city]" },
  { quote: `${PLACEHOLDER.testimonials}: a dealer on how the copper motor holds up through summer.`, who: "[dealer name]", where: "[shop, city]" },
];

export function Testimonials() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const q = QUOTES[i];
  const go = (d: 1 | -1) => {
    setDir(d);
    setI((n) => (n + d + QUOTES.length) % QUOTES.length);
  };

  return (
    <section data-theme="pearl" aria-labelledby="t-title" aria-roledescription="carousel" className="page-x py-[var(--space-section)] text-ink">
      <div className="grid-12 gap-y-10">
        <div className="col-span-12 lg:col-span-3">
          <p id="t-title" className="label text-copper">
            From our dealers
          </p>
          <p className="tnum mt-4 text-[15px] text-ink/60" aria-live="polite">
            {String(i + 1).padStart(2, "0")} / {String(QUOTES.length).padStart(2, "0")}
          </p>
        </div>
        <figure className="col-span-12 lg:col-span-9">
          <div className="relative min-h-[14rem] overflow-hidden md:min-h-[12rem]">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.blockquote
                key={i}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ y: d > 0 ? "40%" : "-40%", opacity: 0 }),
                  center: { y: "0%", opacity: 1 },
                  // exits are quick so rapid clicks never feel queued
                  exit: (d: number) => ({ y: d > 0 ? "-40%" : "40%", opacity: 0, transition: { duration: 0.22, ease: [0.7, 0, 0.84, 0] } }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="display text-[clamp(30px,4vw,64px)] leading-[1.05]"
              >
                <span className="text-copper">“</span>
                {q.quote}
                <span className="text-copper">”</span>
              </motion.blockquote>
            </AnimatePresence>
          </div>
          <figcaption className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-ink/15 pt-6">
            <span className="text-[15px]">
              <span className="placeholder-mark">{q.who}</span> <span className="text-ink/60">·</span> <span className="placeholder-mark">{q.where}</span>
            </span>
            <span className="flex gap-3">
              <button
                type="button"
                aria-label="Previous quote"
                onClick={() => go(-1)}
                className="grid size-12 place-items-center rounded-full border border-ink/25 transition-colors duration-200 hover:border-copper hover:text-copper"
              >
                <Arrow className="rotate-180" />
              </button>
              <button
                type="button"
                aria-label="Next quote"
                onClick={() => go(1)}
                className="grid size-12 place-items-center rounded-full border border-ink/25 transition-colors duration-200 hover:border-copper hover:text-copper"
              >
                <Arrow />
              </button>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
