import {
  Card,
  Field,
  FieldDescription,
  FieldLabel,
  Flex,
  SegmentedControl,
  SegmentedItem,
  Stack,
  TextField,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
  type Size,
} from "@kushagradhawan/kookie-ui-react";

// The parts in the order the anatomy drawing shows them: a toolbar with the title, the
// fields, and a toolbar with the action. A card's title and actions go in toolbars written
// first and last, so they sit on the card's outer line.
export default function Example({
  size = "2",
  backdrop = false,
}: {
  size?: Size;
  backdrop?: boolean;
}) {
  return (
    <Card size={size} backdrop={backdrop} style={{ width: "100%", maxWidth: "36rem" }}>
      <Stack gap="5">
        <Toolbar>
          <ToolbarTitle>Workspace</ToolbarTitle>
        </Toolbar>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <TextField defaultValue="Kookie Studio" />
          <FieldDescription>Shown on invitations and invoices.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Visibility</FieldLabel>
          <SegmentedControl defaultValue="team" aria-label="Visibility">
            <SegmentedItem value="private">Private</SegmentedItem>
            <SegmentedItem value="team">Team</SegmentedItem>
          </SegmentedControl>
        </Field>
        <Toolbar aria-label="Actions">
          <Flex flexGrow="1" justify="flex-end">
            <ToolbarButton emphasis="loud">Save</ToolbarButton>
          </Flex>
        </Toolbar>
      </Stack>
    </Card>
  );
}
