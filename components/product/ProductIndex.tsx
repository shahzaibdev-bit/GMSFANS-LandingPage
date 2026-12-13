"use client";

import { LayoutGroup, motion, AnimatePresence } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";
import { FAMILIES, FINISHES, PRODUCTS, familyById, type FamilyId } from "@/lib/products";
import { useReducedMotion } from "@/lib/hooks";
import { spring } from "@/lib/motion";
import { usePageTransition } from "@/components/shell/PageTransition";
import { FanPlate } from "@/components/ui/FanPlate";

/**
 * Product index. Family chips filter the grid (synced to ?family= so it can be shared); cards
 * reflow by FLIP (motion layout) and enter/leave with a short scale-fade. Cards morph into the
 * product page like the landing carousel.
 */
export function ProductIndex() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const { morph } = usePageTransition();
  const fam = params.get("family") as FamilyId | null;
  const active = FAMILIES.some((f) => f.id === fam) ? fam : null;
  const list = active ? PRODUCTS.filter((p) => p.family === active) : PRODUCTS;

  const setFamily = (id: FamilyId | null) => {
    const q = id ? `?family=${id}` : "";
    router.replace(`${pathname}${q}`, { scroll: false });
  };

  const chips: { id: FamilyId | null; label: string; n: number }[] = [
    { id: null, label: "All", n: PRODUCTS.length },
    ...FAMILIES.map((f) => ({ id: f.id, label: f.short, n: PRODUCTS.filter((p) => p.family === f.id).length })),
  ];

  return (
    <section aria-label="All fans" className="page-x pb-[var(--space-section)]">
      <LayoutGroup>
        <div role="group" aria-label="Filter by family" className="sticky top-0 z-30 -mx-[var(--margin)] mb-12 flex flex-wrap gap-2 border-b border-text/10 bg-ink/85 px-[var(--margin)] py-3 backdrop-blur-md">
          {chips.map((c) => {
            const on = c.id === active;
            return (
              <button
                key={c.label}
                type="button"
                aria-pressed={on}
                onClick={() => setFamily(c.id)}
                className={`relative h-11 rounded-full px-5 text-[15px] transition-colors duration-200 ${on ? "text-ink" : "text-text/75 ring-1 ring-text/15 hover:text-text"}`}
              >
                {on && <motion.span layoutId="chip" transition={reduced ? { duration: 0 } : spring.tilt} className="absolute inset-0 rounded-full bg-pearl" />}
                <span className="relative">
                  {c.label} <span className="tnum text-[13px] opacity-60">{c.n}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {list.length} {list.length === 1 ? "fan" : "fans"}
        </p>
        <motion.ul layout={!reduced} className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p) => (
              <motion.li
                key={p.slug}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                transition={{ ...spring.tilt, opacity: { duration: 0.3 } }}
              >
                <IndexCard slug={p.slug} onOpen={morph} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </LayoutGroup>
    </section>
  );
}

function IndexCard({ slug, onOpen }: { slug: string; onOpen: (href: string) => void }) {
  const p = PRODUCTS.find((x) => x.slug === slug)!;
  const plate = useRef<HTMLDivElement>(null);
  const href = `/products/${p.slug}`;
  return (
    <a
      href={href}
      data-cursor="view"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        if (plate.current) plate.current.style.viewTransitionName = `product-${p.slug}`;
        onOpen(href);
      }}
      className="group block rounded-[var(--radius-card)] outline-offset-4"
    >
      <div ref={plate} className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]">
        <FanPlate family={p.family} finish={p.finishes[0]} className="h-full w-full transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" />
        {p.flagship && <span className="label absolute left-4 top-4 rounded-full bg-copper px-3 py-1.5 text-[11px] text-ink">Flagship</span>}
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="label text-[11px] text-muted">{familyById(p.family).name}</p>
          <h2 className="display mt-2 text-[28px] leading-tight">{p.name}</h2>
          <p className="mt-1.5 text-[15px] text-text/70">{p.tagline}</p>
        </div>
        <ul className="mt-1 flex shrink-0 gap-1.5" aria-label="Finishes">
          {p.finishes.map((id) => (
            <li key={id}>
              <span title={FINISHES[id].name} className="block size-3.5 rounded-full ring-1 ring-text/25" style={{ background: FINISHES[id].body }} />
              <span className="sr-only">{FINISHES[id].name}</span>
            </li>
          ))}
        </ul>
      </div>
    </a>
  );
}
