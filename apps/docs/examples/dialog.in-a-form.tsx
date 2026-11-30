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
  Field,
  FieldDescription,
  FieldLabel,
  Flex,
  Stack,
  TextField,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

// A new label for an issue tracker, after GitHub's New label form. Control `open` so the
// dialog closes only after the form is submitted; the form wraps the fields, so Enter
// submits it, and the action in the bottom toolbar names the form it submits.
export default function Example() {
  const [open, setOpen] = React.useState(false);
  const formId = React.useId();
  const [color, setColor] = React.useState("#d73a4a");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button emphasis="medium">New label</Button>} />
      <DialogContent>
        <Toolbar>
          <ToolbarTitle />
          <DialogClose
            render={
              <ToolbarButton iconOnly aria-label="Close">
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={iconStroke} aria-hidden />
              </ToolbarButton>
            }
          />
        </Toolbar>
        <DialogTitle>New label</DialogTitle>
        <Stack
          gap="5"
          render={
            <form
              id={formId}
              onSubmit={(event) => {
                event.preventDefault();
                setOpen(false);
              }}
            />
          }
        >
          <Field>
            <FieldLabel>Name</FieldLabel>
            <TextField defaultValue="bug" required />
          </Field>
          <Field>
            <FieldLabel>Description</FieldLabel>
            <TextField defaultValue="Something isn’t working" />
            <FieldDescription>Shown when someone hovers the label.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Colour</FieldLabel>
            <TextField
              value={color}
              onChange={(event) => setColor(event.target.value)}
              leading={
                <span
                  aria-hidden
                  style={{
                    display: "block",
                    inlineSize: "var(--icon-size-2)",
                    blockSize: "var(--icon-size-2)",
                    borderRadius: "var(--radius-full)",
                    background: color,
                  }}
                />
              }
            />
          </Field>
        </Stack>
        <Toolbar aria-label="Actions">
          <Flex flexGrow="1" justify="flex-end">
            <ToolbarButton type="submit" form={formId} emphasis="loud">
              Create label
            </ToolbarButton>
          </Flex>
        </Toolbar>
      </DialogContent>
    </Dialog>
  );
}
