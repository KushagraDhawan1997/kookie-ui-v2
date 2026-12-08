"use client";
/**
 * Rebuilt from ChatGPT's "Searching ChatGPT" (iOS, Mobbin flow T28): the chats list is the first
 * screen on a phone, with ChatGPT and the account at the top, Images and Apps, then Projects and
 * Recents; search opens its own full page with the field at the top, Close at its end, and the
 * person's projects and chats listed under it. On a wide window the same list is the sidebar
 * beside the open chat.
 *
 * results="dropdown": these are the person's own chats (his item 10), so on a wide window they
 * drop down under the field, and on a narrow one a tap on the field opens the full page ChatGPT
 * shows (his item 8; the Search part decides at the tap). A lone search does not take the bar, so
 * the field sits at the top of the list (RULES.md 47). The floating Chat button becomes New chat
 * in the top bar (RULES.md 16 and 52).
 */
import * as React from "react";
import {
  BubbleChatIcon,
  DashboardSquare01Icon,
  Folder01Icon,
  FolderAddIcon,
  Image01Icon,
  PencilEdit02Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import {
  Avatar,
  Flex,
  Page,
  Search,
  SearchEmpty,
  SearchItem,
  Shell,
  ShellBack,
  ShellContent,
  ShellNavGroup,
  ShellNavItem,
  ShellPaneHeader,
  ShellScroll,
  ShellSidebar,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
  type SearchOptionGroup,
} from "@kushagradhawan/kookie-ui-react";

import { icon } from "../shared";

type Found = { value: string; label: string; kind: "project" | "chat" };

const PROJECTS = ["Recipes", "Kitchen renovation"];
const RECENTS = [
  "Cafe mocha recipe",
  "Test confirmation email",
  "Logo for a bakery",
  "Gestalt principles",
  "Vaquita infographic",
  "Group chat about the trip",
  "Sourdough starter",
];

const FOUND: SearchOptionGroup<Found>[] = [
  { value: "Projects", items: PROJECTS.map((label) => ({ value: `project-${label}`, label, kind: "project" as const })) },
  { value: "Chats", items: RECENTS.map((label) => ({ value: `chat-${label}`, label, kind: "chat" as const })) },
];

export default function ChatGPTChats() {
  const [query, setQuery] = React.useState("");
  const [openChat, setOpenChat] = React.useState<string | null>(null);

  return (
    <Shell>
      <ShellSidebar
        aria-label="Chats"
        collapse="stack"
        view={openChat ? "content" : "sidebar"}
        onViewChange={(view) => {
          if (view === "sidebar") setOpenChat(null);
        }}
      >
        <ShellPaneHeader>
          <Toolbar backdrop>
            <ToolbarTitle>ChatGPT</ToolbarTitle>
            <Flex align="center" gap="2">
              <ToolbarButton iconOnly aria-label="New chat">
                {icon(PencilEdit02Icon)}
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="Priya Nair, account">
                <Avatar fallback="PN" size="2" />
              </ToolbarButton>
            </Flex>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll>
          <Stack gap="5">
            <Search<Found>
              results="dropdown"
              label="Search chats"
              placeholder="Search"
              query={query}
              onQueryChange={setQuery}
              leading={icon(Search01Icon)}
              items={FOUND}
              renderItem={(found) => (
                <SearchItem
                  key={found.value}
                  value={found}
                  leading={icon(found.kind === "project" ? Folder01Icon : BubbleChatIcon)}
                  onClick={() => setOpenChat(found.label)}
                >
                  {found.label}
                </SearchItem>
              )}
              empty={
                <SearchEmpty>
                  <Text>No chats match “{query.trim()}”. Search a word from the chat, not its title.</Text>
                </SearchEmpty>
              }
            />
            <ShellNavGroup>
              <ShellNavItem leading={icon(Image01Icon)}>Images</ShellNavItem>
              <ShellNavItem leading={icon(DashboardSquare01Icon)}>Apps</ShellNavItem>
            </ShellNavGroup>
            <ShellNavGroup label="Projects">
              <ShellNavItem leading={icon(FolderAddIcon)}>New project</ShellNavItem>
              {PROJECTS.map((label) => (
                <ShellNavItem key={label} leading={icon(Folder01Icon)}>
                  {label}
                </ShellNavItem>
              ))}
            </ShellNavGroup>
            <ShellNavGroup label="Recents">
              {RECENTS.map((label) => (
                <ShellNavItem key={label} current={openChat === label} onClick={() => setOpenChat(label)}>
                  {label}
                </ShellNavItem>
              ))}
            </ShellNavGroup>
          </Stack>
        </ShellScroll>
      </ShellSidebar>

      <ShellContent>
        <ShellPaneHeader>
          <Toolbar>
            <Flex align="center" gap="2">
              <ShellBack aria-label="Back to chats" />
              <ToolbarTitle />
            </Flex>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll>
          <Page title={openChat ?? "Cafe mocha recipe"}>
            <Stack gap="3">
              <Text size="3">
                Warm 240 ml of milk, melt 20 g of dark chocolate into it, and pour in a double espresso.
              </Text>
              <Text size="3">Top with whipped cream and a little cocoa. It makes one large mug.</Text>
            </Stack>
          </Page>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}
