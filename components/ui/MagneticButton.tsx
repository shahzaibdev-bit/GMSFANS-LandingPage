"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { forwardRef, useRef } from "react";
import { spring } from "@/lib/motion";
import { TransitionLink } from "@/components/shell/PageTransition";

type Variant = "copper" | "ink" | "pearl-outline" | "ink-outline";

const variants: Record<Variant, string> = {
  copper: "bg-copper text-ink",
  ink: "bg-ink text-pearl",
  "pearl-outline": "bg-ink text-pearl ring-1 ring-inset ring-pearl/40",
  "ink-outline": "bg-pearl text-ink ring-1 ring-inset ring-ink/30",
};

interface Props {
  children: React.ReactNode;
  variant?: Variant;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
  /** Pull strength 0..1. */
  strength?: number;
}

/**
 * Magnetic button: the shell is pulled toward the pointer (spring) and the label follows a
 * little further, so it reads as depth. Press squashes (wider, shorter); release lets the
 * spring overshoot into a short stretch and settle (emil-design-eng press feel). Squash and
 * stretch only here, on press. Magnetism only on fine pointers.
 */
export const MagneticButton = forwardRef<HTMLDivElement, Props>(function MagneticButton(
  { children, variant = "copper", href, onClick, type = "button", className = "", disabled, strength = 0.35, ...aria },
  ref,
) {
  const wrap = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, spring.magnet);
  const sy = useSpring(my, spring.magnet);
  const lx = useSpring(useMotionValue(0), spring.magnet);
  const ly = useSpring(useMotionValue(0), spring.magnet);
  const scaleX = useSpring(1, spring.press);
  const scaleY = useSpring(1, spring.press);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    mx.set(dx * strength);
    my.set(dy * strength);
    lx.set(dx * strength * 0.35);
    ly.set(dy * strength * 0.35);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
    lx.set(0);
    ly.set(0);
    release();
  };
  const press = () => {
    scaleX.set(1.06);
    scaleY.set(0.9);
  };
  const release = () => {
    scaleX.set(1);
    scaleY.set(1);
  };

  const cls = `relative inline-flex h-14 items-center justify-center gap-3 rounded-full px-7 text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-copper-light focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:opacity-50 ${variants[variant]}`;

  const inner = <motion.span style={{ x: lx, y: ly }} className="relative inline-flex items-center gap-3">{children}</motion.span>;

  return (
    <motion.div
      ref={(n) => {
        wrap.current = n;
        if (typeof ref === "function") ref(n);
        else if (ref) ref.current = n;
      }}
      className={`inline-block ${className}`}
      style={{ x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <motion.div style={{ scaleX, scaleY }} className="will-change-transform">
        {href ? (
          <TransitionLink href={href} className={cls} onClick={onClick} {...aria}>
            {inner}
          </TransitionLink>
        ) : (
          <button type={type} className={cls} onClick={onClick} disabled={disabled} {...aria}>
            {inner}
          </button>
        )}
      </motion.div>
    </motion.div>
  );
});

/** Arrow used in CTAs (authored SVG, one stroke weight). */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
