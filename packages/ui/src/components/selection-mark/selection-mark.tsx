"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

import { Text } from "../text/text.tsx";

export type SelectionMarkProps = ComponentRefusals & {
  /** The thing that is selected, when the mark should wrap it, such as a button on a page being
      edited. Leave it out to place the mark with `x`, `y`, `width` and `height`. */
  children?: React.ReactNode;
  /** The left edge of the selected thing, in pixels from the left of the positioned parent. */
  x?: number;
  /** The top edge of the selected thing, in pixels from the top of the positioned parent. */
  y?: number;
  /** The width of the selected thing, in pixels. */
  width?: number;
  /** The height of the selected thing, in pixels. */
  height?: number;
  /** Turns the mark with the thing it marks, in degrees, around its centre. */
  rotation?: number;
  /** A short line under the mark, such as the size "120 × 40". */
  label?: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLElement>;
};

/**
 * A SELECTION MARK on a canvas (2026-12-06, the loop's `no-canvas-selection-mark`: Figma's and
 * Sketch's canvases drew the box, the handles and the size badge by hand, each in its own blue).
 * The edge is the selected-edge token at the hairline, a handle sits on each corner, and the
 * label hangs centred under the box in the accent's solid fill. It marks; it does not move or
 * resize anything, and it takes no pointer, so a press lands on the layer under it.
 *
 * The mark is hidden from assistive technology: what is selected is the layer list's state, and
 * the canvas only shows it.
 */
export function SelectionMark({ children, x = 0, y = 0, width = 0, height = 0, rotation, label, className, ref }: SelectionMarkProps) {
  const mark = (
    <span
      className="kui-selection-box"
      aria-hidden
      {...(children === undefined
        ? {
            style: {
              insetInlineStart: `${x}px`,
              insetBlockStart: `${y}px`,
              inlineSize: `${width}px`,
              blockSize: `${height}px`,
              ...(rotation ? { transform: `rotate(${rotation}deg)` } : {}),
            },
          }
        : {})}
    >
      <span className="kui-selection-handle" data-corner="start-start" />
      <span className="kui-selection-handle" data-corner="end-start" />
      <span className="kui-selection-handle" data-corner="start-end" />
      <span className="kui-selection-handle" data-corner="end-end" />
      {label !== undefined ? (
        <Text size="2" className="kui-selection-label">
          {label}
        </Text>
      ) : null}
    </span>
  );
  const cls = className ? `kui-selection-mark ${className}` : "kui-selection-mark";
  if (children === undefined) {
    return (
      <span ref={ref} className={cls} data-tone="accent" data-placed="">
        {mark}
      </span>
    );
  }
  return (
    <span ref={ref} className={cls} data-tone="accent">
      {children}
      {mark}
    </span>
  );
}
