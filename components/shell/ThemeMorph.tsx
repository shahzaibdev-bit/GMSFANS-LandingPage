"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * The page background morphs between Ink and Pearl as sections change. Sections declare
 * data-theme="ink|pearl". Implemented as a fixed Pearl layer over the Ink ground whose opacity
 * is scrubbed across each boundary: opacity only, no full-page background repaint.
 */
export function ThemeMorph() {
  const layer = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    gsap.set(el, { opacity: 0 });
    const triggers: ScrollTrigger[] = [];
    const id = window.setTimeout(() => {
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-theme]"));
      sections.forEach((s, i) => {
        const prev = sections[i - 1]?.dataset.theme ?? "ink";
        const cur = s.dataset.theme;
        if (cur === prev) return;
        const to = cur === "pearl" ? 1 : 0;
        const from = 1 - to;
        triggers.push(
          ScrollTrigger.create({
            trigger: s,
            start: "top 70%",
            end: "top 30%",
            scrub: true,
            animation: gsap.fromTo(el, { opacity: from }, { opacity: to, ease: "none", immediateRender: false }),
          }),
        );
      });
      // the first section sets the initial state
      if (sections[0]?.dataset.theme === "pearl") gsap.set(el, { opacity: 1 });
      ScrollTrigger.refresh();
    }, 50);
    return () => {
      window.clearTimeout(id);
      triggers.forEach((t) => t.kill());
    };
  }, [pathname]);

  return <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-pearl" style={{ opacity: 0 }} />;
}
