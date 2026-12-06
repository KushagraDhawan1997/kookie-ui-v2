# Facts

Facts lists labels with their values, such as a file's kind, size and location.

Job: Know. Learn the state of something. A leaf: it does one thing.

```tsx
<Facts>
  <Fact label="Kind">PDF document</Fact>
  <Fact label="Size">2.4 MB</Fact>
</Facts>
```

## Overview

Use Facts for details people read rather than change, such as a file's kind and size or a place's hours and price. Each `Fact` takes a `label` and its value as children. The value can be text, a link or a badge.

By default each label sits beside its value, one fact per line, with the labels in one column. Set `direction` to `across` to put the facts side by side, each label above its value.

Facts is a description list, so a screen reader announces each label with its value.

## Not supported

- Editing a value — Facts are for reading. When people change a value, use a Field with a control.
- `size` — Facts take the size of the text around them, so they match the panel they sit in.

## Examples

```tsx
import { Fact, Facts } from "@kushagradhawan/kookie-ui-react";

// A file's details: each label beside its value.
export default function Example() {
  return (
    <Facts>
      <Fact label="Kind">PDF document</Fact>
      <Fact label="Size">2.4 MB on disk</Fact>
      <Fact label="Where">Macintosh HD, Users, maya, Documents</Fact>
      <Fact label="Modified">Today at 09:41</Fact>
    </Facts>
  );
}
```

### Across

With `direction="across"` the facts sit side by side, each label above its value, like a place card's Hours, Ratings and Cost. They spread to fill the line and wrap when it runs out.

```tsx
import { Fact, Facts } from "@kushagradhawan/kookie-ui-react";

// A place card's facts row: each label above its value, spread across the line.
export default function Example() {
  return (
    <Facts direction="across">
      <Fact label="Hours">Open</Fact>
      <Fact label="Ratings">94% (312)</Fact>
      <Fact label="Cost">$$</Fact>
      <Fact label="Distance">0.3 mi</Fact>
    </Facts>
  );
}
```

## Topics

Every symbol this component exports, grouped by the job it does. Each one carries the props it declares.

### The list

#### Facts

Facts lists labels with their values, such as a file's kind, size and location.

| Prop | Type | What it does |
| --- | --- | --- |
| `children?` | `React.ReactNode` | The facts: one `<Fact>` each. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `direction?` | `"across" \| "down"` | How the facts are laid out. |

### One fact

#### Fact

One label and its value. Pass the label as `label` and the value as children

| Prop | Type | What it does |
| --- | --- | --- |
| `children?` | `React.ReactNode` | The fact's value: text, or a link, a badge or a control. |
| `label` | `React.ReactNode` | What the fact is, such as "Size" or "Hours". |
