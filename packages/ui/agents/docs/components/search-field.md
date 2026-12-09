# Search Field

SearchField is a search box that keeps what you type and suggests matches under it.

Job: Enter. Supply a value by typing it. A leaf: it does one thing.

```tsx
<SearchField items={pages}>
  <SearchFieldInput aria-label="Search" placeholder="Search" />
  <SearchFieldContent>
    <SearchFieldEmpty>No results</SearchFieldEmpty>
    <SearchFieldList>
      {(page) => (
        <SearchFieldItem value={page}>{page}</SearchFieldItem>
      )}
    </SearchFieldList>
  </SearchFieldContent>
</SearchField>
```

## Overview

Use a SearchField when people search by typing their own words, such as a dashboard's search or a help search. What they type stays in the field. Suggestions that match show in a list under it, and picking one fills the field with it. A row given `render` or `onClick` opens something instead: a link goes to its page and an action runs, the panel closes, and the field keeps what was typed.

It is built from the Combobox parts, without the arrow and the tick. A Combobox makes people pick one option from a list; a SearchField lets them type anything. Put a search icon in the input's `leading` slot and name the field with `aria-label`.

## Not supported

- A chosen option — The value is the text. When people must pick one option from a list, use a Combobox.
- An arrow to open the list — The list only suggests, so it opens when there is something to suggest.

## Example

```tsx
"use client";

import { SearchField, SearchFieldContent, SearchFieldEmpty, SearchFieldInput, SearchFieldItem, SearchFieldList, iconStroke } from "@kushagradhawan/kookie-ui-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";

const pages = ["Payments", "Payouts", "Balances", "Customers", "Products", "Invoices", "Subscriptions"];

export default function Example() {
  return (
    <SearchField items={pages}>
      <SearchFieldInput aria-label="Search" placeholder="Search" leading={<HugeiconsIcon icon={Search01Icon} strokeWidth={iconStroke} aria-hidden />} />
      <SearchFieldContent>
        <SearchFieldEmpty>No results</SearchFieldEmpty>
        <SearchFieldList>
          {(page: string) => (
            <SearchFieldItem key={page} value={page}>
              {page}
            </SearchFieldItem>
          )}
        </SearchFieldList>
      </SearchFieldContent>
    </SearchField>
  );
}
```

## Topics

Every symbol this component exports, grouped by the job it does. Each one carries the props it declares.

### Typing

#### SearchField

SearchField is a search box that keeps what you type and suggests matches under it.

| Prop | Type | What it does |
| --- | --- | --- |
| `children?` | `React.ReactNode` | A `<SearchFieldInput>` and a `<SearchFieldContent>`. |
| `defaultOpen?` | `boolean` | Whether the panel is open at the start, when the field controls it. |
| `defaultValue?` | `string` | The text at the start, when the field controls its own text. |
| `disabled?` | `boolean` | Turns off the field. |
| `filter?` | `((item: T, query: string) => boolean) \| null` | A function that decides which items match the text. |
| `items` | `readonly (T \| ComboboxOptionGroup<T>)[]` | The suggestions, as strings or `{ value, label }` objects, flat or in groups (`{ value, items }`). |
| `onOpenChange?` | `(open: boolean, details: ComboboxOpenChangeDetails) => void` | Called when the panel opens or closes. |
| `onValueChange?` | `(value: string) => void` | Called with the text whenever it changes, by typing or by picking a suggestion. |
| `open?` | `boolean` | Whether the panel is open, when you control it. |
| `openOnInputClick?` | `boolean` | Opens the panel when the field is pressed, before anything is typed. |
| `size?` | `"1" \| "2" \| "3" \| "4"` | Sets the size of the field and the panel. |
| `value?` | `string` | The typed text, when you control it. |

#### SearchFieldInput

The field people type in. Put a search icon in `leading` and name it with `aria-label`

It declares no props of its own. What it takes arrives from a shared type or from the primitive it is built on.

### Suggesting

#### SearchFieldContent

The panel of suggestions under the field. It opens when something matches

It declares no props of its own. What it takes arrives from a shared type or from the primitive it is built on.

#### SearchFieldList

The suggestions that match. It calls your function once for each one

It declares no props of its own. What it takes arrives from a shared type or from the primitive it is built on.

#### SearchFieldItem

One suggestion. Picking it fills the field with its text, unless it has `render` (a link) or `onClick` (an action), which open something instead

| Prop | Type | What it does |
| --- | --- | --- |
| `children?` | `React.ReactNode` | The text of the row. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `disabled?` | `boolean` | Turns off the option, so you can't choose it. |
| `leading?` | `React.ReactNode` | Content before the label, such as an icon or a logo. |
| `onClick?` | `(event: React.MouseEvent<HTMLElement>) => void` | Runs when the row is picked, by a press or by Enter. |
| `render?` | `RenderElement` | The element to render the row as, such as an `<a href>` or your framework's link component. |
| `style?` | `React.CSSProperties` | Inline styles, merged last, so your value wins over anything the component resolved. |
| `trailing?` | `React.ReactNode` | Content at the far end of the row, such as a price or a count. |
| `value` | `ComboboxOption` | The option that this row chooses. |

#### SearchFieldEmpty

What the panel says when nothing matches, such as "No results"

It declares no props of its own. What it takes arrives from a shared type or from the primitive it is built on.
