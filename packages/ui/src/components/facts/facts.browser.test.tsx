/**
 * Facts' laws (2026-12-06, `no-facts-row`): down, the labels share one column and each value
 * rests on its label's baseline; across, each label sits over its value and the facts span the
 * line; both are a real description list.
 */
import * as React from "react";
import { describe, expect, it } from "vitest";

import { Fact, Facts } from "./facts.tsx";
import { Theme } from "../../theme/theme.tsx";
import { render } from "../../test/browser.tsx";

const rect = (el: Element) => el.getBoundingClientRect();
/** The baseline of an element's first line: the bottom of a zero-height inline probe. */
function baseline(el: Element) {
  const probe = document.createElement("span");
  probe.style.cssText = "display:inline-block;inline-size:0;block-size:0;vertical-align:baseline";
  el.prepend(probe);
  const y = rect(probe).bottom;
  probe.remove();
  return y;
}

describe("Facts", () => {
  it("down: labels in one column, values on one column, each value on its label's baseline", () => {
    const host = render(
      <Theme>
        <div style={{ inlineSize: "24rem" }}>
          <Facts>
            <Fact label="Kind">PDF document</Fact>
            <Fact label="Where">Macintosh HD, Users, maya, Documents</Fact>
            <Fact label="Size">
              <span style={{ fontSize: "2em" }}>2.4 MB</span>
            </Fact>
          </Facts>
        </div>
      </Theme>,
    );
    const dts = [...host.querySelectorAll("dt")];
    const dds = [...host.querySelectorAll("dd")];
    expect(host.querySelector("dl > div > dt + dd"), "a real description list").not.toBeNull();
    expect(new Set(dts.map((d) => Math.round(rect(d).left))).size, "labels share a left edge").toBe(1);
    expect(new Set(dds.map((d) => Math.round(rect(d).left))).size, "values share a left edge").toBe(1);
    expect(rect(dds[0]!).left, "values sit after the widest label").toBeGreaterThan(Math.max(...dts.map((d) => rect(d).right)));
    dts.forEach((dt, i) => {
      expect(Math.abs(baseline(dt) - baseline(dds[i]!)), `fact ${i} on one baseline`).toBeLessThan(1);
    });
  });

  it("across: each label over its value, the facts spanning the line", () => {
    const host = render(
      <Theme>
        <div style={{ inlineSize: "30rem" }}>
          <Facts direction="across">
            <Fact label="Hours">Open</Fact>
            <Fact label="Ratings">94% (312)</Fact>
            <Fact label="Cost">$$</Fact>
          </Facts>
        </div>
      </Theme>,
    );
    const list = rect(host.querySelector("dl")!);
    const facts = [...host.querySelectorAll(".kui-fact")];
    for (const f of facts) {
      const [dt, dd] = [f.querySelector("dt")!, f.querySelector("dd")!];
      expect(rect(dd).top, "the value is under its label").toBeGreaterThanOrEqual(rect(dt).bottom);
      expect(Math.round(rect(dd).left)).toBe(Math.round(rect(dt).left));
    }
    expect(Math.round(rect(facts[0]!).left)).toBe(Math.round(list.left));
    expect(Math.round(rect(facts.at(-1)!).right), "the last fact ends on the line's edge").toBe(Math.round(list.right));
    const tops = new Set(facts.map((f) => Math.round(rect(f).top)));
    expect(tops.size, "one row").toBe(1);
  });
});
