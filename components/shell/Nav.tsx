"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { COMPANY } from "@/lib/site";
import { Logo } from "../ui/Logo";
import { useLenis } from "./SmoothScroll";
import Magnet from "../bits/Magnet";
import SpotlightCard from "../bits/SpotlightCard";
import GradualBlur from "../bits/GradualBlur";
import FoldText from "../bits/FoldText";

export const links = [
  ["/", "Home", "gm-1010"],
  ["/products", "Products", "gm-ivory"],
  ["/about", "Our company", "pedestal"],
  ["/process", "Manufacturing", "smile-1016"],
  ["/contact", "Contact", "gm-1600"],
];
export function Nav() {
  const path = usePathname();
  const lenis = useLenis();
  const dialog = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [opened, setOpen] = useState(false);
  const anim = useRef<gsap.core.Timeline | null>(null);
  function open() {
    const el = dialog.current!;
    anim.current?.kill();
    setActive(
      Math.max(
        0,
        links.findIndex(([url]) => path === url || path.startsWith(url + "/")),
      ),
    );
    setOpen(true);
    el.style.clipPath = "none";
    el.showModal();
    lenis?.stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    anim.current = gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.68 })
      .fromTo(
        el.querySelectorAll(".menuLine"),
        { opacity: 0, yPercent: 60 },
        { opacity: 1, yPercent: 0, stagger: 0.052, duration: 0.65 },
        0.16,
      )
      .fromTo(
        el.querySelector(".menuArt"),
        { opacity: 0, scale: 1.08 },
        { opacity: 1, scale: 1, duration: 1.05 },
        0.2,
      );
  }
  function close(now = false) {
    const el = dialog.current!;
    if (!el.open) return;
    anim.current?.kill();
    const finish = () => {
      el.close();
      el.style.clipPath = "none";
      lenis?.start();
      setOpen(false);
    };
    if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    anim.current = gsap
      .timeline({ onComplete: finish })
      .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.45, ease: "power3.inOut" });
  }
  useEffect(() => {
    const el = header.current!;
    const onScroll = () => el.classList.toggle("floating", scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const flyout = dialog.current!;
    if (flyout.open) {
      anim.current?.kill();
      flyout.close();
      lenis?.start();
      setOpen(false);
    }
    return () => window.removeEventListener("scroll", onScroll);
  }, [path, lenis]);
  return (
    <>
      <header className={"mast " + (path === "/" ? "overlay" : "")} ref={header} aria-label="GMS Fans">
        <div className="wrap mastInner">
          <Magnet padding={18} maxOffset={6} magnetStrength={8}>
            <button
              className="hamburger"
              onClick={open}
              aria-expanded={opened}
              aria-controls="menuPanel"
              aria-label="Open menu"
            >
              <span className="bars">
                <i />
                <i />
                <i />
              </span>
              <span>Menu</span>
            </button>
          </Magnet>
          <Logo />
          <nav aria-label="Quick links">
            {links.slice(1).map(([url, name]) => (
              <Link key={url} href={url} aria-current={path === url ? "page" : undefined}>
                {name}
              </Link>
            ))}
          </nav>
          <SpotlightCard className="locate" spotlightColor="#CB162B" intensity={0.85} proximity={0}>
            <Link href="/contact?role=supply" className="cursor-target">
              Get a quote <ArrowUpRight size={17} />
            </Link>
          </SpotlightCard>
        </div>
      </header>
      <dialog
        id="menuPanel"
        aria-label="Main menu"
        ref={dialog}
        className="menuPanel"
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <div className="wrap menuShell">
          <div className="mastInner">
            <button className="hamburger" aria-label="Close menu" onClick={() => close()}>
              <X strokeWidth={1.35} size={30} />
              Close
            </button>
            <div onClick={() => close(true)}>
              <Logo />
            </div>
          </div>
          <div className="menuContent">
            <nav aria-label="Main">
              {links.map(([url, title], i) => (
                <Link
                  className="menuLine"
                  onFocus={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey) return;
                    close(url !== path);
                  }}
                  href={url}
                  key={url}
                  aria-current={path === url ? "page" : undefined}
                >
                  <small>0{i + 1}</small>
                  <span>{title}</span>
                  <ArrowUpRight strokeWidth={1.2} />
                </Link>
              ))}
            </nav>
            <div className="menuArt" aria-hidden>
              {opened && (
                <>
                  {links.map(([, title, src], i) => (
                    <Image
                      key={title}
                      fill
                      unoptimized
                      alt=""
                      src={"/catalog/" + src + ".webp"}
                      className={i === active ? "shown" : ""}
                    />
                  ))}
                  <GradualBlur height="28%" strength={1.4} zIndex={1} layers={3} />
                  <div className="menuCaption">
                    <FoldText
                      key={active}
                      text={links[active][1]}
                      fontSize={32}
                      fontWeight={500}
                      stagger={0.024}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="menuFoot">
            <div>
              Gujranwala, Pakistan &nbsp; / &nbsp; <a href={COMPANY.mobileLink}>{COMPANY.mobile}</a>
            </div>
            <em>Fans &amp; Home Appliances</em>
          </div>
        </div>
      </dialog>
    </>
  );
}
