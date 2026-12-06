/**
 * SelectionMark's laws (2026-12-06, `no-canvas-selection-mark`): the box sits on the bounds it is
 * given, a handle is centred on each corner, the label hangs centred under the box, the edge is
 * the selected-edge token, and nothing in it takes a press.
 */
import * as React from "react";
import { describe, expect, it } from "vitest";

import { SelectionMark } from "./selection-mark.tsx";
import { Theme } from "../../theme/theme.tsx";
import { render } from "../../test/browser.tsx";

const rect = (el: Element) => el.getBoundingClientRect();
const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

function canvas(dir?: "rtl") {
  return render(
    <Theme {...(dir ? { dir } : {})}>
      <div data-canvas style={{ position: "relative", inlineSize: "400px", blockSize: "300px" }}>
        <SelectionMark x={40} y={30} width={120} height={60} label="120 × 60" />
      </div>
    </Theme>,
  );
}

describe("SelectionMark", () => {
  it("sits on the bounds it is given, with a handle centred on each corner", () => {
    const host = canvas();
    const ground = rect(host.querySelector("[data-canvas]")!);
    const box = rect(host.querySelector(".kui-selection-box")!);
    expect([box.left - ground.left, box.top - ground.top, box.width, box.height]).toEqual([40, 30, 120, 60]);
    const corners = [...host.querySelectorAll(".kui-selection-handle")].map((h) => centre(rect(h)));
    const want = [
      { x: box.left, y: box.top },
      { x: box.right, y: box.top },
      { x: box.left, y: box.bottom },
      { x: box.right, y: box.bottom },
    ];
    for (const w of want) {
      expect(
        corners.some((c) => Math.abs(c.x - w.x) < 0.5 && Math.abs(c.y - w.y) < 0.5),
        `a handle on ${w.x},${w.y}`,
      ).toBe(true);
    }
  });

  it("hangs the label centred under the box, in the accent's fill", () => {
    const host = canvas();
    const box = rect(host.querySelector(".kui-selection-box")!);
    const label = host.querySelector<HTMLElement>(".kui-selection-label")!;
    const r = rect(label);
    expect(Math.abs(centre(r).x - centre(box).x), "centred").toBeLessThan(0.5);
    expect(r.top, "under the box").toBeGreaterThan(box.bottom);
    const probe = document.createElement("span");
    probe.style.color = "var(--selected-edge)";
    host.querySelector(".kui-selection-mark")!.append(probe);
    expect(getComputedStyle(label).backgroundColor, "the accent's solid, the selected edge's colour").toBe(getComputedStyle(probe).color);
    expect(getComputedStyle(host.querySelector(".kui-selection-box")!).outlineColor).toBe(getComputedStyle(probe).color);
    probe.style.color = "var(--tone-contrast)";
    expect(getComputedStyle(label).color, "the label's ink is the accent's contrast").toBe(getComputedStyle(probe).color);
  });

  it("mirrors under RTL: handles stay on the corners", () => {
    const host = canvas("rtl");
    const box = rect(host.querySelector(".kui-selection-box")!);
    const xs = [...host.querySelectorAll(".kui-selection-handle")].map((h) => Math.round(centre(rect(h)).x));
    expect(new Set(xs)).toEqual(new Set([Math.round(box.left), Math.round(box.right)]));
    const label = rect(host.querySelector(".kui-selection-label")!);
    expect(Math.abs(centre(label).x - centre(box).x)).toBeLessThan(0.5);
  });

  it("takes no press, and wraps a thing it is given", () => {
    const pressed: string[] = [];
    const host = render(
      <Theme>
        <div data-canvas style={{ position: "relative", inlineSize: "400px", blockSize: "300px" }}>
          <button data-under style={{ position: "absolute", left: 40, top: 30, width: 120, height: 60 }} onClick={() => pressed.push("layer")} />
          <SelectionMark x={40} y={30} width={120} height={60} />
        </div>
        <SelectionMark>
          <button data-wrapped style={{ width: 80, height: 32 }} />
        </SelectionMark>
      </Theme>,
    );
    const b = rect(host.querySelector("[data-under]")!);
    const hit = document.elementFromPoint(b.left + 60, b.top + 30);
    expect(hit, "the layer under the mark gets the press").toBe(host.querySelector("[data-under]"));
    const wrapped = rect(host.querySelector("[data-wrapped]")!);
    const boxes = host.querySelectorAll(".kui-selection-box");
    const box = rect(boxes[boxes.length - 1]!);
    expect([box.left, box.top, box.width, box.height]).toEqual([wrapped.left, wrapped.top, wrapped.width, wrapped.height]);
  });
});
