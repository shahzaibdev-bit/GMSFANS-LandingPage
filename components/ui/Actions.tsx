"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Magnet from "../bits/Magnet";
import SpotlightCard from "../bits/SpotlightCard";
import AnimatedContent from "../bits/AnimatedContent";
export function Action({
  href,
  children,
  black = false,
}: {
  href: string;
  children: React.ReactNode;
  black?: boolean;
}) {
  const link = (
    <Link href={href} className={"btn cursor-target " + (black ? "" : "filled")}>
      <span className="rollLabel">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
      <ArrowUpRight size={20} />
    </Link>
  );
  return (
    <Magnet padding={20} maxOffset={7} magnetStrength={8}>
      {black ? (
        <SpotlightCard className="blackBtn" spotlightColor="#CB162B" intensity={0.88} proximity={0}>
          {link}
        </SpotlightCard>
      ) : (
        link
      )}
    </Magnet>
  );
}
export function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="more" href={href}>
      {children}
      <ArrowRight size={18} />
    </Link>
  );
}
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <AnimatedContent
      className={className}
      distance={52}
      threshold={0.05}
      duration={1}
      ease="power3.out"
      delay={delay}
    >
      {children}
    </AnimatedContent>
  );
}
