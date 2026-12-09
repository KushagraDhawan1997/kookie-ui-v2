"use client";

import { SegmentedControl, SegmentedItem } from "@kushagradhawan/kookie-ui-react";

export type ShareMode = "collaborate" | "copy";

/** Work on it together, or send a copy that stays theirs. */
export default function Mode({
  value,
  onValueChange,
}: {
  value?: ShareMode;
  onValueChange?: (mode: ShareMode) => void;
}) {
  return (
    <SegmentedControl
      {...(value === undefined ? { defaultValue: "collaborate" } : { value })}
      onValueChange={(next) => onValueChange?.(next as ShareMode)}
      aria-label="How to share"
      style={{ inlineSize: "100%", maxInlineSize: "24rem" }}
    >
      <SegmentedItem value="collaborate">Collaborate</SegmentedItem>
      <SegmentedItem value="copy">Send copy</SegmentedItem>
    </SegmentedControl>
  );
}
