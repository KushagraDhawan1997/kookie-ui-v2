# Color Field

ColorField takes a colour as a hex code, with a swatch that opens the system's colour picker.

Job: Enter. Supply a value by typing it. A leaf: it does one thing.

```tsx
<ColorField defaultValue="#1e88e5" aria-label="Fill" />
```

## Overview

Use a ColorField for a colour someone sets, such as a fill or a stroke in an inspector. It is a TextField that shows the hex code, with the colour itself as a swatch at the start. Pressing the swatch opens the system's own colour picker.

A typed code takes effect when it is a whole colour, on Enter or when the field loses focus. Three digits work too, so `1e8` becomes `11EE88`. A code that is not a colour goes back to the last one. `onValueChange` gets a lowercase `#rrggbb` code, and never a half-typed one.

It has a TextField's size, fill and edge, so it sits in a column of fields and its code lines up with theirs. Name it with a `FieldLabel` or `aria-label`. Keyboard users type the code; the swatch is for the pointer.

## Not supported

- Opacity — A colour field holds one colour. For opacity, put a `NumberField` beside it.
- A picker panel — The system's colour picker already has wheels, sliders, an eyedropper and saved colours.

## Example

```tsx
import { ColorField, Field, FieldLabel, Stack } from "@kushagradhawan/kookie-ui-react";

export default function Example() {
  return (
    <Stack gap="5">
      <Field>
        <FieldLabel>Fill</FieldLabel>
        <ColorField defaultValue="#1e88e5" />
      </Field>
      <Field>
        <FieldLabel>Stroke</FieldLabel>
        <ColorField defaultValue="#ffffff" />
      </Field>
    </Stack>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `aria-label?` | `string` | What the colour is for, such as "Fill", when no `FieldLabel` names it. |
| `backdrop?` | `boolean` | Set `backdrop` when content passes behind the field, as on a TextField. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `defaultValue?` | `string` | The colour at the start, when the field controls its own value. |
| `disabled?` | `boolean` | Turns off the field and the swatch. |
| `id?` | `string` | The id of the field, so a label's `htmlFor` can point at it. |
| `name?` | `string` | The name the form sends the colour under, as `#rrggbb`. |
| `onValueChange?` | `(value: string) => void` | Called with the new colour, as a lowercase `#rrggbb` code, when someone picks one from the swatch or finishes typing a valid code. |
| `size?` | `"1" \| "2" \| "3" \| "4"` | The field's size. |
| `style?` | `React.CSSProperties` | Inline styles, merged last, so your value wins over anything the component resolved. |
| `value?` | `string` | The colour, as a hex code such as `#1e88e5`, when you control it. |
