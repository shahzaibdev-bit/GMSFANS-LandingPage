"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";

const TEXT =
  "We buy copper by the kilo and wind it by hand in Gujrat. We balance every blade on our own line, and we test every batch before it leaves. No shortcuts between the wire and the breeze.";
/** Words that land in copper as the fill reaches them. */
const ACCENT = new Set(["copper", "Gujrat.", "every", "batch"]);

/**
 * 2 · Manifesto. Scroll-linked word fill: each word goes from 42% (still AA for large text) to full opacity as the reading
 * line passes it (opacity only, compositor-friendly). Screen readers get the sentence once,
 * plain; the split words are aria-hidden. Reduced motion: fully filled.
 */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const words = useRef<HTMLSpanElement[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const list = words.current.filter(Boolean);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      list.forEach((w) => (w.style.opacity = "1"));
      return;
    }
    const n = list.length;
    const st = ScrollTrigger.create({
      trigger: el.querySelector("[data-fill]"),
      start: "top 78%",
      end: "bottom 45%",
      onUpdate: (self) => {
        const head = self.progress * (n + 4); // a soft 4-word gradient at the fill front
        for (let i = 0; i < n; i++) {
          const t = Math.max(0, Math.min(1, (head - i) / 4));
          // resting 0.42 keeps unread words ≥3:1 (AA large text); the fill still reads clearly
          const base = Number(list[i].dataset.base);
          list[i].style.opacity = (base + t * (1 - base)).toFixed(3);
        }
      },
    });
    return () => st.kill();
  }, []);

  const split = TEXT.split(" ");
  return (
    <section ref={root} data-theme="ink" aria-label="What we believe" className="page-x py-[var(--space-section)]">
      <div className="grid-12">
        <p className="label col-span-12 mb-10 text-muted lg:col-span-2 lg:mb-0 lg:pt-4">Since <span className="placeholder-mark">[year founded]</span></p>
        <p data-fill className="display col-span-12 text-[clamp(34px,4.6vw,80px)] leading-[1.02] lg:col-span-10">
          <span className="sr-only">{TEXT}</span>
          <span aria-hidden>
            {split.map((w, i) => (
              <span
                key={i}
                ref={(n) => {
                  if (n) words.current[i] = n;
                }}
                className={ACCENT.has(w) ? "text-copper-light" : undefined}
                // copper-light is darker than Text, so accents rest brighter to stay ≥3:1
                data-base={ACCENT.has(w) ? 0.66 : 0.42}
                style={{ opacity: ACCENT.has(w) ? 0.66 : 0.42 }}
              >
                {w}{" "}
              </span>
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
