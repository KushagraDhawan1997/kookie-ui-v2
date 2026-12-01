/**
 * Notice's laws, mounted (§29). Computed values through a real <Theme>, both appearances where
 * colour is the claim — and the two structural claims (it takes space, it never floats) read as
 * geometry, because they are what separate this component from the one that was refused.
 */
import * as React from "react";
import { flushSync } from "react-dom";
import { describe, expect, it } from "vitest";

import { APPEARANCES, DEPTHS, colorOn, computed, mounted, tokenOn, until, within } from "../../test/browser.tsx";
import { userEvent } from "vitest/browser";
import { Box } from "../box/box.tsx";
import { Button } from "../button/button.tsx";
import { Card } from "../card/card.tsx";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../dialog/dialog.tsx";
import { Stack } from "../stack/stack.tsx";
import { Text } from "../text/text.tsx";
import { Composer, ComposerInput, ComposerRow, ComposerSend } from "../composer/composer.tsx";
import { Confirmation, Notice } from "./notice.tsx";

describe("it is a condition stated in place: it takes space and never floats (§29)", () => {
  it("it occupies flow — the content under it moves down by the strip's own height", () => {
    const withNotice = mounted(
      <Stack gap="1">
        <Notice>Approaching weekly usage limit</Notice>
        <Text>Body</Text>
      </Stack>,
      { theme: {} },
    );
    const without = mounted(
      <Stack gap="1">
        <Text>Body</Text>
      </Stack>,
      { theme: {} },
    );
    const strip = within(withNotice, ".kui-notice").getBoundingClientRect();
    // The claim is displacement, not merely presence: a floating strip renders and pushes
    // nothing, which is exactly the thing this component is not.
    expect(strip.height).toBeGreaterThan(0);
    expect(withNotice.getBoundingClientRect().height).toBeGreaterThan(
      without.getBoundingClientRect().height + strip.height - 1,
    );
  });

  it("it lifts off nothing — no position, no z-index, no float", () => {
    const el = mounted(<Notice>Approaching weekly usage limit</Notice>, { theme: {} });
    expect(computed(el, "position")).toBe("static");
    expect(computed(el, "z-index")).toBe("auto");
    expect(computed(el, "float")).toBe("none");
  });

  it("it announces politely — a status, never an alert", () => {
    const el = mounted(<Notice>Approaching weekly usage limit</Notice>, { theme: {} });
    expect(el.getAttribute("role")).toBe("status");
  });
});

describe("tone is the category, not the volume (§29, §11)", () => {
  for (const appearance of APPEARANCES) {
    it(`${appearance}: it rests NEUTRAL — the fill is neutral's soft rung, not a warning colour`, () => {
      /* THE OPAQUE TWIN OF THE RAMP STEP (2026-09-08, "solid means solid"). The surface's
         tone-forward rung reads `--tone-a3-solid` since a tone-forward pane over content was
         measured sealing nothing while its source was an alpha. The step is the same step; what
         changed is that it is stated opaquely, which is exactly what the twin's name says. Read
         through the twin rather than through `--tone-soft`, because a notice paints the SURFACE
         layer's medium rung and the control layer's soft rung re-bases per mode — the two
         coincide in light and differ in dark, which is where the tidier-looking name would have
         made this law wrong in one appearance only. */
      const el = mounted(<Notice>Approaching weekly usage limit</Notice>, { theme: { appearance } });
      expect(el.getAttribute("data-tone")).toBe("neutral");
      // Read where the notice stands: a tint is relative to the surface under it (2026-12-01).
      expect(computed(el, "background-color")).toBe(colorOn(el.parentElement!, "var(--neutral-a3-solid)"));
    });

    it(`${appearance}: a chosen family reaches the fill AND the words`, () => {
      const el = mounted(<Notice tone="destructive">Payment failed</Notice>, {
        theme: { appearance },
      });
      expect(computed(el, "background-color")).toBe(colorOn(el.parentElement!, "var(--destructive-a3-solid)"));
      // Both halves, because "the box went red and the words stayed grey" is the half-fix that
      // ships: the tone-forward rung re-scopes the foreground context for its children too.
      const body = within(el, ".kui-notice-body");
      expect(computed(body, "color")).toBe(colorOn(el, "var(--destructive-text)"));
      const neutral = mounted(<Notice>Nothing wrong</Notice>, { theme: { appearance } });
      expect(computed(el, "background-color")).not.toBe(computed(neutral, "background-color"));
      expect(computed(body, "color")).not.toBe(
        computed(within(neutral, ".kui-notice-body"), "color"),
      );
    });
  }
});

