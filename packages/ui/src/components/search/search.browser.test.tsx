/**
 * Search's laws (PLAN piece 1). Two answers, each held to what it promises: "page" draws the
 * field and leaves the list to the app; "dropdown" drops the results under the field on a wide
 * window and opens them as a full page on a narrow one. Rows open things rather than filling the
 * field. The data attributes the search check reads are held here too.
 */
import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

import { render, until } from "../../test/browser.tsx";
import { VIEWPORT } from "../../test/viewport.ts";
import { Theme } from "../../theme/theme.tsx";
import { Search, SearchEmpty, SearchItem, type SearchOptionGroup } from "./search.tsx";

type Stock = { value: string; label: string };
const STOCKS: Stock[] = [
  { value: "AAPL", label: "Apple" },
  { value: "AMZN", label: "Amazon" },
  { value: "ORCL", label: "Oracle" },
];
const GROUPED: SearchOptionGroup<Stock>[] = [
  { value: "Recent", items: [STOCKS[0]!] },
  { value: "Trending", items: [STOCKS[1]!, STOCKS[2]!] },
];

const PHONE = { width: 390, height: 844 };

afterEach(async () => {
  await page.viewport(VIEWPORT.width, VIEWPORT.height);
});

function PageSearch({ loading }: { loading?: boolean }) {
  const [query, setQuery] = React.useState("");
  return (
    <Theme>
      <Search results="page" label="Search chats" query={query} onQueryChange={setQuery} {...(loading ? { loading } : {})} />
      <output data-testid="query">{query}</output>
    </Theme>
  );
}

function Dropdown({
  items = STOCKS,
  ran,
  links = false,
}: {
  items?: readonly (Stock | SearchOptionGroup<Stock>)[];
  ran?: string[];
  links?: boolean;
}) {
  return (
    <Theme>
      <Search<Stock>
        results="dropdown"
        label="Search stocks"
        items={items}
        empty={<SearchEmpty>No stock matches.</SearchEmpty>}
        renderItem={(stock) => (
          <SearchItem
            key={stock.value}
            value={stock}
            {...(links ? { render: <a href={`#${stock.value}`} /> } : { onClick: () => ran?.push(stock.value) })}
          >
            {stock.label}
          </SearchItem>
        )}
      />
    </Theme>
  );
}

const rows = () => [...document.querySelectorAll<HTMLElement>(".kui-combobox-item")];
const coverRows = () => [...document.querySelectorAll<HTMLElement>(".kui-command-item")];

