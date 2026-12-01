/**
 * GroupedList's laws, mounted (2026-11-29, 2026-11-30). The body of a grouped region: the
 * region's scroller, painting nothing, with each group's box a ground. And the RowGroup that
 * finds itself outside one is told so.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { APPEARANCES, colorOn, computed, mounted, render } from "../../test/browser.tsx";
import { Row } from "../row/row.tsx";
import { RowGroup, resetGroundWarning } from "../row-group/row-group.tsx";
import { Shell, ShellContent } from "../shell/shell.tsx";
import { GroupedList } from "./grouped-list.tsx";

const group = (
  <RowGroup label="Display">
    <Row>Increase contrast</Row>
    <Row>Reduce transparency</Row>
  </RowGroup>
);

describe("GroupedList is the region's scroller (2026-11-29)", () => {
  it("is a ScrollArea outside a Shell pane, and the pane's ShellScroll inside one", () => {
    const loose = mounted(<GroupedList>{group}</GroupedList>, { theme: {}, select: ".kui-grouped-list" });
    expect(loose.classList.contains("kui-scroll-area")).toBe(true);
    expect(loose.classList.contains("kui-shell-scroll")).toBe(false);
    const pane = mounted(
      <Shell contained style={{ blockSize: "400px" }}>
        <ShellContent>
          <GroupedList>{group}</GroupedList>
        </ShellContent>
      </Shell>,
      { theme: {}, select: ".kui-grouped-list" },
    );
    expect(pane.classList.contains("kui-shell-scroll")).toBe(true);
  });

  it("paints nothing: the region's own colour shows (2026-11-30)", () => {
    const el = mounted(<GroupedList>{group}</GroupedList>, { theme: {}, select: ".kui-grouped-list" });
    expect(computed(el, "background-color")).toBe("rgba(0, 0, 0, 0)");
  });
});

describe("a group's box is a ground (2026-11-30, from macOS System Settings)", () => {
  it("fills with the ground, with no sheen and no edge, in both appearances", () => {
    for (const appearance of APPEARANCES) {
      const plate = mounted(<GroupedList>{group}</GroupedList>, { theme: { appearance }, select: ".kui-plate" });
      expect(computed(plate, "background-color"), `${appearance}: the ground`).toBe(colorOn(plate, "var(--color-ground)"));
      expect(computed(plate, "background-image"), `${appearance}: no sheen`).toBe("none");
      expect(computed(plate, "border-top-color"), `${appearance}: no edge`).toBe("rgba(0, 0, 0, 0)");
    }
  });

  it("names its group the way a field names its control: full ink, medium weight", () => {
    const label = mounted(<GroupedList>{group}</GroupedList>, { theme: {}, select: ".kui-row-group-label" });
    expect(computed(label, "font-weight")).toBe("500");
    expect(computed(label, "color")).toBe(colorOn(label, "var(--color-text)"));
  });
});

describe("a RowGroup outside a GroupedList is told about it (2026-11-29)", () => {
  const SAID = "sits outside a <GroupedList>";
  const said = (warn: { mock: { calls: unknown[][] } }) =>
    warn.mock.calls.filter(([msg]) => String(msg).includes(SAID)).length;
  beforeEach(() => resetGroundWarning());
  afterEach(() => {
    resetGroundWarning();
    vi.restoreAllMocks();
  });

  it("outside one, it warns once for the page", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <div>
        {group}
        {group}
      </div>,
    );
    await vi.waitFor(() => expect(said(warn)).toBe(1));
  });

  it("inside one, it says nothing", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<GroupedList>{group}</GroupedList>);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    expect(said(warn)).toBe(0);
  });
});
