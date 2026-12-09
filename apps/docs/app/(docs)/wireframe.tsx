import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Add01Icon, ArrowUp02Icon, Menu01Icon, Search01Icon, StarCircleIcon } from "@hugeicons/core-free-icons";

import "./wireframe.css";

/**
 * THE WIREFRAME KIT (2026-11-08, Kushagra: "think wireframes", then, with a stroke wireframe as the
 * reference, "Think strokes. Strokes can communicate a lot. You don't need fill. Lets add one
 * fidelity layer"). Concept figures, until a chapter needs real UI, draw a screen in strokes: a
 * picture is an outlined box, a control an outlined pill with the word "Label", a place in a list
 * a star and "Label". No fills at all: the selection is an outline, the one loud action the
 * heaviest stroke. No real words, photos or brands, so the rule is all there is to see.
 *
 * Every length is a layout step, so a shape sits on the same grid as the real components.
 */

const glyphs = { star: StarCircleIcon, menu: Menu01Icon, search: Search01Icon, add: Add01Icon, send: ArrowUp02Icon } as const;

/** An icon, drawn as the system draws icons. */
export function Icon({ name = "star" }: { name?: keyof typeof glyphs }) {
  return <HugeiconsIcon icon={glyphs[name] as IconSvgElement} size={18} strokeWidth={1.5} aria-hidden className="kd-wf-icon" />;
}

/** The word "Label" at a rank: 1 a caption, 2 body, 3 a heading, 4 a title. */
export function Label({ size = "2", children = "Label" }: { size?: "1" | "2" | "3" | "4"; children?: string }) {
  return (
    <span className="kd-wf-label" data-size={size}>
      {children}
    </span>
  );
}

/** A picture or a card: an outlined box. */
export function Box({ ratio, grow = false, className }: { ratio?: string; grow?: boolean; className?: string }) {
  return <span className={["kd-wf-box", className].filter(Boolean).join(" ")} data-grow={grow || undefined} style={ratio ? { aspectRatio: ratio } : undefined} />;
}

/** A control: an outlined pill with its icon and label. `loud` is the screen's heaviest stroke;
 *  `wide` spans its column; `field` is a text field. */
export function Control({
  glyph = "star",
  icon = false,
  label = true,
  loud = false,
  wide = false,
  field = false,
  round = false,
}: {
  glyph?: keyof typeof glyphs;
  icon?: boolean;
  label?: boolean;
  loud?: boolean;
  wide?: boolean;
  field?: boolean;
  round?: boolean;
}) {
  return (
    <span className="kd-wf-control" data-loud={loud || undefined} data-wide={wide || undefined} data-field={field || undefined} data-round={round || undefined}>
      {icon || round ? <Icon name={glyph} /> : null}
      {label && !round ? <span>Label</span> : null}
    </span>
  );
}

/** A place in a list: an icon and its label. `current` outlines it. */
export function Item({ current = false }: { current?: boolean }) {
  return (
    <span className="kd-wf-item" data-current={current || undefined}>
      <Icon />
      <span>Label</span>
    </span>
  );
}

/** A run of shapes. `gap` is a layout step; `row` lays them across. */
export function Group({
  gap = "2",
  row = false,
  between = false,
  fill = false,
  children,
}: {
  gap?: "1" | "2" | "3" | "4" | "5" | "6" | "7";
  row?: boolean;
  between?: boolean;
  fill?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="kd-wf-group" data-row={row || undefined} data-between={between || undefined} data-fill={fill || undefined} style={{ gap: `var(--layout-space-${gap})` }}>
      {children}
    </div>
  );
}

/** A window: a heavy stroke round its panes, the browser's bar at the top. */
export function Window({ children }: { children: React.ReactNode }) {
  return (
    <div className="kd-wf-window">
      <div className="kd-wf-address">
        <span />
      </div>
      <div className="kd-wf-panes">{children}</div>
    </div>
  );
}

/** One pane of a window: its own column and its own edge. */
export function Pane({ width, children }: { width?: string; children: React.ReactNode }) {
  return (
    <div className="kd-wf-pane" style={width ? { inlineSize: width, flex: "none" } : undefined}>
      {children}
    </div>
  );
}

/** A block of content, CSS box style (2026-11-08, Kushagra: "think css box approach, everything
 *  is a block/box"): an outlined box as tall as `lines` lines of text, spanning its column. */
export function Lines({ count = 3 }: { count?: number }) {
  return <span className="kd-wf-lines" style={{ blockSize: `calc(${count} * var(--line-height-3) + 2 * var(--layout-space-4))` }} />;
}

/** A message the person sent: a smaller box at the end of the column. */
export function Bubble({ lines = 1 }: { lines?: number }) {
  return <span className="kd-wf-bubble" style={{ blockSize: `calc(${lines} * var(--line-height-3) + 2 * var(--layout-space-3))` }} />;
}

/** A box people type into, with its controls on its last line. */
export function Composer() {
  return (
    <span className="kd-wf-composer">
      <span className="kd-wf-label" style={{ color: "var(--neutral-10)" }}>
        Label
      </span>
      <span className="kd-wf-composer-row">
        <Control round glyph="add" />
        <Control round loud glyph="send" />
      </span>
    </span>
  );
}
