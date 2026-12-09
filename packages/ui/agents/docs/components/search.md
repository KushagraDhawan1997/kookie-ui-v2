# Search

Search is a search field that knows where its results show: in the list under it on the page, or in a panel that drops down under it.

Job: Browse. Scan a collection and find one item. A pattern: it owns the decisions this job needs.

```tsx
<Search
  results="dropdown"
  label="Search stocks"
  query={query}
  onQueryChange={setQuery}
  items={stocks}
  renderItem={(stock) => (
    <SearchItem value={stock} render={<a href={stock.href} />}>
      {stock.label}
    </SearchItem>
  )}
  empty={<SearchEmpty>…</SearchEmpty>}
/>
```

## Overview

Search is a search field that knows where its results show, and that is the one answer you give it. Set results to page when the field narrows a list already on the screen, such as a list of chats, or when it sits on a Search page of its own. Set it to dropdown for any other search, such as a search over your files or over stocks: the results drop down in a panel under the field while the page stays behind. For a palette of actions and the app's own pages, use Command.

With page, Search draws the field, its clear button and its spinner, and your list stays your own. Read the text with onQueryChange, narrow the list yourself, and show SearchEmpty when nothing is left. The arrow keys and Enter belong to your list. Escape clears the query.

With dropdown, the panel is the same one SearchField uses. Pass every result to items, flat or in groups, and render each one as a SearchItem, which opens a page through render or runs an action through onClick. Picking a row closes the panel and the field keeps what was typed. Set filter to null when your server searches. On a narrow window, a tap on the field opens the same rows as a full page that covers the window, with the field at the top and Close at its end. Search adds nothing to the browser's history, so if you want the phone's Back button to close that page, wire it with open and onOpenChange.

Every search follows six rules, the same in every product. The first: the field is visible. On a wide window, show the field itself. A lone search icon is allowed only where space is short, such as a phone or a crowded toolbar, and pressing it opens the field with focus in it. Why: people find a visible box faster than an icon, and the Nielsen Norman Group recommends keeping the box on desktop, in its article on the magnifying-glass icon. Settled as guidance. Caught by: nothing yet.

The field has a name. Search takes a label, which screen readers read out. A placeholder is an example of a query, never the name. Why: a placeholder disappears as soon as someone types, and some screen readers skip it. Caught by: the screen check's accessible-name rule.

Focus stays in the field. The arrow keys move a highlight through the results, Enter opens the highlighted one, and Escape clears the query. Search does this in the dropdown and on the full page; with page results, the arrow keys and Enter are your list's to wire. Why: people who search are typing, and leaving the keyboard to pick a result breaks that. This is judgment, shared by most search interfaces. Caught by: nothing yet.

Results come fast, or say they are coming. Show results within a tenth of a second when filtering what is already loaded. If a search takes longer than a second, set loading, and a spinner shows at the end of the field. Why: these are Nielsen's response-time limits, the same ones the Feedback pattern uses. Settled. Caught by: nothing yet.

Nothing found is an answer. Say that nothing matched, repeat the query, and offer one way forward, such as clearing a filter or searching everywhere, and keep the query in the field. SearchEmpty holds that message. Why: people often miss that a search came back empty, and a blank result reads as a broken page, as the Nielsen Norman Group's article on no-results pages shows. Settled as guidance. Caught by: nothing yet.

A clear button only when there is text. Search shows a quiet X named Clear search at the end of the field once something is typed, and hides it while the field is empty. Why: on an empty field there is nothing for it to clear. Caught by: nothing yet.

## Not supported

- A palette — A search over actions and the app's own pages floats over the page in its own panel. That is Command, with its visible button, not a third value of results.
- Browser history — Search never adds an entry to the browser's history. An app that wants Back to close the full page on a phone wires it with open and onOpenChange.
- A dropdown on a narrow window — On a narrow window nothing drops down under the field. A tap on the field opens the results as a full page, because a panel under a field leaves no room on a phone.

## Examples

```tsx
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
```

### Narrow a list on the page

The field sits above your list, a line counts the matches, and the list shrinks as you type. Nothing new opens, on a phone either.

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

### Results under the field

Results drop down under the field in groups, and each row is a link to its page. On a narrow window a tap on the field opens them as a full screen.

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

## Topics

Every symbol this component exports, grouped by the job it does. Each one carries the props it declares.

### Searching

#### Search

Search is a search field that knows where its results show: in the list under it on the page, or in a panel that drops down under it.

| Prop | Type | What it does |
| --- | --- | --- |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them.  |
| `defaultQuery?` | `string` | The text in the field at the start, when Search controls it. |
| `empty?` | `React.ReactNode` | For `"dropdown"`: a `SearchEmpty`, shown in the results when nothing matches. |
| `filter?` | `((item: T, query: string) => boolean) \| null` | For `"dropdown"`: decides which items match the text. |
| `items?` | `readonly (T \| SearchOptionGroup<T>)[]` | For `"dropdown"`: every result, flat or in groups (`{ value, items }`). |
| `label` | `string` | The name of the field, read by screen readers. |
| `leading?` | `React.ReactNode` | Content before the text, usually a search icon. |
| `loading?` | `boolean` | Shows a spinner at the end of the field while your results are on their way. |
| `onOpenChange?` | `(open: boolean) => void` | For `"dropdown"`: called when the results open or close. |
| `onQueryChange?` | `(query: string) => void` | Called with the text each time it changes: by typing, by the clear button, or by Escape. |
| `open?` | `boolean` | For `"dropdown"`: whether the results are showing, in the panel or in the full page. |
| `placeholder?` | `string` | An example of what to type, such as "Invoice March". |
| `query?` | `string` | The text in the field, when you control it. |
| `renderItem?` | `(item: T) => React.ReactNode` | For `"dropdown"`: renders one result. |
| `results` | `"page" \| "dropdown"` | Where the results show. |
| `size?` | `"1" \| "2" \| "3" \| "4"` | The size step of the field and its results, from `"1"` to `"4"`. |

### Showing results

#### SearchItem

One result in a dropdown search. It opens a page through `render` or runs an action through `onClick`, and the field keeps what was typed

| Prop | Type | What it does |
| --- | --- | --- |
| `children?` | `React.ReactNode` | The words of the row. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `disabled?` | `boolean` | Turns the row off. |
| `leading?` | `React.ReactNode` | Content before the label, such as an icon or a logo. |
| `onClick?` | `(event: React.MouseEvent<HTMLElement>) => void` | Runs when the row is picked, by a press or by Enter. |
| `render?` | `RenderElement` | The element to render the row as, such as an `<a href>` or your framework's link component. |
| `trailing?` | `React.ReactNode` | Content at the far end of the row, such as a price or a count. |
| `value` | `SearchOption` | The result this row shows. |

#### SearchEmpty

What a search shows when nothing matches: say so, repeat the query and offer one way forward. Pass it to `empty`, or place it where your list was

| Prop | Type | What it does |
| --- | --- | --- |
| `children` | `React.ReactNode` | What people see when nothing matches: say that nothing matched, repeat the query, and offer one way forward, such as a button that clears a filter. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
