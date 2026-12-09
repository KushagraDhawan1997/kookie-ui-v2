# Quickstart

```tsx
"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Stack,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

import Access from "./quickstart.access";
import Format from "./quickstart.format";
import Mode, { type ShareMode } from "./quickstart.mode";
import Send from "./quickstart.send";

/** A share panel in the shape of the Share panel in Apple's Pages: work on it together or
 *  send a copy, who can access it, then how it goes out. Placeholder document. */
export default function Share() {
  const [mode, setMode] = React.useState<ShareMode>("collaborate");
  return (
    <Dialog>
      <DialogTrigger render={<Button emphasis="medium">Share</Button>} />
      <DialogContent>
        <Toolbar>
          <ToolbarTitle render={<DialogTitle />}>Share Q4 roadmap</ToolbarTitle>
          <DialogClose
            render={
              <ToolbarButton iconOnly aria-label="Close">
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={iconStroke} aria-hidden />
              </ToolbarButton>
            }
          />
        </Toolbar>
        <Stack gap="7">
          <Stack gap="6">
            <Mode value={mode} onValueChange={setMode} />
            {mode === "collaborate" ? <Access /> : <Format />}
          </Stack>
          <Send copy={mode === "copy"} />
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
```
## What job does the screen do?

Sharing is a short task that needs the person's attention until it's done, so it's a `Dialog`.
On a phone, a dialog opens as a sheet from the bottom.

## Collaborate, or send a copy?

Two short options, both visible, one always chosen: a `SegmentedControl`.
```tsx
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
```
## Who can do what?

Each setting has a few options and little room, so it's a `Select`. A copy is a file, so Send
copy asks for its format instead.
```tsx
import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Stack,
} from "@kushagradhawan/kookie-ui-react";

/** Who can open the document, and what they can do once it's open. */
export default function Access() {
  return (
    <Stack gap="4" style={{ inlineSize: "100%", maxInlineSize: "24rem" }}>
      <Field>
        <FieldLabel>Access</FieldLabel>
        <Select defaultValue="invited" items={{ invited: "Only invited people", link: "Anyone with the link" }}>
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="invited">Only invited people</SelectItem>
            <SelectItem value="link">Anyone with the link</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Permission</FieldLabel>
        <Select defaultValue="edit" items={{ edit: "Can make changes", view: "View only" }}>
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="edit">Can make changes</SelectItem>
            <SelectItem value="view">View only</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </Stack>
  );
}
```
## How does it go out?

One button per way to send, at the end of the panel and set apart from the settings by more
space. None is louder than the others, because the person picks whichever fits.
```tsx
import { HugeiconsIcon } from "@hugeicons/react";
import { Download04Icon, Link01Icon, Mail01Icon, Message01Icon } from "@hugeicons/core-free-icons";
import { Button, Stack, iconStroke } from "@kushagradhawan/kookie-ui-react";

const icon = (glyph: typeof Mail01Icon) => <HugeiconsIcon icon={glyph} strokeWidth={iconStroke} aria-hidden />;

/** The ways it goes out, one under the other at the end of the panel. None is louder than the others: the person picks
 *  one. A copy is a file, so it can be saved instead of linked. */
export default function Send({ copy = false }: { copy?: boolean }) {
  return (
    <Stack gap="2" style={{ inlineSize: "100%", maxInlineSize: "24rem" }}>
      <Button emphasis="medium" leading={icon(Message01Icon)}>
        Message
      </Button>
      <Button emphasis="medium" leading={icon(Mail01Icon)}>
        Email
      </Button>
      {copy ? (
        <Button emphasis="medium" leading={icon(Download04Icon)}>
          Save
        </Button>
      ) : (
        <Button emphasis="medium" leading={icon(Link01Icon)}>
          Copy link
        </Button>
      )}
    </Stack>
  );
}
```
## What you didn't write

- **The top row:** the title and Close sit in a `Toolbar`, the row every panel has.
- **Labels:** `Field` connects each label to its control, so you write no `id` and no `htmlFor`.
- **Colours, pixel sizes or breakpoints:** `emphasis` says how much each control stands out, and
  the theme sets the colour and the size for a mouse or a finger.
- **The panel's behaviour:** focus, Escape, the scrim and the sheet on a phone come with
  `Dialog`.

## Where to go next

Read [Composition](/start/composition) and the pattern chapters, then browse the
[components](/components) by job.
