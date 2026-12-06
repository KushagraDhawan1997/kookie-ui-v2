import { describe, expect, it } from "vitest";

import { APPEARANCES, mounted } from "../../test/browser.tsx";
import { Text } from "../text/text.tsx";
import { Rating } from "./rating.tsx";

describe("Rating (2026-12-06)", () => {
  for (const appearance of APPEARANCES) {
    it(`${appearance}: stars are the text's size, the fill covers the score's share, empty stars are the track`, () => {
      const root = mounted(
        <Text size="3">
          <Rating value={3.5} />
        </Text>,
        { theme: { appearance } },
      );
      const rating = (root.matches(".kui-rating") ? root : root.querySelector<HTMLElement>(".kui-rating"))!;
      expect(rating.getAttribute("role")).toBe("img");
      expect(rating.getAttribute("aria-label")).toBe("3.5 out of 5");
      const fontSize = parseFloat(getComputedStyle(rating).fontSize);
      const star = rating.querySelector("svg")!.getBoundingClientRect();
      expect(star.width, "a star is not the text's size").toBeCloseTo(fontSize, 0);
      const row = rating.getBoundingClientRect();
      expect(row.width).toBeCloseTo(5 * fontSize, 0);
      const fill = rating.querySelector<HTMLElement>(".kui-rating-fill")!;
      expect(getComputedStyle(fill).clipPath, "the fill is not clipped to 70%").toContain("30%");
      const empty = getComputedStyle(rating.querySelector(".kui-rating-track svg")!).fill;
      const full = getComputedStyle(fill.querySelector("svg")!).fill;
      expect(empty, "filled and empty stars look the same").not.toBe(full);
    });
  }
});
