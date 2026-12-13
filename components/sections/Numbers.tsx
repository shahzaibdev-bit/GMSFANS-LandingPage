"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { FAMILIES } from "@/lib/products";
import { PLACEHOLDER, PROCESS_STEPS } from "@/lib/site";
import { Odometer, type OdometerHandle } from "@/components/ui/Odometer";
import { RevealLines } from "@/components/ui/Reveal";

interface Stat {
  /** Real figure, or null → visibly marked placeholder (never an invented number). */
  value: number | null;
  digits?: number;
  /** Digits after the decimal point (value is given already scaled, e.g. 999 → 99.9). */
  decimals?: number;
  unit?: string;
  placeholder?: string;
  label: string;
}

const STATS: Stat[] = [
  { value: 999, digits: 3, decimals: 1, unit: "%", label: "pure copper in every winding" },
  { value: FAMILIES.length, digits: 1, label: "fan families, ceiling to exhaust" },
  { value: PROCESS_STEPS.length, digits: 1, label: "steps, all under one roof in Gujrat" },
  { value: null, placeholder: PLACEHOLDER.dealerCount, label: "dealers across Pakistan" },
  { value: null, placeholder: PLACEHOLDER.fansPerYear, label: "fans leave Gujrat every year" },
  { value: null, placeholder: PLACEHOLDER.warrantyYears, label: "years of motor warranty" },
];

/**
 * 4 · Numbers, on Pearl. Real figures roll in on mechanical odometers (tabular, fixed-width
 * columns, so nothing shifts); placeholders appear as marked tiles, so no figure is invented.
 * Rolls once on enter, staggered 80ms, expo-out; reduced motion shows final values.
 */
export function Numbers() {
  const section = useRef<HTMLElement>(null);
  const odos = useRef<(OdometerHandle | null)[]>([]);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const real = STATS.map((s, i) => ({ s, i })).filter(({ s }) => s.value !== null);
    if (reduced) {
      real.forEach(({ s, i }) => odos.current[i]?.set(s.value!));
      return;
    }
    real.forEach(({ i }) => odos.current[i]?.set(0));
    const tweens: gsap.core.Tween[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        real.forEach(({ s, i }, k) => {
          const proxy = { v: 0 };
          tweens.push(
            gsap.to(proxy, {
              v: s.value!,
              duration: 1.8,
              delay: k * 0.08,
              ease: "expo.out",
              onUpdate: () => odos.current[i]?.set(proxy.v),
            }),
          );
        });
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tweens.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section ref={section} data-theme="pearl" aria-labelledby="numbers-title" className="relative py-[var(--space-section)] text-ink">
      <div className="grid-12 page-x gap-y-6">
        <p className="label col-span-12 text-copper">By the numbers</p>
        <RevealLines
          as="h2"
          lines={["Small factory.", "Serious output."]}
          className="display col-span-12 text-[clamp(44px,7vw,112px)] md:col-span-9"
        />
        <span id="numbers-title" className="sr-only">
          GMS Fans by the numbers
        </span>
      </div>

      <div className="page-x mt-20">
      <dl className="grid grid-cols-1 border-t border-ink/15 sm:grid-cols-2 lg:grid-cols-3">
        {STATS.map((s, i) => (
          <div key={i} className="flex min-h-[15rem] flex-col gap-6 border-b border-ink/15 py-10 sm:odd:pr-8 lg:px-8 lg:[&:nth-child(3n+1)]:pl-0">
            <dd className="order-1">
              {s.value !== null ? (
                <span
                  className="display flex items-end text-[clamp(72px,9vw,152px)] leading-none"
                  aria-label={`${s.decimals ? (s.value / 10 ** s.decimals).toFixed(s.decimals) : s.value}${s.unit ?? ""}`}
                  role="img"
                >
                  <OdometerNumber stat={s} handle={(h) => (odos.current[i] = h)} />
                  {s.unit && <span className="ml-1 pb-[0.06em] text-[0.45em] leading-none text-copper">{s.unit}</span>}
                </span>
              ) : (
                <span className="placeholder-mark display inline-block px-3 py-2 text-[clamp(24px,2.6vw,40px)] leading-tight">
                  {s.placeholder}
                </span>
              )}
            </dd>
            <dt className="order-2 max-w-[14rem] text-[17px] text-ink/70">{s.label}</dt>
          </div>
        ))}
      </dl>
      </div>
    </section>
  );
}

/** Odometer with an optional decimal point, driven as one number. */
function OdometerNumber({ stat, handle }: { stat: Stat; handle: (h: OdometerHandle | null) => void }) {
  const whole = useRef<OdometerHandle>(null);
  const frac = useRef<OdometerHandle>(null);
  const d = stat.decimals ?? 0;
  const digits = stat.digits ?? String(stat.value).length;

  useEffect(() => {
    handle({
      set: (v: number) => {
        if (!d) return whole.current?.set(v);
        const scale = 10 ** d;
        // the fractional columns roll continuously; the whole part carries like a real counter
        const f = v % scale;
        frac.current?.set(f);
        // the whole part only moves while the fraction is passing its last step (9 → 0)
        whole.current?.set(Math.floor(v / scale) + Math.max(0, f - (scale - 1)));
      },
    });
    return () => handle(null);
  }, [d, handle]);

  if (!d) return <Odometer ref={whole} digits={digits} initial={stat.value ?? 0} />;
  return (
    <>
      <Odometer ref={whole} digits={digits - d} initial={Math.floor((stat.value ?? 0) / 10 ** d)} />
      <span className="leading-none">.</span>
      <Odometer ref={frac} digits={d} initial={(stat.value ?? 0) % 10 ** d} />
    </>
  );
}
