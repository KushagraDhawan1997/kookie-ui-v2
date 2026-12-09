"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import type { Tone } from "../../system/axes.ts";
import * as React from "react";
import { Text } from "../text/text.tsx";

export type ChartKind = "bar" | "line";

export type ChartProps = ComponentRefusals & {
  /** The numbers to draw, in order, such as a count for each minute or a price for each day. */
  values: readonly number[];
  /** `bar` draws one bar per value, for counts such as requests per minute. `line` joins the
      values, for a trend such as a price. Defaults to `bar`. */
  kind?: ChartKind;
  /** A name for each value, such as its time. The first and the last are shown under the chart
      and every name is read out with its value. */
  labels?: readonly string[];
  /** The colour family, for a chart that stands for one series, such as `blue`. Defaults to the
      app's accent. */
  tone?: Tone;
  /** What the chart shows, for a screen reader, such as "Requests per minute, last hour". */
  "aria-label": string;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
};

/**
 * A CHART (2026-12-06, the loop's `no-chart` gap: Datadog's count histogram and its "Visualize
 * as" charts fell back to tables). A picture of one series of numbers: bars for counts, standing
 * on zero, and a line for a trend, spanning the series' lowest value to its highest. It is not interactive and has no axes of
 * its own; the first and last names under it say where the series starts and ends, and a screen
 * reader hears every value with its name. One series, one tone, so the chart is a figure and not
 * a legend to decode. Bars and line use the fill of Progress, so every picture of a number in
 * the library reads as one family.
 */
export function Chart({ values, kind = "bar", labels, tone = "accent", className, ref, ...props }: ChartProps) {
  // Bars stand on zero, so their lengths compare honestly. A line spans its own lowest to its
  // highest value, so a price's small move still reads as a move (Apple Stocks, Datadog).
  const low = kind === "line" ? Math.min(...values) : 0;
  const top = Math.max(low, ...values);
  const share = (v: number) => (top > low ? (Math.max(low, v) - low) / (top - low) : kind === "line" ? 0.5 : 0);
  const name = (i: number) => labels?.[i];
  const summary = values.map((v, i) => (name(i) ? `${name(i)}: ${v}` : String(v))).join(", ");
  const last = values.length - 1;
  const points = values
    .map((v, i) => `${last > 0 ? (i / last) * 100 : 50},${(1 - share(v)) * 100}`)
    .join(" ");
  return (
    <div
      ref={ref}
      className={className ? `kui-chart ${className}` : "kui-chart"}
      data-kind={kind}
      data-tone={tone}
    >
      <div className="kui-chart-plot" role="img" aria-label={`${props["aria-label"]}. ${summary}`}>
        {kind === "bar" ? (
          values.map((v, i) => (
            <span
              key={i}
              className="kui-chart-bar"
              aria-hidden
              style={{ "--kui-chart-share": share(v) } as React.CSSProperties}
            />
          ))
        ) : (
          <svg className="kui-chart-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polyline points={points} vectorEffect="non-scaling-stroke" />
          </svg>
        )}
      </div>
      {labels && labels.length > 0 ? (
        <div className="kui-chart-labels" aria-hidden>
          <Text size="2" emphasis="medium">{labels[0]}</Text>
          {labels.length > 1 ? <Text size="2" emphasis="medium">{labels[labels.length - 1]}</Text> : null}
        </div>
      ) : null}
    </div>
  );
}