describe('results="page": the field above the app\'s own list', () => {
  it("stamps its answer on the root", () => {
    const host = render(<PageSearch />);
    expect(host.querySelector('[data-search-results="page"]')).not.toBeNull();
  });

  it("shows the clear button only when there is text, named Clear search, and it clears", async () => {
    const host = render(<PageSearch />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    expect(host.querySelector('[aria-label="Clear search"]'), "no clear button on an empty field").toBeNull();
    input.focus();
    await userEvent.keyboard("build");
    expect(await until(() => host.querySelector('[aria-label="Clear search"]') !== null), "a clear button once there is text").toBe(true);
    await userEvent.click(host.querySelector<HTMLElement>('[aria-label="Clear search"]')!);
    expect(input.value).toBe("");
    expect(host.querySelector('[aria-label="Clear search"]'), "gone again").toBeNull();
  });

  it("Escape clears the query", async () => {
    const host = render(<PageSearch />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    input.focus();
    await userEvent.keyboard("build");
    await userEvent.keyboard("{Escape}");
    expect(input.value).toBe("");
    expect(host.querySelector('[data-testid="query"]')!.textContent).toBe("");
  });

  it("shows a spinner in the field while loading, and marks the field busy", () => {
    const host = render(<PageSearch loading />);
    expect(host.querySelector('.kui-field-slot[data-slot="trailing"] .kui-spinner')).not.toBeNull();
    expect(host.querySelector("input")!.getAttribute("aria-busy")).toBe("true");
  });

  it("SearchEmpty on a page is its own live region", () => {
    const host = render(
      <Theme>
        <SearchEmpty>No chats match “zzz”.</SearchEmpty>
      </Theme>,
    );
    expect(host.querySelector(".kui-search-empty")!.getAttribute("role")).toBe("status");
  });
});

describe('results="dropdown" on a wide window: the anchored panel', () => {
  it("stamps its answer on the root, and the panel says it is the anchored panel", async () => {
    const host = render(<Dropdown />);
    expect(host.querySelector('[data-search-results="dropdown"]')).not.toBeNull();
    host.querySelector<HTMLInputElement>("input")!.focus();
    await userEvent.keyboard("a");
    expect(await until(() => document.querySelector("[data-search-panel]") !== null), "the panel opened").toBe(true);
    expect(document.querySelector("[data-search-cover]"), "nothing covers a wide window").toBeNull();
  });

  it("an action row runs, closes the panel, and the field keeps what was typed", async () => {
    const ran: string[] = [];
    const host = render(<Dropdown ran={ran} />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    input.focus();
    await userEvent.keyboard("ora");
    await until(() => rows().length === 1);
    await userEvent.click(rows()[0]!);
    expect(ran).toEqual(["ORCL"]);
    expect(await until(() => rows().length === 0), "the panel closed").toBe(true);
    expect(input.value, "the field was not filled with the row").toBe("ora");
  });

  it("Enter opens the highlighted row; arrows move the highlight while focus stays in the field", async () => {
    const ran: string[] = [];
    const host = render(<Dropdown ran={ran} />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    input.focus();
    await userEvent.keyboard("a");
    await until(() => rows().length > 1);
    await userEvent.keyboard("{ArrowDown}");
    expect(await until(() => document.activeElement === input), "focus stays in the field").toBe(true);
    await userEvent.keyboard("{Enter}");
    expect(await until(() => ran.length === 1), "Enter ran one row").toBe(true);
  });

  it("a link row is a real anchor, and picking it does not fill the field", async () => {
    const host = render(<Dropdown links />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    input.focus();
    await userEvent.keyboard("app");
    await until(() => rows().length === 1);
    const row = rows()[0]!;
    expect(row.tagName).toBe("A");
    expect(row.tabIndex, "a row is not a tab stop").toBe(-1);
    await userEvent.click(row);
    expect(await until(() => rows().length === 0), "the panel closed").toBe(true);
    expect(input.value).toBe("app");
  });

  it("Escape clears the query first, then closes the panel", async () => {
    const host = render(<Dropdown />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    input.focus();
    await userEvent.keyboard("am");
    await until(() => rows().length > 0);
    await userEvent.keyboard("{Escape}");
    expect(input.value, "the first Escape clears").toBe("");
    expect(document.querySelector("[data-search-panel]"), "and the panel stays").not.toBeNull();
    await userEvent.keyboard("{Escape}");
    expect(await until(() => document.querySelector("[data-search-panel]") === null), "the second closes it").toBe(true);
  });

  it("groups show their names, and nothing found shows the empty state with the query kept", async () => {
    const host = render(<Dropdown items={GROUPED} />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    input.focus();
    await userEvent.keyboard("a");
    await until(() => rows().length > 0);
    const labels = [...document.querySelectorAll(".kui-combobox-label")].map((l) => l.textContent);
    expect(labels).toContain("Trending");
    await userEvent.keyboard("zzz");
    expect(await until(() => document.querySelector(".kui-search-empty") !== null), "the empty state").toBe(true);
    expect(input.value).toBe("azzz");
  });

  it("the clear button shows only when there is text", async () => {
    const host = render(<Dropdown />);
    expect(host.querySelector('[aria-label="Clear search"]')).toBeNull();
    host.querySelector<HTMLInputElement>("input")!.focus();
    await userEvent.keyboard("a");
    expect(await until(() => host.querySelector('[aria-label="Clear search"]') !== null)).toBe(true);
  });
});

describe('results="dropdown" on a narrow window: a full page', () => {
  it("a tap on the field opens the rows as a page that covers the window, and nothing drops down", async () => {
    await page.viewport(PHONE.width, PHONE.height);
    const host = render(<Dropdown />);
    await userEvent.click(host.querySelector<HTMLInputElement>("input")!);
    expect(await until(() => document.querySelector("[data-search-cover]") !== null), "the full page opened").toBe(true);
    const cover = document.querySelector<HTMLElement>("[data-search-cover]");
    expect(cover!.getAttribute("data-search-results")).toBe("dropdown");
    expect(document.querySelector("[data-search-panel]"), "nothing dropped down").toBeNull();
    const box = cover!.getBoundingClientRect();
    expect(box.width).toBeCloseTo(PHONE.width, 0);
    expect(box.height).toBeCloseTo(PHONE.height, 0);
    expect(coverRows().length).toBe(STOCKS.length);
  });

  it("its Close button closes the page, and an action row runs and closes it", async () => {
    await page.viewport(PHONE.width, PHONE.height);
    const ran: string[] = [];
    const host = render(<Dropdown ran={ran} />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    await userEvent.click(input);
    await until(() => document.querySelector("[data-search-cover]") !== null);
    await userEvent.click(document.querySelector<HTMLElement>('[data-search-cover] [aria-label="Close"]')!);
    expect(await until(() => document.querySelector("[data-search-cover]") === null), "Close closed it").toBe(true);

    await userEvent.click(input);
    await until(() => coverRows().length > 0);
    await userEvent.click(coverRows()[1]!);
    expect(ran).toEqual(["AMZN"]);
    expect(await until(() => document.querySelector("[data-search-cover]") === null)).toBe(true);
  });

  it("what is typed in the page stays in the field after it closes", async () => {
    await page.viewport(PHONE.width, PHONE.height);
    const host = render(<Dropdown />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    await userEvent.click(input);
    await until(() => document.querySelector("[data-search-cover] .kui-command-input") !== null);
    await userEvent.keyboard("ora");
    await until(() => coverRows().length === 1);
    await userEvent.click(document.querySelector<HTMLElement>('[data-search-cover] [aria-label="Close"]')!);
    await until(() => document.querySelector("[data-search-cover]") === null);
    expect(input.value).toBe("ora");
  });
});

describe("the palette states its answer for the search check", () => {
  it("Command's popup says palette; on a narrow window it covers and shows Close", async () => {
    const { Command, CommandContent, CommandInput, CommandList, CommandItem } = await import("../command/command.tsx");
    const palette = () =>
      render(
        <Theme>
          <Command items={STOCKS} defaultOpen>
            <CommandContent aria-label="Go to">
              <CommandInput aria-label="Search" />
              <CommandList>{(s: Stock) => <CommandItem key={s.value} value={s}>{s.label}</CommandItem>}</CommandList>
            </CommandContent>
          </Command>
        </Theme>,
      );
    palette();
    const wide = [...document.querySelectorAll<HTMLElement>(".kui-command")].pop()!;
    expect(wide.getAttribute("data-search-results")).toBe("palette");
    expect(wide.hasAttribute("data-search-cover"), "a wide palette floats").toBe(false);
    expect(wide.querySelector('[aria-label="Close"]'), "no Close on a wide palette").toBeNull();

    await page.viewport(PHONE.width, PHONE.height);
    palette();
    const narrow = [...document.querySelectorAll<HTMLElement>(".kui-command")].pop()!;
    expect(narrow.hasAttribute("data-search-cover")).toBe(true);
    const close = narrow.querySelector<HTMLElement>('.kui-command-top [aria-label="Close"]');
    expect(close, "Kookie's Close sits in the top row").not.toBeNull();
    const field = narrow.querySelector<HTMLElement>(".kui-command-search")!.getBoundingClientRect();
    expect(close!.getBoundingClientRect().left, "at the trailing end, after the field").toBeGreaterThan(field.right - 1);
  });
});
