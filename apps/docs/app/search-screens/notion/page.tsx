"use client";
/**
 * Rebuilt from Notion's "Searching Notion" (web, Mobbin flow T43): Search is the first item at
 * the top of the sidebar, above Home and Inbox and the workspace's pages, and its results are the
 * person's own pages, each with the path it lives under, in a "Best matches" group. The page that
 * is open shows its title, Share and a star in its top bar.
 *
 * results="dropdown", not the palette Notion draws: these are people's own pages, so the results
 * drop down under the field (his item 10, "searches over people's own stuff get the dropdown";
 * PLAN Proof 2 marks Notion as that reading). A lone search does not take a bar, so the field sits
 * at the top of the sidebar, where Notion's own Search item is (RULES.md 47; his item 2). On a
 * narrow window the sidebar is an overlay, and a tap on the field opens the full page (item 8).
 */
import * as React from "react";
import {
  CheckListIcon,
  Delete02Icon,
  File01Icon,
  Home01Icon,
  InboxIcon,
  Note01Icon,
  PencilEdit02Icon,
  Search01Icon,
  Settings02Icon,
  SidebarLeftIcon,
  StarIcon,
  Task01Icon,
} from "@hugeicons/core-free-icons";
import {
  Flex,
  Page,
  Search,
  SearchEmpty,
  SearchItem,
  Shell,
  ShellContent,
  ShellNavGroup,
  ShellNavItem,
  ShellPaneHeader,
  ShellScroll,
  ShellSidebar,
  ShellTrigger,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarOverflow,
  ToolbarTitle,
  type SearchOptionGroup,
  Column,
} from "@kushagradhawan/kookie-ui-react";

import { icon, keepLastTwo } from "../shared";

type NotionPage = { value: string; label: string; path: string };

const PAGES: SearchOptionGroup<NotionPage>[] = [
  {
    value: "Best matches",
    items: [
      { value: "landing-page", label: "Landing page", path: "Creative strategy, Creative pipeline" },
      { value: "landing-copy", label: "Landing page copy", path: "Creative strategy, Launch" },
      { value: "creative-strategy", label: "Creative strategy", path: "Private" },
      { value: "design-trends", label: "Top creative design trends in 2025", path: "Private" },
      { value: "welcome", label: "Welcome to Notion!", path: "Private" },
      { value: "weekly-todo", label: "Weekly to-do list", path: "Private" },
      { value: "teamspace-home", label: "Teamspace home", path: "Maya's Notion HQ" },
    ],
  },
];

export default function NotionSearch() {
  const [query, setQuery] = React.useState("");

  return (
    <Shell>
      <ShellSidebar aria-label="Workspace">
        <ShellPaneHeader>
          <Toolbar backdrop>
            <ToolbarTitle>Maya's Notion</ToolbarTitle>
            <ToolbarButton iconOnly aria-label="New page">
              {icon(PencilEdit02Icon)}
            </ToolbarButton>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll>
          <Stack gap="5">
            <Search<NotionPage>
              results="dropdown"
              label="Search pages"
              placeholder="Search"
              query={query}
              onQueryChange={setQuery}
              leading={icon(Search01Icon)}
              items={PAGES}
              filter={(page, text) => page.label.toLowerCase().includes(text.trim().toLowerCase())}
              renderItem={(page) => (
                <SearchItem key={page.value} value={page} render={<a href={`#${page.value}`} />} leading={icon(File01Icon)}>
                  <Stack gap="0">
                    <Text size="3">{keepLastTwo(page.label)}</Text>
                    <Text size="2" emphasis="medium">
                      {keepLastTwo(page.path)}
                    </Text>
                  </Stack>
                </SearchItem>
              )}
              empty={
                <SearchEmpty>
                  <Text>No page matches “{query.trim()}”. Check the spelling, or search a word from the page.</Text>
                </SearchEmpty>
              }
            />
            <ShellNavGroup>
              <ShellNavItem leading={icon(Home01Icon)}>Home</ShellNavItem>
              <ShellNavItem leading={icon(InboxIcon)}>Inbox</ShellNavItem>
            </ShellNavGroup>
            <ShellNavGroup label="Private">
              <ShellNavItem current leading={icon(Note01Icon)}>
                Welcome to Notion!
              </ShellNavItem>
              <ShellNavItem leading={icon(CheckListIcon)}>Weekly to-do list</ShellNavItem>
              <ShellNavItem leading={icon(Task01Icon)}>Habit tracker</ShellNavItem>
              <ShellNavItem leading={icon(File01Icon)}>Top creative design trends</ShellNavItem>
            </ShellNavGroup>
            <ShellNavGroup>
              <ShellNavItem leading={icon(Settings02Icon)}>Settings</ShellNavItem>
              <ShellNavItem leading={icon(Delete02Icon)}>Trash</ShellNavItem>
            </ShellNavGroup>
          </Stack>
        </ShellScroll>
      </ShellSidebar>

      <ShellContent>
        <ShellPaneHeader float>
          {/* Band and page share one Column, so the band's ends stand on the content's edges
              (RULES.md 90); Notion's page is a document at reading width. */}
          <Column size="3">
            <Toolbar backdrop>
              <Flex align="center" gap="2">
                <ShellTrigger target="sidebar" render={<ToolbarButton iconOnly aria-label="Toggle sidebar" />}>
                  {icon(SidebarLeftIcon)}
                </ShellTrigger>
                <ToolbarTitle />
              </Flex>
              <ToolbarOverflow label="More page actions">
                <ToolbarButton>Share</ToolbarButton>
                <ToolbarButton iconOnly aria-label="Add to favorites">
                  {icon(StarIcon)}
                </ToolbarButton>
              </ToolbarOverflow>
            </Toolbar>
          </Column>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Column size="3">
            <Page title={"Welcome to\u00a0Notion!"}>
              <Stack gap="3">
                <Text size="3">
                  Type a slash on a new line to add a page, a to-do list or a table, and nest anything inside anything.
                </Text>
                <Text size="3">
                  Your private pages live in the sidebar. Drag one onto another to put it inside, or share it with your team
                  from the top bar.
                </Text>
              </Stack>
            </Page>
          </Column>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}
