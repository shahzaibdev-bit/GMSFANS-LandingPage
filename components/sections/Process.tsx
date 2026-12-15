"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { PRODUCTS, FAMILIES } from "@/lib/products";
import { Reveal, Action, More } from "../ui/Actions";
import LogoLoop from "../bits/LogoLoop";
import BlurText from "../bits/BlurText";
import ScrollExpand from "../bits/ScrollExpand";
import ScrollReveal from "../bits/ScrollReveal";
import CountUp from "../bits/CountUp";
import CircularText from "../bits/CircularText";
const logos = FAMILIES.map((f) => ({
  node: (
    <span className="signature">
      {f.name}
      <i />
    </span>
  ),
  title: f.name,
  href: "/products?family=" + f.id,
}));
export function BrandStrip() {
  return (
    <div className="ticker">
      <LogoLoop
        logos={logos}
        ariaLabel="Product categories"
        speed={54}
        gap={30}
        logoHeight={64}
        intro={false}
        pauseOnHover
      />
    </div>
  );
}
export function Story({ expanded = false }: { expanded?: boolean }) {
  const H = expanded ? "h1" : "h2";
  return (
    <section className="wrap pad split story" id="story">
      <div className="still">
        <Image
          src={expanded ? "/images/winding.webp" : "/images/gm-detail.webp"}
          unoptimized
          alt={
            expanded
              ? "Hands fitting insulated wire into a fan motor"
              : "Sculpted gold brackets on the black GM 1010 ceiling fan"
          }
          fill
          priority={expanded}
        />
        <Link className="seal" href="/process">
          <span className="sr-only">GMS Industries • Gujranwala • Explore manufacturing</span>
          <div aria-hidden="true">
            <CircularText
              text="GMS INDUSTRIES • GUJRANWALA • "
              size={112}
              fontSize={11}
              fontWeight={700}
              spinDuration={24}
              onHover="speedUp"
            >
              <ArrowUpRight size={28} />
            </CircularText>
          </div>
        </Link>
      </div>
      <div className="copy">
        <p className="eyebrow">{expanded ? "G.M.S Industries" : "Our company"}</p>
        <H>
          Made in <br />
          <em>Gujranwala.</em>
        </H>
        <p>
          On G.T. Road, near Punjab University, our team at GMS Industries makes fans for bedrooms, busy workshops
          and shop floors. We wind the motors, fit the blades and check the assembled fans before packing.
        </p>
        <p>
          We also supply washing machines, dryers and a madhani. Customers can contact the factory directly for a
          single model or a mixed order.
        </p>
        {expanded ? <Action href="/contact">Talk to us</Action> : <Action href="/about">Our story</Action>}
      </div>
    </section>
  );
}
const stages = [
  [
    "Motor winding",
    "We wind insulated copper wire into the stator slots. A thin enamel coating separates neighbouring turns so the coils can sit close together.",
    "/images/motor.webp",
  ],
  [
    "Assembly",
    "We fit the rotor, housing and blade mounts together. The CM series uses four blades, while the SP series uses three. Each design calls for its own set of parts.",
    "/catalog/cm-1015.webp",
  ],
  [
    "Blade balancing",
    "Once the blades are in place, we check how the assembly turns. Uneven movement at the tips is easier to spot when the whole fan is running.",
    "/catalog/prince-g-1019.webp",
  ],
  [
    "Inspection",
    "Our team checks the casing, fittings and finish on the assembled fan and looks for visible wobble before the batch goes forward for packing.",
    "/catalog/gm-ivory.webp",
  ],
  [
    "Packing & supply",
    "We match the model and finish to the order before preparing it for dispatch from Gujranwala. For a mixed order, give us the quantity for each model.",
    "/catalog/pedestal.webp",
  ],
];
export function Making({ expanded = false }: { expanded?: boolean }) {
  const [active, pick] = useState(0);
  const H = expanded ? "h1" : "h2";
  return (
    <section className="wrap pad making">
      <p className="eyebrow">Manufacturing &amp; quality</p>
      <div className="sectionTitle">
        <H>
          How we <em>build a fan.</em>
        </H>
        {!expanded && <More href="/process">Our process</More>}
      </div>
      <div className="split">
        <div>
          {stages.map(([title, body], i) => (
            <div key={title} className="stage">
              <button
                aria-controls={"step" + i}
                aria-expanded={active === i}
                onClick={() => pick(i === active ? -1 : i)}
              >
                <small>0{i + 1}</small>
                <BlurText text={title} className="stepTitle" delay={47} distance={10} />
                <Plus />
              </button>
              <div className="fold" aria-hidden={active !== i} id={"step" + i}>
                <div>
                  <p>{body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="stageImage">
          <Image
            unoptimized
            key={active}
            src={stages[Math.max(active, 0)][2]}
            fill
            alt={active <= 0 ? "Motor windings" : stages[active][0] + " product example"}
            className={active <= 0 ? "workshopPhoto" : "cutout"}
          />
        </div>
      </div>
    </section>
  );
}
export function Workshop() {
  return (
    <section className="workshop">
      <ScrollExpand
        src="/images/winding.webp"
        alt="Motor winding at the workbench"
        useWindowScroll
        startWidth={85}
        startHeight={75}
        startRadius={0}
        scrollDistance={0.6}
        holdDistance={0.1}
        mediaZoom={1.14}
        overlayScrim={1}
      >
        <div className="wrap">
          <p className="eyebrow">Inside the motor</p>
          <h2>
            Wound <em>by hand.</em>
          </h2>
          <p>
            In a brushless DC motor, the controller switches current between the coils. The magnetic field turns
            the rotor and the blades attached to it.
          </p>
        </div>
      </ScrollExpand>
    </section>
  );
}
export function RecordStrip() {
  return (
    <section className="wrap stats">
      <ScrollReveal
        enableBlur={false}
        baseRotation={0}
        baseOpacity={0.41}
        wordAnimationEnd="bottom 74%"
        highlightColor="#CB162B"
      >
        From a single ceiling fan to a mixed shipment, you can discuss the full order with our team in Gujranwala.
      </ScrollReveal>
      <div className="figures">
        {[
          [PRODUCTS.length, "Catalogue entries"],
          [PRODUCTS.filter((p) => p.family === "ceiling").length, "Ceiling fan designs"],
          [FAMILIES.length, "Product categories"],
        ].map(([num, label]) => (
          <Reveal key={label}>
            <strong>
              <CountUp from={0} decimals={0} to={Number(num)} duration={1.45} />
            </strong>
            <span>{label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
