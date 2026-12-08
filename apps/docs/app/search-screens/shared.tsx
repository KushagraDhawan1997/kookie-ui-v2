"use client";
/**
 * The seven search screens (PLAN draft 10, "Proof" item 2). Each page under this folder rebuilds
 * one named real screen (RULES.md 42: its structure, never its look). This file holds the two
 * small helpers they share. There is no index page here on purpose: app/shell.test.tsx lists every
 * bare route that has a page.tsx at the folder's top, and this folder is not on that list.
 */
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { iconStroke } from "@kushagradhawan/kookie-ui-react";

/** Hugeicons at the system's stroke (RULES.md 37). */
export const icon = (glyph: IconSvgElement) => <HugeiconsIcon icon={glyph} strokeWidth={iconStroke} aria-hidden />;

/** A no-break space before the last word, so a wrapped line never ends on one word (RULES.md 89). */
export const keepLastTwo = (words: string) => words.replace(/ (\S+)$/, " $1");
