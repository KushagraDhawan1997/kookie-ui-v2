import { DatePicker, Field, FieldLabel } from "@kushagradhawan/kookie-ui-react";

export default function Example() {
  return (
    <Field>
      <FieldLabel>Due date</FieldLabel>
      <DatePicker placeholder="No due date" defaultValue="2026-12-18" />
    </Field>
  );
}
