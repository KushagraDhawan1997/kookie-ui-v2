"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Button, Row, Search, SearchEmpty, Stack, Text, iconStroke } from "@kushagradhawan/kookie-ui-react";

// Rebuilt from Claude's "Searching chats" (web): the field sits above your
// chat history, a line counts the matches, and the list shrinks as you type.
// We borrow the structure only, never the look.
type Chat = { id: string; title: string; when: string };

const CHATS: Chat[] = [
  { id: "1", title: "Build a pet traits generator", when: "21 sec ago" },
  { id: "2", title: "Build a dev companion", when: "1 min ago" },
  { id: "3", title: "Build your digital coding pet", when: "1 min ago" },
  { id: "4", title: "Plan a weekend in Lisbon", when: "2 days ago" },
  { id: "5", title: "Summarize the onboarding notes", when: "Last week" },
];

export default function Example() {
  const [query, setQuery] = React.useState("build");
  const words = query.trim().toLowerCase();
  const matches = CHATS.filter((chat) => chat.title.toLowerCase().includes(words));

  return (
    <Stack gap="5" style={{ minWidth: "24rem" }}>
      <Search
        results="page"
        label="Search chats"
        placeholder="Search your chats"
        query={query}
        onQueryChange={setQuery}
        leading={<HugeiconsIcon icon={Search01Icon} strokeWidth={iconStroke} aria-hidden />}
      />
      {matches.length > 0 ? (
        <Stack gap="3">
          {words ? (
            <Text size="2" emphasis="quiet">
              {matches.length} chats matching “{query.trim()}”
            </Text>
          ) : null}
          <Stack gap="1">
            {matches.map((chat) => (
              <Row
                key={chat.id}
                render={<a href={`#chat-${chat.id}`} />}
                trailing={<Text size="2" emphasis="quiet">{chat.when}</Text>}
              >
                {chat.title}
              </Row>
            ))}
          </Stack>
        </Stack>
      ) : (
        <SearchEmpty>
          <Text>No chats match “{query.trim()}”.</Text>
          <Button emphasis="medium" onClick={() => setQuery("")}>
            Show all chats
          </Button>
        </SearchEmpty>
      )}
    </Stack>
  );
}
