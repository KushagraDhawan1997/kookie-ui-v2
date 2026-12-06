/**
 * SearchField's laws (2026-12-06, the loop's `no-free-text-search`). It is Combobox's parts under
 * Base UI's Autocomplete root, so the panel and rows are already proved in combobox's file. What
 * is its own: the two "choose one" parts are gone, and the field keeps free text.
 */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";

import {
  SearchField,
  SearchFieldContent,
  SearchFieldEmpty,
  SearchFieldInput,
  SearchFieldItem,
  SearchFieldList,
} from "./combobox.tsx";
import { Theme } from "../../theme/theme.tsx";
import { render, until } from "../../test/browser.tsx";

const PAGES = ["Payments", "Payouts", "Customers", "Products"];

function Search({ onValueChange }: { onValueChange?: (v: string) => void }) {
  return (
    <Theme>
      <SearchField items={PAGES} {...(onValueChange ? { onValueChange } : {})}>
        <SearchFieldInput aria-label="Search" />
        <SearchFieldContent>
          <SearchFieldEmpty>No results</SearchFieldEmpty>
          <SearchFieldList>
            {(item: string) => (
              <SearchFieldItem key={item} value={item}>
                {item}
              </SearchFieldItem>
            )}
          </SearchFieldList>
        </SearchFieldContent>
      </SearchField>
    </Theme>
  );
}

describe("SearchField", () => {
  it("has no chevron: the list suggests, it is not every option", () => {
    const host = render(<Search />);
    expect(host.querySelector(".kui-field-input"), "the field is there").not.toBeNull();
    expect(host.querySelector(".kui-combobox-trigger"), "no chevron button").toBeNull();
  });

  it("keeps whatever is typed, and suggests what matches with no tick column", async () => {
    const seen: string[] = [];
    const host = render(<Search onValueChange={(v) => seen.push(v)} />);
    const input = host.querySelector<HTMLInputElement>(".kui-field-input")!;
    input.focus();
    await userEvent.keyboard("pay");
    expect(await until(() => document.querySelectorAll(".kui-combobox-item").length === 2), "two matches").toBe(true);
    const row = document.querySelector(".kui-combobox-item")!;
    expect(row.querySelector('[data-slot="leading"]'), "no tick column in a suggestion").toBeNull();
    expect(seen.at(-1), "the text itself is the value").toBe("pay");
    input.blur();
    await until(() => document.querySelectorAll(".kui-combobox-item").length === 0);
    expect(input.value, "free text survives leaving the field").toBe("pay");
  });

  it("picking a suggestion fills the field with it", async () => {
    const seen: string[] = [];
    const host = render(<Search onValueChange={(v) => seen.push(v)} />);
    const input = host.querySelector<HTMLInputElement>(".kui-field-input")!;
    input.focus();
    await userEvent.keyboard("cus");
    await until(() => document.querySelectorAll(".kui-combobox-item").length === 1);
    await userEvent.click(document.querySelector<HTMLElement>(".kui-combobox-item")!);
    expect(await until(() => input.value === "Customers"), "the field reads the suggestion").toBe(true);
    expect(seen.at(-1)).toBe("Customers");
  });
});
