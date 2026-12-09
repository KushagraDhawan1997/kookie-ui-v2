"use client";
/**
 * Rebuilt from Kookie's own docs search (this site: apps/docs/app/(docs)/docs-search.tsx, the
 * docs-tab-bar.tsx search circle, and the example apps/docs/examples/command.docs-search.tsx): a
 * palette of the site's pages, opened from a visible Search button at the top of the sidebar as
 * well as from Command+K. On a narrow window the sidebar gives way to a tab bar, and its search
 * circle opens the same palette, which then covers the window as its own page with Close at the
 * end of the field.
 *
 * The palette, not Search: it jumps to the app's own pages (his item 10), always with a visible
 * button (item 1), floating on a wide window (core rule 5) and a full page on a narrow one (items
 * 6 and 12). Both buttons are CommandTriggers inside the one Command (PLAN piece 4).
 */
import * as React from "react";
import {
  BookOpen01Icon,
  DashboardSquare02Icon,
  GridViewIcon,
  Home01Icon,
  Layers01Icon,
  PaintBoardIcon,
  Search01Icon,
  SidebarLeftIcon,
} from "@hugeicons/core-free-icons";
import {
  Button,
  Command,
  CommandCollection,
  CommandContent,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandTrigger,
  Flex,
  Kbd,
  Page,
  Shell,
  ShellContent,
  ShellNavGroup,
  ShellNavItem,
  ShellPaneHeader,
  ShellRailAction,
  ShellRailItem,
  ShellRailList,
  ShellScroll,
  ShellSidebar,
  ShellTabBar,
  ShellTrigger,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
} from "@kushagradhawan/kookie-ui-react";

import { icon } from "../shared";

type Place = { value: string; label: string; href: string; kind: "chapter" | "component" };
type PlaceGroup = { value: string; items: Place[] };

const PLACES: PlaceGroup[] = [
  {
    value: "Chapters",
    items: [
      { value: "install", label: "Install", href: "#install", kind: "chapter" },
      { value: "composition", label: "Composition", href: "#composition", kind: "chapter" },
      { value: "color", label: "Color", href: "#color", kind: "chapter" },
      { value: "forms", label: "Forms", href: "#forms", kind: "chapter" },
    ],
  },
  {
    value: "Components",
    items: [
      { value: "button", label: "Button", href: "#button", kind: "component" },
      { value: "command", label: "Command", href: "#command", kind: "component" },
      { value: "search", label: "Search", href: "#search", kind: "component" },
      { value: "shell", label: "Shell", href: "#shell", kind: "component" },
      { value: "text-field", label: "TextField", href: "#text-field", kind: "component" },
    ],
  },
];

export default function KookieDocsSearch() {
  const [open, setOpen] = React.useState(false);

  // Command+K is the second way in; the buttons are the first (his item 1).
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Command items={PLACES} open={open} onOpenChange={setOpen}>
      <Shell>
        <ShellSidebar aria-label="Documentation">
          <ShellPaneHeader>
            <Toolbar backdrop>
              <ToolbarTitle>Kookie UI</ToolbarTitle>
            </Toolbar>
          </ShellPaneHeader>
          <ShellScroll>
            <Stack gap="5">
              <CommandTrigger
                render={
                  <Button leading={icon(Search01Icon)} trailing={<Kbd>⌘K</Kbd>}>
                    Search
                  </Button>
                }
              />
              <ShellNavGroup label="Start">
                <ShellNavItem current>Install</ShellNavItem>
                <ShellNavItem>Composition</ShellNavItem>
              </ShellNavGroup>
              <ShellNavGroup label="Foundations">
                <ShellNavItem>Color</ShellNavItem>
                <ShellNavItem>Type</ShellNavItem>
              </ShellNavGroup>
              <ShellNavGroup label="Patterns">
                <ShellNavItem>Forms</ShellNavItem>
                <ShellNavItem>Search</ShellNavItem>
              </ShellNavGroup>
            </Stack>
          </ShellScroll>
        </ShellSidebar>

        <ShellContent>
          <ShellPaneHeader float>
            <Toolbar backdrop>
              <Flex align="center" gap="2">
                <ShellTrigger target="sidebar" render={<ToolbarButton iconOnly aria-label="Toggle navigation" />}>
                  {icon(SidebarLeftIcon)}
                </ShellTrigger>
                <ToolbarTitle />
              </Flex>
            </Toolbar>
          </ShellPaneHeader>
          <ShellScroll fade>
            <Page title="Install" description="Add Kookie UI to a React app.">
              <Stack gap="3">
                <Text size="3">
                  Install the package with your package manager, import its stylesheet once at the root of your app, and wrap the
                  app in a&nbsp;Theme.
                </Text>
                <Text size="3">
                  Every component reads its size, its material and its colours from that Theme, so nothing else needs setting&nbsp;up.
                </Text>
              </Stack>
            </Page>
          </ShellScroll>
        </ShellContent>

        <ShellTabBar aria-label="Sections">
          <ShellRailList>
            <ShellRailItem label="Start" current>
              {icon(Home01Icon)}
            </ShellRailItem>
            <ShellRailItem label="Foundations">{icon(PaintBoardIcon)}</ShellRailItem>
            <ShellRailItem label="Patterns">{icon(Layers01Icon)}</ShellRailItem>
            <ShellRailItem label="Components">{icon(GridViewIcon)}</ShellRailItem>
          </ShellRailList>
          <CommandTrigger render={<ShellRailAction label="Search" />}>{icon(Search01Icon)}</CommandTrigger>
        </ShellTabBar>
      </Shell>

      <CommandContent aria-label="Search the documentation">
        <CommandInput aria-label="Search the documentation" placeholder="Search the docs" leading={icon(Search01Icon)} />
        <CommandList>
          {(group: PlaceGroup) => (
            <CommandGroup key={group.value} items={group.items}>
              <CommandGroupLabel>{group.value}</CommandGroupLabel>
              <CommandCollection>
                {(place: Place) => (
                  <CommandItem
                    key={place.value}
                    value={place}
                    render={<a href={place.href} />}
                    leading={icon(place.kind === "chapter" ? BookOpen01Icon : DashboardSquare02Icon)}
                  >
                    {place.label}
                  </CommandItem>
                )}
              </CommandCollection>
            </CommandGroup>
          )}
        </CommandList>
        <CommandEmpty>
          <Text size="2" emphasis="medium">
            No page matches. Try a component name, such as Button.
          </Text>
        </CommandEmpty>
      </CommandContent>
    </Command>
  );
}
