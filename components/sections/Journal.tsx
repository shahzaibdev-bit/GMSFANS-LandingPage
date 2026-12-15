"use client";
import { useRef, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import FlexCarousel from "../bits/FlexCarousel";
import Strands from "../bits/Strands";
import ParticleText from "../bits/ParticleText";
const details = [
  ["gm-detail", "GM 1010 · Sculpted brackets"],
  ["winding", "Hand winding"],
  ["motor", "Inside the motor"],
  ["supreme-detail", "Supreme 1020 · Walnut finish"],
].map(([src, title]) => ({ src: "/images/" + src + ".webp", title, alt: title }));
export function Gallery() {
  const ref = useRef<HTMLDivElement>(null);
  const [webgl, set] = useState(false);
  useEffect(() => {
    if (matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (gl) set(true);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }, []);
  function move(next: boolean) {
    const el = ref.current?.querySelector(".flex-carousel");
    if (el) el.dispatchEvent(new KeyboardEvent("keydown", { key: next ? "ArrowRight" : "ArrowLeft" }));
    else if (ref.current) {
      const [first, second] = ref.current.children;
      const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
      ref.current.scrollBy({
        left: next ? step : -step,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  }
  return (
    <section className="gallery pad">
      <div className="wrap sectionTitle">
        <h2>
          A closer <em>look.</em>
        </h2>
        <div className="row">
          <button aria-label="Previous photograph" className="circle" onClick={() => move(false)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next photograph" className="circle" onClick={() => move(true)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        ref={ref}
        role="region"
        aria-label="Factory and product photographs"
        tabIndex={webgl ? undefined : 0}
        className={"galleryStage " + (webgl ? "" : "flatGallery")}
      >
        {webgl ? (
          <FlexCarousel
            items={details}
            preset="arch"
            bend={0.09}
            gap={20}
            radius={12}
            cardHeight={0.68}
            dispersion={0}
            captureWheel={false}
          />
        ) : (
          details.map((p) => <Image key={p.src} unoptimized width={300} height={300} src={p.src} alt={p.alt} />)
        )}
      </div>
    </section>
  );
}
export function MotorStudy() {
  return (
    <section className="dark motorStudy">
      <div className="copperThreads" aria-hidden>
        <Strands
          colors={["#CB162B", "#FAF9F6", "#19181A"]}
          glass={false}
          count={5}
          opacity={0.58}
          thickness={0.65}
          speed={0.5}
          maxDevicePixelRatio={1}
        />
      </div>
      <div className="wrap">
        <p className="eyebrow">Ceiling fan range</p>
        <ParticleText
          text="30 W"
          fontSize="clamp(72px, 13vw, 240px)"
          fontWeight={640}
          color="#FAF9F6"
          particleSize={2.3}
          density={3}
          highlightColor="#CB162B"
          repelRadius={62}
          intro="gather"
          gatherDuration={1200}
        />
        <p>
          The 2027 ceiling fan range uses brushless DC motors and remote controls. The catalogue lists 30 watts for
          these models.
        </p>
      </div>
    </section>
  );
}
