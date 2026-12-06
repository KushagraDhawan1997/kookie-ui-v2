/**
 * EVERY BOX IN A SIDEBAR REACHES THE OUTER LINE; A CONTENT PANE KEEPS ONE LINE (2026-12-06, gap
 * 27, on rule 64's "every box" and the one-line rule). A card, a notice and a code well in a
 * sidebar span outer line to outer line, like its search field; the same card in the content pane
 * stands on the inner line with everything else.
 */
import * as React from "react";
import { describe, expect, it } from "vitest";

import { Shell, ShellContent, ShellScroll, ShellSidebar } from "./shell.tsx";
import { Card } from "../card/card.tsx";
import { Notice } from "../notice/notice.tsx";
import { CodeBlock } from "../code-block/code-block.tsx";
import { TextField } from "../text-field/text-field.tsx";
import { mounted, tokenOn, within } from "../../test/browser.tsx";

describe("boxes on the sidebar's outer line (2026-12-06)", () => {
  it("a card, a notice and a code well span the sidebar's outer line; the content pane's card keeps the inner line", () => {
    const shell = mounted(
      <Shell contained style={{ height: 600, width: 900 }}>
        <ShellSidebar aria-label="Side">
          <ShellScroll>
            <TextField aria-label="Search" placeholder="Search" />
            <Card data-box="card">Plan</Card>
            <Notice data-box="notice">Trial ends soon.</Notice>
            <CodeBlock>npm i</CodeBlock>
          </ShellScroll>
        </ShellSidebar>
        <ShellContent>
          <ShellScroll>
            <Card data-box="main-card">Main</Card>
          </ShellScroll>
        </ShellContent>
      </Shell>,
      { theme: {}, select: ".kui-shell" },
    );
    const pane = within(shell, ".kui-shell-sidebar");
    const field = within(pane, ".kui-field").getBoundingClientRect();
    for (const sel of [".kui-card", ".kui-notice", ".kui-code-block"]) {
      const b = within(pane, sel).getBoundingClientRect();
      expect(Math.abs(b.left - field.left), `${sel} starts off the search field's outer edge`).toBeLessThan(1);
      expect(Math.abs(b.right - field.right), `${sel} ends off the search field's outer edge`).toBeLessThan(1);
    }
    const viewport = within(pane, ".kui-scroll-viewport");
    expect(viewport.scrollWidth, "the sidebar scrolls sideways").toBeLessThanOrEqual(viewport.clientWidth);
    const content = within(shell, ".kui-shell-content");
    const c = content.getBoundingClientRect();
    const main = within(content, ".kui-card").getBoundingClientRect();
    const inner = parseFloat(tokenOn(content, "--kui-sf-p"));
    expect(Math.abs(main.left - c.left - inner), "the content pane's card left the inner line").toBeLessThan(1);
  });
});
