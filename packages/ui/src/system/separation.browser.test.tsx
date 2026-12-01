/**
 * EVERY FILL IS SEEN WHERE IT SITS (2026-12-01, Kushagra: "it seems like our laws and tests
 * arent strong enough if these are slipping").
 *
 * The laws so far ask whether each part paints the right token. None asked whether the part can
 * be SEEN on what it sits on, so moving the ground to step 3/4 made a medium button, a chip, a
 * field's well, a switch's track and a slider's rail paint the ground's own grey, and every law
 * stayed green. This walks the controls that separate by fill across every surface they live on
 * — the page, a card, a ground, and a card on a ground — in both appearances, with the theme
 * solid, and asks one question: is the painted fill at least one step off the box under it?
 *
 * "One step" is read off the grey ramp itself, as the smallest luminance gap between two
 * adjacent steps in that appearance, so the floor moves if the ramp does.
 */
import { describe, expect, it } from "vitest";
import * as React from "react";

import { APPEARANCES, colorOn, computed, mounted } from "../test/browser.tsx";
import { Button } from "../components/button/button.tsx";
import { Card } from "../components/card/card.tsx";
import { Checkbox } from "../components/checkbox/checkbox.tsx";
import { Chip } from "../components/chip/chip.tsx";
import { Kbd } from "../components/kbd/kbd.tsx";
import { Separator } from "../components/separator/separator.tsx";
import { Tabs, TabsList, TabsTab } from "../components/tabs/tabs.tsx";
import { Toggle } from "../components/toggle/toggle.tsx";
import { Notice } from "../components/notice/notice.tsx";
import { NumberField } from "../components/number-field/number-field.tsx";
import { SegmentedControl, SegmentedItem } from "../components/segmented-control/segmented-control.tsx";
import { Slider } from "../components/slider/slider.tsx";
import { Surface } from "../components/surface/surface.tsx";
import { Switch } from "../components/switch/switch.tsx";
import { TextArea } from "../components/text-area/text-area.tsx";
import { TextField } from "../components/text-field/text-field.tsx";

type RGBA = { r: number; g: number; b: number; a: number };

/** sRGB 0-1 plus alpha. The colour-space keyword is stripped first (display-p3's "3"). */
function rgba(v: string): RGBA {
  const inner = v.slice(v.indexOf("(") + 1, v.lastIndexOf(")"));
  const [main = "", alphaPart] = inner.split("/");
  const body = main.replace(/^\s*[a-z][\w-]*\s+/i, "");
  const nums = [...body.matchAll(/-?[\d.]+(?:e-?\d+)?/g)].map((m) => Number(m[0]));
  const scale = /^rgba?\(/i.test(v.trim()) ? 255 : 1;
  // A colour mixed in linear light comes back in `srgb-linear`: encode it before reading it as sRGB.
  const encode = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  const linear = /srgb-linear/i.test(v);
  const [r = 0, g = 0, b = 0] = nums.slice(0, 3).map((n) => (linear ? encode(n) : n / scale));
  const a = alphaPart !== undefined ? Number(alphaPart) : (nums[3] ?? 1);
  return { r, g, b, a };
}
const luma = (c: { r: number; g: number; b: number }) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const over = (s: RGBA, b: RGBA): RGBA => ({
  r: s.r * s.a + b.r * (1 - s.a),
  g: s.g * s.a + b.g * (1 - s.a),
  b: s.b * s.a + b.b * (1 - s.a),
  a: 1,
});

/** The background a fill actually lands on: the nearest ancestor that paints one, composited down. */
function under(el: Element): RGBA {
  const stack: RGBA[] = [];
  for (let node = el.parentElement; node; node = node.parentElement) {
    // A pane's light is part of what a fill sits on: an even white wash lifts the whole box, and
    // a fill priced against the bare colour can vanish into the lit one (2026-12-01, a chip on a
    // dark card). The wash is the last layer painted over the colour, so it goes on top of it.
    const wash = [...computed(node, "background-image").matchAll(/linear-gradient\((rgba?\([^)]*\)), (rgba?\([^)]*\))\)/g)]
      .map((m) => [rgba(m[1]!), rgba(m[2]!)] as const)
      .filter(([a, b]) => a.a === b.a && a.r === b.r)
      .map(([a]) => a);
    stack.push(...wash.reverse());
    const c = rgba(computed(node, "background-color"));
    if (c.a > 0) stack.push(c);
    if (c.a >= 1) break;
  }
  return stack.reverse().reduce((acc, c) => over(c, acc), { r: 1, g: 1, b: 1, a: 1 });
}

