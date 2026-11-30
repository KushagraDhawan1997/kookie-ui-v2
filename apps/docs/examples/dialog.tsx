import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Flex,
  Field,
  FieldDescription,
  FieldLabel,
  SegmentedControl,
  SegmentedItem,
  Stack,
  TextField,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";
import type { Size } from "@kushagradhawan/kookie-ui-react";

// The parts in the order the anatomy drawing shows them: a band with Close, the title and
// description, the fields, and the action row.
export default function Example({ size = "2" }: { size?: Size }) {
  return (
    <Dialog size={size}>
      <DialogTrigger render={<Button emphasis="medium">Project settings</Button>} />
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
        <DialogTitle>Project settings</DialogTitle>
        <DialogDescription>Changes apply to everyone in the workspace.</DialogDescription>
        <Stack gap="6">
          <Field>
            <FieldLabel>Name</FieldLabel>
            <TextField defaultValue="Kookie" />
            <FieldDescription>Up to 40 characters.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Visibility</FieldLabel>
            <SegmentedControl defaultValue="team" aria-label="Visibility">
              <SegmentedItem value="private">Private</SegmentedItem>
              <SegmentedItem value="team">Team</SegmentedItem>
            </SegmentedControl>
          </Field>
        </Stack>
        <Toolbar aria-label="Actions">
          <Flex flexGrow="1" justify="flex-end">
            <DialogClose render={<ToolbarButton emphasis="loud">Save</ToolbarButton>} />
          </Flex>
        </Toolbar>
      </DialogContent>
    </Dialog>
  );
}
