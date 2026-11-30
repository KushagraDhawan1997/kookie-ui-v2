"use client";

import type { RadixReflexRefusals } from "../../system/refused.ts";
import type { Size } from "../../system/axes.ts";
import { useAppSize } from "../../system/size.ts";
import { Box, type BoxProps } from "../box/box.tsx";

/**
 * Props for `Column`. A column is a vertical stack with a maximum width, so it takes Stack's
 * props and a `size` for that width.
 */
export type ColumnProps = RadixReflexRefusals &
  Omit<
    BoxProps,
    "display" | "direction" | "wrap" | "gapX" | "gapY" | "columns" | "rows" | "areas" | "flow" | "maxWidth"
  > & {
    /** The column's maximum width: 560, 704, 896 or 1152px for sizes 1 to 4. Defaults to the
        app's size, so a whole app's columns move together. */
    size?: Size;
  };

/**
 * A region inside a pane (2026-11-30, Kushagra, the safe-areas thread). It caps its width,
 * centres itself in the room it is given, and is its own safe area: what sits inside lines up
 * on one edge, whatever the pane around it does with its two lines. Alone in a pane it is a
 * readable column; side by side in a row, columns are the columns of a layout.
 *
 * TODO (2026-11-30, Kushagra): side by side, columns only shrink together; they never stack.
 * A `Columns` parent should stack them when its pane (a container query, not the window) gets
 * narrow, so a multi-column layout is responsive for free. Single column is fine for now.
 */
export function Column({ size: explicit, className, ...props }: ColumnProps) {
  // The APP's index, not a toolbar's or a field's: a column is page layout, and a scope that
  // prices a row of controls one step up has no say in how wide a page reads.
  const size = useAppSize(explicit);
  const cls = `kui-column kui-column-${size}`;
  return <Box display="flex" direction="column" className={className ? `${cls} ${className}` : cls} {...props} />;
}
