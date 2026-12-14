"use client";

import { useEffect, useRef, useState } from "react";
import { CITIES, type City } from "@/lib/site";
import { PAKISTAN_OUTLINE, arcPath } from "./pakistan";

const HQ = CITIES.find((c) => c.hq)!;

/**
 * Pakistan line map. The outline draws itself on enter, then airflow arcs leave Gujrat for each
 * dealer city (staggered); dashes keep flowing along them like moving air. Cities are real
 * buttons positioned over the SVG, so the map is keyboard- and screen-reader-usable.
 */
export function DealerMap({
  selected,
  onSelect,
  className = "",
}: {
  selected: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const others = CITIES.filter((c) => !c.hq);

  return (
    <div ref={root} data-drawn={drawn ? "1" : "0"} className={`dealer-map relative aspect-square ${className}`}>
      <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <path
          d={PAKISTAN_OUTLINE}
          pathLength={1}
          className="map-outline"
          fill="color-mix(in oklab, var(--color-graphite) 55%, transparent)"
          stroke="var(--color-mist)"
          strokeOpacity={0.5}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
        {others.map((c, i) => {
          const d = arcPath(HQ.x, HQ.y, c.x, c.y, i % 2 ? 0.22 : -0.22);
          const on = selected === c.id;
          return (
            <g key={c.id} style={{ ["--i" as string]: i }}>
              <path d={d} pathLength={1} className="map-arc" fill="none" stroke="var(--color-copper)" strokeOpacity={on ? 0.9 : 0.35} strokeWidth={on ? 2 : 1.25} vectorEffect="non-scaling-stroke" />
              <path d={d} className="map-flow" fill="none" stroke="var(--color-copper-light)" strokeOpacity={on ? 0.9 : 0.4} strokeWidth={on ? 2 : 1.25} vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      </svg>

      <ul className="absolute inset-0" aria-label="Dealer cities">
        {CITIES.map((c) => (
          <li key={c.id} className="absolute" style={{ left: `${c.x / 10}%`, top: `${c.y / 10}%` }}>
            <CityButton city={c} on={selected === c.id} onSelect={onSelect} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function CityButton({ city, on, onSelect }: { city: City; on: boolean; onSelect: (id: string) => void }) {
  const left = ["karachi", "hyderabad", "sukkur", "faisalabad"].includes(city.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onSelect(city.id)}
      onPointerEnter={(e) => e.pointerType === "mouse" && onSelect(city.id)}
      className="group absolute -translate-x-1/2 -translate-y-1/2 p-3"
    >
      <span className="relative block size-3">
        {city.hq && <span className="map-pulse absolute inset-0 rounded-full bg-copper" />}
        <span
          className={`absolute inset-0 rounded-full border-2 transition-[transform,background-color] duration-300 ease-[var(--ease-expo)] ${
            city.hq ? "border-copper bg-copper" : on ? "scale-125 border-copper-light bg-copper-light" : "border-copper-light bg-ink group-hover:scale-125"
          }`}
        />
      </span>
      <span
        className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[2px] bg-ink/85 px-1 text-[13px] leading-5 transition-colors duration-200 ${left ? "right-full mr-0.5 text-right" : "left-full ml-0.5"} ${
          on || city.hq ? "text-text" : "text-muted group-hover:text-text"
        }`}
      >
        {city.name}
        {city.hq && <span className="label ml-2 text-[10px] text-copper-light">HQ</span>}
      </span>
    </button>
  );
}

