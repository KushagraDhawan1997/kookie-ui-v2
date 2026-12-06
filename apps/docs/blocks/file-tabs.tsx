"use client";

/**
 * A code figure with several files in it.
 *
 * A ROW ABOVE THE CODE: a segmented control picking the file, and the copy button at the row's
 * end. The row is a real `Toolbar`, on the box's outer line at the top of the code area, under
 * the preview's edge, so the picker sits next to what it switches. The figure's settings stay
 * in the glass group floating over the preview.
 *
 * THE COPY BUTTON IS HERE, not over the preview, because it hands over the file you are looking
 * at, and which one that is is this component's state. Everything expensive happened on the
 * server: the lines arrive tokenized, so what ships here is a `useState` and a list.
 *
 * It renders the row and the code as two children of the figure's box, so the box sets the gap
 * between them (one padding step) and the row sits on the box's outer line like any toolbar in it.
 */
import * as React from "react";
import {
  Box,
  SegmentedControl,
  SegmentedItem,
  Toolbar,
  type Size,
} from "@kushagradhawan/kookie-ui-react";

import { CodeSampleView } from "./code-sample";
import { CopyButton } from "./copy-button";
import type { CodeLine } from "./highlight";

export type TabbedFile = {
  /** The segment's label, and what a reader calls the file. */
  name: string;
  lines: readonly CodeLine[];
  focused: boolean;
  diff: boolean;
  /** What the copy button hands over: the source with every annotation stripped. */
  copyText: string;
  lang: string;
};

/** The row's index: the same one the figure's floating group uses, so the two rows agree. */
const ROW_SIZE = "3" as const;

export function FileTabs({
  files,
  size = "2",
  lineNumbers = false,
  maxLines,
}: {
  files: readonly TabbedFile[];
  size?: Size;
  /** Passed straight through. The figure decides it once — see `specimen.tsx` — so switching
      files cannot switch whether the lines are numbered. */
  lineNumbers?: boolean;
  maxLines?: number;
}) {
  const [active, setActive] = React.useState(files[0]!.name);
  const current = files.find((file) => file.name === active) ?? files[0]!;

  return (
    <>
      {/* In a Box, so the pane's own rule puts the row's edge controls on its outer line, as it
          does for a toolbar written first or last: this row sits between the preview and code. */}
      <Box>
        <Toolbar size={ROW_SIZE}>
          <SegmentedControl
            aria-label="Files"
            value={current.name}
            onValueChange={(value) => setActive(String(value))}
          >
            {files.map((file) => (
              <SegmentedItem key={file.name} value={file.name}>
                {file.name}
              </SegmentedItem>
            ))}
          </SegmentedControl>
          <CopyButton code={current.copyText} size={ROW_SIZE} iconOnly />
        </Toolbar>
      </Box>
      <CodeSampleView
        key={current.name}
        lines={current.lines}
        focused={current.focused}
        diff={current.diff}
        lang={current.lang}
        size={size}
        {...(lineNumbers ? { lineNumbers: true } : {})}
        {...(maxLines === undefined ? {} : { maxLines })}
        hosted
        bare
      />
    </>
  );
}