describe("two verbs, and both are optional (§29)", () => {
  it("no dismissal is rendered unless the app can honour one", () => {
    const el = mounted(<Notice>Approaching weekly usage limit</Notice>, { theme: {} });
    expect(el.querySelector("button")).toBeNull();
  });

  it("onDismiss renders a real, named button and calls back", () => {
    let dismissed = 0;
    const el = mounted(
      <Notice onDismiss={() => (dismissed += 1)}>Approaching weekly usage limit</Notice>,
      { theme: {} },
    );
    const close = within(el, "button");
    // A named button, not a glyph somebody has to guess at.
    expect(close.getAttribute("aria-label")).toBe("Dismiss");
    close.click();
    expect(dismissed).toBe(1);
  });

  it("the name is the caller's when the app does not speak English", () => {
    const el = mounted(
      <Notice onDismiss={() => {}} dismissLabel="Descartar">
        Se acerca el límite semanal
      </Notice>,
      { theme: {} },
    );
    expect(within(el, "button").getAttribute("aria-label")).toBe("Descartar");
  });

  it("the action and the dismissal sit at the trailing edge, and the words keep the slack", () => {
    const el = mounted(
      <Notice action={<Button>Get more usage</Button>} onDismiss={() => {}}>
        Approaching weekly usage limit
      </Notice>,
      { theme: {}, select: ".kui-notice" },
    );
    const body = within(el, ".kui-notice-body").getBoundingClientRect();
    const action = within(el, ".kui-notice-action").getBoundingClientRect();
    const close = within(el, ".kui-notice-dismiss").getBoundingClientRect();
    expect(body.width).toBeGreaterThan(action.width);
    expect(action.left).toBeGreaterThanOrEqual(body.right - 1);
    expect(close.left).toBeGreaterThanOrEqual(action.right - 1);
  });

  it("a long unbroken word does not push the verbs off the end", () => {
    // The word has NO hyphens and no dots, and that is the whole law. The first fixture was
    // `cannot-reach-storage-eu-west-1-replica-seven.internal.example.test`, which a browser
    // breaks after every hyphen — so it wrapped on its own, the assertion held with the flex
    // floor removed, and the law proved nothing. A law over the general case needs an input
    // where the general case and the special case give DIFFERENT answers.
    const el = mounted(
      <Stack style={{ width: "320px" }}>
        <Notice action={<Button>Retry</Button>} onDismiss={() => {}}>
          cannotreachstorageeuwestonereplicaseveninternalexampletesthostname
        </Notice>
      </Stack>,
      { theme: {}, select: ".kui-notice" },
    );
    const strip = el.getBoundingClientRect();
    const close = within(el, ".kui-notice-dismiss").getBoundingClientRect();
    expect(close.right).toBeLessThanOrEqual(strip.right + 1);
  });
});

