# Date Picker

DatePicker lets someone pick one day from a month, such as a due date or a check-in day.

Job: Choose. Pick from options you can see or list. A leaf: it does one thing.

```tsx
<DatePicker placeholder="No due date" aria-label="Due date" />
```

## Overview

Use a DatePicker for a single day, such as a task's due date. It looks like a Select: a field you press, which shows the day or a muted `placeholder`. Pressing it opens a month. The chosen day is filled in the accent colour and today has a soft fill.

Picking a day closes the month and calls `onValueChange` with the day as `YYYY-MM-DD`. `value`, `defaultValue`, `min` and `max` use the same form. Days outside `min` and `max` still show, but can't be pressed. With `name`, the form sends the day.

The arrow keys move a day or a week, Page Up and Page Down move a month, and Enter picks. Month and day names follow `locale`, or the browser's language, and so does the first day of the week.

## Not supported

- Ranges — A picker holds one day. For a stay or a trip, use two pickers, such as Check-in and Check-out.
- Time — A day has no time. Put a time field beside it.
- Typing a date — Date formats differ between countries, so the day is picked from the month rather than typed.

## Example

```tsx
import { DatePicker, Field, FieldLabel } from "@kushagradhawan/kookie-ui-react";

export default function Example() {
  return (
    <Field>
      <FieldLabel>Due date</FieldLabel>
      <DatePicker placeholder="No due date" defaultValue="2026-12-18" />
    </Field>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `aria-label?` | `string` | What the day is for, such as "Due date", when no `FieldLabel` names it. |
| `defaultValue?` | `string` | The day at the start, as `YYYY-MM-DD`, when the picker controls its own value. |
| `disabled?` | `boolean` | Turns off the field. |
| `id?` | `string` | The id of the field, so a label's `htmlFor` can point at it. |
| `locale?` | `string` | The language for the month and day names, such as `en-GB`. |
| `max?` | `string` | The latest day that can be picked, as `YYYY-MM-DD`. |
| `min?` | `string` | The earliest day that can be picked, as `YYYY-MM-DD`. |
| `name?` | `string` | The name the form sends the day under, as `YYYY-MM-DD`. |
| `onValueChange?` | `(value: string) => void` | Called with the picked day as `YYYY-MM-DD`. |
| `placeholder?` | `string` | The text the field shows, in a muted colour, while no day is chosen. |
| `size?` | `"1" \| "2" \| "3" \| "4"` | The field's and the calendar's size. |
| `value?` | `string \| null` | The chosen day as `YYYY-MM-DD`, when you control it. |
