/**
 * A PANEL'S BAND IS GLASS AGAIN (2026-11-25). Inside a glass dialog, sheet or popover the content
 * resolves on-glass, because the panel has spent the backdrop. Its toolbars are the exception:
 * Close, the tools beside it and an action row are chrome that content passes behind, so their
 * controls express the theme's material. Kushagra, on the test dialogs: "Needs glass", then
 * "I think this is good"; and on why a glass notice does NOT get this, "We need to allow it in
 * dialogs popover etc because those have a scrim behind, so its not apples to apples".
 */
import * as React from "react";
import { describe, expect, it } from "vitest";

import { mounted, until } from "../test/browser.tsx";
import { Button } from "../components/button/button.tsx";
import { Card } from "../components/card/card.tsx";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "../components/dialog/dialog.tsx";
import { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from "../components/popover/popover.tsx";
import { SegmentedControl, SegmentedItem } from "../components/segmented-control/segmented-control.tsx";
import { ScrollArea } from "../components/scroll-area/scroll-area.tsx";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "../components/sheet/sheet.tsx";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarTitle } from "../components/toolbar/toolbar.tsx";

const materialOf = (el: Element | null) => el?.getAttribute("data-material") ?? null;

function body(Title: React.ComponentType<{ children?: React.ReactNode }>, Close: React.ComponentType<{ render: React.ReactElement }>) {
  return (
    <>
      <Toolbar>
        <ToolbarTitle render={<Title />}>Rename project</ToolbarTitle>
        <ToolbarGroup aria-label="Tools">
          <ToolbarButton data-grouped>Share</ToolbarButton>
        </ToolbarGroup>
        <Close render={<ToolbarButton iconOnly aria-label="Close" data-band>x</ToolbarButton>} />
      </Toolbar>
      <Button data-content>In the content</Button>
      <SegmentedControl defaultValue="a" aria-label="In the content" data-content-track>
        <SegmentedItem value="a">A</SegmentedItem>
        <SegmentedItem value="b">B</SegmentedItem>
      </SegmentedControl>
      <Toolbar aria-label="Actions">
        <SegmentedControl defaultValue="a" aria-label="In the band" data-band-track>
          <SegmentedItem value="a">A</SegmentedItem>
          <SegmentedItem value="b">B</SegmentedItem>
        </SegmentedControl>
        <ToolbarButton emphasis="loud" data-action>Rename</ToolbarButton>
      </Toolbar>
      <Card>
        <Toolbar>
          <ToolbarButton data-carded>On a card</ToolbarButton>
        </Toolbar>
      </Card>
    </>
  );
}

const hosts: [string, React.ReactElement, string][] = [
  ["dialog", <Dialog defaultOpen><DialogContent>{body(DialogTitle, DialogClose as never)}</DialogContent></Dialog>, ".kui-dialog-popup"],
  ["sheet", <Sheet defaultOpen><SheetContent>{body(SheetTitle, SheetClose as never)}</SheetContent></Sheet>, ".kui-sheet-popup"],
  [
    "popover",
    <Popover defaultOpen>
      <PopoverTrigger render={<button type="button">Open</button>} />
      <PopoverContent>{body(PopoverTitle, PopoverClose as never)}</PopoverContent>
    </Popover>,
    ".kui-popover-popup",
  ],
];

