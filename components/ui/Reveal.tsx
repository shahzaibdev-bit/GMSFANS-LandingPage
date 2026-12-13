"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Clip-path line reveal: each line rises out of its own mask (expo-out, 60ms stagger).
 * Plays once when it scrolls into view. Content is visible without JS and with reduced motion.
 */
export function RevealLines({
  lines,
  as: Tag = "p",
  className = "",
  lineClassName = "",
  delay = 0,
  stagger = 0.06,
  start = "top 85%",
  play,
}: {
  lines: React.ReactNode[];
  as?: "p" | "h1" | "h2" | "h3" | "div" | "blockquote";
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  start?: string;
  /** Controlled mode: reveal when this becomes true (instead of on scroll). */
  play?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const inner = el.querySelectorAll<HTMLElement>("[data-rl]");
    if (done.current) return;
    gsap.set(inner, { yPercent: 105 });
    const run = () => {
      if (done.current) return;
      done.current = true;
      gsap.to(inner, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger, delay });
    };
    if (play !== undefined) {
      if (play) run();
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { rootMargin: start === "top 85%" ? "0px 0px -15% 0px" : "0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay, stagger, start, play]);

  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={root} className={className}>
      {lines.map((l, i) => (
        <span key={i} className={`reveal-line ${lineClassName}`}>
          <span data-rl className="block will-change-transform">
            {l}
          </span>
        </span>
      ))}
    </Comp>
  );
}

/** Fade-up once on enter (for small supporting elements). Transform + opacity only. */
export function FadeUp({
  children,
  className = "",
  delay = 0,
  y = 16,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.set(el, { opacity: 0, y });
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", delay });
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay, y]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
