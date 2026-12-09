/**
 * RangeBar (2026-12-05): the fill covers this item's share of the shared scale, the dot sits on
 * the current value, both modes paint a visible fill on the well, and a screen reader hears it.
 */
import * as React from "react";
import { describe, expect, it } from "vitest";

import { APPEARANCES, mounted } from "../../test/browser.tsx";
import { RangeBar } from "./range-bar.tsx";

describe("a range bar draws its share of the shared scale", () => {
  it.each(APPEARANCES)("%s", (appearance) => {
    const bar = mounted(<RangeBar min={10} max={20} low={0} high={40} current={15} aria-label="Low 10°, high 20°" />, {
      theme: { appearance },
      select: ".kui-range-bar",
    });
    const well = bar.getBoundingClientRect();
    const fill = bar.querySelector<HTMLElement>(".kui-range-bar-fill")!.getBoundingClientRect();
    const dot = bar.querySelector<HTMLElement>(".kui-range-bar-dot")!.getBoundingClientRect();
    expect(fill.left - well.left, "the fill starts at the low share").toBeCloseTo(well.width * 0.25, 0);
    expect(well.right - fill.right, "the fill ends at the high share").toBeCloseTo(well.width * 0.5, 0);
    expect((dot.left + dot.right) / 2 - well.left, "the dot sits on the current value").toBeCloseTo(well.width * 0.375, 0);
    expect(getComputedStyle(bar.querySelector(".kui-range-bar-fill")!).backgroundColor).not.toBe(getComputedStyle(bar).backgroundColor);
    expect(bar.getAttribute("role")).toBe("img");
    expect(bar.getAttribute("aria-label")).toBe("Low 10°, high 20°");
  });

  it("a value outside the scale stays on the bar", () => {
    const bar = mounted(<RangeBar min={-5} max={50} low={0} high={40} />, { theme: {}, select: ".kui-range-bar" });
    const well = bar.getBoundingClientRect();
    const fill = bar.querySelector<HTMLElement>(".kui-range-bar-fill")!.getBoundingClientRect();
    expect(fill.left).toBeGreaterThanOrEqual(well.left - 0.5);
    expect(fill.right).toBeLessThanOrEqual(well.right + 0.5);
  });
});

describe("inside glass a range bar's span still reads (2026-12-06, Weather on its sky)", () => {
  // Dark is where it failed: a near-white fill on the near-white glass line.
  it.each(["dark"] as const)("%s", async (appearance) => {
    const { Card } = await import("../card/card.tsx");
    const { Box } = await import("../box/box.tsx");
    const host = mounted(
      <Box backdrop>
        <Card backdrop>
          <RangeBar min={10} max={20} low={0} high={40} />
        </Card>
      </Box>,
      { theme: { appearance, material: "3" } },
    );
    const bar = host.querySelector<HTMLElement>(".kui-range-bar")!;
    const lum = (c: string) => {
      const n = [...c.replace(/^[a-z]+\(\s*(display-p3|srgb)?/i, "").matchAll(/[\d.]+/g)].map((m) => Number(m[0]));
      const scale = /^rgba?\(/.test(c) ? 255 : 1;
      const a = n[3] ?? 1;
      return ((n[0]! + n[1]! + n[2]!) / 3 / scale) * a;
    };
    const fill = getComputedStyle(bar.querySelector(".kui-range-bar-fill")!).backgroundColor;
    const well = getComputedStyle(bar).backgroundColor;
    expect(Math.abs(lum(fill) - lum(well)), `the span and the well are one colour: ${fill} on ${well}`).toBeGreaterThan(0.3);
  });
});