/** The smallest luminance gap between two adjacent grey steps in this appearance. */
function oneStep(scope: Element): number {
  const steps = Array.from({ length: 12 }, (_, i) => luma(rgba(colorOn(scope, `var(--neutral-${i + 1})`))));
  return Math.min(...steps.slice(1).map((s, i) => Math.abs(s - steps[i]!)));
}

/** How much of its page contrast a part keeps anywhere else. */
const SEEN = 0.6;

/** The parts that separate by FILL, and the element that paints it. */
const SUBJECTS: [string, React.ReactElement, string][] = [
  ["a medium button", <Button emphasis="medium">Medium</Button>, ".kui-button"],
  ["a medium destructive button", <Button emphasis="medium" tone="destructive">Delete</Button>, ".kui-button"],
  ["a text field", <TextField aria-label="Name" defaultValue="Apollo" />, ".kui-field"],
  ["a number field", <NumberField aria-label="Seats" defaultValue={4} />, ".kui-number-field"],
  ["a text area", <TextArea aria-label="Message" defaultValue="Hi" />, ".kui-textarea"],
  [
    "a segmented control's track",
    <SegmentedControl defaultValue="a" aria-label="Pick">
      <SegmentedItem value="a">A</SegmentedItem>
      <SegmentedItem value="b">B</SegmentedItem>
    </SegmentedControl>,
    ".kui-segmented",
  ],
  ["a switch's off track", <Switch aria-label="Off" />, ".kui-switch"],
  ["a slider's rail", <Slider aria-label="Volume" defaultValue={50} />, ".kui-slider-track"],
  ["a chip", <Chip tone="info">Running</Chip>, "[data-testid='subject'] > *"],
  ["a neutral notice", <Notice>Your trial ends in 3 days.</Notice>, ".kui-notice"],
];

const PLACES: [string, (child: React.ReactNode) => React.ReactElement][] = [
  ["on the page", (child) => <div style={{ background: "var(--color-page)", padding: 16 }}>{child}</div>],
  ["on a card", (child) => <Card>{child}</Card>],
  ["on a ground", (child) => <Surface>{child}</Surface>],
  [
    "on a card on a ground",
    (child) => (
      <Surface>
        <Card>{child}</Card>
      </Surface>
    ),
  ],
];

describe("every fill is seen where it sits (2026-12-01)", () => {
  for (const appearance of APPEARANCES) {
    for (const [place, wrap] of PLACES) {
      for (const [name, ui, select] of SUBJECTS) {
        it(`${appearance}, ${place}: ${name}`, () => {
          const gapIn = (wrapper: (child: React.ReactNode) => React.ReactElement) => {
            const el = mounted(wrapper(<div data-testid="subject">{ui}</div>), {
              theme: { appearance, material: "9" },
              select: `[data-testid='subject'] ${select.startsWith("[data-testid") ? "> *" : select}`,
            });
            const base = under(el);
            const fill = over(rgba(computed(el, "background-color")), base);
            return { gap: Math.abs(luma(fill) - luma(base)), fill: luma(fill), base: luma(base), step: oneStep(el) };
          };
          const here = gapIn(wrap);
          const page = gapIn(PLACES[0]![1]);
          // As visible as on the page (2026-12-01, Kushagra: one step "is barely visible"):
          // at least SEEN of the gap the same part has on the plain page, and never under one step.
          expect(
            here.gap,
            `${name} ${place} in ${appearance}: fill ${here.fill.toFixed(4)} on ${here.base.toFixed(4)}, gap ${here.gap.toFixed(4)} against ${page.gap.toFixed(4)} on the page`,
          ).toBeGreaterThanOrEqual(Math.max(here.step * 0.99, page.gap * SEEN));
        });
      }
    }
  }
});


/** The parts that separate by a LINE: the colour that must be seen is the edge, not the fill. */
const LINES: [string, React.ReactElement, string, string][] = [
  [
    "the tab bar's line",
    <Tabs defaultValue="a">
      <TabsList>
        <TabsTab value="a">A</TabsTab>
        <TabsTab value="b">B</TabsTab>
      </TabsList>
    </Tabs>,
    ".kui-tabs-list",
    "border-bottom-color",
  ],
  ["a separator", <Separator />, ".kui-separator", "background-color"],
  ["a text field's edge", <TextField aria-label="Name" defaultValue="Apollo" />, ".kui-field", "border-top-color"],
  ["a bordered toggle's edge", <Toggle bordered value="pdf">PDF</Toggle>, ".kui-control", "border-top-color"],
  ["a checkbox's edge", <Checkbox aria-label="Off" />, ".kui-control", "border-top-color"],
  ["a key hint's edge", <Kbd>K</Kbd>, "[data-testid='subject'] > *", "border-top-color"],
];

