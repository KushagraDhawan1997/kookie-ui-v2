import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Stack,
} from "@kushagradhawan/kookie-ui-react";

/** Who can open the document, and what they can do once it's open. */
export default function Access() {
  return (
    <Stack gap="4" style={{ inlineSize: "100%", maxInlineSize: "24rem" }}>
      <Field>
        <FieldLabel>Access</FieldLabel>
        <Select defaultValue="invited" items={{ invited: "Only invited people", link: "Anyone with the link" }}>
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="invited">Only invited people</SelectItem>
            <SelectItem value="link">Anyone with the link</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Permission</FieldLabel>
        <Select defaultValue="edit" items={{ edit: "Can make changes", view: "View only" }}>
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="edit">Can make changes</SelectItem>
            <SelectItem value="view">View only</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </Stack>
  );
}
