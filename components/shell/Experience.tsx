"use client";
import { useLayoutEffect, useRef, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useLenis } from "./SmoothScroll";
import SwarmCursor from "../bits/SwarmCursor";
import TargetCursor from "../bits/TargetCursor";
import ClickSpark from "../bits/ClickSpark";
export function Experience({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(),
    router = useRouter();
  const curtain = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const [pointer, setPointer] = useState(false);
  const lenis = useLenis();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion:no-preference)");
    function configure() {
      setPointer(fine.matches);
    }
    configure();
    fine.addEventListener("change", configure);
    return () => fine.removeEventListener("change", configure);
  }, []);
  useLayoutEffect(() => {
    const sheet = curtain.current!;
    if (timer.current) clearTimeout(timer.current);
    if (pending.current) {
      pending.current = false;
      window.scrollTo(0, 0);
      lenis?.scrollTo(0, { immediate: true, force: true });
      gsap.to(sheet, {
        y: 0,
        yPercent: -101,
        duration: 0.52,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: () => {
          sheet.style.pointerEvents = "none";
          sheet.style.visibility = "hidden";
        },
      });
    }
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [pathname, lenis]);
  useEffect(() => {
    const sheet = curtain.current!;
    function transition(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        matchMedia("(prefers-reduced-motion:reduce)").matches
      )
        return;
      const a = (event.target as Element)?.closest<HTMLAnchorElement>("a[href]");
      if (!a || a.target || a.hasAttribute("download")) return;
      const next = new URL(a.href);
      if (next.origin !== location.origin || next.pathname === location.pathname) return;
      event.preventDefault();
      if (pending.current) return;
      pending.current = true;
      const dest = next.pathname + next.search + next.hash;
      router.prefetch(dest);
      sheet.style.pointerEvents = "auto";
      sheet.style.visibility = "visible";
      gsap.fromTo(
        sheet,
        { y: 0, yPercent: 101 },
        {
          overwrite: true,
          yPercent: 0,
          duration: 0.38,
          ease: "power3.inOut",
          onComplete: () => {
            router.push(dest);
            timer.current = setTimeout(() => {
              if (pending.current) location.assign(dest);
            }, 5000);
          },
        },
      );
    }
    document.addEventListener("click", transition, true);
    return () => {
      document.removeEventListener("click", transition, true);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [router]);
  useEffect(() => {
    if (!pointer) return;
    const circle = document.querySelector(".pointerRing")!;
    const x = gsap.quickTo(circle, "x", { duration: 0.19, ease: "power2.out" });
    const y = gsap.quickTo(circle, "y", { duration: 0.19, ease: "power2.out" });
    let last: Element | null = null;
    let px = 0,
      py = 0,
      frame = 0;
    function update() {
      frame = 0;
      const node = document.elementFromPoint(px, py);
      if (!node || node === last) return;
      last = node;
      circle.classList.toggle("view", !!node.closest(".productLink"));
      circle.classList.toggle("over", !!node.closest("a,button,summary"));
      circle.classList.toggle("light", !!node.closest(".hero,.guide,.dark,.plate,.stageImage"));
      circle.classList.toggle("hide", !!node.closest(".opening,.cursor-target,textarea,input,select,dialog"));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      if (!circle.classList.contains("seen")) {
        x(px, px);
        y(py, py);
        circle.classList.add("seen");
      } else {
        x(px);
        y(py);
      }
      schedule();
    }
    const leave = () => {
      last = null;
      circle.classList.remove("seen");
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("blur", leave);
      cancelAnimationFrame(frame);
      x.tween.kill();
      y.tween.kill();
      leave();
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [pointer, pathname]);
  return (
    <>
      <ClickSpark
        sparkColor="#CB162B"
        sparkRadius={28}
        sparkSize={9}
        sparkCount={9}
        duration={430}
        style={{ height: "auto" }}
      >
        {children}
      </ClickSpark>
      <div className="transitionSheet" ref={curtain} aria-hidden>
        <span>
          GMS <em>Fans.</em>
        </span>
      </div>
      {pointer && (
        <>
          <div className="cursorField" aria-hidden>
            <SwarmCursor
              count={7}
              size={1.1}
              color="#FAF9F6"
              accentColor="#FAF9F6"
              targets=""
              activeSelector=".hero"
              spread={16}
              speed={1.2}
              swirl={0.3}
              idle="hide"
              intro={false}
              dpr={1}
              trail={0.22}
              clickEffect="none"
            >
              {null}
            </SwarmCursor>
          </div>
          <div className="pointerRing" aria-hidden>
            <span>View</span>
          </div>
          <TargetCursor
            hideDefaultCursor={false}
            cursorColor="#CB162B"
            blendMode="normal"
            dotSize={0}
            cornerSize={16}
            hoverDuration={0.24}
            parallaxOn={false}
            thickness={2}
            padding={5}
            showLabel={false}
          />
        </>
      )}
    </>
  );
}
