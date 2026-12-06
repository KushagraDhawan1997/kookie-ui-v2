# Selection Mark

SelectionMark shows what is selected on a canvas: a box on its edges, a handle on each corner and a label such as its size.

Job: Know. Learn the state of something. A leaf: it does one thing.

```tsx
<SelectionMark x={60} y={50} width={200} height={80} label="200 × 80" />
```

## Overview

Use a SelectionMark on a design canvas, such as a frame in a design tool, to show which layer is selected. Put it inside the canvas's positioned box and give it the layer's `x`, `y`, `width` and `height` in pixels. Set `rotation` when the layer is turned, and `label` for a line under it, such as the size.

To mark something that is already laid out, such as a button on a page being edited, wrap it instead: `<SelectionMark><Button /></SelectionMark>`.

The mark uses the selection colour and takes no clicks, so a click lands on the layer under it. Screen readers skip it: say what is selected in the layer list.

## Not supported

- Moving and resizing — The handles show the corners. Dragging them is your canvas's work, because only it knows its zoom and snapping.
- `tone` — A selection always uses the selection colour, so it reads the same on every canvas.

## Example

```tsx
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
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `children?` | `React.ReactNode` | The thing that is selected, when the mark should wrap it, such as a button on a page being edited. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `height?` | `number` | The height of the selected thing, in pixels. |
| `label?` | `React.ReactNode` | A short line under the mark, such as the size "120 × 40". |
| `rotation?` | `number` | Turns the mark with the thing it marks, in degrees, around its centre. |
| `width?` | `number` | The width of the selected thing, in pixels. |
| `x?` | `number` | The left edge of the selected thing, in pixels from the left of the positioned parent. |
| `y?` | `number` | The top edge of the selected thing, in pixels from the top of the positioned parent. |
