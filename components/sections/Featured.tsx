"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import { More, Reveal } from "../ui/Actions";
import { Tile } from "../product/ProductIndex";
const selection = [2, 26, 28, 30, 27, 25, 31, 32].map((n) => PRODUCTS[n - 2]);
export function Featured() {
  const track = useRef<HTMLDivElement>(null);
  const [progress, update] = useState(0);
  function slide(sign: number) {
    const rail = track.current!;
    const gap = rail.children[1].getBoundingClientRect().left - rail.children[0].getBoundingClientRect().left;
    const end = rail.scrollWidth - rail.clientWidth;
    rail.scrollTo({
      left:
        sign > 0 && rail.scrollLeft >= end - 2
          ? 0
          : sign < 0 && rail.scrollLeft < 2
            ? end
            : rail.scrollLeft + sign * gap,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <section className="range pad" id="range">
      <div className="wrap">
        <p className="eyebrow">The 2027 collection</p>
        <div className="sectionTitle">
          <h2>
            Explore <em>the range.</em>
          </h2>
          <More href="/products">All {PRODUCTS.length} products</More>
        </div>
      </div>
      <Reveal>
        <div
          className="rail"
          ref={track}
          onScroll={(e) => {
            const el = e.currentTarget;
            update(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth));
          }}
        >
          {selection.map((p) => (
            <Tile p={p} key={p.slug} />
          ))}
        </div>
      </Reveal>
      <div className="wrap railControls">
        <div className="track">
          <i style={{ transform: "translateX(" + progress * 300 + "%)" }} />
        </div>
        <button className="circle" aria-label="Previous product" onClick={() => slide(-1)}>
          <ArrowLeft />
        </button>
        <button className="circle" aria-label="Next product" onClick={() => slide(1)}>
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
