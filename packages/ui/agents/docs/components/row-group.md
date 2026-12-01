# Row Group

RowGroup is one group of settings in a grouped list: a label, a box of rows, and an optional note.

Job: Arrange. Place things on the page. This is your job, not the person's. A pattern: it owns the decisions this job needs.

```tsx
<RowGroup label="Notifications" note="We only email you about your projects.">
  <Row render={<label />} trailing={<Switch />}>Email</Row>
</RowGroup>
```

## Overview

Use a RowGroup for one group of settings, inside a `GroupedList`. It shows a label, a box holding the rows with a divider between each pair, and an optional note under the box. The label also names the group for screen readers.

The box is a ground: a shade off the region, with no border. It is only seen inside a `GroupedList`, and outside one it warns in development.

The rows are ordinary `Row`s, and the box is their box, so a control in a row drops its own. A switch, a select, a number field, a checkmark or an arrow sits at the row's trailing edge. A text field starts right after the label. A slider, a segmented control or a text area takes the whole row, and the group's label names it. A number field keeps its box, because its − and + are what you press.

For a setting that turns on and off, render the Row as a `label` with a `Switch` in `trailing`, so a press anywhere on the row toggles it. For a row that goes somewhere, render it as a link with an arrow, or use a `NavigatorLink` inside a `Navigator`. Use the note for a consequence or a limit, not to repeat the label.

## Not supported

- Its own row props — The rows are `Row`s with their own props, so there is one way to write a row inside a group and outside one.
- A divider style — The dividers are the system's one line. A thicker or full-width divider would read as a break between groups, which is what the space between two RowGroups is for.
- A border — The box is a ground, and its fill already separates it from the region around it.
- A header action — An action that belongs to the whole group goes in a row of its own, or in the toolbar above the page.

## Example

```tsx
"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  GroupedList,
  Row,
  RowGroup,
  SegmentedControl,
  SegmentedItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Slider,
  Stack,
  Switch,
  TextField,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

import { ChevronRightIcon } from "../app/icons";

const VIEWS = { list: "List", board: "Board", calendar: "Calendar" };

// A grouped list fills the region it is the body of, so the example is the region: a dialog
// whose body is a GroupedList. The panel places the title, the floating band and the scroll.
export default function Example() {
  return (
    <Dialog>
      <DialogTrigger render={<Button emphasis="medium">Settings</Button>} />
      <DialogContent style={{ maxHeight: "32rem" }}>
        <Toolbar>
          <ToolbarTitle render={<DialogTitle />}>Settings</ToolbarTitle>
          <DialogClose
            render={
              <ToolbarButton iconOnly aria-label="Close">
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={iconStroke} aria-hidden />
              </ToolbarButton>
            }
          />
        </Toolbar>
        <GroupedList>
          <Stack gap="6">
            <RowGroup label="Profile">
              <Row render={<div />} trailing={<TextField defaultValue="Apollo" aria-label="Name" />}>
                Name
              </Row>
              <Row
                render={<div />}
                trailing={
                  <Select defaultValue="board" items={VIEWS}>
                    <SelectTrigger aria-label="Default view" />
                    <SelectContent>
                      {Object.entries(VIEWS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                }
              >
                Default view
              </Row>
            </RowGroup>
            <RowGroup label="Appearance">
              <Row
                render={<div />}
                trailing={
                  <SegmentedControl defaultValue="auto" aria-label="Appearance">
                    <SegmentedItem value="light">Light</SegmentedItem>
                    <SegmentedItem value="dark">Dark</SegmentedItem>
                    <SegmentedItem value="auto">Auto</SegmentedItem>
                  </SegmentedControl>
                }
              />
            </RowGroup>
            <RowGroup label="Text size">
              <Row render={<div />} trailing={<Slider defaultValue={50} aria-label="Text size" />} />
            </RowGroup>
            <RowGroup label="Editor">
              <Row render={<label />} trailing={<Switch defaultChecked />}>
                Show word count
              </Row>
              <Row render={<label />} trailing={<Switch />}>
                Wrap long lines
              </Row>
            </RowGroup>
            <RowGroup label="Notifications" note="We only email you about your own projects.">
              <Row render={<label />} trailing={<Switch defaultChecked />}>
                Email
              </Row>
              <Row render={<label />} trailing={<Switch />}>
                Push
              </Row>
            </RowGroup>
            <RowGroup label="Account">
              <Row render={<a href="#password" />} trailing={<ChevronRightIcon />}>
                Password
              </Row>
              <Row tone="destructive">Sign out</Row>
            </RowGroup>
          </Stack>
        </GroupedList>
      </DialogContent>
    </Dialog>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `children` | `React.ReactNode` | The rows, usually `Row`s. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `label?` | `string` | A short label above the rows, such as "Notifications". |
| `note?` | `React.ReactNode` | A sentence under the rows that says something the rows can't: a consequence, a limit or who sees it. |
| `size?` | `"1" \| "2" \| "3" \| "4"` | Sets the size of the rows' box and dividers. |
| `style?` | `React.CSSProperties` | Inline styles, merged last, so your value wins over anything the component resolved. |
