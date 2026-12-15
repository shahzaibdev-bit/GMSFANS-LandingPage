import type { CSSProperties, ReactNode } from "react";
export default function ClickSpark(props: {
  children: ReactNode;
  sparkColor?: string;
  sparkRadius?: number;
  sparkSize?: number;
  sparkCount?: number;
  duration?: number;
  style?: CSSProperties;
}): ReactNode;