describe("the box is the surface layer's, not the component's (§10)", () => {
  it("its padding and corner are the composer's at every index — a pane holding controls, designed once", () => {
    // A notice holds buttons, so it takes the panel join the composer takes (2026-09-19): the
    // panel inset, and a corner concentric with the controls inside. It rests above a composer,
    // so the two must agree; a Card at the same index pads for a document and must NOT.
    for (const size of ["1", "2", "3", "4"] as const) {
      const notice = mounted(<Notice size={size}>Approaching weekly usage limit</Notice>, { theme: {} });
      const composer = mounted(
        // A row under the text: the full composer. A bare one is one line, and its padding and
        // corner are the control's, not the pane's.
        <Composer size={size}>
          <ComposerInput aria-label="Message" />
          <ComposerRow>
            <ComposerSend />
          </ComposerRow>
        </Composer>,
        { theme: {}, select: ".kui-composer" },
      );
      expect(computed(notice, "padding-top"), `size ${size}`).toBe(computed(composer, "padding-top"));
      expect(computed(notice, "border-top-left-radius"), `size ${size}`).toBe(computed(composer, "border-top-left-radius"));
    }
    const card = mounted(<Card size="3">Body</Card>, { theme: {} });
    const notice = mounted(<Notice size="3">x</Notice>, { theme: {} });
    expect(computed(notice, "padding-top"), "vacuity: a card pads differently").not.toBe(computed(card, "padding-top"));
  });

  it("at radius none its corner is none, not the padding the concentric sum would add", () => {
    const notice = mounted(<Notice size="3">x</Notice>, { theme: { radius: "none" } });
    expect(computed(within(notice.parentElement!, ".kui-notice"), "border-top-left-radius")).toBe("0px");
  });

  it("the symbol takes the label cluster's icon box, so it lands on the drawing grid", () => {
    const el = mounted(
      <Notice size="3" icon={<svg viewBox="0 0 16 16" />}>
        Approaching weekly usage limit
      </Notice>,
      { theme: {} },
    );
    const icon = within(el, ".kui-notice-icon");
    expect(computed(icon, "width")).toBe(tokenOn(el, "--icon-size-3"));
  });

  it("the symbol is hidden from assistive technology — the words are the message", () => {
    const el = mounted(
      <Notice icon={<svg viewBox="0 0 16 16" />}>Approaching weekly usage limit</Notice>,
      { theme: {} },
    );
    expect(within(el, ".kui-notice-icon").getAttribute("aria-hidden")).toBe("true");
  });

  it("outer spacing is nobody's but the caller's (the non-negotiable)", () => {
    const el = mounted(<Notice>Approaching weekly usage limit</Notice>, { theme: {} });
    expect(computed(el, "margin-top")).toBe("0px");
    expect(computed(el, "margin-bottom")).toBe("0px");
  });
});

