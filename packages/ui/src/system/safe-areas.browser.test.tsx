/**
 * TWO LINES PER PANE (2026-11-29, Kushagra, the safe-areas thread). A pane pads its sides to
 * an INNER line, where words sit, and its top and bottom to an OUTER line, where boxes,
 * toolbar buttons and titles sit. The outer line is the surface ladder's step; the inner one
 * is that plus a text control's own inset at the pane's size, so a box that stretches out by
 * its own inset lands exactly on the outer line.
 *
 * Measured in pixels on the parts a person sees, in a dialog and a card, so a rule that moves
 * one part off its line fails here whatever mechanism it used.
 */
import * as React from "react";
import { describe, expect, it } from "vitest";

import { computed, mounted, render, tokenOn } from "../test/browser.tsx";
import { Theme } from "../theme/theme.tsx";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "../components/dialog/dialog.tsx";
import { Card } from "../components/card/card.tsx";
import { Stack } from "../components/stack/stack.tsx";
import { Flex } from "../components/flex/flex.tsx";
import { Toolbar, ToolbarButton, ToolbarTitle } from "../components/toolbar/toolbar.tsx";
import { Field, FieldDescription, FieldLabel } from "../components/field/field.tsx";
import { TextField } from "../components/text-field/text-field.tsx";
import { SegmentedControl, SegmentedItem } from "../components/segmented-control/segmented-control.tsx";
import { RowGroup } from "../components/row-group/row-group.tsx";
import { Row } from "../components/row/row.tsx";
import { Switch } from "../components/switch/switch.tsx";

const px = (scope: Element, name: string): number => parseFloat(tokenOn(scope, name));

/** Where a node's TEXT starts, from the pane's border edge — words are measured as words. */
function textLeft(el: Element, pane: Element): number {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().left - pane.getBoundingClientRect().left - parseFloat(computed(pane, "border-left-width"));
}
const boxLeft = (el: Element, pane: Element): number =>
  el.getBoundingClientRect().left - pane.getBoundingClientRect().left - parseFloat(computed(pane, "border-left-width"));
const boxRight = (el: Element, pane: Element): number =>
  pane.getBoundingClientRect().right - el.getBoundingClientRect().right - parseFloat(computed(pane, "border-right-width"));

function lines(pane: HTMLElement) {
  const outer = px(pane, "--surface-p-2");
  const inner = outer + px(pane, "--control-px-pill-2") + px(pane, "--border-width");
  expect(outer, "the pane has an outer line").toBeGreaterThan(0);
  expect(inner, "the inner line sits past the outer one").toBeGreaterThan(outer);
  return { outer, inner };
}

const Form = () => (
  <Stack gap="6" data-testid="body">
    <Field>
      <FieldLabel data-testid="label">Name</FieldLabel>
      <TextField defaultValue="Kookie" />
      <FieldDescription data-testid="note">Up to 40 characters.</FieldDescription>
    </Field>
    <Field>
      <FieldLabel>Visibility</FieldLabel>
      <SegmentedControl defaultValue="team" aria-label="Visibility">
        <SegmentedItem value="private">Private</SegmentedItem>
        <SegmentedItem value="team">Team</SegmentedItem>
      </SegmentedControl>
    </Field>
    <RowGroup label="Access">
      <Row render={<label />} trailing={<Switch defaultChecked />}>
        <span data-testid="row-text">Billing</span>
      </Row>
    </RowGroup>
  </Stack>
);

