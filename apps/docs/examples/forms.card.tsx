import {
  Card,
  Checkbox,
  Field,
  FieldItem,
  FieldLabel,
  Flex,
  Heading,
  Stack,
  Text,
  TextField,
  Toolbar,
  ToolbarButton,
} from "@kushagradhawan/kookie-ui-react";

export default function Example() {
  return (
    <Card size="3">
      <Stack gap="6">
        {/* Written like a dialog: no top toolbar, because the card has no buttons up there.
            The title and its description sit together, and the action goes in a toolbar
            written last, which the card puts on its outer line. */}
        <Stack gap="2">
          <Heading>New project</Heading>
          <Text size="3" emphasis="medium">Anyone in the workspace can open it.</Text>
        </Stack>

        <Stack gap="5">
          <Field size="3">
            <FieldLabel>Project name</FieldLabel>
            <TextField required />
          </Field>
          <Field size="3">
            <FieldItem>
              <Checkbox />
              <FieldLabel>Keep it private for now</FieldLabel>
            </FieldItem>
          </Field>
        </Stack>

        <Toolbar aria-label="Actions">
          <Flex flexGrow="1" justify="flex-end">
            <ToolbarButton emphasis="loud">Create project</ToolbarButton>
          </Flex>
        </Toolbar>
      </Stack>
    </Card>
  );
}
