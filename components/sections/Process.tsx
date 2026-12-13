"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useInView, useIsMobile, useIsTouch, useReducedMotion } from "@/lib/hooks";
import { clamp, easeInOutCubic, range } from "@/lib/motion";
import { CITIES, PROCESS_STEPS } from "@/lib/site";
import { Photo } from "@/components/ui/Photo";
import { RevealLines } from "@/components/ui/Reveal";
import { Odometer, type OdometerHandle } from "@/components/ui/Odometer";
import { DISPATCH_ROUTE, PAKISTAN_OUTLINE } from "@/components/map/pakistan";
import type { AnyImageKey } from "@/lib/images";

const ProcessCanvas = dynamic(() => import("@/components/three/ProcessScene").then((m) => m.ProcessCanvas), { ssr: false });

const PANELS: { title: string[]; body: string; photo: AnyImageKey }[] = [
  { title: ["It starts", "with copper."], body: PROCESS_STEPS[0].line, photo: "copperSpool" },
  { title: ["Wound by", "hand."], body: "Every motor is hand-wound by our own winding crews. Coil by coil.", photo: "windingHands" },
  { title: ["Built on", "our line."], body: "Assembled and balanced on our own line, in Gujrat.", photo: "factoryLine" },
  { title: ["Tested.", "Every batch."], body: "Every batch inspected. Rejects never leave the factory.", photo: "qualityCheck" },
  { title: ["Then,", "to you."], body: "Dispatched to dealers across Pakistan: Lahore, Gujranwala, Gujrat and Sindh.", photo: "dispatchBoxes" },
];

const cityById = Object.fromEntries(CITIES.map((c) => [c.id, c]));
/** Route labels that sit left of their dot, so neighbours never collide. */
const LEFT_LABELS = new Set<string>(["faisalabad", "sukkur", "hyderabad", "karachi"]);
const ROUTE_D = "M" + DISPATCH_ROUTE.map((id) => `${cityById[id].x} ${cityById[id].y}`).join(" L");

/**
 * 3 · From copper to comfort. A sticky viewport with a horizontal track of five panels, scrubbed
 * by vertical scroll (sticky, not a pin: native on mobile). Reduced motion: a vertical list.
 */
export function Process() {
  const reduced = useReducedMotion();
  if (reduced) return <ProcessStatic />;
  return <ProcessScrub />;
}

