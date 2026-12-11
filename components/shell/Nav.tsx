"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { COMPANY, NAV_LINKS, PLACEHOLDER } from "@/lib/site";
import { Logo } from "@/components/ui/Logo";
import { TransitionLink } from "./PageTransition";
import { useLenis } from "./SmoothScroll";

const MiniFan = dynamic(() => import("@/components/three/MiniFan").then((m) => m.MiniFan), { ssr: false });

/**
 * Nav hides on scroll down and returns on scroll up (direction-aware, transform only).
 * The full-screen menu opens with a copper-edged clip-path, links rise out of masks in a
 * 60ms stagger, and a live mini fan turns beside them. Esc closes; focus is trapped and
 * returned to the toggle.
 */
export function Nav() {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const lenis = useLenis();
  const pathname = usePathname();
  const tl = useRef<gsap.core.Timeline | null>(null);

  // Hide on scroll down, show on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let hidden = false;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - last;
      if (Math.abs(dy) < 6) return;
      const shouldHide = dy > 0 && y > 120;
      if (shouldHide !== hidden && bar.current) {
        hidden = shouldHide;
        bar.current.style.transform = hidden ? "translate3d(0,-110%,0)" : "translate3d(0,0,0)";
      }
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Close on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Open/close choreography (interruptible: each toggle kills the running timeline and
  // animates from the current state).
  useEffect(() => {
    const m = menu.current;
    if (!m) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const links = m.querySelectorAll("[data-menu-link]");
    const extras = m.querySelectorAll("[data-menu-extra]");
    tl.current?.kill();
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      tl.current = gsap
        .timeline()
        .set(m, { visibility: "visible" })
        .to(m, { clipPath: "inset(0% 0% 0% 0%)", duration: reduced ? 0.01 : 0.7, ease: "expo.inOut" }, 0)
        .fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: reduced ? 0.01 : 0.8, ease: "expo.out", stagger: 0.06 }, reduced ? 0 : 0.3)
        .fromTo(extras, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: 0.06 }, reduced ? 0 : 0.5);
      const first = m.querySelector<HTMLElement>("a,button");
      window.setTimeout(() => first?.focus(), 50);
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
      tl.current = gsap
        .timeline()
        .to(m, { clipPath: "inset(0% 0% 100% 0%)", duration: reduced ? 0.01 : 0.6, ease: "expo.inOut" })
        .set(m, { visibility: "hidden" });
    }
  }, [open, lenis]);

  // Keyboard: Esc closes, Tab is trapped inside the open menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab" && menu.current) {
        const f = Array.from(menu.current.querySelectorAll<HTMLElement>("a,button")).concat(toggle.current ?? []);
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1]?.focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[110] rounded-full bg-copper px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header
        ref={bar}
        className="fixed inset-x-0 top-0 z-[85] mix-blend-difference transition-transform duration-500 ease-[var(--ease-expo)]"
      >
        <div className="flex h-20 items-center justify-between page-x text-text">
          <TransitionLink href="/" aria-label="GMS Fans home" className="flex items-center gap-3">
            <Logo className="h-7 w-auto" strokeWidth={6} />
            <span className="label hidden text-[11px] sm:inline">Fans</span>
          </TransitionLink>
          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((l) => (
              <TransitionLink
                key={l.href}
                href={l.href}
                className="group relative text-[15px]"
                aria-current={pathname.startsWith(l.href) ? "page" : undefined}
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-300 ease-[var(--ease-quint)] group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
              </TransitionLink>
            ))}
          </nav>
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => {
              setRendered(true);
              setOpen((o) => !o);
            }}
            className="group relative z-[95] flex h-11 items-center gap-3 rounded-full px-2 text-[15px]"
          >
            <span className="relative block h-[1.2em] overflow-hidden">
              <span className={`block transition-transform duration-300 ease-[var(--ease-quint)] ${open ? "-translate-y-full" : ""}`}>Menu</span>
              <span className={`absolute left-0 top-full block transition-transform duration-300 ease-[var(--ease-quint)] ${open ? "-translate-y-full" : ""}`}>Close</span>
            </span>
            <span aria-hidden className="relative block h-3 w-6">
              <span className={`absolute left-0 top-0.5 h-px w-6 bg-current transition-transform duration-300 ease-[var(--ease-quint)] ${open ? "translate-y-1 rotate-45" : ""}`} />
              <span className={`absolute bottom-0.5 left-0 h-px w-6 bg-current transition-transform duration-300 ease-[var(--ease-quint)] ${open ? "-translate-y-1 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </header>

      <div
        ref={menu}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        className="fixed inset-0 z-[84] bg-ink text-text"
        style={{ visibility: "hidden", clipPath: "inset(0% 0% 100% 0%)" }}
      >
        <div className="grid-12 h-full page-x pb-[var(--margin)] pt-28">
          <nav aria-label="Menu" className="col-span-12 flex flex-col justify-center md:col-span-7">
            <ul>
              {[{ href: "/", label: "Home" }, ...NAV_LINKS].map((l, i) => (
                <li key={l.href} className="reveal-line">
                  <TransitionLink
                    href={l.href}
                    data-menu-link
                    tabIndex={open ? 0 : -1}
                    className="group display flex items-baseline gap-4 text-[clamp(44px,8vw,112px)] leading-[0.95] text-text transition-colors duration-200 hover:text-copper-light"
                    onClick={() => setOpen(false)}
                  >
                    <span className="tnum label text-[12px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                    {l.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-12 hidden flex-col justify-between md:col-span-5 md:flex">
            <div data-menu-extra className="relative aspect-square w-full max-w-[460px] self-end">
              {rendered && <MiniFan active={open} className="absolute inset-0" />}
            </div>
            <div data-menu-extra className="grid grid-cols-2 gap-6 text-[15px] text-muted">
              <address className="not-italic">
                {COMPANY.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <div>
                <span className="block">
                  <span className="placeholder-mark">{PLACEHOLDER.phone}</span>
                </span>
                <span className="mt-2 block">
                  <span className="placeholder-mark">{PLACEHOLDER.email}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
