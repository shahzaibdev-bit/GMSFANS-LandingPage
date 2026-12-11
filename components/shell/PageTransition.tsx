"use client";

import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

interface Ctx {
  navigate: (href: string) => void;
  /** Increments each time a page is revealed after a transition; titles key off it. */
  revealId: number;
}

const TransitionCtx = createContext<Ctx>({ navigate: () => {}, revealId: 0 });
export const usePageTransition = () => useContext(TransitionCtx);

/**
 * Copper clip-path wipe between routes (~800ms total): the copper panel rises over the page
 * (expo.inOut), the route changes underneath, then the panel lifts off the top while the next
 * page's title rises out of its mask (MaskTitle). Interruptible: a second navigation during a
 * wipe retargets instead of queueing.
 */
export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [revealId, setRevealId] = useState(0);

  const navigate = useCallback(
    (href: string) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = href.split("#")[0] || "/";
      if (target === pathname) {
        if (href.includes("#")) router.push(href);
        return;
      }
      if (reduced || !panel.current) {
        router.push(href);
        return;
      }
      pending.current = href;
      tl.current?.kill();
      tl.current = gsap
        .timeline()
        .set(panel.current, { visibility: "visible" })
        .fromTo(
          panel.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "expo.inOut" },
        )
        .add(() => {
          router.push(href);
        });
    },
    [pathname, router],
  );

  // When the route lands, lift the panel off.
  useEffect(() => {
    if (!pending.current || !panel.current) return;
    pending.current = null;
    window.scrollTo(0, 0);
    tl.current?.kill();
    tl.current = gsap
      .timeline({ delay: 0.05 })
      .add(() => setRevealId((n) => n + 1))
      .to(panel.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.55, ease: "expo.inOut" })
      .set(panel.current, { visibility: "hidden" });
  }, [pathname]);

  return (
    <TransitionCtx.Provider value={{ navigate, revealId }}>
      {children}
      <div
        ref={panel}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[90] flex items-end bg-copper page-x pb-[var(--margin)] text-ink"
        style={{ visibility: "hidden", clipPath: "inset(100% 0% 0% 0%)" }}
      >
        <span className="display text-[clamp(48px,10vw,160px)]">GMS</span>
      </div>
    </TransitionCtx.Provider>
  );
}

type TLProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> &
  LinkProps & { children: React.ReactNode };

/** A Link that plays the copper wipe. Modifier-clicks and new tabs behave natively. */
export function TransitionLink({ href, onClick, children, ...rest }: TLProps) {
  const { navigate } = usePageTransition();
  const h = typeof href === "string" ? href : href.pathname ?? "/";
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (rest.target === "_blank") return;
        e.preventDefault();
        navigate(h);
      }}
    >
      {children}
    </Link>
  );
}
