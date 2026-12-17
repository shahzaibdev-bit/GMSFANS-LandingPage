"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { Action } from "../ui/Actions";
import { useLenis } from "../shell/SmoothScroll";
import { useOpening } from "../shell/Opening";
import { FanViewer } from "./FanViewer";
import Antigravity from "../bits/Antigravity";

function HeroLetters({ word }: { word: string }) {
  return Array.from(word, (letter, i) => (
    <span className="heroLetter" key={i}>
      <span>{letter}</span>
    </span>
  ));
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const opening = useOpening();
  useLayoutEffect(() => {
    if (opening || scrollY > 0) return;
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
        timeline
          .from(".heroMeta span", { y: 12, opacity: 0, duration: 0.65, stagger: 0.08 }, 0.24)
          .from(
            ".heroCaps .heroLetter",
            {
              yPercent: 108,
              duration: 0.88,
              stagger: 0.043,
              ease: "expo.out",
              clearProps: "transform",
            },
            0.19,
          )
          .from(
            ".heroScript",
            {
              yPercent: 74,
              xPercent: -8,
              opacity: 0,
              duration: 0.96,
              clearProps: "transform,opacity",
            },
            0.36,
          )
          .fromTo(
            ".studioFrame",
            {
              scale: 0.76,
              xPercent: 7,
              yPercent: 9,
              opacity: 0,
              clipPath: "inset(0% 0% 100% 0%)",
            },
            {
              scale: 1,
              xPercent: 0,
              yPercent: 0,
              opacity: 1,
              duration: 1.22,
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "power3.inOut",
              clearProps: "transform,opacity,clipPath",
            },
            0.04,
          )
          .from(
            ".lead, .heroActions > div, .heroBase > *",
            { y: 22, opacity: 0, duration: 0.74, stagger: 0.075, clearProps: "transform,opacity" },
            0.4,
          );
        const settle = () => timeline.progress(1);
        window.addEventListener("scroll", settle, { once: true, passive: true });
        return () => window.removeEventListener("scroll", settle);
      },
      ref,
    );
    return () => mm.revert();
  }, [opening]);
  useEffect(() => {
    const root = ref.current!;
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion:no-preference) and (pointer:fine) and (min-width:721px) and (min-height:541px) and (min-aspect-ratio: 1/1)",
      () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.32 } })
          .to(root.querySelector(".studio"), { yPercent: 7, scale: 1.045, ease: "none" }, 0)
          .to(root.querySelectorAll(".heroCopy"), { yPercent: -14, opacity: 0, ease: "power1.in" }, 0);
      },
    );
    return () => {
      mm.revert();
    };
  }, []);
  function scroll() {
    const next = document.querySelector<HTMLElement>("#story");
    if (next) {
      if (lenis) lenis.scrollTo(next);
      else
        next.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
        });
    }
  }
  return (
    <section className="hero" ref={ref} aria-label="GMS ceiling fans">
      <div className="air" aria-hidden>
        <Antigravity
          count={95}
          maxDevicePixelRatio={1}
          particleShape="sphere"
          colors={["#FAF9F6"]}
          particleSize={0.19}
          opacity={0.36}
          ambient={0.45}
          waveSpeed={0.15}
          pulseSpeed={1}
          fieldStrength={3}
          clickBurst={false}
        />
      </div>
      <div className="wrap heroInner">
        <div className="heroMeta">
          <span>GMS Industries &nbsp; / &nbsp; Manufacturers &amp; suppliers</span>
          <span>Gujranwala, Pakistan &nbsp; &nbsp; — &nbsp; &nbsp; 2027 Collection</span>
        </div>
        <div className="heroStage">
          <div className="heroCopy">
            <h1 aria-label="Ceiling fans">
              <span className="heroCaps" aria-hidden="true">
                <HeroLetters word="CEILING" />
              </span>
              <em aria-hidden="true">
                <span className="heroScript">
                  <HeroLetters word="Fans" />
                </span>
              </em>
            </h1>
            <p className="lead">
              We manufacture and supply fans and home appliances from our factory in Gujranwala, Pakistan.
            </p>
            <div className="heroActions row">
              <Action href="/products">Explore products</Action>
              <Action black href="/contact?role=supply">
                Request a quote
              </Action>
            </div>
          </div>
          <FanViewer />
        </div>
        <div className="heroBase">
          <button className="scrollCue" onClick={scroll}>
            <ArrowDown size={18} />
            Our story
          </button>
          <Link href="/products/supreme-1020">
            Supreme 1020 <ArrowUpRight size={19} />
          </Link>
        </div>
      </div>
    </section>
  );
}
