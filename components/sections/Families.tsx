"use client";

import { interpolate } from "flubber";
import { LayoutGroup, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FAMILIES, PRODUCTS, type FamilyId } from "@/lib/products";
import { DETAILS, SILHOUETTES } from "@/lib/silhouettes";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { spring } from "@/lib/motion";
import { RevealLines } from "@/components/ui/Reveal";
import { TransitionLink } from "@/components/shell/PageTransition";
import { Arrow } from "@/components/ui/MagneticButton";

const AUTO_MS = 5000;
const MORPH_MS = 900;

/**
 * 6 · Families. One shape morphs between family outlines (flubber). Interior detail and copy
 * swap at the morph's midpoint, while the eye is tracking the moving outline (deliberate change
 * blindness). The active tab indicator moves by FLIP (motion layoutId). Auto-advances every 5s,
 * shown as a copper ring filling around the active tab; pauses on hover, focus, off-screen and
 * reduced motion.
 */
export function Families() {
  const section = useRef<HTMLElement>(null);
  const shape = useRef<SVGPathElement>(null);
  const detail = useRef<SVGPathElement>(null);
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0); // copy shown (switches mid-morph)
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const inView = useInView(section, "-20% 0px");
  const raf = useRef(0);
  const cur = useRef(0);

  // interpolators are built lazily per pair and cached
  const cache = useRef(new Map<string, (t: number) => string>());
  const interp = useCallback((a: FamilyId, b: FamilyId) => {
    const key = `${a}>${b}`;
    let f = cache.current.get(key);
    if (!f) {
      f = interpolate(SILHOUETTES[a], SILHOUETTES[b], { maxSegmentLength: 4 });
      cache.current.set(key, f);
    }
    return f;
  }, []);

  const go = useCallback(
    (next: number) => {
      const from = FAMILIES[cur.current].id;
      const to = FAMILIES[next].id;
      if (next === cur.current) return;
      cur.current = next;
      setActive(next);
      cancelAnimationFrame(raf.current);
      if (reduced || !shape.current || !detail.current) {
        shape.current?.setAttribute("d", SILHOUETTES[to]);
        detail.current?.setAttribute("d", DETAILS[to]);
        setShown(next);
        return;
      }
      const f = interp(from, to);
      const t0 = performance.now();
      let swapped = false;
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / MORPH_MS);
        // expo in-out, so the outline is fastest exactly when detail and copy swap
        const e = t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
        shape.current?.setAttribute("d", f(e));
        // detail fades out during the first half and back in during the second
        if (detail.current) detail.current.style.opacity = String(Math.abs(1 - 2 * t));
        if (!swapped && t >= 0.5) {
          swapped = true;
          detail.current?.setAttribute("d", DETAILS[to]);
          setShown(next);
        }
        if (t < 1) raf.current = requestAnimationFrame(tick);
        else shape.current?.setAttribute("d", SILHOUETTES[to]);
      };
      raf.current = requestAnimationFrame(tick);
    },
    [interp, reduced],
  );

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // auto-advance: the ring's CSS animation is the timer, so they can never disagree
  const running = !paused && inView && !reduced;
  const onRingEnd = () => go((cur.current + 1) % FAMILIES.length);

  // pause only while the visitor is actually engaging with the tabs or the shape
  const pauseHandlers = {
    onPointerEnter: () => setPaused(true),
    onPointerLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };

  const fam = FAMILIES[shown];
  const count = useMemo(() => Object.fromEntries(FAMILIES.map((f) => [f.id, PRODUCTS.filter((p) => p.family === f.id).length])), []);

  return (
    <section
      ref={section}
      data-theme="ink"
      aria-labelledby="families-title"
      className="relative py-[var(--space-section)]"
    >
      <div className="grid-12 page-x gap-y-12">
        <div className="col-span-12 max-lg:order-1 lg:col-span-5 lg:row-start-1">
          <p className="label mb-5 text-copper-light">Families</p>
          <RevealLines as="h2" lines={["Eight ways", "to move air."]} className="display text-[clamp(44px,6vw,96px)]" />
          <span id="families-title" className="sr-only">
            Fan families
          </span>
        </div>

        <div className="col-span-12 max-lg:order-3 lg:col-span-5 lg:row-start-2">

          <LayoutGroup>
            <div
              role="tablist"
              aria-label="Fan families"
              className="flex flex-wrap gap-2"
              {...pauseHandlers}
            >
              {FAMILIES.map((f, i) => {
                const on = i === active;
                return (
                  <button
                    key={f.id}
                    role="tab"
                    id={`fam-tab-${f.id}`}
                    aria-selected={on}
                    aria-controls="fam-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(i)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                        e.preventDefault();
                        const n = (i + (e.key === "ArrowRight" ? 1 : FAMILIES.length - 1)) % FAMILIES.length;
                        go(n);
                        document.getElementById(`fam-tab-${FAMILIES[n].id}`)?.focus();
                      }
                    }}
                    className={`relative h-11 rounded-full px-5 text-[15px] transition-colors duration-200 ${on ? "text-ink" : "text-text/75 hover:text-text"}`}
                  >
                    {on && (
                      <motion.span
                        layoutId="fam-pill"
                        transition={reduced ? { duration: 0 } : spring.tilt}
                        className="absolute inset-0 rounded-full bg-pearl"
                      />
                    )}
                    {on && !reduced && (
                      <svg className="pointer-events-none absolute -inset-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] overflow-visible" aria-hidden>
                        <rect
                          key={active}
                          x="1"
                          y="1"
                          rx="23"
                          pathLength={1}
                          fill="none"
                          stroke="var(--color-copper)"
                          strokeWidth="2"
                          className="fam-ring"
                          style={{
                            width: "calc(100% - 2px)",
                            height: "calc(100% - 2px)",
                            animationDuration: `${AUTO_MS}ms`,
                            // hover, focus or off-screen pauses the timer where it is
                            animationPlayState: running ? "running" : "paused",
                          }}
                          onAnimationEnd={onRingEnd}
                        />
                      </svg>
                    )}
                    <span className="relative">{f.short}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <div id="fam-panel" role="tabpanel" aria-labelledby={`fam-tab-${fam.id}`} aria-live="polite" className="mt-10 min-h-[11rem]">
            <h3 className="display text-[clamp(32px,3.4vw,52px)]">{fam.name}</h3>
            <p className="mt-3 max-w-[23.5rem] text-[17px] text-text/80">{fam.blurb}</p>
            <p className="tnum mt-6 text-[15px] text-muted">
              {count[fam.id]} {count[fam.id] === 1 ? "model" : "models"} ·{" "}
              <TransitionLink href={`/products?family=${fam.id}`} className="inline-flex items-center gap-2 text-copper-light hover:underline">
                See {fam.short.toLowerCase()} fans <Arrow />
              </TransitionLink>
            </p>
          </div>
        </div>

        <div className="col-span-12 max-lg:order-2 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div className="relative mx-auto aspect-square w-full max-w-[min(72vw,640px)]" {...pauseHandlers}>
            {/* concentric airflow rings behind the shape */}
            <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
              {[96, 78, 60].map((r, i) => (
                <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="var(--color-mist)" strokeOpacity={0.06 + i * 0.03} strokeWidth="0.4" />
              ))}
            </svg>
            <svg viewBox="0 0 200 200" className="absolute inset-[6%] h-[88%] w-[88%]" role="img" aria-label={`${fam.name} fan outline`}>
              <path ref={shape} d={SILHOUETTES[FAMILIES[0].id]} fill="var(--color-text)" />
              <path ref={detail} d={DETAILS[FAMILIES[0].id]} fill="none" stroke="var(--color-copper)" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <p className="tnum label absolute bottom-0 right-0 text-[11px] text-muted" aria-hidden>
              {String(active + 1).padStart(2, "0")} / {String(FAMILIES.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
