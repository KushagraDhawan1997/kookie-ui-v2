import { describe, expect, it } from "vitest";

import { mounted } from "../../test/browser.tsx";
import { Button } from "../button/button.tsx";
import { TextField } from "../text-field/text-field.tsx";
import { Section } from "./section.tsx";

describe("Section (2026-12-06)", () => {
  it("the title names the section, its actions end on the column's edge, the content sits a label step under", () => {
    const root = mounted(
      <div style={{ inlineSize: 280 }}>
        <Section title="Fill" actions={<Button iconOnly aria-label="Add fill" emphasis="quiet">+</Button>}>
          <TextField aria-label="Hex" defaultValue="D9D9D9" />
        </Section>
      </div>,
      { theme: {} },
    );
    const section = root.querySelector<HTMLElement>(".kui-section")!;
    expect(section.getAttribute("aria-labelledby")).toBe(section.querySelector("h3")!.id);
    expect(section.querySelector("h3")!.textContent).toBe("Fill");
    const box = section.getBoundingClientRect();
    const action = section.querySelector<HTMLElement>(".kui-button")!.getBoundingClientRect();
    expect(action.right, "the action is not on the column's edge").toBeCloseTo(box.right, 0);
    const head = section.querySelector<HTMLElement>(".kui-section-head")!.getBoundingClientRect();
    const field = section.querySelector<HTMLElement>(".kui-field")!.getBoundingClientRect();
    const probe = section.appendChild(document.createElement("div"));
    probe.style.blockSize = "var(--layout-space-3)";
    const step = probe.getBoundingClientRect().height;
    probe.remove();
    expect(field.top - head.bottom, "the content is not a label step under the title").toBeCloseTo(step, 0);
    expect(getComputedStyle(section).marginTop, "a section sets its own outer space").toBe("0px");
    const title = section.querySelector("h3")!.getBoundingClientRect();
    expect(head.height, "the action made the title line taller than the title").toBeCloseTo(title.height, 0);
    expect(Math.abs(action.top + action.height / 2 - (title.top + title.height / 2)), "the action is not centred on the title").toBeLessThan(1);
  });
});
