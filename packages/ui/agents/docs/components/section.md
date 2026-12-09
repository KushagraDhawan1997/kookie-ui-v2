# Section

Section gives part of a panel a title, with room for its actions at the end, such as an inspector's Fill with an add button.

Job: Arrange. Place things on the page. This is your job, not the person's. A leaf: it does one thing.

```tsx
<Section title="Fill" actions={<Button iconOnly emphasis="quiet" aria-label="Add fill">…</Button>}>
  <ColorField aria-label="Fill colour" />
</Section>
```

## Overview

Use a Section to split a panel into named parts, such as Layer, Fill and Export in an inspector. The `title` is a small heading, the same as a RowGroup's label, and screen readers use it to name the section.

Put a section's actions in `actions`, such as a quiet icon Button that adds a fill. They sit at the end of the title line.

The content sits one label step under the title. A section adds no space around itself, so put sections in a Stack and let it set the gap between them, usually `6`.

## Not supported

- Collapsing — A section is always open. For parts people open and close, use an `Accordion`.
- A description — Put a sentence the content needs in a Text inside the section.

## Example

```tsx
import { Button, ColorField, Section, Stack, TextField } from "@kushagradhawan/kookie-ui-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";

export default function Example() {
  return (
    <Stack gap="6">
      <Section title="Layer">
        <TextField aria-label="Name" defaultValue="Rectangle 1" />
      </Section>
      <Section
        title="Fill"
        actions={
          <Button iconOnly emphasis="quiet" tone="neutral" aria-label="Add fill">
            <HugeiconsIcon icon={PlusSignIcon} />
          </Button>
        }
      >
        <ColorField aria-label="Fill colour" defaultValue="#d9d9d9" />
      </Section>
    </Stack>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `actions?` | `React.ReactNode` | Controls at the end of the title line, such as a quiet icon Button that adds a row. |
| `children?` | `React.ReactNode` | The section's content: fields, rows, a list. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `title` | `string` | The section's name, such as "Fill" or "Export". |
