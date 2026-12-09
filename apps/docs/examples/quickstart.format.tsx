import { Field, FieldLabel, Select, SelectContent, SelectItem, SelectTrigger } from "@kushagradhawan/kookie-ui-react";

/** A copy is a file, so the person picks what kind. */
export default function Format() {
  return (
    <Field style={{ inlineSize: "100%", maxInlineSize: "24rem" }}>
      <FieldLabel>Format</FieldLabel>
      <Select defaultValue="pages" items={{ pages: "Pages", pdf: "PDF", word: "Word" }}>
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="pages">Pages</SelectItem>
          <SelectItem value="pdf">PDF</SelectItem>
          <SelectItem value="word">Word</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