describe("a notice does not cast, and it does answer the material (§5, §10)", () => {
  it("it throws no shadow, in either world — a marker on a plane, not a plane", () => {
    for (const depth of DEPTHS) {
      const notice = mounted(<Notice>Approaching weekly usage limit</Notice>, { theme: { depth } });
      // Read the PAINT, not the token: the world's chrome arrives by inheritance and the pane's
      // own name is consulted first, so a law reading either one alone can miss the other hop.
      expect(computed(notice, "box-shadow")).not.toContain("rgba(0, 0, 0, 0.1)");
    }
    // The negative control, and it is the whole finding: a Card at the same index in the same
    // world DOES cast. Without this, deleting the surface chrome entirely would pass above.
    const card = mounted(<Card>Body</Card>, { theme: { depth: "elevated" } });
    expect(computed(card, "box-shadow")).toContain("rgba(0, 0, 0, 0.1)");
  });

  it("and a GLASS notice throws none either — the cell the stand-down actually loses (2026-08-26)", () => {
    /**
     * This loop is the half the file was missing: every fixture above mounts a SOLID notice,
     * so `data-material` is never stamped and the (0,2,0) material rule that defeats a
     * one-class stand-down never matches. The stand-down could be deleted outright and the
     * suite stayed green on the glass cell.
     *
     * A glass pane keeps its POOL — the seat-line the material HAS — so "no shadow at all" is
     * the wrong claim here. What must be absent is the transmitted CAST, which is the world's
     * chrome; the Card control below is what says the world really is casting.
     */
    for (const depth of DEPTHS) {
      const notice = mounted(<Notice backdrop>Approaching weekly usage limit</Notice>, {
        theme: { depth, material: "3" },
      });
      expect(notice.getAttribute("data-material"), "the fixture never reached the glass rules").toBe(
        "g3",
      );
      // The expected list, spelled through the WORLD's inheriting name rather than the pane's
      // own `--kui-sf-pool` — that one is registered `inherits: false`, so a child probe reads
      // nothing at all and this law would compare two empty strings.
      const probe = document.createElement("div");
      probe.style.boxShadow = "var(--kui-surface-pool, 0 0 0 0 transparent), 0 0 0 0 transparent";
      notice.append(probe);
      // The POOL, then the no-op where the transmitted cast would be: the pane's own matter,
      // and nothing the app says about height.
      expect(computed(notice, "box-shadow"), `depth=${depth}`).toBe(computed(probe, "box-shadow"));
      probe.remove();
    }
    // The control, and it is the whole finding: the same glass rules DO transmit a cast to a
    // pane that establishes a plane. Read as the difference against that pane's own pool
    // rather than against a literal — the transmitted rows are FADED per thickness, so a
    // hard-coded alpha is a law about one tuning of the shadow palette.
    const card = mounted(<Card backdrop>Body</Card>, { theme: { depth: "elevated", material: "3" } });
    const bare = document.createElement("div");
    bare.style.boxShadow = "var(--kui-surface-pool, 0 0 0 0 transparent), 0 0 0 0 transparent";
    card.append(bare);
    expect(
      computed(card, "box-shadow"),
      "a glass Card casts nothing either, so the loop above proves nothing",
    ).not.toBe(computed(bare, "box-shadow"));
    bare.remove();
  });

  it("a glass theme reaches it once it says content passes behind", () => {
    const solid = mounted(<Notice>x</Notice>, { theme: { material: "3" } });
    // In flow with nothing behind it, a notice resolves solid and pays nothing (selectivity).
    expect(solid.getAttribute("data-material")).toBeNull();
    expect(computed(solid, "backdrop-filter")).toBe("none");

    const glass = mounted(<Notice backdrop>x</Notice>, { theme: { material: "3" } });
    expect(glass.getAttribute("data-material")).toBe("g3");
    // `saturate`: a lensed row carries no `blur()` since 2026-09-21 (it is inside the lens).
    expect(computed(glass, "backdrop-filter")).toContain("saturate");
  });

  it("an ordinary re-render does not rebuild the map (§10, 2026-08-26)", async () => {
    /**
     * `useLensRef` ALREADY forwards the caller's ref, and this component merged it a second
     * time with `mergeRefs`, which returns a FRESH closure per call. React answers a new ref
     * identity by detaching with `null` and reattaching — and `useLens`'s detach RELEASES the
     * filter, dropping its last user, so the reattach misses `acquire`'s cache and mints a new
     * displacement map: a per-pixel Snell solve, a `toDataURL` encode and an eleven-node
     * `<filter>` graft, for every render of anything above the notice. Card and Shell were
     * found with the identical defect the same day.
     *
     * Read as the filter's IDENTITY rather than as a count of `<filter>` nodes: the churn
     * releases one and mints one, so the pane's own `url(#kui-lens-N)` is the axis that moves.
     */
    let bump!: () => void;
    function App() {
      const [n, setN] = React.useState(0);
      bump = () => flushSync(() => setN((v) => v + 1));
      return (
        <Box backdrop style={{ width: "400px" }}>
          <Notice backdrop data-tick={n}>
            Approaching weekly usage limit
          </Notice>
        </Box>
      );
    }
    const notice = mounted(<App />, { theme: { material: "3" }, select: ".kui-notice" });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const before = notice.style.getPropertyValue("--kui-lens");
    // THE PREMISE: a lens was really built, or "it did not change" is trivially true — the
    // fixture defect this repo has already paid for more than once.
    expect(before, "no lens was built, so this cannot show the churn").not.toBe("");
    bump();
    await expect.poll(() => notice.getAttribute("data-tick")).toBe("1");
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(
      notice.style.getPropertyValue("--kui-lens"),
      "an ordinary re-render tore the lens down and minted a new map",
    ).toBe(before);
  });

  it("a glass strip scopes its subtree — the action does not paint a second veil", () => {
    // The notice sits in a REGION that says content passes behind it, which is what makes this
    // law able to fail: the action reads that ambient region by itself, so without the strip's
    // own scope it resolves the theme's glass and paints a second veil over the first. The
    // first fixture had no region — the action resolved solid either way and deleting the
    // scope changed nothing, which is a law about a case the mechanism was not built for.
    const el = mounted(
      <Box backdrop>
        <Notice backdrop action={<Button>Retry</Button>}>
          x
        </Notice>
      </Box>,
      { theme: { material: "3" }, select: ".kui-notice" },
    );
    const action = within(el, "button");
    expect(computed(el, "backdrop-filter")).toContain("saturate");
    expect(computed(action, "backdrop-filter")).toBe("none");
  });
});

