"use client";

import { useEffect, useRef, useState } from "react";
import { featuredProducts, familyById, FINISHES, type Product } from "@/lib/products";
import { useReducedMotion } from "@/lib/hooks";
import { usePageTransition } from "@/components/shell/PageTransition";
import { FanPlate } from "@/components/ui/FanPlate";
import { RevealLines } from "@/components/ui/Reveal";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";

/**
 * 5 · Featured fans. A drag carousel with momentum (inertial flick, rubber-banded edges),
 * cards that tilt toward the pointer and lift on hover, skeleton plates while mounting, and a
 * shared-element morph into /products/[slug] (the plate carries a view-transition-name).
 * Keyboard: the track is a scrollable list; arrows step a card; every card is a real link.
 */
export function Featured() {
  const items = featuredProducts();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const { morph } = usePageTransition();

  // physics state lives outside React
  const s = useRef({ x: 0, v: 0, target: 0, dragging: false, startX: 0, startPos: 0, lastX: 0, lastT: 0, moved: 0, min: 0, raf: 0 });

  useEffect(() => {
    // skeletons hold the space for one beat, then the plates fade in (no layout shift)
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const vp = viewport.current;
    const tr = track.current;
    if (!vp || !tr) return;
    const st = s.current;

    const measure = () => {
      st.min = Math.min(0, vp.clientWidth - tr.scrollWidth);
      st.x = Math.max(st.min, Math.min(0, st.x));
      apply();
    };
    const apply = () => {
      tr.style.transform = `translate3d(${st.x}px,0,0)`;
      const p = st.min === 0 ? 0 : st.x / st.min;
      if (progressBar.current) progressBar.current.style.transform = `scaleX(${0.12 + Math.max(0, Math.min(1, p)) * 0.88})`;
    };
    const loop = () => {
      if (!st.dragging) {
        // momentum with friction, then spring back inside the bounds (rubber band)
        st.x += st.v;
        st.v *= 0.92;
        if (st.x > 0) {
          st.v *= 0.5;
          st.x += (0 - st.x) * 0.18;
        } else if (st.x < st.min) {
          st.v *= 0.5;
          st.x += (st.min - st.x) * 0.18;
        }
        apply();
        if (Math.abs(st.v) < 0.05 && st.x <= 0.5 && st.x >= st.min - 0.5) {
          st.raf = 0;
          return;
        }
      }
      st.raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!st.raf) st.raf = requestAnimationFrame(loop);
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      st.dragging = true;
      st.startX = e.clientX;
      st.startPos = st.x;
      st.lastX = e.clientX;
      st.lastT = performance.now();
      st.v = 0;
      st.moved = 0;
      vp.dataset.dragging = "1";
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!st.dragging) return;
      const dx = e.clientX - st.startX;
      st.moved = Math.max(st.moved, Math.abs(dx));
      if (st.moved > 6) vp.setPointerCapture?.(e.pointerId);
      let nx = st.startPos + dx;
      // rubber-band: resistance past the edges
      if (nx > 0) nx = nx * 0.35;
      else if (nx < st.min) nx = st.min + (nx - st.min) * 0.35;
      st.x = nx;
      const now = performance.now();
      const dt = Math.max(1, now - st.lastT);
      st.v = ((e.clientX - st.lastX) / dt) * 16;
      st.lastX = e.clientX;
      st.lastT = now;
      apply();
    };
    const up = () => {
      if (!st.dragging) return;
      st.dragging = false;
      delete vp.dataset.dragging;
      kick();
    };
    // a drag must never fire the card link underneath
    const click = (e: MouseEvent) => {
      if (st.moved > 6) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical wheel scrolls the page
      e.preventDefault();
      st.v -= e.deltaX * 0.06;
      kick();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    ro.observe(tr);
    vp.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    vp.addEventListener("click", click, true);
    vp.addEventListener("wheel", wheel, { passive: false });
    return () => {
      ro.disconnect();
      cancelAnimationFrame(st.raf);
      vp.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      vp.removeEventListener("click", click, true);
      vp.removeEventListener("wheel", wheel);
    };
  }, []);

  /** Bring a focused card fully into view (keyboard users). */
  const focusCard = (el: HTMLElement) => {
    const vp = viewport.current;
    if (!vp) return;
    const st = s.current;
    const r = el.getBoundingClientRect();
    const v = vp.getBoundingClientRect();
    const pad = 24;
    if (r.left < v.left + pad) st.x += v.left + pad - r.left;
    else if (r.right > v.right - pad) st.x -= r.right - (v.right - pad);
    st.x = Math.max(st.min, Math.min(0, st.x));
    if (track.current) {
      track.current.style.transition = reduced ? "none" : "transform 0.5s var(--ease-expo)";
      track.current.style.transform = `translate3d(${st.x}px,0,0)`;
      setTimeout(() => track.current && (track.current.style.transition = ""), 520);
    }
  };

  const step = (dir: 1 | -1) => {
    const st = s.current;
    const card = track.current?.querySelector("li");
    const w = card ? card.getBoundingClientRect().width + 24 : 400;
    st.v = 0;
    st.x = Math.max(st.min, Math.min(0, st.x - dir * w));
    if (track.current) {
      track.current.style.transition = reduced ? "none" : "transform 0.7s var(--ease-expo)";
      track.current.style.transform = `translate3d(${st.x}px,0,0)`;
      setTimeout(() => track.current && (track.current.style.transition = ""), 720);
    }
    if (progressBar.current) {
      const p = st.min === 0 ? 0 : st.x / st.min;
      progressBar.current.style.transform = `scaleX(${0.12 + p * 0.88})`;
    }
  };

  return (
    <section data-theme="ink" aria-labelledby="featured-title" className="relative py-[var(--space-section)]">
      <div className="grid-12 page-x items-end gap-y-8">
        <div className="col-span-12 md:col-span-8">
          <p className="label mb-5 text-copper-light">Featured fans</p>
          <RevealLines as="h2" lines={["Made for long", "Pakistani summers."]} className="display text-[clamp(44px,7vw,112px)]" />
          <span id="featured-title" className="sr-only">
            Featured fans
          </span>
        </div>
        <div className="col-span-12 flex items-center gap-3 md:col-span-4 md:justify-end">
          <button
            type="button"
            aria-label="Previous fans"
            onClick={() => step(-1)}
            className="grid size-12 place-items-center rounded-full border border-text/20 transition-colors duration-200 hover:border-copper hover:text-copper-light"
          >
            <Arrow className="rotate-180" />
          </button>
          <button
            type="button"
            aria-label="Next fans"
            onClick={() => step(1)}
            className="grid size-12 place-items-center rounded-full border border-text/20 transition-colors duration-200 hover:border-copper hover:text-copper-light"
          >
            <Arrow />
          </button>
        </div>
      </div>

      <div
        ref={viewport}
        data-cursor="drag"
        className="mt-14 cursor-grab touch-pan-y select-none overflow-hidden page-x data-[dragging]:cursor-grabbing"
      >
        <ul ref={track} className="flex w-max gap-6 will-change-transform" aria-label="Featured fans, drag or use arrow buttons">
          {items.map((p, i) => (
            <li key={p.slug} className="w-[min(78vw,380px)] shrink-0">
              <Card product={p} index={i} ready={ready} reduced={reduced} onFocus={focusCard} onOpen={(href) => morph(href)} />
            </li>
          ))}
        </ul>
      </div>

      <div className="grid-12 page-x mt-10 items-center">
        <div className="col-span-8 h-[2px] bg-text/10 md:col-span-6" aria-hidden>
          <div ref={progressBar} className="h-full origin-left bg-copper will-change-transform" style={{ transform: "scaleX(0.12)" }} />
        </div>
        <div className="col-span-4 flex justify-end md:col-span-6">
          <MagneticButton href="/products" variant="ink-outline">
            All fans <Arrow />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

function Card({
  product,
  index,
  ready,
  reduced,
  onFocus,
  onOpen,
}: {
  product: Product;
  index: number;
  ready: boolean;
  reduced: boolean;
  onFocus: (el: HTMLElement) => void;
  onOpen: (href: string) => void;
}) {
  const card = useRef<HTMLAnchorElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const fam = familyById(product.family);
  const finish = product.finishes[0];
  const href = `/products/${product.slug}`;

  // tilt toward the pointer (≤6°), eased back on leave; transform only
  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse" || !plate.current || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    plate.current.style.transition = "transform 0.25s var(--ease-quint)";
    plate.current.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) scale(1.02)`;
  };
  const onLeave = () => {
    if (!plate.current) return;
    plate.current.style.transition = "transform 0.7s var(--ease-expo)";
    plate.current.style.transform = "";
  };

  return (
    <a
      ref={card}
      href={href}
      draggable={false}
      data-cursor="view"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onFocus={(e) => onFocus(e.currentTarget)}
      onClick={(e) => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        // name the plate only for the clicked card, so exactly one element morphs
        if (plate.current) plate.current.style.viewTransitionName = `product-${product.slug}`;
        onOpen(href);
      }}
      className="group block rounded-[var(--radius-card)] outline-offset-4"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]">
        <div className={`skeleton absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`} />
        <div
          ref={plate}
          className={`absolute inset-0 transition-opacity duration-700 will-change-transform ${ready ? "opacity-100" : "opacity-0"}`}
          style={{ transitionDelay: ready ? `${index * 60}ms` : "0ms" }}
        >
          <FanPlate family={product.family} finish={finish} className="h-full w-full transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" />
        </div>
        {product.flagship && (
          <span className="label absolute left-4 top-4 rounded-full bg-copper px-3 py-1.5 text-[11px] text-ink">Flagship</span>
        )}
        <span className="tnum label absolute right-4 top-4 text-[11px] text-muted">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="label text-[11px] text-muted">{fam.name}</p>
          <h3 className="display mt-2 text-[clamp(24px,2.2vw,32px)] leading-tight">{product.name}</h3>
          <p className="mt-1.5 text-[15px] text-text/70">{product.tagline}</p>
        </div>
        <ul className="mt-1 flex shrink-0 gap-1.5" aria-label="Finishes">
          {product.finishes.map((id) => (
            <li key={id}>
              <span
                title={FINISHES[id].name}
                className="block size-3.5 rounded-full ring-1 ring-text/25"
                style={{ background: FINISHES[id].body }}
              />
              <span className="sr-only">{FINISHES[id].name}</span>
            </li>
          ))}
        </ul>
      </div>
      <span className="mt-4 inline-flex items-center gap-2 text-[15px] text-copper-light">
        <span className="relative">
          View fan
          <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-copper-light transition-transform duration-300 ease-[var(--ease-expo)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
        </span>
        <Arrow className="transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-1" />
      </span>
    </a>
  );
}
