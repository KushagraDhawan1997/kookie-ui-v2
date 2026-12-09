"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

export type VisuallyHiddenProps = ComponentRefusals & {
  /** The words a screen reader reads and the screen does not show, such as "Hour" for a table
      column whose heading is left blank. */
  children: React.ReactNode;
};

/**
 * TEXT FOR SCREEN READERS ONLY (2026-12-06, the loop's `no-visually-hidden`: Fantastical's and
 * Google Calendar's grids leave the hour column's heading blank and kept its name only in an
 * `aria-label`). The words stay in the page's text, so they are read in order, found by search
 * in a reader and copied with the rest; they take no room and draw nothing.
 */
export function VisuallyHidden({ children }: VisuallyHiddenProps) {
  return <span className="kui-visually-hidden">{children}</span>;
}
