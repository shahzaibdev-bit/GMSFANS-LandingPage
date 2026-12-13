"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useInView, useIsMobile, useIsTouch, useReducedMotion } from "@/lib/hooks";
import { clamp, range } from "@/lib/motion";
import { Arrow, MagneticButton } from "@/components/ui/MagneticButton";
import { PRELOAD_EVENT } from "@/components/shell/Preloader";
import type { HeroInput, LeaderKey } from "@/components/three/HeroScene";

const HeroCanvas = dynamic(() => import("@/components/three/HeroScene").then((m) => m.HeroCanvas), {
  ssr: false,
});

const LINES = ["Pure copper.", "Pure air."];

const LEADERS: { key: LeaderKey; label: string; detail?: string; side: 1 | -1 }[] = [
  { key: "canopy", label: "Canopy", side: 1 },
  { key: "motor", label: "Motor shell", detail: "opens to the windings", side: 1 },
  { key: "copper", label: "Copper windings", detail: "99.9% pure, wound in Gujrat", side: -1 },
  { key: "blades", label: "Balanced blades", detail: "balanced on our own line", side: 1 },
  { key: "downrod", label: "Downrod", side: -1 },
];

/**
 * 1 · Hero. A 400svh section with a sticky viewport (sticky, not a GSAP pin, so mobile Safari
 * stays native: docs/RISKS.md Q4). Scroll progress drives the scene: blades accelerate, the fan
 * explodes, the camera orbits, the parts snap back and the fan shrinks into the next section.
 */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const haze = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);
  const leaderEls = useRef<Partial<Record<LeaderKey, { line: SVGLineElement; dot: SVGCircleElement; label: HTMLDivElement; num: HTMLDivElement }>>>({});
  const input = useRef<HeroInput>({ progress: 0, px: 0, py: 0, pointerActive: 0, dragVel: 0 });
  const reduced = useReducedMotion();
  const touch = useIsTouch();
  const mobile = useIsMobile();
  const inView = useInView(section, "0px");

  // Per-letter depth for the headline drift.
  const depths = useMemo(
    () => LINES.map((l) => Array.from(l).map((_, i) => 0.25 + ((i * 7919) % 13) / 16)),
    [],
  );

  // Entrance: letters rise out of their masks (clip-path wipe), staggered left→right, line 2
  // overlapping line 1; then the sub line and CTAs. Plays once, after the preloader opens.
  useEffect(() => {
    const el = copy.current;
    if (!el) return;
    const letters = el.querySelectorAll<HTMLElement>("[data-letter]");
    const after = el.querySelectorAll<HTMLElement>("[data-after]");
    if (reduced) {
      gsap.set([letters, after], { yPercent: 0, opacity: 1, clipPath: "inset(0% 0% 0% 0%)" });
      return;
    }
    gsap.set(letters, { yPercent: 110 });
    gsap.set(after, { opacity: 0, y: 16 });
    const play = () => {
      const tl = gsap.timeline();
      tl.to(el.querySelectorAll('[data-line="0"] [data-letter]'), { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.04 }, 0)
        .to(el.querySelectorAll('[data-line="1"] [data-letter]'), { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.04 }, 0.22)
        .to(after, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 }, 0.55);
    };
    if (document.documentElement.classList.contains("preloaded")) {
      play();
      return;
    }
    window.addEventListener(PRELOAD_EVENT, play, { once: true });
    return () => window.removeEventListener(PRELOAD_EVENT, play);
  }, [reduced]);

  // Scroll progress → scene input, plus DOM layers (headline drift, haze, cue).
  useEffect(() => {
    if (reduced || !section.current) return;
    const letters = copy.current ? Array.from(copy.current.querySelectorAll<HTMLElement>("[data-drift]")) : [];
    const letterDepth = letters.map((l) => Number(l.dataset.depth ?? 0.5));
    const after = copy.current ? Array.from(copy.current.querySelectorAll<HTMLElement>("[data-after-wrap]")) : [];
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        input.current.progress = p;
        const a = range(p, 0, 0.22);
        // headline letters drift up at different depths and clear before the explode
        letters.forEach((l, i) => {
          l.style.transform = `translate3d(0, ${-a * 220 * letterDepth[i]}px, 0)`;
          l.style.opacity = `${1 - range(p, 0.08, 0.22) * (0.6 + letterDepth[i] * 0.4)}`;
        });
        after.forEach((n) => (n.style.opacity = `${1 - range(p, 0.02, 0.12)}`));
        if (copy.current) copy.current.style.visibility = p > 0.24 ? "hidden" : "visible";
        if (haze.current) haze.current.style.transform = `translate3d(0, ${-p * 0.2 * 300}px, 0)`;
        if (cue.current) cue.current.style.opacity = `${1 - range(p, 0, 0.05)}`;
      },
    });
    return () => st.kill();
  }, [reduced]);

  // Pointer: hover tilt + air repulsion on mouse; horizontal drag-to-rotate on touch.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let dragX: number | null = null;
    let lastT = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 2 - 1;
      const py = -(((e.clientY - r.top) / r.height) * 2 - 1);
      if (e.pointerType === "mouse") {
        input.current.px = px;
        input.current.py = py;
        input.current.pointerActive = 1;
      } else if (dragX !== null) {
        const now = performance.now();
        const dx = e.clientX - dragX;
        input.current.dragVel = clamp((dx / Math.max(1, now - lastT)) * 6, -14, 14);
        dragX = e.clientX;
        lastT = now;
      }
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        dragX = e.clientX;
        lastT = performance.now();
      }
    };
    const up = () => (dragX = null);
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") input.current.pointerActive = 0;
      dragX = null;
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", down, { passive: true });
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const onLeader = (key: LeaderKey, x: number, y: number, visible: boolean) => {
    const L = leaderEls.current[key];
    if (!L) return;
    const on = visible ? "1" : "0";
    if (mobile) {
      // phones: numbered copper markers on the parts + a legend below (no lines to collide)
      if (L.num) {
        L.num.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        if (L.num.dataset.on !== on) L.num.dataset.on = on;
      }
      if (key === "copper" && stage.current && stage.current.dataset.exploded !== on) stage.current.dataset.exploded = on;
      return;
    }
    let side = LEADERS.find((l) => l.key === key)!.side;
    // flip to the other side when the label would leave the viewport
    // width measured once (no per-frame layout reads)
    const w = Number(L.label.dataset.w || (L.label.dataset.w = String(L.label.offsetWidth)));
    const vw = window.innerWidth;
    if (side === 1 && x + 132 + 10 + w > vw - 16) side = -1;
    else if (side === -1 && x - 132 - 10 - w < 16) side = 1;
    // horizontal leaders with a short elbow: labels sit in clean columns either side
    const lx = x + side * (mobile ? 44 : 132);
    const ly = y;
    L.dot.setAttribute("cx", `${x}`);
    L.dot.setAttribute("cy", `${y}`);
    L.line.setAttribute("x1", `${x}`);
    L.line.setAttribute("y1", `${y}`);
    L.line.setAttribute("x2", `${lx}`);
    L.line.setAttribute("y2", `${ly}`);
    L.label.style.transform = `translate3d(${side === 1 ? lx + 10 : lx - 10}px, ${ly}px, 0) translate(${side === 1 ? "0%" : "-100%"}, -50%)`;
    const align = side === 1 ? "left" : "right";
    if (L.label.style.textAlign !== align) L.label.style.textAlign = align;
    if (L.label.dataset.on !== on) {
      L.label.dataset.on = on;
      L.line.dataset.on = on;
      L.dot.dataset.on = on;
    }
  };

  return (
    <section
      ref={section}
      data-theme="ink"
      aria-label="GMS Fans: pure copper, pure air"
      className={reduced ? "relative h-svh" : "relative h-[400svh]"}
    >
      <div ref={stage} data-cursor="fan" className="sticky top-0 h-svh touch-pan-y overflow-hidden bg-ink">
        {/* far haze (0.2×): soft graphite/copper atmosphere, the studio's depth */}
        <div
          ref={haze}
          aria-hidden
          className="pointer-events-none absolute inset-[-20%] will-change-transform"
          style={{
            background:
              "radial-gradient(40% 35% at 68% 30%, rgba(194,106,61,0.16), transparent 70%), radial-gradient(50% 50% at 30% 80%, rgba(27,32,40,0.9), transparent 70%)",
          }}
        />
        <div className="absolute inset-0">
          <HeroCanvas input={input} onLeader={onLeader} active={inView} mobile={touch || mobile} reduced={reduced} />
        </div>

        {/* leader lines + labels, drawn in screen space from projected 3D anchors */}
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          {LEADERS.map(({ key }) => (
            <g key={key}>
              <line
                ref={(n) => {
                  if (n) leaderEls.current[key] = { ...(leaderEls.current[key] as object), line: n } as never;
                }}
                className="leader-line"
                stroke="var(--color-copper-light)"
                strokeWidth={1}
                pathLength={1}
              />
              <circle
                ref={(n) => {
                  if (n) leaderEls.current[key] = { ...(leaderEls.current[key] as object), dot: n } as never;
                }}
                className="leader-dot"
                r={3}
                fill="var(--color-copper-light)"
              />
            </g>
          ))}
        </svg>
        {LEADERS.map(({ key, label, detail }) => (
          <div
            key={key}
            ref={(n) => {
              if (n) leaderEls.current[key] = { ...(leaderEls.current[key] as object), label: n } as never;
            }}
            className="leader-label pointer-events-none absolute left-0 top-0 whitespace-nowrap max-md:hidden"
          >
            <span className="label block text-text">{label}</span>
            {detail && <span className="block text-[13px] text-muted">{detail}</span>}
          </div>
        ))}

        {LEADERS.map(({ key }, i) => (
          <div
            key={key + "-n"}
            ref={(n) => {
              if (n) leaderEls.current[key] = { ...(leaderEls.current[key] as object), num: n } as never;
            }}
            className="leader-num tnum pointer-events-none absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-copper text-[12px] font-semibold text-ink md:hidden"
          >
            {i + 1}
          </div>
        ))}
        <ol className="leader-legend pointer-events-none absolute inset-x-0 bottom-0 grid grid-cols-2 gap-x-4 gap-y-3 page-x pb-[max(var(--margin),env(safe-area-inset-bottom))] md:hidden">
          {LEADERS.map(({ key, label, detail }, i) => (
            <li key={key} className="flex gap-2">
              <span className="tnum label text-copper-light">{i + 1}</span>
              <span>
                <span className="label block text-text">{label}</span>
                {detail && <span className="block text-[12px] leading-snug text-muted">{detail}</span>}
              </span>
            </li>
          ))}
        </ol>

        {/* copy */}
        <div ref={copy} className="relative z-10 flex h-full flex-col justify-end page-x pb-[max(var(--margin),env(safe-area-inset-bottom))] pt-28">
          <h1 className="display text-[13.2vw] text-text" aria-label="Pure copper. Pure air.">
            {LINES.map((line, li) => (
              <span key={li} data-line={li} className="reveal-line" aria-hidden>
                {Array.from(line).map((ch, i) => (
                  <span key={i} data-drift data-depth={depths[li][i]} className={`inline-block will-change-transform ${ch === " " ? "w-[0.24em]" : ""}`}>
                    <span data-letter className={`inline-block will-change-transform ${ch === "." ? "text-copper" : ""}`}>
                      {ch === " " ? "\u00A0" : ch}
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <div data-after-wrap className="mt-8 grid-12 items-end gap-y-6">
            <p data-after className="col-span-12 max-w-[20rem] text-[17px] leading-snug text-text/85 lg:col-span-4">
              Fans wound, built and tested in-house in Gujrat, Pakistan.
            </p>
            <div data-after className="col-span-12 flex flex-wrap gap-3 lg:col-span-6 lg:col-start-5">
              <MagneticButton href="/products" variant="copper">
                Explore fans <Arrow />
              </MagneticButton>
              <MagneticButton href="/dealers" variant="pearl-outline">
                Become a dealer
              </MagneticButton>
            </div>
          </div>
        </div>

        {!reduced && (
          <div ref={cue} aria-hidden className="label absolute right-[var(--margin)] top-1/2 hidden -translate-y-1/2 rotate-90 origin-right text-muted md:block">
            Scroll to open the motor
          </div>
        )}
      </div>
    </section>
  );
}
