/** Motion constants (DESIGN.md → Motion). One source of truth for every timed animation. */

export const ease = {
  /** Entrances and reveals. */
  expo: [0.16, 1, 0.3, 1] as const,
  /** Micro-interactions. */
  quint: [0.22, 1, 0.36, 1] as const,
  /** Page transitions. */
  inout: [0.87, 0, 0.13, 1] as const,
};

export const gsapEase = {
  expo: "expo.out",
  quint: "quint.out",
  inout: "expo.inOut",
};

export const dur = {
  micro: 0.2,
  reveal: 0.8,
  page: 0.8,
};

export const stagger = {
  tight: 0.04,
  base: 0.06,
  loose: 0.08,
};

export const spring = {
  /** Cursor dot: near-instant. */
  cursor: { stiffness: 900, damping: 60, mass: 0.4 },
  /** Cursor ring: lags behind. */
  ring: { stiffness: 260, damping: 28, mass: 0.6 },
  /** Tilt (cards, fan). */
  tilt: { stiffness: 320, damping: 30, mass: 0.8 },
  /** Magnetic pull. */
  magnet: { stiffness: 380, damping: 26, mass: 0.6 },
  /** Press squash/stretch release. */
  press: { stiffness: 600, damping: 18, mass: 0.6 },
};

/** Clamp, lerp and a 0..1 sub-range of progress. Used by every scrubbed scene. */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (p: number, start: number, end: number) => clamp((p - start) / (end - start));
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutBack = (t: number, s = 1.70158) => {
  const c3 = s + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
};
