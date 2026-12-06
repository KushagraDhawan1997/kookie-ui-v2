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
