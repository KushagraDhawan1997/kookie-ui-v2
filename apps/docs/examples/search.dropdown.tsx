"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Search, SearchEmpty, SearchItem, Text, iconStroke, type SearchOptionGroup } from "@kushagradhawan/kookie-ui-react";

// Rebuilt from Perplexity Finance's "Searching stocks" (web): the field sits in
// the page, and results drop down under it, grouped into Recent and Trending,
// each row a stock with its price. Picking a row opens that stock's page. We
// borrow the structure only, never the look. On a narrow window, a tap on the
// field opens the same rows as a full page.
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
  );
}