describe("every line is seen where it sits (2026-12-01)", () => {
  for (const appearance of APPEARANCES) {
    for (const [place, wrap] of PLACES) {
      for (const [name, ui, select, prop] of LINES) {
        it(`${appearance}, ${place}: ${name}`, () => {
          const el = mounted(wrap(<div data-testid="subject">{ui}</div>), {
            theme: { appearance, material: "9" },
            select: select.startsWith("[data-testid") ? "[data-testid='subject'] > *" : `[data-testid='subject'] ${select}`,
          });
          // A line inside a filled control sits on that control's fill; a free line on the box.
          const ownFill = rgba(computed(el, "background-color"));
          const base = prop === "background-color" ? under(el) : over(ownFill, under(el));
          const line = over(rgba(computed(el, prop)), base);
          const gap = Math.abs(luma(line) - luma(base));
          const step = oneStep(el);
          // A one-pixel line needs more contrast than a filled box to be seen: two steps.
          expect(
            gap,
            `${name} ${place} in ${appearance}: line ${luma(line).toFixed(4)} on ${luma(base).toFixed(4)}, two steps is ${(2 * step).toFixed(4)}`,
          ).toBeGreaterThanOrEqual(2 * step * 0.99);
        });
      }
    }
  }
});

/** Hover is a fill too: the lit state must be seen against what is under it, and against rest. */
const HOVERS: [string, React.ReactElement][] = [
  ["a quiet button", <Button emphasis="quiet">Quiet</Button>],
  ["a medium button", <Button emphasis="medium">Medium</Button>],
];

describe("every hover is seen where it sits (2026-12-01)", () => {
  for (const appearance of APPEARANCES) {
    for (const [place, wrap] of PLACES) {
      for (const [name, ui] of HOVERS) {
        it(`${appearance}, ${place}: ${name}`, () => {
          const measure = (wrapper: (child: React.ReactNode) => React.ReactElement) => {
            const el = mounted(wrapper(<div data-testid="subject">{ui}</div>), {
              theme: { appearance, material: "9" },
              select: "[data-testid='subject'] .kui-button",
            });
            const base = under(el);
            const rest = over(rgba(computed(el, "background-color")), base);
            const lit = over(rgba(colorOn(el, "var(--kui-ct-fill-src-hover)")), base);
            return { base: luma(base), rest: luma(rest), lit: luma(lit), step: oneStep(el) };
          };
          const here = measure(wrap);
          const page = measure(PLACES[0]![1]);
          const msg = `${name} ${place} in ${appearance}: hover ${here.lit.toFixed(4)}, rest ${here.rest.toFixed(4)}, under ${here.base.toFixed(4)}`;
          expect(Math.abs(here.lit - here.base), `${msg} — hover vs the box`).toBeGreaterThanOrEqual(
            Math.max(here.step * 0.99, Math.abs(page.lit - page.base) * SEEN),
          );
          // And it moves as visibly from rest as it does on the page (2026-12-01, Kushagra: a medium
          // button's hover on the ground "adds barely anything").
          expect(Math.abs(here.lit - here.rest), `${msg} — hover vs rest`).toBeGreaterThanOrEqual(
            Math.abs(page.lit - page.rest) * SEEN,
          );
        });
      }
    }
  }
});

/** A segment's hover is seen on its own channel, as visibly as on the page. */
describe("a segment's hover is seen on its channel (2026-12-01)", () => {
  for (const appearance of APPEARANCES) {
    for (const [place, wrap] of PLACES) {
      it(`${appearance}, ${place}`, () => {
        const measure = (wrapper: (child: React.ReactNode) => React.ReactElement) => {
          const root = mounted(
            wrapper(
              <div data-testid="subject">
                <SegmentedControl defaultValue="a" aria-label="Pick">
                  <SegmentedItem value="a">A</SegmentedItem>
                  <SegmentedItem value="b">B</SegmentedItem>
                </SegmentedControl>
              </div>,
            ),
            { theme: { appearance, material: "9" }, select: "[data-testid='subject'] .kui-segmented" },
          );
          const off = root.querySelector(".kui-segment:not([data-checked])")!;
          const channel = over(rgba(computed(root, "background-color")), under(root));
          const lit = over(rgba(colorOn(off, "var(--kui-ct-fill-src-hover)")), channel);
          return Math.abs(luma(lit) - luma(channel));
        };
        const here = measure(wrap);
        const page = measure(PLACES[0]![1]);
        expect(here, `${place} in ${appearance}: a segment's hover against its channel`).toBeGreaterThan(0);
        expect(here, `${place} in ${appearance}: as visible as on the page (${page.toFixed(4)})`).toBeGreaterThanOrEqual(page * SEEN);
      });
    }
  }
});
