"use client";

import * as React from "react";
import { Card, Flex, Progress, Stack, Text, Toolbar, ToolbarButton, ToolbarTitle } from "@kushagradhawan/kookie-ui-react";

const TOTAL = 24;

export default function Example() {
  const [uploaded, setUploaded] = React.useState(0);
  const [uploading, setUploading] = React.useState(false);
  const done = uploaded === TOTAL;

  React.useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => {
      setUploaded((n) => {
        if (n + 1 >= TOTAL) setUploading(false);
        return Math.min(n + 1, TOTAL);
      });
    }, 120);
    return () => clearInterval(timer);
  }, [uploading]);

  const start = () => {
    setUploaded(0);
    setUploading(true);
  };

  return (
    <Card size="3" style={{ maxWidth: "24rem" }}>
      <Stack gap="4">
        <Toolbar>
          <ToolbarTitle>Import files</ToolbarTitle>
        </Toolbar>

        {done ? (
          <Text size="3" tone="success">Imported {TOTAL} files.</Text>
        ) : (
          <Stack gap="2">
            <Progress value={uploading ? (uploaded / TOTAL) * 100 : null} aria-label="Importing files" />
            <Text size="2" emphasis="medium">
              {uploaded} of {TOTAL} files
            </Text>
          </Stack>
        )}

        <Toolbar aria-label="Actions">
          <Flex flexGrow="1" justify="flex-end">
            <ToolbarButton emphasis="loud" loading={uploading} onClick={start}>
              {done ? "Import again" : "Import"}
            </ToolbarButton>
          </Flex>
        </Toolbar>
      </Stack>
    </Card>
  );
}
