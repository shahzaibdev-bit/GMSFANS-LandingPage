"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

/**
 * Mechanical odometer: fixed-width digit columns (tabular numerals) that roll vertically.
 * Imperative `set(value)` accepts fractional values so scroll can scrub between digits:
 * set(2.4) shows "2" rolling 40% of the way to "3". Zero layout shift: each column is 1ch wide
 * and 1em tall regardless of the digit shown.
 */
export interface OdometerHandle {
  set: (v: number) => void;
}

export const Odometer = forwardRef<OdometerHandle, { digits: number; initial?: number; className?: string; ariaLabel?: string }>(
  function Odometer({ digits, initial = 0, className = "", ariaLabel }, ref) {
    const cols = useRef<(HTMLSpanElement | null)[]>([]);

    const apply = (v: number) => {
      for (let i = 0; i < digits; i++) {
        const place = Math.pow(10, digits - 1 - i);
        const whole = Math.floor(v / place) % 10;
        // a column rolls only while every column below it is passing 9 → 0
        const roll = place === 1 ? v - Math.floor(v) : Math.max(0, (v % place) - (place - 1));
        const el = cols.current[i];
        if (el) el.style.transform = `translate3d(0, ${-((whole + roll) / 11) * 100}%, 0)`;
      }
    };

    useImperativeHandle(ref, () => ({ set: apply }));

    const init = String(Math.floor(initial)).padStart(digits, "0");
    return (
      <span className={`tnum inline-flex ${className}`} aria-label={ariaLabel} role={ariaLabel ? "img" : undefined}>
        {Array.from({ length: digits }, (_, i) => (
          <span key={i} aria-hidden className="relative inline-block h-[1em] w-[1ch] overflow-hidden leading-none">
            <span
              ref={(n) => {
                cols.current[i] = n;
              }}
              className="absolute left-0 top-0 flex w-full flex-col will-change-transform"
              style={{ transform: `translate3d(0, ${-(Number(init[i]) / 11) * 100}%, 0)` }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, j) => (
                <span key={j} className="block h-[1em] text-center leading-none">
                  {n}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    );
  },
);