describe("the message is the system's type, so the index reaches it (§15, §29)", () => {
  it("the words grow with the box", () => {
    const small = mounted(<Notice size="1">x</Notice>, { theme: {} });
    const large = mounted(<Notice size="4">x</Notice>, { theme: {} });
    const step = (el: HTMLElement) => computed(within(el, ".kui-notice-body"), "font-size");
    expect(parseFloat(step(large))).toBeGreaterThan(parseFloat(step(small)));
  });

  it("it is the ALERT's step at the same index — the two may not drift", () => {
    const notice = mounted(<Notice size="3">x</Notice>, { theme: {} });
    mounted(
      <Dialog size="3" defaultOpen>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Body</DialogDescription>
        </DialogContent>
      </Dialog>,
      { theme: {} },
    );
    // Found by its words, not by a panel class: the panel is portalled and its class list is
    // the surface layer's, so a selector guess here would be a law about a spelling.
    const description = [...document.querySelectorAll<HTMLElement>("p")].find(
      (el) => el.textContent === "Body",
    ) ?? null;
    expect(description).not.toBeNull();
    expect(computed(within(notice, ".kui-notice-body"), "font-size")).toBe(
      computed(description!, "font-size"),
    );
  });

  it("a caller who states a step on their own Text still wins", () => {
    const el = mounted(
      <Notice size="4">
        <Text size="1">Small on purpose</Text>
      </Notice>,
      { theme: {} },
    );
    const own = within(el, ".kui-text[data-size='1']");
    expect(parseFloat(computed(own, "font-size"))).toBeLessThan(
      parseFloat(computed(within(el, ".kui-notice-body"), "font-size")),
    );
  });
});

describe("Confirmation: a question with two answers (§29)", () => {
  const ask = (extra: Partial<React.ComponentProps<typeof Confirmation>> = {}) => (
    <Confirmation confirmLabel="Run" cancelLabel="Not now" onConfirm={() => {}} onCancel={() => {}} {...extra}>
      Run 4 nodes for $0.32?
    </Confirmation>
  );

  it("has two worded answers, a quiet no before a loud yes, and no ✕", () => {
    const el = mounted(ask(), { theme: {}, select: ".kui-confirmation" });
    const buttons = [...el.querySelectorAll<HTMLElement>(".kui-button")];
    expect(buttons.map((b) => b.textContent)).toEqual(["Not now", "Run"]);
    expect(buttons.map((b) => b.getAttribute("data-emphasis"))).toEqual(["quiet", "loud"]);
    expect(el.querySelector(".kui-notice-dismiss")).toBeNull();
    expect(el.getAttribute("role")).toBe("status");
  });

  it("busy: the yes spins and the no is dead", () => {
    const el = mounted(ask({ busy: true }), { theme: {}, select: ".kui-confirmation" });
    const [no, yes] = [...el.querySelectorAll<HTMLElement>(".kui-button")];
    expect(yes?.getAttribute("aria-busy")).toBe("true");
    expect(no?.hasAttribute("disabled") || no?.getAttribute("aria-disabled") === "true").toBe(true);
  });

  it("forwards what a Notice forwards", () => {
    const el = mounted(ask({ id: "run-confirm", "aria-describedby": "cost" } as never), {
      theme: {},
      select: ".kui-confirmation",
    });
    expect(el.id).toBe("run-confirm");
    expect(el.getAttribute("aria-describedby")).toBe("cost");
  });

  it("each answer calls its own callback", async () => {
    const said: string[] = [];
    const el = mounted(ask({ onConfirm: () => said.push("yes"), onCancel: () => said.push("no") }), {
      theme: {},
      select: ".kui-confirmation",
    });
    const [no, yes] = [...el.querySelectorAll<HTMLElement>(".kui-button")];
    await userEvent.click(no!);
    await userEvent.click(yes!);
    expect(said).toEqual(["no", "yes"]);
  });
});

