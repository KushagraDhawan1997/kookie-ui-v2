"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Button, Row, Search, SearchEmpty, Stack, Text, iconStroke } from "@kushagradhawan/kookie-ui-react";

// Borrows its structure from Claude's "Searching chats" (web): a field above
// the list, and the list itself shrinks as you type. Nothing new opens.
const FILES = ["Invoice March.pdf", "Invoice April.pdf", "Brand guide.pdf", "Roadmap.key", "Team photo.jpg"];

export default function Example() {
  const [query, setQuery] = React.useState("");
  const words = query.trim().toLowerCase();
  const matches = FILES.filter((file) => file.toLowerCase().includes(words));

  return (
    <Stack gap="3" style={{ minWidth: "20rem" }}>
      <Search
        results="page"
        label="Search files"
        placeholder="Invoice March"
        query={query}
        onQueryChange={setQuery}
        leading={<HugeiconsIcon icon={Search01Icon} strokeWidth={iconStroke} aria-hidden />}
      />
      {matches.length > 0 ? (
        <Stack gap="1">
          {matches.map((file) => (
            <Row key={file}>{file}</Row>
          ))}
        </Stack>
      ) : (
        <SearchEmpty>
          <Text>No files match “{query}”.</Text>
          <Button emphasis="medium" onClick={() => setQuery("")}>
            Show all files
          </Button>
        </SearchEmpty>
      )}
    </Stack>
  );
}
