/**
 * Surface's laws, mounted (§10, 2026-08-20): a GROUND — what an object sits on, the seal's
 * opposite number. There is no surface-component stylesheet to test; what is asserted is that
 * the ground's fixed identity resolves through the shared layer, that it is measurably NOT a
 * card, and that the API has no axis to disagree with.
 */
import { describe, expect, it } from "vitest";

import { Theme } from "../../theme/theme.tsx";
import { APPEARANCES, colorOn, computed, mounted, within } from "../../test/browser.tsx";
import { Button } from "../button/button.tsx";
import { Card } from "../card/card.tsx";
import { Box } from "../box/box.tsx";
import { CodeBlock } from "../code-block/code-block.tsx";
import { Flex } from "../flex/flex.tsx";
import { Surface } from "./surface.tsx";

const tokenOn = (el: Element, name: string): string => colorOn(el, `var(${name})`);
const SIZES = ["1", "2", "3", "4"] as const;

/** sRGB 0-1 plus alpha, from any computed colour the engine hands back.
 *
 * INSTRUMENT NOTE, copied deliberately with its scar (material.browser.test.tsx, 2026-08-24):
 * a bare `[\d.]+` sweep over `color(display-p3 0.98 …)` takes the **3 in display-p3** as the
 * red channel, and the tell is a score that is identical before and after a fix. The
 * colourspace keyword is stripped before any digit is read. */
