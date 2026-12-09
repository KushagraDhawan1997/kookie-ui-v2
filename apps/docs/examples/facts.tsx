import { Fact, Facts } from "@kushagradhawan/kookie-ui-react";

// A file's details: each label beside its value.
export default function Example() {
  return (
    <Facts>
      <Fact label="Kind">PDF document</Fact>
      <Fact label="Size">2.4 MB on disk</Fact>
      <Fact label="Where">Macintosh HD, Users, maya, Documents</Fact>
      <Fact label="Modified">Today at 09:41</Fact>
    </Facts>
  );
}
