import {
  Card,
  Field,
  FieldDescription,
  FieldLabel,
  Flex,
  Stack,
  Text,
  TextField,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
} from "@kushagradhawan/kookie-ui-react";

export default function Example() {
  return (
    <Card size="3" style={{ maxWidth: "28rem" }}>
      <Stack gap="5">
        <Toolbar>
          <ToolbarTitle>Workspace name</ToolbarTitle>
        </Toolbar>
        <Text size="2" emphasis="medium">
          Members see this name in invitations and on invoices.
        </Text>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <TextField defaultValue="Kookie Studio" />
          <FieldDescription>Use 32 characters or fewer.</FieldDescription>
        </Field>
        <Toolbar aria-label="Actions">
          <Flex flexGrow="1" justify="flex-end" gap="2">
            <ToolbarButton emphasis="quiet">Cancel</ToolbarButton>
            <ToolbarButton emphasis="loud">Save changes</ToolbarButton>
          </Flex>
        </Toolbar>
      </Stack>
    </Card>
  );
}
