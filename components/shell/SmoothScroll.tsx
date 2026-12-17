"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, scrollState } from "@/lib/gsap";

const LenisCtx = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisCtx);

/**
 * Lenis on desktop (fine pointer), synced to the GSAP ticker so ScrollTrigger scrubs stay in
 * lockstep. Native scroll on touch devices and with reduced motion (docs/RISKS.md Q4).
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lastY = useRef(0);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      { smooth: "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", always: "all" },
      (context) => {
        if (!context.conditions?.smooth) {
          // Native scroll: still feed velocity/direction for the marquee and nav.
          let lastT = performance.now();
          const onScroll = () => {
            const now = performance.now();
            const y = window.scrollY;
            const dt = Math.max(1, now - lastT);
            scrollState.velocity = ((y - lastY.current) / dt) * 16;
            if (y !== lastY.current) scrollState.direction = y > lastY.current ? 1 : -1;
            scrollState.y = y;
            lastY.current = y;
            lastT = now;
          };
          window.addEventListener("scroll", onScroll, { passive: true });
          return () => window.removeEventListener("scroll", onScroll);
        }

        const l = new Lenis({
          lerp: 0.086,
          wheelMultiplier: 0.94,
          smoothWheel: true,
          prevent: (node) => node.matches("textarea, select, [data-lenis-prevent]"),
        });
        l.on("scroll", (e: Lenis) => {
          scrollState.y = e.scroll;
          scrollState.velocity = e.velocity;
          scrollState.direction = e.direction === -1 ? -1 : 1;
          scrollState.progress = e.progress;
          ScrollTrigger.update();
        });
        const tick = (time: number) => l.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        setLenis(l);
        return () => {
          gsap.ticker.remove(tick);
          l.destroy();
          setLenis(null);
        };
      },
    );
    return () => media.revert();
  }, []);

  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>;
}
