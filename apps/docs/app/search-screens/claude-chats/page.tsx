"use client";
/**
 * Rebuilt from Claude's "Searching chats" (web, Mobbin flow T25): the chat history page has its
 * title and New chat at the top, the field sits above the list of chats, a line counts the
 * matches with Select beside it, and the list itself shrinks as you type. A thin rail at the left
 * holds the app's places.
 *
 * results="page": the search only narrows a list already on this screen (his core rule 1;
 * PLAN "The one answer"). Nothing opens, on a phone too (his 22:54 "yeah agreed").
 */
import * as React from "react";
import { Chatting01Icon, Folder01Icon, Layers01Icon, PlusSignIcon, Search01Icon } from "@hugeicons/core-free-icons";
import {
  Button,
  Column,
  Flex,
  Page,
  Row,
  Search,
  SearchEmpty,
  Shell,
  ShellContent,
  ShellPaneHeader,
  ShellRail,
  ShellRailItem,
  ShellRailList,
  ShellScroll,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
} from "@kushagradhawan/kookie-ui-react";

import { icon } from "../shared";

type Chat = { id: string; title: string; when: string };

const CHATS: Chat[] = [
  { id: "pet-traits", title: "Build a pet traits generator", when: "Last message 21 seconds ago" },
  { id: "dev-companion", title: "Build a dev companion", when: "Last message 1 minute ago" },
  { id: "coding-pet", title: "Build your digital coding pet", when: "Last message 1 minute ago" },
  { id: "lisbon", title: "Plan a weekend in Lisbon", when: "Last message 2 days ago" },
  { id: "onboarding", title: "Summarize the onboarding notes", when: "Last message 5 days ago" },
  { id: "invoice", title: "Draft a reminder for the March invoice", when: "Last message 2 weeks ago" },
];

export default function ClaudeChats() {
  const [query, setQuery] = React.useState("build");
  const words = query.trim().toLowerCase();
  const matches = CHATS.filter((chat) => chat.title.toLowerCase().includes(words));

  return (
    <Shell>
      <ShellRail aria-label="Claude">
        <ShellRailList>
          <ShellRailItem label="Chats" current>
            {icon(Chatting01Icon)}
          </ShellRailItem>
          <ShellRailItem label="Projects">{icon(Folder01Icon)}</ShellRailItem>
          <ShellRailItem label="Artifacts">{icon(Layers01Icon)}</ShellRailItem>
        </ShellRailList>
      </ShellRail>

      <ShellContent>
        <ShellPaneHeader float>
          {/* The band stands in the list's column, as Claude's New chat sits on the list's right
              edge (RULES.md 90). */}
          <Column size="2">
            <Toolbar backdrop>
              <ToolbarTitle />
              <ToolbarButton emphasis="loud" leading={icon(PlusSignIcon)}>
                New chat
              </ToolbarButton>
            </Toolbar>
          </Column>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Column size="2">
            <Page title={"Your chat\u00a0history"}>
              <Stack gap="5">
                <Search
                  results="page"
                  label="Search chats"
                  placeholder="Search your chats"
                  query={query}
                  onQueryChange={setQuery}
                  leading={icon(Search01Icon)}
                />
                {matches.length > 0 ? (
                  <Stack gap="3">
                    <Flex align="center" gap="3">
                      <Text size="2" emphasis="medium">
                        {words ? `${matches.length} chats matching “${query.trim()}”` : `${matches.length} chats`}
                      </Text>
                      <Button emphasis="quiet">Select</Button>
                    </Flex>
                    <Stack gap="1">
                      {matches.map((chat) => (
                        <Row key={chat.id} render={<a href={`#chat-${chat.id}`} />}>
                          <Stack gap="0">
                            <Text size="3">{chat.title}</Text>
                            <Text size="2" emphasis="medium">
                              {chat.when}
                            </Text>
                          </Stack>
                        </Row>
                      ))}
                    </Stack>
                  </Stack>
                ) : (
                  <SearchEmpty>
                    <Stack gap="3" align="start">
                      <Text>No chats match “{query.trim()}”.</Text>
                      <Button onClick={() => setQuery("")}>Show all chats</Button>
                    </Stack>
                  </SearchEmpty>
                )}
              </Stack>
            </Page>
          </Column>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}
