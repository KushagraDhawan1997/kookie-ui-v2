"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

import { Text } from "../text/text.tsx";

const FactsDirection = React.createContext<"across" | "down">("down");

export type FactsProps = ComponentRefusals & {
  /**
   * How the facts are laid out. `down` (the default) puts each label beside its value, one fact
   * per line, such as a file's Kind, Size and Where. `across` puts the facts side by side with
   * each label above its value, such as a place's Hours, Ratings and Cost.
   */
  direction?: "across" | "down";
  /** The facts: one `<Fact>` each. */
  children?: React.ReactNode;
  className?: string;
};

/**
 * FACTS (2026-12-06, the loop's `no-facts-row`: Apple Maps' place card and Finder's Get Info
 * built label/value pairs from a grid by hand). A description list: each label is a quiet name,
 * each value the thing read. Down, the labels share one column and each value sits on its
 * label's baseline; across, the facts spread over the line, each label above its value one small
 * step apart. The list sets the gaps between its facts; a fact sets none.
 */
export function Facts({ direction = "down", children, className }: FactsProps) {
  return (
    <FactsDirection.Provider value={direction}>
      <dl className={className ? `kui-facts ${className}` : "kui-facts"} data-direction={direction}>
        {children}
      </dl>
    </FactsDirection.Provider>
  );
}

export type FactProps = ComponentRefusals & {
  /** What the fact is, such as "Size" or "Hours". */
  label: React.ReactNode;
  /** The fact's value: text, or a link, a badge or a control. */
  children?: React.ReactNode;
};

/** One fact in a `Facts` list: its label and its value. */
export function Fact({ label, children }: FactProps) {
  const across = React.use(FactsDirection) === "across";
  return (
    <div className="kui-fact">
      <Text {...(across ? { size: "2" as const } : {})} emphasis="medium" render={<dt />}>
        {label}
      </Text>
      <Text {...(across ? { weight: "medium" as const } : {})} render={<dd />}>
        {children}
      </Text>
    </div>
  );
}