function ProcessScrub() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const odo = useRef<OdometerHandle>(null);
  const progress = useRef(0);
  const photoInner = useRef<(HTMLDivElement | null)[]>([]);
  const scan = useRef<HTMLDivElement>(null);
  const stamp = useRef<HTMLDivElement>(null);
  const outline = useRef<SVGPathElement>(null);
  const route = useRef<SVGPathElement>(null);
  const truck = useRef<SVGGElement>(null);
  const cityDots = useRef<SVGGElement>(null);
  const [seen, setSeen] = useState(0); // highest panel reached (entrances play once)
  const seenRef = useRef(0);
  const inView = useInView(section, "0px");
  const mobile = useIsMobile();
  const touch = useIsTouch();

  useEffect(() => {
    if (!section.current) return;
    const routeLen = route.current?.getTotalLength() ?? 1;
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        progress.current = p;
        const p4 = p * 4;
        if (track.current) track.current.style.transform = `translate3d(${-p * 80}%, 0, 0)`;
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        // odometer: holds on the step, rolls through the middle of each transition
        const k = Math.floor(p4);
        const f = p4 - k;
        odo.current?.set(1 + k + easeInOutCubic(clamp((f - 0.4) / 0.2)));
        // inner parallax: each photo drifts slower than its frame
        photoInner.current.forEach((el, i) => {
          if (el) el.style.transform = `scale(1.25) translate3d(${(p4 - i) * -7}%, 0, 0)`;
        });
        // 04 · scan line sweeps the fan, then the stamp lands
        const sc = range(p4, 2.7, 3.15);
        if (scan.current) {
          scan.current.style.transform = `translate3d(0, ${sc * 100}%, 0)`;
          scan.current.style.opacity = sc > 0 && sc < 1 ? "1" : "0";
        }
        if (stamp.current) {
          const on = p4 > 3.12 ? "1" : "0";
          if (stamp.current.dataset.on !== on) stamp.current.dataset.on = on;
        }
        // 05 · map draws, the truck rides the route
        if (outline.current) outline.current.style.strokeDashoffset = `${1 - easeInOutCubic(range(p4, 3.2, 3.75))}`;
        const r = easeInOutCubic(range(p4, 3.45, 3.98));
        if (route.current) route.current.style.strokeDashoffset = `${1 - r}`;
        if (truck.current && route.current) {
          const L = r * routeLen;
          const a = route.current.getPointAtLength(L);
          const b = route.current.getPointAtLength(Math.min(routeLen, L + 2));
          const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
          truck.current.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${ang})`);
          truck.current.style.opacity = r > 0.001 ? "1" : "0";
        }
        if (cityDots.current) cityDots.current.style.opacity = `${range(p4, 3.5, 3.7)}`;
        // entrances: reveal each panel's copy once, when it is mostly in view
        const reached = Math.floor(p4 + 0.45);
        if (reached > seenRef.current) {
          seenRef.current = reached;
          setSeen(reached);
        }
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={section} data-theme="ink" aria-labelledby="process-title" className="relative h-[500svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0">
          <ProcessCanvas progress={progress} active={inView} mobile={touch || mobile} />
        </div>

        {/* HUD */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between page-x pt-24">
          <h2 id="process-title" className="label text-muted">
            From copper to comfort
          </h2>
          <p className="display flex items-baseline gap-2 text-[clamp(40px,5vw,72px)] leading-none text-text" aria-hidden>
            <Odometer ref={odo} digits={2} initial={1} />
            <span className="text-[0.4em] text-muted">/ 05</span>
          </p>
        </div>

        {/* track */}
        <div ref={track} className="relative z-10 flex h-full w-[500vw] will-change-transform">
          {PANELS.map((panel, i) => (
            <article
              key={i}
              aria-label={`Step ${i + 1}: ${PROCESS_STEPS[i].title}`}
              className="relative grid h-full w-screen shrink-0 grid-cols-12 content-end gap-x-[var(--gutter)] page-x pb-[clamp(56px,10vh,120px)]"
            >
              <div className="col-span-12 md:col-span-6 lg:col-span-5">
                <p className="label mb-4 text-copper-light">{PROCESS_STEPS[i].title}</p>
                <RevealLines
                  as="h3"
                  lines={panel.title}
                  play={seen >= i}
                  className="display text-[clamp(44px,7vw,120px)] text-text"
                />
                <RevealLines lines={[panel.body]} play={seen >= i} delay={0.15} className="mt-5 max-w-[22rem] text-[17px] text-text/80" />
              </div>
              <div className={`pointer-events-none col-span-2 col-start-11 hidden self-end ${i < 3 ? "lg:block" : ""}`}>
                <Photo
                  k={panel.photo}
                  sizes="220px"
                  innerRef={(n) => {
                    photoInner.current[i] = n;
                  }}
                  overscan={1.25}
                />
              </div>

              {i === 3 && (
                <div className="pointer-events-none absolute left-[8%] top-[10%] h-[44%] w-[84%] md:left-[50%] md:top-[18%] md:h-[60%] md:w-[38%]">
                  <div ref={scan} className="absolute inset-x-0 top-0 h-full opacity-0 will-change-transform">
                    <div className="h-px w-full bg-copper-light shadow-[0_0_0_1px_rgba(227,154,107,0.25)]" />
                    <div className="h-16 w-full bg-[linear-gradient(to_bottom,rgba(201,214,223,0.14),transparent)]" />
                  </div>
                  <div ref={stamp} data-on="0" className="stamp absolute bottom-[6%] right-[4%]">
                    <span className="display block rotate-[-8deg] rounded-[6px] border-2 border-copper px-4 py-1 text-[clamp(28px,3.4vw,52px)] leading-none text-copper">
                      PASSED
                    </span>
                  </div>
                </div>
              )}

              {i === 4 && (
                <div className="pointer-events-none absolute left-[8%] top-[17%] h-[42%] w-[84%] md:left-[46%] md:top-[14%] md:h-[72%] md:w-[46%]">
                  <svg viewBox="0 0 1000 1000" className="h-full w-full" aria-hidden>
                    <path
                      ref={outline}
                      d={PAKISTAN_OUTLINE}
                      pathLength={1}
                      fill="none"
                      stroke="var(--color-mist)"
                      strokeOpacity={0.55}
                      strokeWidth={2}
                      vectorEffect="non-scaling-stroke"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <path
                      ref={route}
                      d={ROUTE_D}
                      pathLength={1}
                      fill="none"
                      stroke="var(--color-copper)"
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <g ref={cityDots} style={{ opacity: 0 }}>
                      {DISPATCH_ROUTE.map((id) => (
                        <g key={id}>
                          <circle cx={cityById[id].x} cy={cityById[id].y} r={7} fill="var(--color-ink)" stroke="var(--color-copper-light)" strokeWidth={2} />
                          <text
                            x={cityById[id].x + (LEFT_LABELS.has(id) ? -18 : 18)}
                            y={cityById[id].y + 9}
                            textAnchor={LEFT_LABELS.has(id) ? "end" : "start"}
                            fill="var(--color-muted)"
                            fontSize={28}
                            fontFamily="var(--font-sans)"
                          >
                            {cityById[id].name}
                          </text>
                        </g>
                      ))}
                    </g>
                    {/* truck with a boxed fan, drawn in line */}
                    <g ref={truck} style={{ opacity: 0 }}>
                      <g transform="translate(-34 -22)">
                        <rect x="0" y="4" width="40" height="26" rx="3" fill="var(--color-ink)" stroke="var(--color-text)" strokeWidth="2" />
                        <path d="M40 12h14l10 10v8H40z" fill="var(--color-ink)" stroke="var(--color-text)" strokeWidth="2" />
                        <rect x="8" y="10" width="20" height="14" fill="none" stroke="var(--color-copper)" strokeWidth="2" />
                        <circle cx="12" cy="32" r="5" fill="var(--color-ink)" stroke="var(--color-text)" strokeWidth="2" />
                        <circle cx="52" cy="32" r="5" fill="var(--color-ink)" stroke="var(--color-text)" strokeWidth="2" />
                      </g>
                    </g>
                  </svg>
                </div>
              )}
            </article>
          ))}
        </div>

        {/* copper progress line along the bottom */}
        <div aria-hidden className="absolute inset-x-[var(--margin)] bottom-[clamp(24px,4vh,40px)] z-20 h-[2px] bg-text/10">
          <div ref={bar} className="h-full origin-left bg-copper will-change-transform" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </section>
  );
}

/** Reduced motion: the same five steps as a still, vertical sequence. */
function ProcessStatic() {
  const steps = useMemo(() => PANELS, []);
  return (
    <section data-theme="ink" aria-labelledby="process-title-s" className="page-x py-[var(--space-section)]">
      <h2 id="process-title-s" className="label mb-12 text-muted">
        From copper to comfort
      </h2>
      <ol className="space-y-24">
        {steps.map((s, i) => (
          <li key={i} className="grid-12 items-end gap-y-6">
            <div className="col-span-12 md:col-span-6">
              <p className="tnum display text-[56px] text-copper">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="display mt-2 text-[clamp(40px,6vw,96px)]">{s.title.join(" ")}</h3>
              <p className="mt-4 max-w-[22rem] text-text/80">{s.body}</p>
            </div>
            <div className="col-span-12 md:col-span-4 md:col-start-9">
              <Photo k={s.photo} sizes="(min-width: 768px) 30vw, 100vw" />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