describe("a strip lends its tone to the controls in it (system/tone-scope.ts)", () => {
  it("an unstated button takes the strip's tone; a stated one keeps its own", () => {
    const el = mounted(
      <Notice tone="destructive" action={<Button>Try again</Button>}>
        Could not reach storage
      </Notice>,
      { theme: {}, select: ".kui-notice" },
    );
    expect(within(el, ".kui-notice-action .kui-button").getAttribute("data-tone")).toBe("destructive");
    const stated = mounted(
      <Notice tone="destructive" action={<Button tone="neutral">Try again</Button>}>
        Could not reach storage
      </Notice>,
      { theme: {}, select: ".kui-notice" },
    );
    expect(within(stated, ".kui-notice-action .kui-button").getAttribute("data-tone")).toBe("neutral");
  });

  it("a confirmation's answers take its tone", () => {
    const el = mounted(
      <Confirmation tone="warning" confirmLabel="Run" cancelLabel="Not now" onConfirm={() => {}} onCancel={() => {}}>
        Run it?
      </Confirmation>,
      { theme: {}, select: ".kui-confirmation" },
    );
    for (const b of el.querySelectorAll(".kui-button")) expect(b.getAttribute("data-tone")).toBe("warning");
  });

  it("a card never lends its tone, and a dialog opened from a strip does not inherit it", async () => {
    const card = mounted(
      <Card>
        <Button>Plain</Button>
      </Card>,
      { theme: {}, select: ".kui-button" },
    );
    expect(card.getAttribute("data-tone")).toBe("neutral");
    mounted(
      <Notice
        tone="destructive"
        action={
          <Dialog defaultOpen>
            <DialogContent>
              <DialogTitle>Details</DialogTitle>
              <DialogDescription>More</DialogDescription>
              <Button className="in-dialog">Plain</Button>
            </DialogContent>
          </Dialog>
        }
      >
        Could not reach storage
      </Notice>,
      { theme: {} },
    );
    expect(await until(() => document.querySelector(".in-dialog") !== null)).toBe(true);
    expect(document.querySelector(".in-dialog")?.getAttribute("data-tone")).toBe("neutral");
  });
});

/**
 * A CONTROL ON A TINTED SURFACE STANDS ONE SOLID STEP ABOVE IT (2026-11-25, Kushagra, of a medium
 * button on a Notice: there, "not doing a tinted button is actually wrong"). The neutral wash
 * (2026-08-23) is priced against the neutral page. On a grey notice it was the notice's own
 * step, so the button had no shape; on an amber one it was a grey patch.
 */
