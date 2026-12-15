"use client";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { links } from "../shell/Nav";
import { COMPANY } from "@/lib/site";
import { useLenis } from "../shell/SmoothScroll";
import TechText from "../bits/TechText";
import Magnet from "../bits/Magnet";
import { Logo } from "../ui/Logo";
import { Action } from "../ui/Actions";
export function Footer() {
  const lenis = useLenis();
  return (
    <footer className="dark">
      <div className="wrap footerTop">
        <div>
          <Logo />
          <h2>
            Talk to the <em>factory.</em>
          </h2>
          <Action href="/contact">Contact GMS</Action>
        </div>
        <nav aria-label="Footer">
          <small>Explore</small>
          {links.map(([href, name]) => (
            <Link key={href} href={href}>
              {name}
            </Link>
          ))}
        </nav>
        <address>
          <small>Visit &amp; call</small>
          {COMPANY.legal}
          <br />
          {COMPANY.address[0]}
          <br />
          {COMPANY.address[1]}
          <br />
          <br />
          <a href={COMPANY.mobileLink}>{COMPANY.mobile}</a>
          <br />
          <a href={COMPANY.phoneLink}>{COMPANY.phone}</a>
        </address>
      </div>
      <div
        className="footerInk"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--px", e.clientX - box.left + "px");
          e.currentTarget.style.setProperty("--py", e.clientY - box.top + "px");
        }}
      >
        <TechText
          text="GMS FANS"
          fontSize={540}
          fontFamily="Anton"
          fontWeight={400}
          color="#FAF9F6"
          accentColor="#CB162B"
          reach={265}
          softness={0.76}
          labels={false}
          draggable={false}
          selection={false}
          letterSpacing={-0.015}
          sweep={false}
          specks={10}
        />
      </div>
      <div className="wrap legal">
        <span>
          © {new Date().getFullYear()} {COMPANY.legal}
        </span>
        <Magnet padding={24} magnetStrength={5} maxOffset={8}>
          <button
            aria-label="Back to top"
            className="row"
            onClick={() =>
              lenis
                ? lenis.scrollTo(0)
                : window.scrollTo({
                    top: 0,
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                  })
            }
          >
            Back to top <ArrowUp size={18} />
          </button>
        </Magnet>
      </div>
    </footer>
  );
}
