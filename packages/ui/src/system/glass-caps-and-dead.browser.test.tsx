/**
 * Three screen-loop findings of 2026-12-05, each a plain bug at the source:
 * a keycap inside a loud glass button lost its face, a disabled glass control and a dead row's
 * words nearly vanished in light, and a `Text` inside a dead row kept its live ink.
 */
import * as React from "react";
import { describe, expect, it } from "vitest";

import { APPEARANCES, colorOn, mounted } from "../test/browser.tsx";
import { Box } from "../components/box/box.tsx";
import { Button } from "../components/button/button.tsx";
import { Card } from "../components/card/card.tsx";
import { Kbd } from "../components/kbd/kbd.tsx";
import { Row } from "../components/row/row.tsx";
import { Text } from "../components/text/text.tsx";

const pick = (host: HTMLElement, t: string) =>
  host.matches(`[data-t="${t}"]`) ? host : host.querySelector<HTMLElement>(`[data-t="${t}"]`)!;
const style = (host: HTMLElement, t: string) => getComputedStyle(pick(host, t));

describe("a keycap inside a loud control keeps its solid face on glass", () => {
  it.each(APPEARANCES)("%s", (appearance) => {
    const glass = mounted(
      <Box backdrop>
        <Card backdrop>
          <Button emphasis="loud" data-t="b">Save <Kbd data-t="k">⌘S</Kbd></Button>
          <Row data-t="r">Copy <Kbd data-t="rk">⌘C</Kbd></Row>
        </Card>
      </Box>,
      { theme: { appearance, material: "3" } },
    );
    const solid = mounted(<Card><Button emphasis="loud" data-t="b">Save <Kbd data-t="k">⌘S</Kbd></Button></Card>, { theme: { appearance } });
    expect(style(glass, "k").color, "the cap's ink changed on glass").toBe(style(solid, "k").color);
    // Its face is the solid cap's: opaque, never the glass relief's alpha fill. (The exact colour
    // follows the bed it sits over, so it is the opacity, not the value, that must agree.)
    expect(style(glass, "k").backgroundColor, "the cap took the glass relief").not.toBe(
      colorOn(pick(glass, "k"), "var(--material-kbd-fill)"),
    );
    expect(style(glass, "k").backgroundColor, "the cap's face went see-through").not.toMatch(/\/ 0?\.\d+\)$|, 0?\.\d+\)$/);
    // The negative control: a cap in a row on the same glass still takes the glass relief.
    const row = glass.querySelector<HTMLElement>('[data-t="rk"]')!;
    expect(getComputedStyle(row).backgroundColor).toBe(colorOn(row, "var(--material-kbd-fill)"));
  });
});

describe("dead on glass reads the glass's own disabled vocabulary", () => {
  it.each(APPEARANCES)("%s", (appearance) => {
    const host = mounted(
      <Box backdrop>
        <Card backdrop>
          <Row disabled data-t="row">Dead</Row>
          <Button emphasis="loud" disabled data-t="loud">Save</Button>
          <Button emphasis="quiet" disabled data-t="quiet">Skip</Button>
        </Card>
        <Button emphasis="loud" disabled data-t="content">Save</Button>
      </Box>,
      { theme: { appearance, material: "3" } },
    );
    const ink = colorOn(host, "var(--material-ink-disabled)");
    const well = colorOn(host, "var(--material-glass-well)");
    expect(style(host, "row").color, "a dead row's words").toBe(ink);
    expect(style(host, "loud").color, "a dead loud button's label").toBe(ink);
    expect(style(host, "loud").backgroundColor, "a dead loud button's box").toBe(well);
    // A raised glass control keeps its glass when dead: not the flat well.
    expect(style(host, "content").backgroundColor, "a dead raised button went flat").not.toBe(well);
    expect(style(host, "quiet").backgroundColor, "a dead quiet button grew a box").toMatch(/\/ 0\)$|, 0\)$/);
  });
});

describe("a Text inside a dead row dims with it", () => {
  it.each(APPEARANCES)("%s", (appearance) => {
    const host = mounted(
      <Row disabled data-t="row">Dead <Text data-t="text">and its detail</Text></Row>,
      { theme: { appearance } },
    );
    expect(style(host, "text").color).toBe(style(host, "row").color);
  });
});
