/**
 * COLUMN (2026-11-30, Kushagra, the safe-areas thread). A region inside a pane: it caps its
 * width at its size's step, centres itself in the room it is given, fills a narrower room, and
 * is its own safe area, so a page's title inside it shares the column's one edge with the
 * prose instead of stretching out to a pane line it never reaches.
 *
 * Measured in pixels. Falsified: drop `--kui-sf-in: initial` from `.kui-column` and the
 * title's text leaves the column's edge by the pane's inset; drop `margin-inline: auto` and
 * the leftover room is no longer split.
 */
import { describe, expect, it } from "vitest";

import { mounted, tokenOn } from "../../test/browser.tsx";
import { Card } from "../card/card.tsx";
import { Page } from "../page/page.tsx";
import { Text } from "../text/text.tsx";
import { Column } from "./column.tsx";

const px = (scope: Element, name: string): number => parseFloat(tokenOn(scope, name));

describe("a column caps, centres and fills", () => {
  it("each size caps at its own width step, and the leftover room is split", () => {
    for (const size of ["1", "2", "3", "4"] as const) {
      const room = mounted(
        <div style={{ width: 1400 }}>
          <Column size={size}>
            <Text>One</Text>
          </Column>
        </div>,
        { theme: {} },
      );
      const column = room.querySelector<HTMLElement>(".kui-column")!;
      const cap = px(column, `--column-w-${size}`);
      const r = column.getBoundingClientRect();
      const outer = room.getBoundingClientRect();
      expect(r.width, `size ${size}`).toBeCloseTo(cap, 0);
      expect(r.left - outer.left, `size ${size} is centred`).toBeCloseTo(outer.right - r.right, 0);
    }
  });

  it("in a room narrower than its cap it fills the room", () => {
    const room = mounted(
      <div style={{ width: 320 }}>
        <Column>
          <Text>One</Text>
        </Column>
      </div>,
      { theme: {} },
    );
    expect(room.querySelector(".kui-column")!.getBoundingClientRect().width).toBeCloseTo(320, 0);
  });
});

describe("a column is its own safe area", () => {
  it("a page title inside it starts on the column's edge, with the prose", () => {
    const card = mounted(
      <Card size="2" style={{ width: 1200 }}>
        <Column size="1">
          <Page title="Settings">
            <Text data-testid="prose">Words.</Text>
          </Page>
        </Column>
      </Card>,
      { theme: {}, select: ".kui-card" },
    );
    const column = card.querySelector<HTMLElement>(".kui-column")!;
    const textLeft = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().left;
    };
    const edge = column.getBoundingClientRect().left;
    expect(textLeft(card.querySelector(".kui-page-header h1, .kui-page-header [class*=title]")!), "the title").toBeCloseTo(edge, 0);
    expect(textLeft(card.querySelector("[data-testid='prose']")!), "the prose").toBeCloseTo(edge, 0);
  });
});
