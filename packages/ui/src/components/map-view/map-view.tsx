"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";
import { Button } from "../button/button.tsx";
import { Card } from "../card/card.tsx";

export type MapViewProps = ComponentRefusals & {
  /** The map picture your app supplies, such as a rendered tile or a static map image. */
  src?: string;
  /** What the map shows, for a screen reader, such as "Map of central Lisbon". */
  alt: string;
  /** `MapPin` and `MapCallout` elements, placed on the picture. */
  children?: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
};

/** Where a pin or callout sits: `x` and `y` are fractions of the map's width and height, from
    its top-left corner, such as `{ x: 0.42, y: 0.6 }`. Your app converts places to them. */
type Point = {
  /** How far across the map the point is, from 0 at the left edge to 1 at the right. */
  x: number;
  /** How far down the map the point is, from 0 at the top edge to 1 at the bottom. */
  y: number;
};

export type MapPinProps = ComponentRefusals &
  Point & {
    /** The pin's words, such as a price or a place's name. Leave it out for a dot. */
    children?: React.ReactNode;
    /** Marks the pin the person picked. It takes the accent and rises above the others. */
    selected?: boolean;
    /** Called when the pin is pressed. */
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
    /** The pin's name for a screen reader, needed for a dot, such as "Time Out Market". */
    "aria-label"?: string;
  };

export type MapCalloutProps = ComponentRefusals &
  Point & {
    /** What the callout says about the place: a title, a line of facts, an action. */
    children?: React.ReactNode;
  };

const at = ({ x, y }: Point) =>
  ({ "--kui-map-x": `${Math.min(1, Math.max(0, x)) * 100}%`, "--kui-map-y": `${Math.min(1, Math.max(0, y)) * 100}%` }) as React.CSSProperties;

/**
 * A MAP (2026-12-06, the loop's `no-map` gap: Airbnb's, Booking's and Apple Maps' screens drew a
 * grey area with hand-placed pins). No map engine: the app supplies the map as a picture and
 * places pins on it as fractions of its size, so the library takes no dependency and no tile
 * provider. Revisit if a real, pannable map is wanted: that is an engine, and a different
 * component. Pins are glass buttons, because they sit over a picture (the glass-over-a-picture
 * call); the picked one is loud. A callout is a glass card standing on its point.
 */
export function MapView({ src, alt, children, className, ref }: MapViewProps) {
  return (
    <div ref={ref} className={className ? `kui-map ${className}` : "kui-map"} role="group" aria-label={alt} data-tone="neutral">
      {src ? <img className="kui-map-picture" src={src} alt="" /> : null}
      {children}
    </div>
  );
}

/** A place on the map: a glass button with its price or name, or a dot. The picked pin is loud. */
export function MapPin({ x, y, children, selected, onClick, ...props }: MapPinProps) {
  const dot = children === undefined || children === null;
  return (
    <span className="kui-map-point kui-map-pin" style={at({ x, y })} data-selected={selected ? "" : undefined}>
      {dot ? (
        <button
          type="button"
          className="kui-map-dot"
          data-tone={selected ? "accent" : "neutral"}
          aria-pressed={selected ?? false}
          aria-label={props["aria-label"]}
          {...(onClick ? { onClick } : {})}
        />
      ) : (
        <Button
          size="1"
          backdrop
          emphasis={selected ? "loud" : "medium"}
          tone={selected ? "accent" : "neutral"}
          aria-pressed={selected ?? false}
          {...(props["aria-label"] !== undefined ? { "aria-label": props["aria-label"] } : {})}
          {...(onClick ? { onClick } : {})}
        >
          {children}
        </Button>
      )}
    </span>
  );
}

/** A glass card standing above a point, such as the picked place's name and facts. */
export function MapCallout({ x, y, children }: MapCalloutProps) {
  return (
    <div className="kui-map-point kui-map-callout" style={at({ x, y })}>
      <Card backdrop>{children}</Card>
    </div>
  );
}
