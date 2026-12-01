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