function rgba(v: string): { r: number; g: number; b: number; a: number } {
  const inner = v.slice(v.indexOf("(") + 1, v.lastIndexOf(")"));
  const [main = "", alphaPart] = inner.split("/");
  const body = main.replace(/^\s*[a-z][\w-]*\s+/i, "");
  const nums = [...body.matchAll(/-?[\d.]+(?:e-?\d+)?/g)].map((m) => Number(m[0]));
  const scale = /^rgba?\(/i.test(v.trim()) ? 255 : 1;
  const [r = 0, g = 0, b = 0] = nums.slice(0, 3).map((n) => n / scale);
  const a = alphaPart !== undefined ? Number(alphaPart) : (nums[3] ?? 1);
  return { r, g, b, a };
}

const luma = (c: { r: number; g: number; b: number }) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

describe("a ground, not an object (§10, 2026-08-20)", () => {
  it("rests at 2 — the index every 1-4 family rests at (2026-09-05)", () => {
    // A default is a fact and it needs exactly one reader, or moving it is invisible. The
    // ground rested at 3 until 2026-09-05, alone with Card and Dialog while every other
    // component on this ladder rested at 2 (Kushagra: an index has to mean the same thing
    // across families, or the number says nothing). Nothing in this file rides the rest —
    // the size laws below state their index — so this is the only reader it has.
    const el = mounted(<Surface>G</Surface>, { theme: {}, select: ".kui-surface" });
    expect(el.getAttribute("data-size")).toBe("2");
    // A real rung, not a value that happens to equal its neighbour's: the padding moves.
    const three = mounted(<Surface size="3">G</Surface>, { theme: {}, select: ".kui-surface" });
    expect(computed(el, "padding-top")).not.toBe(computed(three, "padding-top"));
  });

  it("paints the ground role and NO hairline, in both appearances (2026-11-30)", () => {
    // Kushagra, 2026-11-30: "the box edge I wanted gone should be gone from ground". The ground
    // now stands a full step off its page, so its fill is the boundary (RULES 13). The hairline
    // it wore from 2026-08-20 is retired, and the border reads transparent, not a faint line.
    for (const appearance of APPEARANCES) {
      const el = mounted(<Surface>Region</Surface>, { theme: { appearance }, select: ".kui-surface" });
      expect(computed(el, "background-color"), `${appearance}: the ground`).toBe(
        tokenOn(el, "--color-ground"),
      );
      expect(computed(el, "border-top-color"), `${appearance}: no hairline`).toBe("rgba(0, 0, 0, 0)");
    }
  });

  it("is measurably NOT a card — different ground, and it does not cast", () => {
    // The protection, measured rather than asserted in prose. If a Surface ever resolved the
    // seal it could be composed into something that passes for a Card and then drifts.
    for (const appearance of APPEARANCES) {
      const ground = mounted(<Surface>Region</Surface>, { theme: { appearance }, select: ".kui-surface" });
      const card = mounted(<Card>Body</Card>, { theme: { appearance }, select: ".kui-surface" });
      expect(computed(ground, "background-color"), `${appearance}: a ground must not seal`).not.toBe(
        computed(card, "background-color"),
      );
      // And the DEFAULT world is elevated, so the card really is casting here — without this
      // the line below could pass in a world where nothing casts at all.
      expect(computed(card, "box-shadow"), `${appearance}: the card must cast, or this proves nothing`)
        .not.toBe("none");
      expect(computed(ground, "box-shadow"), `${appearance}: a hole in a plane throws no shadow`)
        .toBe(computed(mounted(<Card>Body</Card>, { theme: { appearance, depth: "flat" }, select: ".kui-surface" }), "box-shadow"));
    }
  });

  it("steps off the page, away from the mode's extreme — and never collapses onto it", () => {
    // The 2026-08-21 rule, replacing "a ground is darker than the page" (which this law used to
    // pin as "in dark the ground IS the page"). That rule was unreachable in dark: the page is
    // the ramp's last rung, so there was nothing below it and the ground was set equal to the
    // page — leaving the hairline and the pane sheen as the only things bounding a region.
    //
    // What the two modes share is not a direction, and claiming one is how the first spelling of
    // this law failed: a ground is NOT between the page and the card in light (page 0.987,
    // ground 0.967, card white). What they share is that a ground steps OFF the page, away from
    // whichever extreme that mode's page sits against — down from near-white in light, up from
    // near-black in dark — and is never equal to the page or to the card.
    //
    // Read as luminance off PAINTED colours, because the claim is an ordering and an ordering is
    // exactly what a token-name comparison cannot check.
    //
    // The channel slice is not hygiene: `color(display-p3 …)` carries a literal 3 in its own
    // colour-space name, so a bare digit scan reads it as the red channel — the calibration bug
    // this repo recorded on 2026-08-08, and which the first draft of this law made again.
    const lum = (c: string): number => {
      const n = c.match(/[\d.]+/g)!.map(Number);
      const ch = c.startsWith("color(") ? n.slice(1, 4) : n.slice(0, 3).map((x) => x / 255);
      return ch.reduce((a, b) => a + b, 0) / 3;
    };
    for (const appearance of APPEARANCES) {
      const ground = mounted(
        <Surface>
          <Card data-testid="held">Body</Card>
        </Surface>,
        { theme: { appearance }, select: ".kui-ground" },
      );
      const page = lum(colorOn(ground, "var(--color-page)"));
      const bed = lum(computed(ground, "background-color"));
      const card = lum(computed(within(ground, "[data-testid='held']"), "background-color"));
      // The collapse this rule exists to end, and its mirror.
      expect(bed, `${appearance}: a ground must not collapse onto the page`).not.toBeCloseTo(page, 4);
      expect(bed, `${appearance}: nor onto the card it holds`).not.toBeCloseTo(card, 4);
      // The direction, per mode — the half a "they differ" assertion would not catch.
      if (appearance === "dark") {
        // 2026-12-02 (Kushagra: "Its called ground ... Ground darkest"): lighter reads as higher
        // in dark, so the bed sits BELOW the page, as light's does, and the card above both.
        expect(bed, "dark: a ground is the lowest layer, below the page").toBeLessThan(page);
        expect(card, "dark: …and a card stands above the page").toBeGreaterThan(page);
      } else {
        expect(bed, "light: the page is white, so a ground steps DOWN").toBeLessThan(page);
        // 2026-08-25: the light page derives from the seal's rest, so card and page share one
        // white BY CONSTRUCTION and a card on the page separates by cast or hairline, never by
        // fill. The old assertion (card strictly lighter than page) pinned the #fcfcfc page.
        expect(card, "light: the card seals at the page's own white").toBeCloseTo(page, 4);
      }
    }
  });

  it("carries no lighting of its own — and the cards on it keep theirs (2026-11-30)", () => {
    // The recess wash (2026-08-26) is retired: judged on the grouped-list page, where a group's
    // box is a ground, the wash read as a second gradient. A ground is a flat bed.
    for (const appearance of APPEARANCES) {
      const ground = mounted(
        <Surface>
          <Card data-testid="held">Body</Card>
        </Surface>,
        { theme: { appearance }, select: ".kui-ground" },
      );
      expect(computed(ground, "background-image"), `${appearance}: a bed is flat`).toBe("none");
      // `--kui-sf-light` is not registered `inherits: false`, so the ground states the PROPERTY,
      // never the hook — or the card on it would go bare too. The bare card is the control.
      const bare = mounted(<Card>Body</Card>, { theme: { appearance }, select: ".kui-card" });
      const held = computed(within(ground, "[data-testid='held']"), "background-image");
      expect(held.toLowerCase(), `${appearance}: the card on it keeps its grain`).toContain("turbulence");
      expect(held, `${appearance}: identical to a card that never met a ground`).toBe(
        computed(bare, "background-image"),
      );
    }
  });

  it("a card on a ground is the card it always was, above the ground (2026-12-02)", () => {
    // The 2026-11-30 lift (a ground re-scoping the seal for what it held) is retired: the dark
    // ground went below the page, so every card already stands above it. Read as luminance.
    for (const appearance of APPEARANCES) {
      const ground = mounted(
        <Surface>
          <Card data-testid="held">Body</Card>
        </Surface>,
        { theme: { appearance }, select: ".kui-ground" },
      );
      const bare = mounted(<Card>Body</Card>, { theme: { appearance }, select: ".kui-card" });
      const bed = luma(rgba(computed(ground, "background-color")));
      const held = luma(rgba(computed(within(ground, "[data-testid='held']"), "background-color")));
      const alone = luma(rgba(computed(bare, "background-color")));
      expect(held, `${appearance}: the same card as on the page`).toBeCloseTo(alone, 4);
      if (appearance === "dark") expect(held, "dark: a card on a ground stands ABOVE it").toBeGreaterThan(bed);
    }
  });

  it("is the same box as a card at the same index — padding and corner both (2026-09-07)", () => {
    /* IT USED TO OUT-ROUND AND OUT-PAD, one step up, and the arms are deleted rather than
       retuned. The argument was that a pane containing panes must out-round what it holds or
       the nesting reads inside-out — true, and about CONTAINMENT, which is symmetric. Encoded
       on the component it produced the fault it was written to prevent in the other of this
       component's two documented shapes: a bed inside a card padded 24 against the card's 16
       and curved 64.5 against its 51.6, live wherever a code well sat inside a pane.

       So the guarantee is now an AGREEMENT, read on both properties, because the old step moved
       both and a repair that collapsed only one would leave the corner inside-out with the suite
       green. */
    for (const size of SIZES) {
      const ground = mounted(<Surface size={size}>x</Surface>, { theme: {}, select: ".kui-surface" });
      const card = mounted(<Card size={size}>x</Card>, { theme: {}, select: ".kui-surface" });
      expect(computed(ground, "padding-top"), `size ${size} padding`).toBe(
        computed(card, "padding-top"),
      );
      expect(computed(ground, "border-top-left-radius"), `size ${size} corner`).toBe(
        computed(card, "border-top-left-radius"),
      );
    }
  });

  it("and the size axis reaches both, so a larger ground out-pads and out-rounds its card", () => {
    /* The vacuity guard on the law above: without it the agreement is satisfied by a system
       where the size axis reaches neither component. (Until 2026-09-19 this was also THE
       mechanism for nesting — the call site stated a larger size on the container. The corner
       half of that is the concentric join's now, below; the padding half is still the index.) */
    const root = mounted(
      <Surface size="3">
        <Card size="2" data-testid="held">Body</Card>
      </Surface>,
      { theme: {}, select: ".kui-ground" },
    );
    const held = within(root, "[data-testid='held']");
    expect(parseFloat(computed(root, "border-top-left-radius"))).toBeGreaterThan(
      parseFloat(computed(held, "border-top-left-radius")),
    );
    expect(parseFloat(computed(root, "padding-top"))).toBeGreaterThan(
      parseFloat(computed(held, "padding-top")),
    );
  });

  describe("a pane inside a pane is concentric — inner corner = outer corner − outer padding (2026-09-19)", () => {
    const corner = (el: Element) => parseFloat(computed(el, "border-top-left-radius"));
    const pad = (el: Element) => parseFloat(computed(el, "padding-top"));
    const Outer = { Surface, Card } as const;

    /* MIXED INDEXES, on purpose. Outer 3 holding inner 2 is the fixture where "the outer pane
       publishes" and "each pane publishes on ITSELF" give different answers; at one index both
       spellings compute the same number and the law could not tell them apart. */
    for (const [outerName, innerName] of [["Surface", "Card"], ["Card", "Surface"], ["Card", "Card"], ["Surface", "Surface"]] as const) {
      for (const wrapped of [false, true]) {
        it(`${innerName} in ${outerName}${wrapped ? ", through a Flex" : ", as a direct child"}`, () => {
          const O = Outer[outerName];
          const I = Outer[innerName];
          const inner = <I size="2" data-testid="inner">Body</I>;
          const root = mounted(<O size="3">{wrapped ? <Flex direction="column">{inner}</Flex> : inner}</O>, {
            theme: {},
            select: ".kui-surface",
          });
          const held = within(root, "[data-testid='inner']");
          const twin = mounted(<I size="2">Body</I>, { theme: {}, select: ".kui-surface" });
          // The fixture must be one where the derivation MOVES the corner, or the law is vacuous.
          expect(corner(root) - pad(root)).toBeLessThan(corner(twin));
          expect(corner(held)).toBeCloseTo(corner(root) - pad(root), 1);
        });
      }
    }

    it("never rounds the inner pane PAST its own corner", () => {
      /* The `min()` is asserted over EVERY pairing since 2026-11-26. It used to be pinned to one
         cell, a compact size-4 ground holding a size-1 card, the only one where the derived
         corner outgrew the card's own. Surface padding moved up one step that day, every derived
         corner shrank by the same step, and no pairing binds the `min()` at these values. A law
         with a single fixture that has stopped being special is a law that passes on a deleted
         guard, so it now states the rule itself: the inner corner is the derived one or the
         pane's own, whichever is smaller, and never below zero. */
      const seen: number[] = [];
      for (const density of ["compact", "default"] as const) {
        for (const outer of ["1", "2", "3", "4"] as const) {
          for (const inner of ["1", "2", "3", "4"] as const) {
            const theme = density === "default" ? {} : ({ density } as const);
            const root = mounted(
              <Surface size={outer}>
                <Card size={inner} data-testid="held">Body</Card>
              </Surface>,
              { theme, select: ".kui-ground" },
            );
            const held = within(root, "[data-testid='held']");
            const twin = mounted(<Card size={inner}>Body</Card>, { theme, select: ".kui-surface" });
            const derived = Math.max(corner(root) - pad(root), 0);
            seen.push(derived);
            expect(corner(held), `${density} ${outer} holding ${inner}`).toBeCloseTo(Math.min(derived, corner(twin)), 1);
          }
        }
      }
      // The grid is not degenerate: the derived corner really differs from cell to cell.
      expect(new Set(seen.map((v) => v.toFixed(1))).size).toBeGreaterThan(2);
    });

    it("only a pane held by a Card or Surface derives — inside any other pane it keeps its own", () => {
      /* The READER's gate, and the one that matters: a consumer's pane, a shell pane or a notice
         may publish nothing or anything, and a card inside it still keeps its own corner,
         because the concentric rule only reads where a Card or Surface is the ancestor. (A
         sabotage that let every surface PUBLISH survived this law, correctly — the gate is here.) */
      const root = mounted(
        <div className="kui-surface" data-size="3">
          <Card size="2" data-testid="held">Body</Card>
        </div>,
        { theme: {}, select: ".kui-surface" },
      );
      const held = within(root, "[data-testid='held']");
      const twin = mounted(<Card size="2">Body</Card>, { theme: {}, select: ".kui-surface" });
      // Guard: had this pane published, the card's corner would have moved.
      expect(corner(root) - pad(root)).toBeLessThan(corner(twin));
      expect(corner(held)).toBeCloseTo(corner(twin), 1);
    });

    it("a code well's scroller bends with the corner its pane was handed", () => {
      /* The viewport rounds itself to clip at the corners (code-block.css). Re-deriving that
         from the band left a nested well's scroller at the old corner inside a tighter pane. */
      const root = mounted(
        <Card size="3">
          <CodeBlock size="2">{"const a = 1;"}</CodeBlock>
        </Card>,
        { theme: {}, select: ".kui-card" },
      );
      const well = within(root, ".kui-code-block");
      const viewport = within(well, ".kui-scroll-viewport");
      const twin = mounted(<CodeBlock size="2">{"const a = 1;"}</CodeBlock>, { theme: {}, select: ".kui-surface" });
      expect(corner(well)).toBeLessThan(corner(twin));
      expect(corner(viewport)).toBeCloseTo(corner(well), 1);
    });
  });

  it("has no axis to disagree with — a stamped tone or emphasis changes nothing", () => {
    // The API refuses them at the type level; this is the CSS half. A consumer reaching past
    // the type (or an ancestor stamping a family) must not be able to tint a ground.
    //
    // BOTH ARMS since 2026-08-26 (audit). The comment named two — reaching past the type, and
    // an ancestor stamping a family — and the fixture only ever built the second, which the
    // element-keyed rungs cannot match anyway. The first one was the reachable defect: `data-*`
    // is exempt from TypeScript's excess-property checking, so the attribute compiles on the
    // GROUND itself, and `.kui-surface[data-emphasis="loud"]` is declared after
    // `.kui-surface.kui-ground` at equal specificity — so it won on source order and painted
    // `--tone-solid`. A ground's identity is the absence of an axis, so the component now
    // stamps that absence over the consumer's spread.
    const plain = mounted(<Surface>x</Surface>, { theme: {}, select: ".kui-surface" });
    const ancestor = mounted(
      <Theme>
        <Box data-tone="destructive" data-emphasis="loud">
          <Surface>x</Surface>
        </Box>
      </Theme>,
      { select: ".kui-ground" },
    );
    // No `@ts-expect-error` on the element arm below, and its absence IS the finding: the
    // hyphenated spelling compiles, so the runtime is the only place it can be refused.
    const stamped = mounted(
      <Surface data-tone="destructive" data-emphasis="loud">x</Surface>,
      { theme: {}, select: ".kui-ground" },
    );
    for (const [name, el] of [["ancestor", ancestor], ["element", stamped]] as const) {
      expect(computed(el, "background-color"), `${name}: a ground was tinted`).toBe(
        computed(plain, "background-color"),
      );
      expect(computed(el, "border-top-color"), `${name}: the hairline took a family`).toBe(
        computed(plain, "border-top-color"),
      );
      expect(computed(el, "color"), `${name}: the ink took a family`).toBe(computed(plain, "color"));
    }
    // …and the ground really does refuse the attribute rather than merely surviving it, which
    // is the half a colour comparison cannot tell from a rung that happens to resolve the seal.
    expect(stamped.hasAttribute("data-emphasis")).toBe(false);
    expect(stamped.hasAttribute("data-tone")).toBe(false);
  });

  it("gets the layer's own behaviour free: it clips, and a child can bleed to its edge", () => {
    const root = mounted(
      <Surface size="3">
        <Box mx="bleed" mt="bleed" data-testid="bled">Picture</Box>
      </Surface>,
      { theme: {}, select: ".kui-ground" },
    );
    expect(computed(root, "overflow")).toBe("clip");
    const pane = root.getBoundingClientRect();
    const bled = within(root, "[data-testid='bled']").getBoundingClientRect();
    const border = parseFloat(computed(root, "border-left-width"));
    expect(bled.left - pane.left).toBeCloseTo(border, 1);
    // …and it really is padding, or the bleed above proves nothing.
    expect(parseFloat(computed(root, "padding-top"))).toBeGreaterThan(0);
  });

  it("a ground over content is frosted glass, and a card on it stands on that glass (§10, 2026-12-05)", () => {
    /**
     * REVERSED AGAIN 2026-12-05 (Kushagra, of a ground inside a glass card: "it almost seems
     * like frosted glass, and thats the right pattern", then "it should feel more like ground,
     * and shouldnt take elevation"). A ground straight on content no longer paints opaquely: it
     * takes the theme's glass as a frosted bed with no lift. So the region does not reach a
     * card on it as a second glass; the card resolves on-glass, the ground having spent the
     * backdrop. What the 2026-08-26 audit guarded still holds: the held card reads no backdrop
     * of its own, so nothing blurs twice.
     *
     * The history, kept:
     * REVERSED 2026-08-26 (audit). This law used to assert the opposite — that a card inside a
     * marked region is "the card it would have been" with the Surface removed — and that was
     * the defect written down as a guarantee. A ground PAINTS, opaquely and by construction
     * (`--color-ground`; no material arm can reach it), so it seals whatever passes behind it
     * exactly as a solid pane does. Leaking the region through it meant the held card resolved
     * the theme's thickness and rendered real glass: a full backdrop read on every paint, to
     * blur a flat opaque colour. Selectivity exists to stop precisely that.
     *
     * The card is UNMARKED and reads the ambient `<Box backdrop>` region, which is the only
     * arrangement that can catch this: an explicit `backdrop` resolves the theme's material
     * through any scope (2026-08-19), so a marked card would pass either way.
     *
     * Falsified by deleting the `BackdropContext.Provider`: reads
     * `expected 'regular' to be undefined`.
     */
    const held = (tree: Parameters<typeof mounted>[0]) =>
      mounted(tree, { select: "[data-testid='held']" });
    const onGround = held(
      <Theme material="3">
        <Box backdrop>
          <Surface>
            <Card data-testid="held">Body</Card>
          </Surface>
        </Box>
      </Theme>,
    );
    expect(onGround.dataset["material"], "a card on a glass ground is a second glass").toBe("on-glass");
    expect(computed(onGround, "backdrop-filter"), "the card blurs what the ground already blurred").toBe("none");
    const bed = onGround.closest<HTMLElement>(".kui-ground")!;
    expect(bed.dataset["material"], "a ground over content stayed opaque").toBe("g3");
    expect(computed(bed, "box-shadow"), "a ground over content took elevation").not.toMatch(/rgba?\([^)]*[1-9]/);
    // THE NEGATIVE CONTROL: the same card with no ground under it IS glass, or "it is solid"
    // is a fact about the fixture rather than about the ground.
    const onPage = held(
      <Theme material="3">
        <Box backdrop>
          <Card data-testid="held">Body</Card>
        </Box>
      </Theme>,
    );
    expect(onPage.dataset["material"]).toBe("g3");
    expect(computed(onPage, "backdrop-filter")).not.toBe("none");
    // And the escape is untouched: a member that states its OWN placement still gets the
    // theme's material, exactly as it does inside a solid pane (2026-08-19).
    const stated = held(
      <Theme material="3">
        <Surface>
          <Card backdrop data-testid="held">Body</Card>
        </Surface>
      </Theme>,
    );
    expect(stated.dataset["material"], "a ground vetoed an explicit statement").toBe("g3");
    // And the ground over content FROSTS (2026-12-05): a blur, but no lens, because a bed has
    // no bezel to bend. It used to assert that a ground never filters, which was the opaque
    // ground's law.
    const ground = within(
      mounted(
        <Theme material="3">
          <Box backdrop>
            <Surface>x</Surface>
          </Box>
        </Theme>,
        {},
      ),
      ".kui-ground",
    );
    expect(computed(ground, "backdrop-filter"), "a ground over content did not frost").toContain("blur(");
    expect(computed(ground, "backdrop-filter"), "a ground took the lens").not.toContain("url(");
  });

  it("…but opens no PANE scope: inside glass, its members stay on-glass (§10)", () => {
    // The half that did NOT change, and the reason the reset above is a bare
    // `BackdropContext` rather than a `GlassScope`: a ground expresses no material, so it must
    // not touch `PaneContext`. A Surface inside a glass card leaves that card's scope exactly
    // as it found it — the members are `on-glass`, never `solid`. The subject is a Button
    // rather than a Card only to keep the dev-time nested-card warning out of the run.
    const inside = mounted(
      <Theme material="3">
        <Card backdrop>
          <Surface>
            <Button data-testid="held">Go</Button>
          </Surface>
        </Card>
      </Theme>,
      { select: "[data-testid='held']" },
    );
    const withoutGround = mounted(
      <Theme material="3">
        <Card backdrop>
          <Button data-testid="held">Go</Button>
        </Card>
      </Theme>,
      { select: "[data-testid='held']" },
    );
    expect(withoutGround.dataset["material"], "the held control is not on glass at all").toBe("on-glass");
    expect(inside.dataset["material"], "a ground stood its members down onto calm ground").toBe(
      withoutGround.dataset["material"],
    );
  });

  it("inside glass, the ground itself goes on-glass and lets the pane through (2026-11-02)", () => {
    // Kushagra, on plan options inside a glass dialog: every control and Card read the glass and
    // the ground alone painted opaque white. The ground now resolves `on-glass` in a glass pane
    // and stays solid everywhere else, and its fill is measurably translucent there.
    const onGlass = mounted(
      <Theme material="3">
        <Card backdrop>
          <Surface data-testid="ground">x</Surface>
        </Card>
      </Theme>,
      { select: "[data-testid='ground']" },
    );
    const plain = mounted(
      <Theme material="3">
        <Surface data-testid="ground">x</Surface>
      </Theme>,
      { select: "[data-testid='ground']" },
    );
    expect(onGlass.dataset["material"]).toBe("on-glass");
    expect(plain.dataset["material"], "outside glass a ground states no material").toBeUndefined();
    const alpha = (el: HTMLElement) => {
      const bg = computed(el, "background-color");
      const parts = /\/\s*([\d.]+)\)|rgba\([^)]*,\s*([\d.]+)\)/.exec(bg);
      return parts ? Number(parts[1] ?? parts[2]) : 1;
    };
    expect(alpha(onGlass), "the ground inside glass is translucent").toBeLessThan(1);
    expect(alpha(plain), "the ground outside glass is opaque").toBe(1);
  });

  it("composes with a layout on ONE element, like every other surface", () => {
    const el = mounted(<Surface render={<Box display="flex" gap="3" />}>x</Surface>, {
      theme: {},
      select: ".kui-ground",
    });
    expect(computed(el, "display")).toBe("flex");
    expect(parseFloat(computed(el, "row-gap"))).toBeGreaterThan(0);
    // …while the surface keeps the two properties it owns (the measured 2026-08-20 collision).
    expect(parseFloat(computed(el, "padding-top"))).toBeGreaterThan(0);
    expect(computed(el, "overflow")).toBe("clip");
  });
});
