/**
 * Search's laws (PLAN piece 1). Two answers, each held to what it promises: "page" draws the
 * field and leaves the list to the app; "dropdown" drops the results under the field on a wide
 * window and opens them as a full page on a narrow one. Rows open things rather than filling the
 * field. The data attributes the search check reads are held here too.
 */
import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";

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

/* ── Where focus lands on a narrow window (2026-12-08 check, findings 1 and 2) ──────────────
   The page opened on the panel's pointer-down, and the browser then focused the field it was
   pressed on, behind the page: a mouse click left typing in the hidden field, and focus-then-type
   lost the first key. Each law reads where focus is and what both fields hold. */

const coverField = () => document.querySelector<HTMLInputElement>("[data-search-cover] .kui-command-input");
const focusInCover = () => !!document.activeElement?.closest("[data-search-cover]");

describe('results="dropdown" on a narrow window: focus goes into the full page', () => {
  it("a mouse click moves focus into the page's field, and typing goes there", async () => {
    await page.viewport(375, 812);
    const host = render(<Dropdown />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    await userEvent.click(input);
    expect(await until(() => coverField() !== null), "the full page opened").toBe(true);
    expect(await until(focusInCover), "focus is inside the full page").toBe(true);
    await userEvent.keyboard("re");
    expect(coverField()!.value, "the page's field holds what was typed").toBe("re");
    expect(await until(() => input.value === "re"), "the field under it follows").toBe(true);
    expect(await until(() => coverRows().length === 0), "and the page's list filtered (no stock holds \"re\")").toBe(true);
  });

  it("a touch tap moves focus into the page's field, and typing goes there", async () => {
    await page.viewport(375, 812);
    const host = render(<Dropdown />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    // A real touch, as sheet.browser.test.tsx does: a userEvent click reports `mouse`.
    const r = input.getBoundingClientRect();
    const at = { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
    await cdp().send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] } as never);
    await cdp().send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] } as never);
    expect(await until(() => coverField() !== null), "the full page opened").toBe(true);
    expect(await until(focusInCover), "focus is inside the full page").toBe(true);
    await userEvent.keyboard("re");
    expect(coverField()!.value).toBe("re");
    expect(await until(() => input.value === "re")).toBe(true);
  });

  it("typing straight after focus keeps the first key", async () => {
    await page.viewport(375, 812);
    const host = render(<Dropdown />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    input.focus();
    await userEvent.keyboard("re");
    expect(coverField(), "the full page opened").not.toBeNull();
    expect(focusInCover(), "focus is inside the full page").toBe(true);
    expect(coverField()!.value, "no key was lost").toBe("re");
    expect(await until(() => input.value === "re")).toBe(true);
  });

  it("what was already in the field carries into the page", async () => {
    await page.viewport(375, 812);
    const host = render(
      <Theme>
        <Search<Stock>
          results="dropdown"
          label="Search stocks"
          items={STOCKS}
          defaultQuery="ora"
          renderItem={(stock) => (
            <SearchItem key={stock.value} value={stock}>
              {stock.label}
            </SearchItem>
          )}
        />
      </Theme>,
    );
    await userEvent.click(host.querySelector<HTMLInputElement>("input")!);
    expect(await until(focusInCover)).toBe(true);
    expect(coverField()!.value).toBe("ora");
    expect(await until(() => coverRows().length === 1)).toBe(true);
  });

  it("closing the page returns focus to the field without opening it again", async () => {
    await page.viewport(375, 812);
    const host = render(<Dropdown />);
    await userEvent.click(host.querySelector<HTMLInputElement>("input")!);
    await until(focusInCover);
    await userEvent.click(document.querySelector<HTMLElement>('[data-search-cover] [aria-label="Close"]')!);
    expect(await until(() => document.querySelector("[data-search-cover]") === null), "Close closed it").toBe(true);
    await new Promise((r) => setTimeout(r, 200));
    expect(document.querySelector("[data-search-cover]"), "the returning focus did not reopen it").toBeNull();
  });

  it("closing the page puts keyboard focus back on the field that opened it", async () => {
    await page.viewport(375, 812);
    const host = render(<Dropdown />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    await userEvent.click(input);
    await until(focusInCover);
    await userEvent.click(document.querySelector<HTMLElement>('[data-search-cover] [aria-label="Close"]')!);
    expect(await until(() => document.querySelector("[data-search-cover]") === null), "Close closed it").toBe(true);
    expect(await until(() => document.activeElement === input), "focus is back on the field").toBe(true);
    await new Promise((r) => setTimeout(r, 200));
    expect(document.activeElement, "and it stays there").toBe(input);
    expect(document.querySelector("[data-search-cover]"), "without opening the page again").toBeNull();
  });

  it("Escape on the page also puts focus back on the field", async () => {
    await page.viewport(375, 812);
    const host = render(<Dropdown />);
    const input = host.querySelector<HTMLInputElement>("input")!;
    await userEvent.click(input);
    await until(focusInCover);
    await userEvent.keyboard("{Escape}");
    expect(await until(() => document.querySelector("[data-search-cover]") === null), "Escape closed it").toBe(true);
    expect(await until(() => document.activeElement === input), "focus is back on the field").toBe(true);
    await new Promise((r) => setTimeout(r, 200));
    expect(document.activeElement, "and it stays there").toBe(input);
  });
});

