"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

export type RangeBarProps = ComponentRefusals & {
  /** The low end of this item's range, such as a day's lowest temperature. */
  min: number;
  /** The high end of this item's range, such as a day's highest temperature. */
  max: number;
  /** The low end of the scale every bar in the list shares, such as the week's lowest. */
  low: number;
  /** The high end of the scale every bar in the list shares, such as the week's highest. */
  high: number;
  /** A value to mark with a dot on the range, such as the temperature now. */
  current?: number;
  /** What the bar says, for a screen reader, such as "Low 9°, high 17°". Defaults to the range. */
  "aria-label"?: string;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
};

const share = (value: number, low: number, high: number) =>
  high > low ? Math.min(1, Math.max(0, (value - low) / (high - low))) : 0;

/**
 * A RANGE BAR (2026-12-05, Kushagra: "Add it", for Apple Weather's 10-day list). A well the
 * width of the shared scale, a fill from this item's low to its high, and an optional dot for a
 * current value. It sits in a Row's trailing slot, so every row's bar shares one scale and the
 * column reads as a chart. Not interactive: it is a picture of two numbers, named for a screen
 * reader. The well and the fill are Progress's own roles, so the two bars read as one family.
 */
export function RangeBar({ min, max, low, high, current, className, ref, ...props }: RangeBarProps) {
  const from = share(Math.min(min, max), low, high);
  const to = share(Math.max(min, max), low, high);
  const style = {
    "--kui-rb-from": `${from * 100}%`,
    "--kui-rb-to": `${(1 - to) * 100}%`,
    ...(current === undefined ? {} : { "--kui-rb-at": `${share(current, low, high) * 100}%` }),
  } as React.CSSProperties;
  return (
    <div
      ref={ref}
      role="img"
      aria-label={props["aria-label"] ?? `${min} to ${max}`}
      className={className ? `kui-range-bar ${className}` : "kui-range-bar"}
      data-tone="accent"
      style={style}
    >
      <span className="kui-range-bar-fill" aria-hidden />
      {current === undefined ? null : <span className="kui-range-bar-dot" aria-hidden />}
    </div>
  );
}
