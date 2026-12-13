"use client";

import { useEffect, useRef } from "react";
import { scrollState } from "@/lib/gsap";
import { FanGlyph } from "@/components/shell/Cursor";

const PHRASE = ["Pure copper.", "Pure air.", "Wound in Gujrat."];

/**
 * 8 · Velocity marquee. Two rows drift at a base speed in opposite directions; scroll velocity
 * adds speed and a slight skew, and scrolling up reverses both (direction-aware). One rAF loop,
 * transform only, paused off-screen. Reduced motion: static rows.
 */
export function Marquee() {
  const section = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = section.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let visible = false;
    const x = [0, 0];
    let skew = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(50, now - last) / 16.67;
      last = now;
      const v = scrollState.velocity;
      const dir = scrollState.direction;
      const speed = (0.6 + Math.min(14, Math.abs(v) * 0.35)) * dir;
      skew += (Math.max(-8, Math.min(8, v * 0.25)) - skew) * 0.12;
      rows.current.forEach((r, i) => {
        if (!r) return;
        const w = r.scrollWidth / 2;
        x[i] -= speed * dt * (i === 0 ? 1 : -1);
        if (x[i] <= -w) x[i] += w;
        if (x[i] > 0) x[i] -= w;
        r.style.transform = `translate3d(${x[i]}px,0,0) skewX(${-skew}deg)`;
      });
      // velocity decays when scroll stops (native scroll does not emit a final 0)
      scrollState.velocity *= 0.92;
      if (visible) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const row = (i: number, outline?: boolean) => (
    <div className="overflow-hidden" aria-hidden>
      <div
        ref={(n) => {
          rows.current[i] = n;
        }}
        className="flex w-max will-change-transform"
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {[...PHRASE, ...PHRASE].map((p, j) => (
              <span key={j} className="flex items-center">
                <span className={`display whitespace-nowrap px-[0.35em] text-[clamp(64px,11vw,200px)] leading-[1.05] ${outline ? "outline-text text-muted" : "text-text"}`}>
                  {p}
                </span>
                <FanGlyph size={56} className="mx-[0.2em] shrink-0 text-copper" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section ref={section} data-theme="ink" aria-label="Pure copper. Pure air. Wound in Gujrat." className="overflow-hidden py-[clamp(64px,10vh,128px)]">
      {row(0)}
      {row(1, true)}
    </section>
  );
}
