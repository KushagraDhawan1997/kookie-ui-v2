"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import {
  Button,
  Command,
  CommandContent,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandTrigger,
  Flex,
  Kbd,
  Text,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

type Action = { value: string; label: string };

const ACTIONS: Action[] = [
  { value: "new-file", label: "New file" },
  { value: "search", label: "Search in project" },
  { value: "deploy", label: "Deploy to production" },
  { value: "settings", label: "Open settings" },
];

// Your app decides which keys open the palette. Listen for them yourself
// and set `open`. The CommandTrigger stays, so people who don't know the
// keys can still find the palette.
export default function Example() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Flex gap="3" align="center">
      <Command items={ACTIONS} open={open} onOpenChange={setOpen}>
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
        <CommandContent aria-label="Command palette">
          <CommandInput aria-label="Search commands" placeholder="Search for commands…" />
          <CommandList>
            {(action: Action) => (
              <CommandItem key={action.value} value={action}>
                {action.label}
              </CommandItem>
            )}
          </CommandList>
          <CommandEmpty>
            <Text size="2" emphasis="medium">
              No commands match.
            </Text>
          </CommandEmpty>
        </CommandContent>
      </Command>
      <Text size="2" emphasis="medium">
        Or press <Kbd>⌘</Kbd> <Kbd>K</Kbd> anywhere on the page.
      </Text>
    </Flex>
  );
}
