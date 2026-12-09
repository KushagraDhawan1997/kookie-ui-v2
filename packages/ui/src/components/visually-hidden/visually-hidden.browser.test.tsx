/**
 * VisuallyHidden's law (2026-12-06, `no-visually-hidden`): the words are in the accessible name
 * and the text, and they take no room and paint nothing.
 */
import * as React from "react";
import { describe, expect, it } from "vitest";

import { VisuallyHidden } from "./visually-hidden.tsx";
import { Theme } from "../../theme/theme.tsx";
import { render } from "../../test/browser.tsx";

describe("VisuallyHidden", () => {
  it("names a blank heading, takes no room and paints nothing", () => {
    const host = render(
      <Theme>
        <table>
          <thead>
            <tr>
              <th data-blank>
                <VisuallyHidden>Hour</VisuallyHidden>
              </th>
              <th data-shown>Mon</th>
            </tr>
          </thead>
        </table>
        <p data-line style={{ display: "inline-block" }}>
          Before<VisuallyHidden> hidden words</VisuallyHidden>after
        </p>
      </Theme>,
    );
    const th = host.querySelector<HTMLElement>("[data-blank]")!;
    expect(th.textContent, "the words are in the page's text").toBe("Hour");
    const span = th.querySelector<HTMLElement>(".kui-visually-hidden")!;
    const r = span.getBoundingClientRect();
    expect(r.width * r.height, "at most a hairline square").toBeLessThanOrEqual(4);
    expect(getComputedStyle(span).clipPath, "clipped to nothing").toBe("inset(50%)");
    const line = host.querySelector<HTMLElement>("[data-line]")!;
    const probe = document.createElement("p");
    probe.textContent = "Beforeafter";
    probe.style.display = "inline-block";
    line.after(probe);
    expect(line.getBoundingClientRect().width, "the line is as wide as without the words").toBe(probe.getBoundingClientRect().width);
    expect(line.textContent).toContain("hidden words");
  });
});
