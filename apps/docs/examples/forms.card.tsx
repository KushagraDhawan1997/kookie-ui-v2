import {
  Card,
  Checkbox,
  Field,
  FieldItem,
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
    <Card size="3">
      <Stack gap="6">
        {/* A card's title goes in a toolbar written first, its actions in one written last:
            the card puts both on its outer line. */}
        <Toolbar>
          <ToolbarTitle>New project</ToolbarTitle>
        </Toolbar>
        <Text size="3" emphasis="medium">Anyone in the workspace can open it.</Text>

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
          <Flex flexGrow="1" justify="flex-end" gap="3">
            <ToolbarButton>Cancel</ToolbarButton>
            <ToolbarButton tone="accent" emphasis="loud">Create project</ToolbarButton>
          </Flex>
        </Toolbar>
      </Stack>
    </Card>
  );
}
