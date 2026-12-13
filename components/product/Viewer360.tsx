"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { FINISHES, familyById, type FinishId, type Product } from "@/lib/products";
import { useInView, useIsMobile, useIsTouch, useReducedMotion } from "@/lib/hooks";
import { FanPlate } from "@/components/ui/FanPlate";
import type { ViewerInput } from "@/components/three/ProductViewer";

const ProductCanvas = dynamic(() => import("@/components/three/ProductViewer").then((m) => m.ProductCanvas), { ssr: false });

/**
 * Product hero frame. Ceiling-type fans get the 3D 360° viewer (drag with momentum, arrow keys,
 * idle auto-turn); other families show their studio plate until a model exists. The plate is
 * always rendered underneath, so the shared-element morph lands on something immediately.
 */
export function Viewer360({ product, finish }: { product: Product; finish: FinishId }) {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<ViewerInput>({ target: 0, dragging: false, lastInteract: 0 });
  const drag = useRef({ x: 0, t: 0 });
  const inView = useInView(root, "0px");
  const mobile = useIsMobile();
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  const fam = familyById(product.family);
  const has3D = fam.model === "ceiling" && !reduced;
  const f = FINISHES[finish];

  const onDown = (e: React.PointerEvent) => {
    if (!has3D) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    input.current.dragging = true;
    drag.current = { x: e.clientX, t: performance.now() };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!input.current.dragging) return;
    const dx = e.clientX - drag.current.x;
    drag.current.x = e.clientX;
    input.current.target += dx * 0.012;
    input.current.lastInteract = performance.now();
  };
  const onUp = () => {
    input.current.dragging = false;
    input.current.lastInteract = performance.now();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!has3D || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    input.current.target += (e.key === "ArrowRight" ? 1 : -1) * (Math.PI / 8);
    input.current.lastInteract = performance.now();
  };

  return (
    <div
      ref={root}
      className="relative aspect-[4/5] touch-pan-y select-none overflow-hidden rounded-[var(--radius-card)] lg:aspect-square"
      style={{ viewTransitionName: `product-${product.slug}` }}
      data-cursor={has3D ? "drag" : undefined}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
      tabIndex={has3D ? 0 : undefined}
      role={has3D ? "img" : undefined}
      aria-roledescription={has3D ? "360 degree viewer" : undefined}
      aria-label={has3D ? `${product.name} in ${f.name}. Drag or use the arrow keys to turn it.` : undefined}
    >
      <FanPlate family={product.family} finish={finish} className="absolute inset-0 h-full w-full" title={has3D ? undefined : `${product.name} in ${f.name}`} />
      {has3D && (
        <>
          {/* the 3D stage covers the plate once the canvas is ready */}
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_38%,#1B2028,#0E1116)]" />
          <ProductCanvas input={input} body={f.body} blade={f.blade} blades={fam.blades} active={inView} mobile={touch || mobile} />
          <p className="label pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap text-[11px] text-muted">
            <svg width="22" height="10" viewBox="0 0 22 10" aria-hidden>
              <path d="M1 5h20M5 1 1 5l4 4M17 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            Drag to turn 360°
          </p>
        </>
      )}
    </div>
  );
}
