"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { BookOpen01Icon, DashboardSquare02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import {
  Button,
  Command,
  CommandContent,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandTrigger,
  Kbd,
  Text,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

// Rebuilt from Kookie's own docs search: a palette of the site's pages that
// opens from a visible button as well as from Command+K. The real one is an
// icon in the sidebar; a wide window has room, so this button carries the word
// Search. Rows are links to the pages. On a narrow window the palette covers
// the window as its own page, with Close at the end of the field.
type Place = { value: string; label: string; href: string; kind: "chapter" | "component" };

const PAGES: Place[] = [
  { value: "install", label: "Install", href: "#install", kind: "chapter" },
  { value: "composition", label: "Composition", href: "#composition", kind: "chapter" },
  { value: "feedback", label: "Feedback", href: "#feedback", kind: "chapter" },
  { value: "button", label: "Button", href: "#button", kind: "component" },
  { value: "command", label: "Command", href: "#command", kind: "component" },
  { value: "text-field", label: "TextField", href: "#text-field", kind: "component" },
];

export default function Example() {
  const [open, setOpen] = React.useState(false);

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
    <Command items={PAGES} open={open} onOpenChange={setOpen}>
      <CommandTrigger
        render={
          <Button
            emphasis="medium"
            leading={<HugeiconsIcon icon={Search01Icon} strokeWidth={iconStroke} aria-hidden />}
            trailing={<Kbd>⌘K</Kbd>}
          >
            Search
          </Button>
        }
      />
      <CommandContent aria-label="Search the documentation">
        <CommandInput
          aria-label="Search the documentation"
          placeholder="Type to search"
          leading={<HugeiconsIcon icon={Search01Icon} strokeWidth={iconStroke} aria-hidden />}
        />
        <CommandList>
          {(place: Place) => (
            <CommandItem
              key={place.value}
              value={place}
              render={<a href={place.href} />}
              leading={
                <HugeiconsIcon
                  icon={place.kind === "chapter" ? BookOpen01Icon : DashboardSquare02Icon}
                  strokeWidth={iconStroke}
                  aria-hidden
                />
              }
            >
              {place.label}
            </CommandItem>
          )}
        </CommandList>
        <CommandEmpty>
          <Text size="2" emphasis="medium">
            No page matches.
          </Text>
        </CommandEmpty>
      </CommandContent>
    </Command>
  );
}