describe("a button on a notice takes the next solid step of the notice's own colour (2026-11-25)", () => {
  /** What a colour written in tokens paints, in the family of the element it is probed on. */
  const paints = (scope: Element, value: string) => {
    const probe = document.createElement("i");
    probe.style.backgroundColor = value;
    scope.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  };
  const fill = (el: Element) => getComputedStyle(el).backgroundColor;

  it.each(APPEARANCES)("%s: neutral and every status tone, at rest", (appearance) => {
    for (const tone of ["neutral", "warning", "destructive", "info", "success"] as const) {
      const root = mounted(
        <Stack>
          <Notice tone={tone} action={<Button>Fix it</Button>}>
            Something
          </Notice>
          <Button data-outside>Fix it</Button>
        </Stack>,
        { theme: { appearance } },
      );
      const notice = root.querySelector<HTMLElement>(".kui-notice")!;
      const inside = notice.querySelector<HTMLElement>(".kui-notice-action button")!;
      const outside = root.querySelector<HTMLElement>("[data-outside]")!;
      // One step above the notice, in the notice's family, and solid: the raised tint painted
      // over the colour the notice shows, its fill under its even light (tint over base, 2026-12-01).
      const shown = `color-mix(in srgb, #fff var(--seal-glow), ${fill(notice)})`;
      // Channel by channel: the colour is mixed twice, so the last digit can round differently.
      const channels = (c: string) => (c.match(/-?[\d.]+/g) ?? []).map(Number);
      const want = channels(
        paints(notice, `color-mix(in srgb, var(--tone-tint-raised-ink) var(--tone-tint-raised), ${shown})`),
      );
      channels(fill(inside)).forEach((v, i) =>
        expect(v, `${tone} ${appearance}, channel ${i}`).toBeCloseTo(want[i]!, 4),
      );
      expect(fill(inside), `${tone} ${appearance}: the button is the notice's own colour`).not.toBe(fill(notice));
      expect(fill(inside)).not.toContain("/");
      // And the same button on the page is what it always was: the neutral wash.
      expect(fill(outside), `${tone} ${appearance}: on the page`).toBe(paints(outside, "var(--neutral-soft)"));
      if (tone !== "neutral") expect(fill(inside)).not.toBe(fill(outside));
    }
  });

  it("a sealed card inside the notice is a neutral bed again, and a disabled button is dead on any bed", () => {
    const root = mounted(
      <Notice tone="warning" action={<Button disabled>Fix it</Button>}>
        <Card>
          <Button data-carded>In a card</Button>
        </Card>
      </Notice>,
      { theme: {} },
    );
    const carded = root.querySelector<HTMLElement>("[data-carded]")!;
    expect(fill(carded)).toBe(paints(carded, "var(--neutral-soft)"));
    const dead = root.querySelector<HTMLElement>(".kui-notice-action button")!;
    const live = mounted(<Button disabled>Fix it</Button>, { theme: {} });
    expect(fill(dead)).toBe(fill(live.matches("button") ? live : live.querySelector("button")!));
  });
});

/**
 * A NOTICE'S OWN CONTROLS ARE GLASS ON A SOLID NOTICE (2026-11-25, Kushagra: "the x should be
 * glass", "like our x buttons"; "Make the get more usage and renew also glass"; and of a glass
 * notice, "we dont need to allow glass on glass notice").
 */
describe("a notice's buttons express the theme's material on a solid notice, and only there (2026-11-25)", () => {
  const materialOf = (el: Element) => el.getAttribute("data-material");
  const notice = (props: { backdrop?: boolean }) => (
    <Notice {...props} tone="warning" action={<Button>Renew</Button>} onDismiss={() => {}}>
      Your certificate expires in six days.
    </Notice>
  );

  it("solid notice in a glass theme: the action and the dismiss are real glass, with no prop", () => {
    const root = mounted(notice({}), { theme: { material: "3" }, select: ".kui-notice" });
    expect(materialOf(root)).toBeNull();
    const buttons = [...root.querySelectorAll("button")];
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(materialOf(button), button.textContent ?? "dismiss").toMatch(/^g\d$/);
      expect(getComputedStyle(button).backdropFilter).not.toBe("none");
    }
  });

  it("glass notice: nothing inside is glass a second time", () => {
    const root = mounted(notice({ backdrop: true }), { theme: { material: "3" }, select: ".kui-notice" });
    expect(materialOf(root)).toMatch(/^g\d$/);
    for (const button of root.querySelectorAll("button")) expect(materialOf(button)).toBe("on-glass");
  });

  it("solid theme: the buttons are solid, and a button can refuse the glass for itself", () => {
    const solid = mounted(notice({}), { theme: {}, select: ".kui-notice" });
    for (const button of solid.querySelectorAll("button")) expect(materialOf(button)).toBeNull();
    const refused = mounted(
      <Notice action={<Button backdrop={false}>Renew</Button>}>x</Notice>,
      { theme: { material: "3" }, select: ".kui-notice" },
    );
    expect(materialOf(refused.querySelector("button")!)).toBeNull();
  });

  it("the confirmation strip's two buttons follow", () => {
    const root = mounted(
      <Confirmation onConfirm={() => {}} onCancel={() => {}} confirmLabel="Delete" cancelLabel="Cancel">
        Delete this project?
      </Confirmation>,
      { theme: { material: "3" }, select: ".kui-confirmation" },
    );
    const buttons = [...root.querySelectorAll("button")];
    expect(buttons).toHaveLength(2);
    for (const button of buttons) expect(materialOf(button)).toMatch(/^g\d$/);
  });
});

