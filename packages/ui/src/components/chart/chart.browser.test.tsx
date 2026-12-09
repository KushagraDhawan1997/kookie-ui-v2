import { describe, expect, it } from "vitest";

import { APPEARANCES, mounted } from "../../test/browser.tsx";
import { Chart } from "./chart.tsx";

describe("Chart (2026-12-06)", () => {
  for (const appearance of APPEARANCES) {
    it(`${appearance}: bars stand on one scale from zero to the highest value, in the tone's fill`, () => {
      const root = mounted(
        <div style={{ inlineSize: 300 }}>
          <Chart aria-label="Requests per minute" values={[0, 5, 10, 2.5]} labels={["10:00", "10:01", "10:02", "10:03"]} />
        </div>,
        { theme: { appearance } },
      );
      const plot = root.querySelector<HTMLElement>(".kui-chart-plot")!;
      const bars = [...root.querySelectorAll<HTMLElement>(".kui-chart-bar")];
      expect(bars.length).toBe(4);
      const h = plot.clientHeight;
      const heights = bars.map((b) => b.getBoundingClientRect().height);
      expect(heights[2], "the highest value does not fill the plot").toBeCloseTo(h, 0);
      expect(heights[1], "half the highest is not half the plot").toBeCloseTo(h / 2, 0);
      expect(heights[0], "zero drew a bar").toBe(0);
      const bottoms = bars.map((b) => b.getBoundingClientRect().bottom);
      expect(new Set(bottoms.map(Math.round)).size, "bars do not share a baseline").toBe(1);
      expect(getComputedStyle(bars[2]!).backgroundColor, "a bar has no fill").not.toBe("rgba(0, 0, 0, 0)");
      expect(plot.getBoundingClientRect().width, "the chart is not its parent's width").toBeCloseTo(300, 0);
      const names = [...root.querySelectorAll(".kui-chart-labels > *")].map((n) => n.textContent);
      expect(names, "the first and last names are not under the chart").toEqual(["10:00", "10:03"]);
    });
  }

  it("a line spans the plot, and a screen reader hears each value with its name", () => {
    const root = mounted(
      <div style={{ inlineSize: 240 }}>
        <Chart kind="line" tone="blue" aria-label="Price" values={[3, 1, 4]} labels={["Mon", "Tue", "Wed"]} />
      </div>,
      { theme: {} },
    );
    const plot = root.querySelector<HTMLElement>(".kui-chart-plot")!;
    expect(plot.getAttribute("role")).toBe("img");
    expect(plot.getAttribute("aria-label")).toBe("Price. Mon: 3, Tue: 1, Wed: 4");
    const line = root.querySelector<SVGElement>(".kui-chart-line")!.getBoundingClientRect();
    const p = plot.getBoundingClientRect();
    expect(line.width, "the line does not span the plot").toBeCloseTo(p.width, 0);
    const pts = root.querySelector("polyline")!.getAttribute("points")!.split(" ").map((xy) => Number(xy.split(",")[1]));
    expect(pts, "a line does not run from its lowest value to its highest").toEqual([100 / 3, 100, 0].map((n) => expect.closeTo(n, 3)));
    const stroke = getComputedStyle(root.querySelector("polyline")!);
    expect(parseFloat(stroke.strokeWidth), "the line has no weight").toBeGreaterThan(1);
    expect(stroke.fill).toBe("none");
    expect(root.querySelector(".kui-chart")!.getAttribute("data-tone")).toBe("blue");
  });

  it("bars stand on zero even when no value is zero", () => {
    const root = mounted(
      <div style={{ inlineSize: 200 }}>
        <Chart aria-label="Visits" values={[50, 100]} />
      </div>,
      { theme: {} },
    );
    const h = root.querySelector<HTMLElement>(".kui-chart-plot")!.clientHeight;
    const [half] = [...root.querySelectorAll<HTMLElement>(".kui-chart-bar")].map((b) => b.getBoundingClientRect().height);
    expect(half, "the scale did not start at zero").toBeCloseTo(h / 2, 0);
  });
});
