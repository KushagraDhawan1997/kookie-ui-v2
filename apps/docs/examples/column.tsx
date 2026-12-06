import {
  Button,
  Column,
  Field,
  FieldLabel,
  Flex,
  Heading,
  Stack,
  TextField,
} from "@kushagradhawan/kookie-ui-react";

// A profile form in a narrow column. However wide the pane, the form keeps its width and
// sits in the middle, and the heading, labels and fields share the column's edge.
export default function Example() {
  return (
    <Column size="1">
      <Stack gap="5">
        <Heading size="6">Profile</Heading>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <TextField defaultValue="Asha Rao" />
        </Field>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <TextField type="email" defaultValue="asha@example.com" />
        </Field>
        <Flex justify="flex-end">
          <Button emphasis="loud">Save</Button>
        </Flex>
      </Stack>
    </Column>
  );
}
