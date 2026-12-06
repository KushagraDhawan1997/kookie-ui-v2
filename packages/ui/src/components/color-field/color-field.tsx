"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import type { Size } from "../../system/axes.ts";
import * as React from "react";
import { useSize } from "../../system/size.ts";
import { TextField } from "../text-field/text-field.tsx";

export type ColorFieldProps = ComponentRefusals & {
  /** The colour, as a hex code such as `#1e88e5`, when you control it. Use it with `onValueChange`. */
  value?: string;
  /** The colour at the start, when the field controls its own value. Defaults to `#000000`. */
  defaultValue?: string;
  /** Called with the new colour, as a lowercase `#rrggbb` code, when someone picks one from the
      swatch or finishes typing a valid code. A half-typed code is never reported. */
  onValueChange?: (value: string) => void;
  /** The field's size. Inside a `Field`, the field's size applies when you don't set this. */
  size?: Size;
  /** Set `backdrop` when content passes behind the field, as on a TextField. */
  backdrop?: boolean;
  /** The name the form sends the colour under, as `#rrggbb`. */
  name?: string;
  /** Turns off the field and the swatch. */
  disabled?: boolean;
  /** What the colour is for, such as "Fill", when no `FieldLabel` names it. */
  "aria-label"?: string;
  /** The id of the field, so a label's `htmlFor` can point at it. */
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLInputElement>;
};

const SIX = /^#?([0-9a-f]{6})$/i;
const THREE = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i;

/** A typed code as `#rrggbb`, or null while it is not a colour yet. `1e8` reads as `#11ee88`. */
export function parseHex(text: string): string | null {
  const t = text.trim();
  const six = SIX.exec(t);
  if (six) return `#${six[1]!.toLowerCase()}`;
  const three = THREE.exec(t);
  if (three) return `#${three.slice(1, 4).map((c) => c!.repeat(2)).join("").toLowerCase()}`;
  return null;
}

const shown = (hex: string) => hex.replace(/^#/, "").toUpperCase();

/**
 * A COLOUR FIELD (2026-12-06, the loop's `no-colour-field` gap: every design-tool inspector,
 * Figma's fill row first). A TextField holding the hex code, with the colour itself as a swatch
 * in the leading slot. Pressing the swatch opens the platform's own colour picker, so there is
 * no picker panel of ours to design; typing a code takes effect when it is a whole colour (on
 * Enter or when the field loses focus), and a code that is not one goes back to the last colour.
 * The swatch is the icon's box, so the code lines up with the text of the fields around it.
 */
export function ColorField({
  value,
  defaultValue = "#000000",
  onValueChange,
  name,
  disabled,
  id,
  ref,
  size: sizeProp,
  ...props
}: ColorFieldProps) {
  const size = useSize(sizeProp);
  const controlled = value !== undefined;
  const [own, setOwn] = React.useState(() => parseHex(defaultValue) ?? "#000000");
  const colour = controlled ? (parseHex(value) ?? own) : own;
  const [draft, setDraft] = React.useState<string | null>(null);

  const commit = (next: string) => {
    if (!controlled) setOwn(next);
    if (next !== colour) onValueChange?.(next);
  };
  const settle = () => {
    if (draft === null) return;
    const next = parseHex(draft);
    setDraft(null);
    if (next) commit(next);
  };

  // The swatch is an empty <svg>, so the shared icon rule gives it the slot's icon box; the
  // platform's colour input lies over the whole slot, so pressing the swatch opens the picker.
  const swatch = (
    <>
      <svg className="kui-color-swatch" aria-hidden style={{ "--kui-swatch": colour } as React.CSSProperties} />
      <input
        type="color"
        className="kui-color-native"
        value={colour}
        {...(disabled !== undefined ? { disabled } : {})}
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          setDraft(null);
          commit(e.currentTarget.value.toLowerCase());
        }}
      />
    </>
  );

  return (
    <>
      <TextField
        {...props}
        size={size}
        {...(id !== undefined ? { id } : {})}
        {...(ref !== undefined ? { ref } : {})}
        {...(disabled !== undefined ? { disabled } : {})}
        leading={swatch}
        value={draft ?? shown(colour)}
        spellCheck={false}
        autoComplete="off"
        maxLength={7}
        onChange={(e) => setDraft(e.currentTarget.value)}
        onBlur={settle}
        onKeyDown={(e) => {
          if (e.key === "Enter") settle();
          if (e.key === "Escape" && draft !== null) setDraft(null);
        }}
      />
      {name !== undefined ? <input type="hidden" name={name} value={colour} {...(disabled !== undefined ? { disabled } : {})} /> : null}
    </>
  );
}
