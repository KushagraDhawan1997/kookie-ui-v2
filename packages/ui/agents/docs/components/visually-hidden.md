# Visually Hidden

VisuallyHidden holds words that screen readers read and the screen doesn't show.

Job: Read. Take in content. A leaf: it does one thing.

```tsx
<TableHead><VisuallyHidden>Hour</VisuallyHidden></TableHead>
```

## Overview

Use VisuallyHidden when something needs a name that the design leaves out, such as a table column with a blank heading or an icon whose meaning the layout shows. The words stay in the page's text, so a screen reader reads them in order and finds them by search, but they take no room and draw nothing.

When the name belongs to a control, such as an icon button, use the control's `aria-label` instead.

## Not supported

- Showing on focus — Words that appear on focus are a skip link, which is a link with its own look, not hidden text.

## Example

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, VisuallyHidden } from "@kushagradhawan/kookie-ui-react";

// A calendar grid: the hour column's heading is blank on screen, and a screen reader hears "Hour".
export default function Example() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            <VisuallyHidden>Hour</VisuallyHidden>
          </TableHead>
          <TableHead>Mon</TableHead>
          <TableHead>Tue</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>9 AM</TableCell>
          <TableCell>Design review</TableCell>
          <TableCell />
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `children` | `React.ReactNode` | The words a screen reader reads and the screen does not show, such as "Hour" for a table column whose heading is left blank. |
