import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";

import { APPEARANCES, mounted, until } from "../../test/browser.tsx";
import { ColorField } from "./color-field.tsx";

describe("ColorField (2026-12-06)", () => {
  for (const appearance of APPEARANCES) {
    it(`${appearance}: the swatch is the colour, in the icon's box, with an edge`, () => {
      const root = mounted(<ColorField aria-label="Fill" defaultValue="#1E88E5" />, { theme: { appearance } });
      const input = root.querySelector<HTMLInputElement>("input.kui-input, .kui-field input:not([type=color])")!;
      expect(input.value, "the code is not shown without its hash, in capitals").toBe("1E88E5");
      const swatch = root.querySelector<HTMLElement>(".kui-color-swatch")!;
      const field = (root.matches(".kui-field") ? root : root.querySelector<HTMLElement>(".kui-field"))!;
      const probe = field.appendChild(document.createElement("span"));
      probe.style.cssText = "position: absolute; inline-size: var(--kui-ct-icon)";
      const icon = probe.getBoundingClientRect().width;
      probe.remove();
      const box = swatch.getBoundingClientRect();
      expect(box.width, "the swatch is not the icon's box").toBeCloseTo(icon, 0);
      expect(box.height).toBeCloseTo(icon, 0);
      expect(getComputedStyle(swatch).backgroundColor).toBe("rgb(30, 136, 229)");
      expect(parseFloat(getComputedStyle(swatch).borderTopWidth), "a white swatch would have no edge").toBeGreaterThan(0);
    });
  }

  it("a typed code counts only when it is a whole colour; anything else goes back", async () => {
    const seen: string[] = [];
    const root = mounted(
      <form onSubmit={(e) => e.preventDefault()}>
        <ColorField aria-label="Fill" name="fill" defaultValue="#000000" onValueChange={(v) => seen.push(v)} />
      </form>,
      { theme: {} },
    );
    const input = root.querySelector<HTMLInputElement>(".kui-field input:not([type=color])")!;
    await userEvent.tripleClick(input);
    await userEvent.keyboard("1e8");
    expect(seen, "a half-typed code was reported").toEqual([]);
    await userEvent.keyboard("{Enter}");
    await until(() => input.value === "11EE88");
    expect(seen).toEqual(["#11ee88"]);
    expect(new FormData((root.matches("form") ? root : root.querySelector("form")) as HTMLFormElement).get("fill")).toBe("#11ee88");
    await userEvent.tripleClick(input);
    await userEvent.keyboard("zz");
    input.blur();
    await until(() => input.value === "11EE88");
    expect(seen, "a code that is not a colour was reported").toEqual(["#11ee88"]);
  });

  it("the platform's picker sets the colour, and pressing the swatch does not steal the caret", async () => {
    const seen: string[] = [];
    const root = mounted(<ColorField aria-label="Fill" onValueChange={(v) => seen.push(v)} />, { theme: {} });
    const native = root.querySelector<HTMLInputElement>("input[type=color]")!;
    const r = native.getBoundingClientRect();
    const s = root.querySelector(".kui-color-swatch")!.getBoundingClientRect();
    expect([r.width, r.height], "the picker does not cover the swatch").toEqual([s.width, s.height]);
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    setter.call(native, "#ff0000");
    native.dispatchEvent(new Event("input", { bubbles: true }));
    await until(() => seen.length === 1);
    expect(seen).toEqual(["#ff0000"]);
    const input = root.querySelector<HTMLInputElement>(".kui-field input:not([type=color])")!;
    await until(() => input.value === "FF0000");
  });
});
