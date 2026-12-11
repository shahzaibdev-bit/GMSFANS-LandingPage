"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: "expo.out", duration: 0.8 });
}

/**
 * Shared scroll state. Lenis (desktop) or native scroll (touch) write here;
 * the marquee, nav and hero read velocity/direction without re-rendering React.
 */
export const scrollState = {
  y: 0,
  velocity: 0,
  direction: 1 as 1 | -1,
  progress: 0,
};

export { gsap, ScrollTrigger };
