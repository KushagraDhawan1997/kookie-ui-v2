"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import type { Tone } from "../../system/axes.ts";
import * as React from "react";

export type RatingProps = ComponentRefusals & {
  /** The rating, such as `4.6`. Part of a star fills for a fraction. */
  value: number;
  /** How many stars the scale has. Defaults to `5`. */
  max?: number;
  /** The stars' colour family, such as `amber`. Defaults to the text's own colour. */
  tone?: Tone;
  /** What the stars say, for a screen reader. Defaults to "4.6 out of 5". */
  "aria-label"?: string;
  className?: string;
  ref?: React.Ref<HTMLSpanElement>;
};

/* A five-point star on the package's 16 grid, rounded at its points. */
const STAR =
  "M8 1.6l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.4l-3.8 2 .7-4.3-3.1-3 4.3-.6z";

function Stars({ count, className }: { count: number; className: string }) {
  return (
    <span className={className} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
          <path d={STAR} strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}

/**
 * A RATING (2026-12-06, the loop's `no-rating-control`: the App Store's and Booking's star
 * ratings were drawn as glyphs or numbers). A row of stars that shows a score, with part of a
 * star filled for a fraction. It sits in a line of text and takes the text's size, so it lines
 * up with the "4.6" or "(2,318)" beside it. It only shows: rating something is a different
 * control. The empty stars are the track's colour, Progress's well, so a rating reads as a
 * measure, not as decoration.
 */
export function Rating({ value, max = 5, tone = "neutral", className, ref, ...props }: RatingProps) {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <span
      ref={ref}
      role="img"
      aria-label={props["aria-label"] ?? `${value} out of ${max}`}
      className={className ? `kui-rating ${className}` : "kui-rating"}
      data-tone={tone}
      style={{ "--kui-rating-share": `${share * 100}%` } as React.CSSProperties}
    >
      <Stars count={max} className="kui-rating-track" />
      <Stars count={max} className="kui-rating-fill" />
    </span>
  );
}
