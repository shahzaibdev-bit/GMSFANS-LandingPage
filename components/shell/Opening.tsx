"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import SplitText from "../bits/SplitText";

const OpeningContext = createContext(false);
export const useOpening = () => useContext(OpeningContext);

// The layout stays mounted across internal navigation. Only a fresh home entry gets the intro.
export function Opening({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [phase, setPhase] = useState<"intro" | "reveal" | "done">(path === "/" ? "intro" : "done");
  const panel = useRef<HTMLDivElement>(null);
  const active = phase !== "done";
  useEffect(() => {
    const node = panel.current;
    if (!active || !node) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => setPhase("done");
    if (reduced.matches || path !== "/" || scrollY > 0 || location.hash) {
      finish();
      return;
    }
    const ctx = gsap.context(() => {
      gsap
        .timeline({ onComplete: finish })
        .to(".openingTrace", { scaleX: 1, duration: 1.06, ease: "power2.inOut" }, 0)
        .to(".openingRotor", { xPercent: 100, duration: 1.06, ease: "power2.inOut" }, 0)
        .to(".openingRotor img", { rotation: 720, duration: 1.15, ease: "power2.inOut" }, 0)
        .to(".openingCenter, .openingSkip", { y: -18, opacity: 0, duration: 0.29, ease: "power2.in" }, 1.27)
        .call(() => setPhase("reveal"), [], 1.38)
        .to(node, { yPercent: -101, duration: 0.68, ease: "power4.inOut" }, 1.4);
    }, node);
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    for (const event of ["keydown", "wheel", "touchmove", "scroll", "focusin"]) {
      window.addEventListener(event, finish, options);
    }
    reduced.addEventListener("change", finish, options);
    const timeout = window.setTimeout(finish, 3000);
    return () => {
      controller.abort();
      clearTimeout(timeout);
      ctx.revert();
    };
  }, [path, active]);
  return (
    <OpeningContext.Provider value={phase === "intro"}>
      {active && (
        <div className="opening" ref={panel} aria-hidden="true" onClick={() => setPhase("done")}>
          <div className="openingCenter">
            <div className="openingName">
              <SplitText tag="span" text="GMS" trigger="load" duration={0.87} delay={90} effect="slide" />
              <em>
                <SplitText tag="span" text="Fans" trigger="load" duration={1.04} delay={85} effect="slide" />
              </em>
            </div>
            <div className="openingTrack">
              <div className="openingTrace" />
              <div className="openingRotor">
                <Image priority src="/gms.svg" width={40} height={40} alt="" />
              </div>
            </div>
          </div>
          <span className="openingSkip">
            Skip intro <span>·</span> <span className="skipKey">Any key</span>
            <span className="skipTap">Tap anywhere</span>
          </span>
        </div>
      )}
      {children}
    </OpeningContext.Provider>
  );
}
