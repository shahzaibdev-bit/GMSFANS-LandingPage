"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { PRODUCTS, imageFor, specList } from "@/lib/products";
import ScrollFloat from "../bits/ScrollFloat";
import { More } from "../ui/Actions";
const tasks = [
  [
    "Living room",
    "For air across the whole room, start with the ceiling. The Supreme 1020 pairs three white blades with a walnut centre. Check the sweep against the size of your room.",
    13,
  ],
  [
    "Shop floor",
    "Where floor space is tight, a Mega Bracket Fan directs air from the wall and leaves the walkway clear.",
    27,
  ],
  [
    "Kitchen",
    "An exhaust fan moves warm air outside. Measure the opening first. Our plastic model comes in 8, 10 and 12 inches.",
    28,
  ],
  [
    "Laundry",
    "For separate washing and drying, pair the GM-1600 washer with the GM-1610 dryer. Confirm the footprint of both machines before planning the space.",
    30,
  ],
] as const;
export function Guide() {
  const [idx, pick] = useState(0);
  const p = PRODUCTS[tasks[idx][2] - 2];
  return (
    <section className="guide">
      <div className="wrap pad split">
        <Link className="guidePhoto productLink" aria-label={"View " + p.name} href={"/products/" + p.slug}>
          <Image key={p.slug} alt={p.name} fill unoptimized src={imageFor(p)} />
        </Link>
        <div className="copy">
          <p className="eyebrow">Choosing your product</p>
          <h2>
            Room <em>by room.</em>
          </h2>
          <div className="tabs">
            {tasks.map(([name], i) => (
              <button key={name} aria-pressed={idx === i} onClick={() => pick(i)}>
                {name}
              </button>
            ))}
          </div>
          <p key={idx} aria-live="polite">
            {tasks[idx][1]}
          </p>
          <More href={"/products/" + p.slug}>View {p.name}</More>
        </div>
      </div>
    </section>
  );
}
function Choice({ initial, label }: { initial: number; label: string }) {
  const [index, set] = useState(initial);
  const p = PRODUCTS[index];
  return (
    <article className="choice">
      <label>
        {label}
        <span className="choiceName" aria-hidden="true">
          {p.name}
          <ChevronDown size={16} />
        </span>
        <select value={index} onChange={(e) => set(Number(e.target.value))}>
          {PRODUCTS.map((item, i) => (
            <option key={item.slug} value={i}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <Link href={"/products/" + p.slug} className="plate productLink" aria-label={"View " + p.name}>
        <Image unoptimized key={p.slug} fill alt={p.name} src={imageFor(p)} />
        <span className="circle">
          <ArrowUpRight />
        </span>
      </Link>
      <dl>
        {specList(p)
          .slice(0, 2)
          .concat([
            ["Blades", p.blades ? String(p.blades) : "—"],
            ["Catalogue", "p. " + p.page],
          ])
          .map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      <More href={"/products/" + p.slug}>View model</More>
    </article>
  );
}
export function Compare() {
  return (
    <section className="wrap pad comparison">
      <div className="copy">
        <p className="eyebrow">Side by side</p>
        <ScrollFloat
          scrollStart="top 96%"
          scrollEnd="bottom 82%"
          smoothing={0.25}
          distance={35}
          stretch={1.25}
          stagger={0.04}
        >
          Compare.
        </ScrollFloat>
        <p>Choose two catalogue entries to compare their finish, design and category.</p>
        <More href="/products">All products</More>
      </div>
      <Choice label="First model" initial={0} />
      <Choice label="Second model" initial={11} />
    </section>
  );
}
