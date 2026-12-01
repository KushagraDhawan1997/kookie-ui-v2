"use client";

import { GroupedList, Row, RowGroup, Stack, Switch } from "@kushagradhawan/kookie-ui-react";

export default function Example() {
  return (
    <GroupedList aria-label="Settings" style={{ maxWidth: "26rem", blockSize: "22rem" }}>
      <Stack gap="6">
        <RowGroup label="Display">
          <Row render={<label />} trailing={<Switch />}>
            Increase contrast
          </Row>
          <Row render={<label />} trailing={<Switch defaultChecked />}>
            Reduce transparency
          </Row>
        </RowGroup>
        <RowGroup label="Editor" note="Applies to every document.">
          <Row render={<label />} trailing={<Switch defaultChecked />}>
            Show word count
          </Row>
          <Row render={<label />} trailing={<Switch />}>
            Wrap long lines
          </Row>
        </RowGroup>
      </Stack>
    </GroupedList>
  );
}
