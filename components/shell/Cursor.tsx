"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { ease, spring } from "@/lib/motion";

type Mode = "default" | "link" | "drag" | "view" | "fan" | "text" | "hidden";

/** A tiny 3-blade fan glyph (authored SVG, matches the hero fan). */
export function FanGlyph({ size = 26, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="-20 -20 40 40" className={className} aria-hidden>
      {[0, 120, 240].map((r) => (
        <path
          key={r}
          transform={`rotate(${r})`}
          d="M0 -3 C 4 -6, 12 -14, 17 -11 C 19 -9, 12 -3, 3 0 Z"
          fill="currentColor"
        />
      ))}
      <circle r="3.4" fill="currentColor" />
    </svg>
  );
}

const RING = 84;

/**
 * Copper dot + lagging ring (springs). Reads `data-cursor` from the hovered element:
 * link | drag | view | fan | text | hidden. Fine pointers only; off with reduced motion.
 * Transform/opacity only: the ring is drawn at its largest size and scaled down, with a
 * non-scaling stroke so the 1px line stays 1px.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("default");
  const [pressed, setPressed] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const dx = useSpring(x, spring.cursor);
  const dy = useSpring(y, spring.cursor);
  const rx = useSpring(x, spring.ring);
  const ry = useSpring(y, spring.ring);

  useEffect(() => {
    const ok =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ok) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const el = t?.closest<HTMLElement>("[data-cursor]");
      const inter = t?.closest("a,button,[role=button],label,select,summary");
      // An interactive element inside a cursor zone (a CTA in the hero) wins over the zone,
      // unless it carries its own data-cursor (a product card link).
      if (inter && el && el !== inter && el.contains(inter)) return setMode("link");
      if (el) return setMode((el.dataset.cursor as Mode) ?? "default");
      if (inter) return setMode("link");
      if (t?.closest("input,textarea")) return setMode("text");
      setMode("default");
    };
    const leave = () => setMode("hidden");
    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [x, y]);

  if (!enabled) return null;

  const labelled = mode === "drag" || mode === "view";
  const size = labelled ? 84 : mode === "link" ? 52 : mode === "fan" ? 40 : mode === "text" ? 10 : 34;
  const t = { duration: 0.25, ease: ease.quint };

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
      <motion.div className="absolute left-0 top-0" style={{ x: rx, y: ry }}>
        <div className="relative -translate-x-1/2 -translate-y-1/2" style={{ width: RING, height: RING }}>
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ scale: (size / RING) * (pressed ? 0.86 : 1), opacity: mode === "hidden" ? 0 : 1 }}
            transition={t}
          >
            <motion.div
              className="absolute inset-0 rounded-full bg-copper"
              initial={false}
              animate={{ opacity: labelled ? 1 : 0 }}
              transition={t}
            />
            <motion.svg
              className="absolute inset-0 overflow-visible"
              viewBox={`0 0 ${RING} ${RING}`}
              initial={false}
              animate={{ opacity: mode === "fan" || labelled ? 0 : 1 }}
              transition={t}
            >
              <circle
                cx={RING / 2}
                cy={RING / 2}
                r={RING / 2 - 1}
                fill="none"
                stroke="var(--color-copper-light)"
                strokeOpacity={0.75}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            </motion.svg>
          </motion.div>
          <div className="absolute inset-0 flex items-center justify-center">
            <AnimatePresence mode="popLayout">
              {labelled && (
                <motion.span
                  key={mode}
                  className="label text-[11px] font-semibold text-ink"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: ease.quint }}
                >
                  {mode === "drag" ? "Drag" : "View"}
                </motion.span>
              )}
              {mode === "fan" && (
                <motion.span
                  key="fan"
                  className="text-copper-light"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2, ease: ease.quint }}
                >
                  <span className="block animate-[spin_0.9s_linear_infinite]">
                    <FanGlyph size={30} />
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
      <motion.div className="absolute left-0 top-0" style={{ x: dx, y: dy }}>
        <motion.div
          className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-copper"
          initial={false}
          animate={{ opacity: mode === "fan" || labelled || mode === "hidden" ? 0 : 1, scale: pressed ? 0.6 : 1 }}
          transition={{ duration: 0.15 }}
        />
      </motion.div>
    </div>
  );
}