/** The action follows the notice's size (2026-11-25, Kushagra: "Why does the update card not
    change w size?"). It rested at the theme's size while the dismiss beside it followed. */
describe("the action takes the notice's size unless it states its own (2026-11-25)", () => {
  it.each(["1", "2", "3", "4"] as const)("size %s: the action is as tall as the dismiss", (size) => {
    const root = mounted(
      <Notice size={size} action={<Button>Update card</Button>} onDismiss={() => {}}>
        The card on file expires this month.
      </Notice>,
      { theme: {}, select: ".kui-notice" },
    );
    const [action, dismiss] = [...root.querySelectorAll<HTMLElement>("button")];
    expect(action!.getAttribute("data-size")).toBe(size);
    expect(action!.getBoundingClientRect().height).toBe(dismiss!.getBoundingClientRect().height);
  });

  it("an action that states its size keeps it", () => {
    const root = mounted(
      <Notice size="4" action={<Button size="1">Update card</Button>}>x</Notice>,
      { theme: {}, select: ".kui-notice" },
    );
    expect(root.querySelector("button")!.getAttribute("data-size")).toBe("1");
  });
});

/**
 * DISTANCE IS RELATIONSHIP (RULES 11; 2026-11-25, Kushagra, of one 12px gap for every part of the
 * row: "thats wrong principle right, to have one spacing"). The message and the controls are two
 * groups; inside each the parts sit two steps closer than the groups do.
 */
describe("a notice has two distances: inside a group, and between the two groups (2026-11-25)", () => {
  const px = (scope: Element, value: string) => {
    const probe = document.createElement("div");
    probe.style.inlineSize = value;
    scope.append(probe);
    const size = probe.getBoundingClientRect().width;
    probe.remove();
    return size;
  };
  const STEPS = { "1": ["1", "4"], "2": ["2", "5"], "3": ["3", "5"], "4": ["4", "6"] } as const;

  it.each(["1", "2", "3", "4"] as const)("size %s", (size) => {
    const root = mounted(
      <Stack>
        <Notice size={size} tone="warning" action={<Button>Update card</Button>} onDismiss={() => {}}>
          The card on file expires this month.
        </Notice>
        <Confirmation size={size} onConfirm={() => {}} onCancel={() => {}} confirmLabel="Run" cancelLabel="Not now">
          Run it?
        </Confirmation>
      </Stack>,
      { theme: {} },
    );
    const notice = root.querySelector<HTMLElement>(".kui-notice:not(.kui-confirmation)")!;
    const rect = (selector: string, scope: Element = notice) => scope.querySelector(selector)!.getBoundingClientRect();
    const [inner, outer] = STEPS[size];
    const within = px(notice, `var(--control-gap-${inner})`);
    const between = px(notice, `var(--layout-space-${outer})`);
    // The rule's proportion, read off the scale itself: two steps apart, so never one number.
    expect(within).toBeGreaterThan(0);
    expect(between).toBeGreaterThan(within);

    expect(rect(".kui-notice-body").left - rect(".kui-notice-icon").right).toBeCloseTo(within, 1);
    expect(rect(".kui-notice-dismiss").left - rect(".kui-notice-action").right).toBeCloseTo(within, 1);
    expect(rect(".kui-notice-action").left - rect(".kui-notice-body").right).toBeCloseTo(between, 1);

    // The confirmation strip's two buttons are the same kind of pair.
    const strip = root.querySelector<HTMLElement>(".kui-confirmation")!;
    const [cancel, confirm] = [...strip.querySelectorAll<HTMLElement>("button")];
    expect(confirm!.getBoundingClientRect().left - cancel!.getBoundingClientRect().right).toBeCloseTo(within, 1);
  });
});
