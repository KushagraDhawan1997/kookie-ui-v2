# Search

## The three steps of a search

Every search has three steps that you can see: how it starts, where it opens, and where the
result lands. Your agent doesn't decide them one by one. It picks one of four answers below, and
each answer settles all three steps. Kookie draws the rest for the size of the window.

Kookie sorts windows into three sizes. A narrow window is up to 768 pixels wide (48rem), like a phone. A
regular window is up to 1200 pixels (75rem), like a tablet or a small window on a computer. A wide window
is anything larger.

## The one question your agent answers

How should this search work? Go down this list and use the first answer that fits. Each test is a
fact that you know when you plan the screen.

1. **Narrow the list:** The list you search is already on this screen. The field sits above the
   list, and the list shrinks as people type. In code this is `results="page"`.
2. **Search screen:** Finding things is a main reason people use the app, and the app has a
   sidebar or a tab bar. Give search its own item there. It opens a separate Search screen, and
   the results list on that screen.
3. **Palette:** People search to run an action or jump to a place in the app by its name. Use
   `Command`. Kookie's own docs search is a palette, because you jump to a page by its title. A
   search through the words inside content, such as articles, files or chats, is not a palette.
4. **Dropdown:** Anything else. Results drop down under the field. This includes a search over
   content, such as help articles, and over the person's own files, chats and other items. In
   code this is `results="dropdown"`.

## What Kookie does on each window

The answer is the only thing you set. Kookie reads the size of the window and draws the rest,
so there is no prop for it.

| Answer | How it starts | Where it opens | Where the result lands |
|---|---|---|---|
| Narrow the list | A field above the list | In place, nothing opens | The list on the page shrinks |
| Search screen | An item in the sidebar or the tab bar | A new screen | A list on that screen |
| Palette | A visible button, and Command+K | Over the page, near the top. On a narrow window, a new screen that fills the window | A list inside the palette |
| Dropdown | A field, or an icon when there is no room | Attached to the field. On a narrow window, a new screen that fills the window | A list inside what opened |

On a narrow window the palette's field stays still at the top while the results change. When an
app has a palette and a dropdown search, each one opens its own screen.

### Where the field or button goes

- **Narrow the list:** The field sits above the list.
- **Dropdown and palette on wide and regular windows:** Does the top bar hold other things? If it
  does, put the field or the palette's button in the top bar. If search would be alone there,
  give it an item in the sidebar. A sidebar item always opens a page, so search becomes a Search
  screen: its own page, with the results on that page. On a regular window that has a rail, the
  slim column of icons beside the content, put the item in the rail.
- **Dropdown and palette on a narrow window:** Does the app have a tab bar? If it does, the app's
  main search starts from the search button of the tab bar, which you render with
  `ShellRailAction`. With no tab bar and no room for a field, use an icon. Your app decides which
  search is the main one, so say which in your plan.
- **A palette at any size:** It always has a visible button as well as its keyboard shortcut.

### Back on a phone

Kookie adds nothing to the browser's history, and the full screen closes with its Close button.
If you want the phone's Back button to close it too, wire it with `open` and `onOpenChange`.

```tsx
const [open, setOpen] = React.useState(false);

React.useEffect(() => {
  if (!open) return;
  window.history.pushState({ search: true }, "");
  const close = () => setOpen(false);
  window.addEventListener("popstate", close);
  return () => window.removeEventListener("popstate", close);
}, [open]);

<Search
  results="dropdown"
  label="Search files"
  open={open}
  onOpenChange={(next) => (next ? setOpen(true) : window.history.back())}
  items={files}
  renderItem={(file) => <SearchItem value={file}>{file.label}</SearchItem>}
/>
```

## Build each answer

The rules that every search shares are on the [Search](/components/search) page.

### Narrow the list

A list of chats with the field above it. The list shrinks as you type, and a line counts the
matches.
```tsx
"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Button, Row, Search, SearchEmpty, Stack, Text, iconStroke } from "@kushagradhawan/kookie-ui-react";

// Narrow the list: the field sits above a list of chats, a line counts the
// matches, and the list shrinks as you type.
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
```
### Dropdown

A search for stocks. Results drop down under the field in groups, and each row opens the page of
that stock.
```tsx
"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Search, SearchEmpty, SearchItem, Stack, Text, iconStroke, type SearchOptionGroup } from "@kushagradhawan/kookie-ui-react";

// Dropdown: results drop down under the field, grouped into Recent and
// Trending, each row a stock with its price. Picking a row opens that stock's
// page. On a narrow window, a tap on the field opens the same rows as a full
// screen.
type Stock = { value: string; label: string; price: string };

const STOCKS: SearchOptionGroup<Stock>[] = [
  { value: "Recent", items: [{ value: "AAPL", label: "Apple Inc.", price: "$295.63" }] },
  {
    value: "Trending",
    items: [
      { value: "ORCL", label: "Oracle Corporation", price: "$184.10" },
      { value: "GOOG", label: "Alphabet Inc.", price: "$356.56" },
      { value: "VSCO", label: "Victoria's Secret & Co.", price: "$78.88" },
    ],
  },
];

export default function Example() {
  const [query, setQuery] = React.useState("");

  return (
    <Stack style={{ minWidth: "24rem" }}>
    <Search<Stock>
      results="dropdown"
      label="Search stocks"
      placeholder="Search for stocks"
      query={query}
      onQueryChange={setQuery}
      leading={<HugeiconsIcon icon={Search01Icon} strokeWidth={iconStroke} aria-hidden />}
      items={STOCKS}
      renderItem={(stock) => (
        <SearchItem
          key={stock.value}
          value={stock}
          render={<a href={`#stock-${stock.value}`} />}
          trailing={<Text size="2">{stock.price}</Text>}
        >
          {stock.label}
        </SearchItem>
      )}
      empty={
        <SearchEmpty>
          <Text>No stock matches “{query.trim()}”. Try its ticker, such as AAPL.</Text>
        </SearchEmpty>
      }
    />
    </Stack>
  );
}
```
### Palette

A search across this site's pages. A button opens the palette, and so does Command+K. The
[Command](/components/command) page covers the rest.
```tsx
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

// Palette: a search across the site's pages that opens from a visible button
// as well as from Command+K. Rows are links to the pages. On a narrow window
// the palette covers the window as its own screen, with Close at the end of
// the field.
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
```
## What Kookie leaves out

- **Find in page:** The browser draws it, and Kookie decides only what Kookie draws.
- **A results page after Enter:** Kookie has no rule for it, so build it as a normal page.
- **Voice search:** Kookie has no part for it.
- **Recents and suggestions before typing:** Kookie has no part for them.
- **A shared search screen on a phone:** Each search opens its own screen. A shared one can come
  later.
- **A search area in the Shell:** The `Shell` has no search area of its own yet, so your app
  places the button.

## Before you say done

- Type a query that matches nothing. Check that the person sees a message and keeps the query.
- Open the screen on a narrow window. Check that the dropdown and the palette open as full screens.
- Check that every palette has a visible button.
