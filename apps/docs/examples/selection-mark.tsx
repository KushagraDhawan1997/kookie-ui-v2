import { Box, SelectionMark } from "@kushagradhawan/kookie-ui-react";

// A design canvas: the selected layer's bounds, its corner handles and its size under it.
export default function Example() {
  return (
    <Box position="relative" width="320px" height="200px" style={{ background: "var(--color-ground)" }}>
      {/* A layer's place is the document's data, not page layout, so it is a plain element. */}
      <div style={{ position: "absolute", left: 60, top: 50, width: 200, height: 80, background: "var(--color-track)" }} />
      <SelectionMark x={60} y={50} width={200} height={80} label="200 × 80" />
    </Box>
  );
}