describe("a toolbar in a glass panel is glass again, and nothing else in the panel is (2026-11-25)", () => {
  it.each(hosts)("%s, glass theme", async (_name, ui, selector) => {
    mounted(ui, { theme: { material: "3" } });
    expect(await until(() => document.querySelector(`${selector} [data-band]`) !== null)).toBe(true);
    const panel = document.querySelector(selector)!;
    // The guard: the panel is glass, or there is no second glass to speak of.
    expect(materialOf(panel)).toMatch(/^g\d$/);
    const band = panel.querySelector("[data-band]")!;
    // Real glass: the theme's material and its own backdrop filter, not the on-glass veil.
    expect(materialOf(band)).toMatch(/^g\d$/);
    expect(getComputedStyle(band).backdropFilter).not.toBe("none");
    // The panel's content keeps the rule: one glass per stack.
    expect(materialOf(panel.querySelector("[data-content]"))).toBe("on-glass");
    // THE REGION DECIDES, NOT THE KIND OF CONTROL (Kushagra, same day: "the region is what
    // decides glass, making other controls have the same behaviour as button"). A bottom
    // toolbar is a band like the top one, and a segmented control in a band is glass where the
    // same control in the content is not.
    expect(materialOf(panel.querySelector("[data-action]"))).toMatch(/^g\d$/);
    expect(materialOf(panel.querySelector("[data-band-track]"))).toMatch(/^g\d$/);
    expect(materialOf(panel.querySelector("[data-content-track]"))).toBe("on-glass");
    // A group in the band is the glass capsule, and its buttons stand on it.
    expect(materialOf(panel.querySelector("[data-grouped]"))).toBe("on-glass");
    // EVERY TOOLBAR IN GLASS IS RAISED GLASS (REVERSED 2026-12-05, Kushagra: "Yes, when
    // themes material allows", to toolbar buttons being raised glass however deep they sit).
    // This line used to assert that a toolbar on a card inside the panel stays on-glass; the
    // card is still a pane of its own, but its toolbar is raised glass like the panel's band.
    expect(materialOf(panel.querySelector("[data-carded]"))).toMatch(/^g\d$/);
  });

  it.each(hosts)("%s, solid theme: nothing is glass", async (_name, ui, selector) => {
    mounted(ui, { theme: {} });
    expect(await until(() => document.querySelector(`${selector} [data-band]`) !== null)).toBe(true);
    const panel = document.querySelector(selector)!;
    for (const mark of ["[data-band]", "[data-content]", "[data-grouped]", "[data-carded]", "[data-action]", "[data-band-track]"]) {
      expect(materialOf(panel.querySelector(mark)), mark).toBeNull();
    }
  });
});

/**
 * THE BAND AT THE FOOT (2026-11-25; RULES 3, "applies to every band"). A Toolbar written last in
 * a panel is its action row. The panel placed only the first band, so the action sat a step
 * further in than Close did above it.
 */
describe("a panel places its last toolbar as it places its first (2026-11-25)", () => {
  const foot = (Title: React.ComponentType<{ children?: React.ReactNode }>, Close: React.ComponentType<{ render: React.ReactElement }>) => (
    <>
      <Toolbar>
        <ToolbarTitle render={<Title />}>Rename project</ToolbarTitle>
        <Close render={<ToolbarButton iconOnly aria-label="Close" data-top>x</ToolbarButton>} />
      </Toolbar>
      <p data-words style={{ margin: 0 }}>Everyone with access will see the new name.</p>
      <Toolbar aria-label="Actions">
        <span style={{ marginInlineStart: "auto" }}>
          <ToolbarButton emphasis="loud" data-foot>Rename</ToolbarButton>
        </span>
      </Toolbar>
    </>
  );
  const panels: [string, React.ReactElement, string][] = [
    ["dialog", <Dialog defaultOpen><DialogContent>{foot(DialogTitle, DialogClose as never)}</DialogContent></Dialog>, ".kui-dialog-popup"],
    [
      "popover",
      <Popover defaultOpen>
        <PopoverTrigger render={<button type="button">Open</button>} />
        <PopoverContent>{foot(PopoverTitle, PopoverClose as never)}</PopoverContent>
      </Popover>,
      ".kui-popover-popup",
    ],
  ];

  it.each(panels)("%s: the action is as far from the foot and the side as Close is from the top and the side", async (_name, ui, selector) => {
    mounted(ui, { theme: {} });
    expect(await until(() => document.querySelector(`${selector} [data-foot]`) !== null)).toBe(true);
    const panel = document.querySelector<HTMLElement>(selector)!.getBoundingClientRect();
    const top = document.querySelector(`${selector} [data-top]`)!.getBoundingClientRect();
    const action = document.querySelector(`${selector} [data-foot]`)!.getBoundingClientRect();
    const words = document.querySelector(`${selector} [data-words]`)!.getBoundingClientRect();
    expect(panel.right - action.right).toBeCloseTo(panel.right - top.right, 0);
    expect(panel.bottom - action.bottom).toBeCloseTo(top.top - panel.top, 0);
    // On the content's own line since 2026-12-05 (Kushagra: "make it stick to inner safe area");
    // until then a band stood one step closer to the edge than the content.
    expect(panel.right - action.right).toBeCloseTo(panel.right - words.right, 0);
    // And a section under the content.
    const probe = document.createElement("div");
    probe.style.inlineSize = "var(--layout-space-6)";
    document.querySelector(selector)!.append(probe);
    const section = probe.getBoundingClientRect().width;
    probe.remove();
    expect(action.top - words.bottom).toBeCloseTo(section, 0);
  });
});

