import { ColorField, Field, FieldLabel, Stack } from "@kushagradhawan/kookie-ui-react";

export default function Example() {
  return (
    <Stack gap="5">
      <Field>
        <FieldLabel>Fill</FieldLabel>
        <ColorField defaultValue="#1e88e5" />
      </Field>
      <Field>
        <FieldLabel>Stroke</FieldLabel>
        <ColorField defaultValue="#ffffff" />
      </Field>
    </Stack>
  );
}