describe("a dialog sits on two lines", () => {
  it("the band, the header and every box on the outer line; the words on the inner one", () => {
    render(
      <Theme>
        <Dialog defaultOpen size="2">
          <DialogContent>
            <Toolbar>
              <ToolbarTitle />
              <DialogClose render={<ToolbarButton iconOnly aria-label="Close">×</ToolbarButton>} />
            </Toolbar>
            <DialogTitle>Project settings</DialogTitle>
            <DialogDescription>Changes apply to everyone in the workspace.</DialogDescription>
            <Form />
            <Toolbar aria-label="Actions">
              <Flex flexGrow="1" justify="flex-end">
                <DialogClose render={<ToolbarButton emphasis="loud">Save</ToolbarButton>} />
              </Flex>
            </Toolbar>
          </DialogContent>
        </Dialog>
      </Theme>,
    );
    const popups = document.querySelectorAll<HTMLElement>(".kui-dialog-popup");
    const pane = popups[popups.length - 1]!;
    const { outer, inner } = lines(pane);
    const q = (s: string) => pane.querySelector<HTMLElement>(s)!;

    expect(boxRight(q("[aria-label='Close']"), pane), "Close").toBeCloseTo(outer, 0);
    expect(boxRight([...pane.querySelectorAll("button")].find((b) => b.textContent === "Save")!, pane), "Save").toBeCloseTo(outer, 0);
    expect(textLeft(q(".kui-dialog-title"), pane), "the title").toBeCloseTo(outer, 0);
    expect(textLeft(q(".kui-dialog-description"), pane), "the description").toBeCloseTo(outer, 0);
    expect(boxLeft(q(".kui-field"), pane), "the field's box").toBeCloseTo(outer, 0);
    expect(boxLeft(q(".kui-segmented"), pane), "the segmented control").toBeCloseTo(outer, 0);
    expect(boxRight(q(".kui-segmented"), pane), "…both sides").toBeCloseTo(outer, 0);
    expect(boxLeft(q(".kui-plate"), pane), "the group's box").toBeCloseTo(outer, 0);

    expect(textLeft(q("[data-testid='label']"), pane), "a label").toBeCloseTo(inner, 0);
    expect(textLeft(q("[data-testid='note']"), pane), "a note").toBeCloseTo(inner, 0);
    expect(textLeft(q("[data-testid='row-text']"), pane), "a row's words").toBeCloseTo(inner, 0);

    // The dialog sets the distance from its header to its body: a section.
    const gap = q("[data-testid='body']").getBoundingClientRect().top - q(".kui-dialog-description").getBoundingClientRect().bottom;
    expect(gap, "header to body").toBeCloseTo(px(pane, "--layout-space-6"), 0);
  });
});

describe("a card sits on the same two lines", () => {
  it("its first toolbar is its band and its last its action row, both on the outer line", () => {
    const card = mounted(
      <Card size="2" style={{ width: 440 }}>
        <Stack gap="6">
          <Toolbar>
            <ToolbarTitle>Workspace</ToolbarTitle>
          </Toolbar>
          <Form />
          <Toolbar aria-label="Actions">
            <Flex flexGrow="1" justify="flex-end">
              <ToolbarButton emphasis="loud">Save</ToolbarButton>
            </Flex>
          </Toolbar>
        </Stack>
      </Card>,
      { theme: {}, select: ".kui-card" },
    );
    const { outer, inner } = lines(card);
    const q = (s: string) => card.querySelector<HTMLElement>(s)!;
    expect(parseFloat(computed(card, "padding-top")), "the top is the outer line").toBeCloseTo(outer, 0);
    expect(textLeft(q(".kui-toolbar-title"), card), "the title in the band").toBeCloseTo(outer, 0);
    expect(boxRight([...card.querySelectorAll("button")].find((b) => b.textContent === "Save")!, card), "Save").toBeCloseTo(outer, 0);
    expect(boxLeft(q(".kui-field"), card), "the field's box").toBeCloseTo(outer, 0);
    expect(textLeft(q("[data-testid='label']"), card), "a label").toBeCloseTo(inner, 0);
  });

  it("a pane that pads its own way keeps one line", () => {
    // Falsified: drop `--kui-sf-in: initial` from the plate and it re-pads its rows by an inset
    // it never had, so a row's words leave the group's own text edge.
    const card = mounted(
      <Card size="2" style={{ width: 440 }}>
        <Form />
      </Card>,
      { theme: {}, select: ".kui-card" },
    );
    const plate = card.querySelector<HTMLElement>(".kui-plate")!;
    expect(px(plate, "--kui-sf-out"), "its outer and inner lines are one").toBeCloseTo(px(plate, "--kui-sf-p"), 1);
    expect(parseFloat(computed(plate, "padding-left"))).toBeCloseTo(px(plate, "--kui-sf-p"), 1);
  });
});
