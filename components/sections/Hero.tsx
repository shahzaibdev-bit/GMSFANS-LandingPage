"use client";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { Action } from "../ui/Actions";
import { useLenis } from "../shell/SmoothScroll";
import SplitText from "../bits/SplitText";
import Antigravity from "../bits/Antigravity";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const lenis = useLenis();
  useEffect(() => {
    const video = film.current!;
    const root = ref.current!;
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    let visible = true;
    function sync() {
      if (!visible || document.hidden || media.matches || document.querySelector("dialog[open]")) {
        video.pause();
        return;
      }
      video.play().catch(() => {});
    }
    const observer = new IntersectionObserver(([s]) => {
      visible = s.isIntersecting;
      sync();
    });
    observer.observe(root);
    sync();
    const menu = document.querySelector("dialog");
    const menuWatch = new MutationObserver(sync);
    if (menu) menuWatch.observe(menu, { attributes: true, attributeFilter: ["open"] });
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      const scope = gsap.context(() => {
        gsap.from(".heroMeta,.heroCopy>.lead,.heroActions,.heroBase", {
          y: 24,
          opacity: 0,
          stagger: 0.12,
          duration: 0.85,
          delay: 0.14,
          ease: "power3.out",
        });
      }, root);
      return () => scope.revert();
    });
    mm.add(
      "(prefers-reduced-motion:no-preference) and (pointer:fine) and (min-width:721px) and (min-height:541px) and (min-aspect-ratio: 1/1)",
      () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.4 } })
          .to(root.querySelector(".studio"), { yPercent: 9, scale: 1.04, ease: "none" }, 0)
          .to(
            root.querySelectorAll(".heroCopy h1, .heroCopy .lead"),
            { yPercent: -14, opacity: 0, ease: "power1.in" },
            0,
          );
      },
    );
    return () => {
      mm.revert();
      observer.disconnect();
      menuWatch.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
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
              <SplitText tag="span" text="CEILING" textAlign="left" trigger="load" duration={1.1} delay={48} />
              <em>
                <SplitText tag="span" text="Fans" textAlign="left" trigger="load" duration={1.35} delay={66} />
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
          <div className="studio">
            <video
              ref={film}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              aria-label="Supreme 1020 in motion with white blades and walnut centre"
              src="/supreme-1020.mp4"
            />
          </div>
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
