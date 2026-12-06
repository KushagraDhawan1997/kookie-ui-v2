import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";

import { mounted, until } from "../../test/browser.tsx";
import { DatePicker } from "./date-picker.tsx";

const dayButton = (label: RegExp) =>
  [...document.querySelectorAll<HTMLButtonElement>(".kui-calendar [data-day]")].find((b) => label.test(b.getAttribute("aria-label") ?? ""));

describe("DatePicker (2026-12-06)", () => {
  it("opens a month on the chosen day, a pick closes it and reports YYYY-MM-DD", async () => {
    const seen: string[] = [];
    const root = mounted(
      <form onSubmit={(e) => e.preventDefault()}>
        <DatePicker aria-label="Due date" name="due" locale="en-GB" defaultValue="2026-12-06" onValueChange={(v) => seen.push(v)} />
      </form>,
      { theme: {} },
    );
    const trigger = root.querySelector<HTMLButtonElement>(".kui-date-trigger")!;
    expect(trigger.textContent).toContain("6 Dec 2026");
    await userEvent.click(trigger);
    await until(() => document.querySelector(".kui-calendar") !== null);
    const chosen = document.querySelector<HTMLElement>('[data-day="2026-12-06"]')!;
    await until(() => document.activeElement === chosen);
    expect(chosen.getAttribute("data-emphasis") ?? chosen.closest("[data-emphasis]")?.getAttribute("data-emphasis"), "the pick is not the loud day").toBe("loud");
    expect(document.querySelectorAll('.kui-calendar [data-day][tabindex="0"]').length, "more than one day is a tab stop").toBe(1);
    await userEvent.keyboard("{ArrowRight}");
    await until(() => document.activeElement?.getAttribute("data-day") === "2026-12-07");
    await userEvent.keyboard("{ArrowDown}");
    await until(() => document.activeElement?.getAttribute("data-day") === "2026-12-14");
    await userEvent.keyboard("{PageDown}");
    await until(() => document.activeElement?.getAttribute("data-day") === "2027-01-14");
    await userEvent.keyboard("{Enter}");
    await until(() => document.querySelector(".kui-calendar") === null);
    expect(seen).toEqual(["2027-01-14"]);
    expect(trigger.textContent).toContain("14 Jan 2027");
    const form = (root.matches("form") ? root : root.querySelector("form")) as HTMLFormElement;
    expect(new FormData(form).get("due")).toBe("2027-01-14");
  });

  it("the month is seven days wide, weekday names over their days, days out of range can't be pressed", async () => {
    const root = mounted(
      <DatePicker aria-label="Check-in" locale="en-GB" defaultValue="2026-12-10" min="2026-12-08" />,
      { theme: {} },
    );
    await userEvent.click(root.matches(".kui-date-trigger") ? root : root.querySelector<HTMLElement>(".kui-date-trigger")!);
    await until(() => document.querySelector(".kui-calendar") !== null);
    const names = [...document.querySelectorAll<HTMLElement>(".kui-calendar-weekday")];
    expect(names.map((n) => n.textContent), "en-GB weeks start on Monday").toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    const first = document.querySelector<HTMLElement>('[data-day="2026-12-01"]')!;
    const tue = names[1]!.getBoundingClientRect();
    const b = first.getBoundingClientRect();
    expect(Math.abs(tue.left + tue.width / 2 - (b.left + b.width / 2)), "1 Dec 2026 (a Tuesday) is not under Tue").toBeLessThan(1);
    expect(dayButton(/7 December 2026/)!.disabled, "a day before min can be pressed").toBe(true);
    expect(dayButton(/8 December 2026/)!.disabled).toBe(false);
    const grid = document.querySelector<HTMLElement>(".kui-calendar-grid")!.getBoundingClientRect();
    expect(grid.width, "the grid is not seven days wide").toBeCloseTo(7 * b.width, 0);
  });

  it("an empty picker shows its placeholder in the muted ink", () => {
    const root = mounted(<DatePicker aria-label="Due date" placeholder="No due date" />, { theme: {} });
    const v = root.querySelector<HTMLElement>(".kui-select-value") ?? (root.matches(".kui-select-value") ? root : null)!;
    expect(v.textContent).toBe("No due date");
    expect(v.hasAttribute("data-placeholder")).toBe(true);
  });
});
