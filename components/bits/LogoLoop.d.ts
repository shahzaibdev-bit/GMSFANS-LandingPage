import type { ReactNode } from "react";
export default function LogoLoop(props: {
  logos: Array<{ node: ReactNode; title: string; href?: string }>;
  ariaLabel: string;
  speed?: number;
  gap?: number;
  logoHeight?: number;
  intro?: boolean;
  pauseOnHover?: boolean;
}): ReactNode;
