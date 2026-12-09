import { describe, expect, it } from "vitest";

import { APPEARANCES, mounted, until } from "../../test/browser.tsx";
import { Artwork } from "./artwork.tsx";

const PIXEL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="white"/></svg>');

describe("Artwork (2026-12-06)", () => {
  for (const appearance of APPEARANCES) {
    it(`${appearance}: holds its shape at the container's width, crops, and keeps an edge`, async () => {
      const root = mounted(
        <div style={{ inlineSize: 200 }}>
          <Artwork src={PIXEL} ratio="1" />
          <Artwork ratio="16/9" />
        </div>,
        { theme: { appearance } },
      );
      const [square, wide] = [...root.querySelectorAll<HTMLElement>(".kui-artwork")];
      await until(() => square!.getAttribute("data-state") === "loaded");
      const s = square!.getBoundingClientRect();
      expect(s.width, "not the container's width").toBeCloseTo(200, 0);
      expect(s.height, "the square is not square").toBeCloseTo(200, 0);
      const img = square!.querySelector("img")!.getBoundingClientRect();
      expect(img.height, "a wide picture did not crop to cover").toBeCloseTo(200, 0);
      const w = wide!.getBoundingClientRect();
      expect(w.height, "16/9 lost its shape with no picture").toBeCloseTo((200 * 9) / 16, 0);
      expect(getComputedStyle(wide!).backgroundColor, "no fill holds the empty shape").not.toBe("rgba(0, 0, 0, 0)");
      expect(parseFloat(getComputedStyle(square!, "::after").borderTopWidth), "no hairline for a pale cover").toBeGreaterThan(0);
      expect(parseFloat(getComputedStyle(square!).borderTopLeftRadius), "a pill, not a cover").toBeLessThan(s.height / 2);
    });
  }

  it("a failed picture keeps the shape and is named only when it has a name", async () => {
    const root = mounted(
      <div style={{ inlineSize: 120 }}>
        <Artwork src="/missing.png" alt="Blue Train, cover" />
        <Artwork src="/missing.png" />
      </div>,
      { theme: {} },
    );
    const [named, quiet] = [...root.querySelectorAll<HTMLElement>(".kui-artwork")];
    await until(() => named!.getAttribute("data-state") === "failed");
    expect(named!.getBoundingClientRect().height).toBeCloseTo(120, 0);
    expect(named!.getAttribute("role")).toBe("img");
    expect(named!.getAttribute("aria-label")).toBe("Blue Train, cover");
    await until(() => quiet!.getAttribute("data-state") === "failed");
    expect(quiet!.hasAttribute("role"), "a decorative cover was announced").toBe(false);
  });
});