/* ── The plan's table at every width (PLAN proof 1; 2026-12-08 check, finding 4) ──────────────
   "page": the field above the list, nothing opens. "dropdown": the anchored panel on a wide and
   a regular window, the full covering page on a narrow one. Narrow is `windowClass.narrowMax`,
   48rem (768px), inclusive (system/window.ts), so 768 is narrow and 820 is regular. */

const WIDTHS = [
  { width: 375, narrow: true },
  { width: 768, narrow: true },
  { width: 820, narrow: false },
  { width: 1024, narrow: false },
  { width: 1280, narrow: false },
] as const;
const HEIGHT = 812;

function ThemedDropdown({ appearance }: { appearance: "light" | "dark" }) {
  return (
    <Theme appearance={appearance}>
      <Search<Stock>
        results="dropdown"
        label="Search stocks"
        items={STOCKS}
        renderItem={(stock) => (
          <SearchItem key={stock.value} value={stock}>
            {stock.label}
          </SearchItem>
        )}
      />
    </Theme>
  );
}

async function checkDropdown(width: number, narrow: boolean, appearance: "light" | "dark") {
  await page.viewport(width, HEIGHT);
  const host = render(<ThemedDropdown appearance={appearance} />);
  const input = host.querySelector<HTMLInputElement>("input")!;
  await userEvent.click(input);
  await userEvent.keyboard("a");
  if (narrow) {
    expect(await until(() => coverField() !== null), `${width}: the full page opened`).toBe(true);
    expect(document.querySelector("[data-search-panel]"), `${width}: nothing dropped down`).toBeNull();
    const box = document.querySelector<HTMLElement>("[data-search-cover]")!.getBoundingClientRect();
    expect(box.width, `${width}: the page is the window's width`).toBeCloseTo(width, 0);
    expect(box.height, `${width}: the page is the window's height`).toBeCloseTo(HEIGHT, 0);
    expect(focusInCover(), `${width}: focus is in the page`).toBe(true);
  } else {
    expect(await until(() => document.querySelector("[data-search-panel]") !== null), `${width}: the panel opened`).toBe(true);
    expect(document.querySelector("[data-search-cover]"), `${width}: nothing covers the window`).toBeNull();
    const panel = document.querySelector<HTMLElement>("[data-search-panel]")!.getBoundingClientRect();
    const field = host.querySelector<HTMLElement>(".kui-combobox-field")!.getBoundingClientRect();
    expect(panel.top, `${width}: the panel drops under the field`).toBeGreaterThanOrEqual(field.bottom - 1);
    expect(panel.width, `${width}: the panel is anchored, not a page`).toBeLessThan(width);
    expect(document.activeElement, `${width}: focus stays in the field`).toBe(input);
  }
}

describe("the plan's table at 375, 768, 820, 1024 and 1280", () => {
  for (const { width, narrow } of WIDTHS) {
    it(`page at ${width}: the field sits above the list and nothing opens`, async () => {
      await page.viewport(width, HEIGHT);
      const host = render(<PageSearch />);
      const input = host.querySelector<HTMLInputElement>("input")!;
      await userEvent.click(input);
      await userEvent.keyboard("ab");
      expect(await until(() => host.querySelector('[data-testid="query"]')!.textContent === "ab")).toBe(true);
      expect(document.activeElement).toBe(input);
      expect(document.querySelector("[data-search-panel]"), "no panel").toBeNull();
      expect(document.querySelector("[data-search-cover]"), "no full page").toBeNull();
      expect(document.querySelector('[role="dialog"]'), "no dialog").toBeNull();
    });

    it(`dropdown at ${width}: ${narrow ? "the full covering page" : "the anchored panel"}`, async () => {
      await checkDropdown(width, narrow, "light");
    });
  }

  it("dark: the same answers at 375 and 1280, and the full page is opaque", async () => {
    await checkDropdown(375, true, "dark");
    const bg = getComputedStyle(document.querySelector<HTMLElement>("[data-search-cover]")!).backgroundColor;
    const alpha = /rgba?\(([^)]+)\)/.exec(bg)?.[1]?.split(",")[3];
    expect(alpha === undefined || parseFloat(alpha) === 1, `the dark page is opaque (${bg})`).toBe(true);
    await userEvent.click(document.querySelector<HTMLElement>('[data-search-cover] [aria-label="Close"]')!);
    await until(() => document.querySelector("[data-search-cover]") === null);
    await checkDropdown(1280, false, "dark");
  });
});
