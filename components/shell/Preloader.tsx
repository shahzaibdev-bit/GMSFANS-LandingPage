"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { LOGO_PATHS } from "@/components/ui/Logo";

const KEY = "gms-preloaded";
export const PRELOAD_EVENT = "gms:revealed";

/** Rolling digit column: 0–9 plus a trailing 0 so 9 → 0 rolls instead of jumping. */
function Column({ colRef }: { colRef: React.Ref<HTMLSpanElement> }) {
  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-top">
      <span ref={colRef} className="flex flex-col will-change-transform">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => (
          <span key={i} className="block h-[1em] leading-none">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Copper wire draws the GMS mark while a 0→100 counter rolls (tabular, per-column). Then the
 * mark splits (top half up, bottom half down) and the page is revealed through an expanding
 * circle. First visit per session only; an inline script in <head> hides it on repeat visits
 * before paint (see layout.tsx). Reduced motion: a short crossfade.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const svgTop = useRef<SVGSVGElement>(null);
  const svgBot = useRef<SVGSVGElement>(null);
  const cols = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)];
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const finish = () => {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {}
      document.documentElement.classList.add("preloaded");
      window.dispatchEvent(new Event(PRELOAD_EVENT));
      setDone(true);
    };

    if (document.documentElement.classList.contains("preloaded")) {
      window.dispatchEvent(new Event(PRELOAD_EVENT));
      setDone(true);
      return;
    }

    document.documentElement.style.overflow = "hidden";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const t = gsap.to(el, {
        opacity: 0,
        duration: 0.4,
        delay: 0.3,
        onComplete: () => {
          document.documentElement.style.overflow = "";
          finish();
        },
      });
      return () => {
        t.kill();
      };
    }

    const paths = el.querySelectorAll<SVGPathElement>("path[data-wire]");
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });

    const counter = { v: 0 };
    const setDigits = () => {
      const v = counter.v;
      const ones = v % 10;
      const tens = Math.floor(v / 10) % 10;
      const hund = Math.floor(v / 100);
      // ones roll continuously; tens/hundreds roll only during the last tenth of the column below
      const tensRoll = tens + Math.max(0, ones - 9);
      const hundRoll = hund + (tens === 9 ? Math.max(0, ones - 9) : 0);
      const y = (n: number) => `translateY(${-n * (100 / 11)}%)`;
      if (cols[2].current) cols[2].current.style.transform = y(ones);
      if (cols[1].current) cols[1].current.style.transform = y(v >= 100 ? 10 : tensRoll);
      if (cols[0].current) cols[0].current.style.transform = y(Math.min(1, hundRoll));
    };

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const tl = gsap.timeline({ paused: true });
    tl.to(counter, { v: 100, duration: 1.9, ease: "power2.inOut", onUpdate: setDigits }, 0)
      .to(paths, { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut", stagger: 0.18 }, 0.1)
      .to(el.querySelector("[data-counter]"), { opacity: 0, y: -12, duration: 0.3, ease: "power2.in" }, 1.95)
      // split: top half up, bottom half down
      .to(svgTop.current, { yPercent: -60, opacity: 0, duration: 0.7, ease: "expo.inOut" }, 2.0)
      .to(svgBot.current, { yPercent: 60, opacity: 0, duration: 0.7, ease: "expo.inOut" }, 2.0)
      .fromTo(
        el,
        { "--r": "0vmax" },
        {
          "--r": "150vmax",
          duration: 1.0,
          ease: "expo.inOut",
          onStart: () => {
            document.documentElement.style.overflow = "";
            window.dispatchEvent(new Event(PRELOAD_EVENT));
          },
        },
        2.1,
      )
      .add(finish);

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      tl.play();
    };
    fontsReady.then(start);
    const fallback = window.setTimeout(start, 600);

    return () => {
      window.clearTimeout(fallback);
      tl.kill();
      document.documentElement.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) return null;

  const svgProps = {
    viewBox: "20 14 200 72",
    fill: "none" as const,
    className: "absolute inset-0 h-full w-full",
  };
  const wires = (half: "top" | "bot") =>
    Object.entries(LOGO_PATHS).map(([k, d]) => (
      <path
        key={k + half}
        data-wire
        d={d}
        stroke="var(--color-copper)"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ));

  return (
    <div
      ref={root}
      data-preloader
      aria-hidden
      className="fixed inset-0 z-[120] flex items-center justify-center bg-ink"
      style={{
        // circle hole grows from the centre to reveal the page
        WebkitMaskImage: "radial-gradient(circle at 50% 50%, transparent var(--r, 0vmax), #000 calc(var(--r, 0vmax) + 1px))",
        maskImage: "radial-gradient(circle at 50% 50%, transparent var(--r, 0vmax), #000 calc(var(--r, 0vmax) + 1px))",
      }}
    >
      <div className="relative aspect-[200/72] w-[min(56vw,420px)]">
        <svg ref={svgTop} {...svgProps} style={{ clipPath: "inset(0 0 50% 0)" }}>
          {wires("top")}
        </svg>
        <svg ref={svgBot} {...svgProps} style={{ clipPath: "inset(50% 0 0 0)" }}>
          {wires("bot")}
        </svg>
      </div>
      <div
        data-counter
        className="display tnum absolute bottom-[var(--margin)] right-[var(--margin)] flex text-[clamp(56px,9vw,140px)] leading-none text-text"
      >
        <Column colRef={cols[0]} />
        <Column colRef={cols[1]} />
        <Column colRef={cols[2]} />
      </div>
      <p className="label absolute bottom-[var(--margin)] left-[var(--margin)] text-muted">Winding up</p>
    </div>
  );
}