/**
 * THE BAND AT THE FOOT FLOATS OVER A SCROLLER (2026-11-26, Kushagra, of a long form fading above
 * an empty strip over its action: "Fade looks weird in the bottom side"). The mirror of the top
 * band: a Toolbar written last, straight after a ScrollArea, takes no room, so the content passes
 * behind the action and ends a section above it.
 */
describe("a toolbar written last after a scroller floats over it (2026-11-26)", () => {
  it("the scroller reaches the panel's foot, the action stays put, and the content ends a section above it", async () => {
    mounted(
      <Dialog defaultOpen>
        <DialogContent style={{ maxBlockSize: "400px" }}>
          <Toolbar>
            <ToolbarTitle render={<DialogTitle />}>Edit profile</ToolbarTitle>
            <DialogClose render={<ToolbarButton iconOnly aria-label="Close">x</ToolbarButton>} />
          </Toolbar>
          <ScrollArea fade>
            <div style={{ blockSize: "900px" }} />
            <p data-last style={{ margin: 0 }}>The last line.</p>
          </ScrollArea>
          <Toolbar aria-label="Actions">
            <span style={{ marginInlineStart: "auto" }}>
              <ToolbarButton emphasis="loud" data-foot>Save</ToolbarButton>
            </span>
          </Toolbar>
        </DialogContent>
      </Dialog>,
      { theme: {} },
    );
    expect(await until(() => document.querySelector(".kui-dialog-popup [data-foot]") !== null)).toBe(true);
    const panel = document.querySelector<HTMLElement>(".kui-dialog-popup")!;
    const scroller = panel.querySelector<HTMLElement>(".kui-scroll-area[data-fade] > .kui-scroll-viewport")!;
    const action = () => panel.querySelector("[data-foot]")!.getBoundingClientRect();
    const box = () => panel.getBoundingClientRect();
    // The scroller runs under the action to the panel's foot, less the panel's own edge.
    expect(box().bottom - scroller.getBoundingClientRect().bottom).toBeLessThan(2);
    expect(scroller.getBoundingClientRect().bottom).toBeGreaterThan(action().bottom);
    // The action is where a foot band always is.
    const close = panel.querySelector('[aria-label="Close"]')!.getBoundingClientRect();
    expect(box().bottom - action().bottom).toBeCloseTo(close.top - box().top, 0);
    const before = action().top - box().top;
    scroller.scrollTop = scroller.scrollHeight;
    expect(await until(() => scroller.scrollTop > 0)).toBe(true);
    expect(action().top - box().top).toBeCloseTo(before, 0);
    // Scrolled to the end, the last line stands a section above the action, not behind it.
    const probe = document.createElement("div");
    probe.style.inlineSize = "var(--layout-space-6)";
    panel.append(probe);
    const section = probe.getBoundingClientRect().width;
    probe.remove();
    expect(action().top - panel.querySelector("[data-last]")!.getBoundingClientRect().bottom).toBeCloseTo(section, 0);
  });
});
