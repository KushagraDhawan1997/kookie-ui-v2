/**
 * The API tables cannot drift from the types (2026-08-21).
 *
 * Two laws, and they fail in different directions.
 *
 * The first is the DRIFT law, and it is `tokens.css`'s exactly: regenerate from the package
 * source, compare against the committed artifact, fail on any difference. That is what makes
 * a hand edit fail CI for everyone rather than only the session that made it — and it is why
 * the generator is never run by `build`, which would repair the evidence before the law could
 * read it (the 2026-08-03 hole, where the build regenerated the very files the drift law was
 * checking and won every race).
 *
 * The second is the AGREEMENT law: the generated table and the hand-written registry describe
 * the same components. A generated table can only say what a component HAS; the registry says
 * what it MEANS and what it refuses. They are two halves of one reference and there is exactly
 * one way for them to fail — an entry whose axis notes describe a prop that no longer exists,
 * which is the failure that shipped in 2026-08-08 (a documented `accentColor` that never
 * existed) and was caught by `tsc` only because the page happened to be TSX.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { typeRefusalsFor } from "@kushagradhawan/kookie-ui-react/agent";
import { describe, expect, it } from "vitest";

// THE PACKAGE'S BUILD, which is a seam worth naming. The artifact under test is generated
// from `packages/ui/src`, so the axis this law reads ought to come from there too — and
// cannot: `apps/docs/tsconfig.json` sets `allowImportingTsExtensions: false` (Next's own
// requirement), and every module in the package imports its neighbours with an explicit `.ts`,
// so a source import typechecks nowhere. What closes the gap is turbo: `apps/docs`'s `test`
// task depends on `^build`, so `dist` is rebuilt from that same source before this runs. A
// bare `npx vitest` against a stale `dist` is reading yesterday's axis, which is true of every
// law in this app that imports the package.
import { componentAxes, themeAxes } from "@kushagradhawan/kookie-ui-react";

import { API } from "./api.generated";
import { propDescription } from "./prop-description";
import { readPackageExports } from "../../package-exports";
import { ENTRIES } from "./registry";
import { generatedText, nativePropNames, propsOfSource, resolvedPropNames } from "../../../scripts/generate-api";
import { propSummary } from "./prop-description";

const here = fileURLToPath(new URL(".", import.meta.url));

describe("the generated API tables are current", () => {
  it("regenerating changes nothing", () => {
    // Compares the TEXT, not a subprocess's exit code. A `execFileSync` spelling would pass
    // its "did it throw" check for reasons that have nothing to do with drift and fail it for
    // reasons that have nothing to do with drift either — and this repo has been bitten twice
    // by a law whose real failure mode was "did not run" (the `docs:test` cache hit, turbo's
    // filtered environment starving the browser project). Importing the generator means the
    // law reads the same values the artifact was written from.
    expect(generatedText()).toBe(readFileSync(join(here, "api.generated.ts"), "utf8"));
  }, 60_000);

  it("carries the banner naming its source", () => {
    // A generated file opens with a header naming the config that produced it (ENGINEERING
    // §2). Editing one is structurally pointless and the header is what says so.
    const text = readFileSync(join(here, "api.generated.ts"), "utf8");
    expect(text).toContain("GENERATED — do not edit");
    expect(text).toContain("generate-api.ts");
  });
});

describe("the generated table and the written reference agree", () => {
  it("both sides found something", () => {
    // Vacuity. The generator walks the package index with an AST, so a change to how the
    // index is written could produce an empty table — and every loop below would pass.
    expect(Object.keys(API).length).toBeGreaterThanOrEqual(20);
    expect(ENTRIES.length).toBeGreaterThanOrEqual(20);
    expect(API.Button?.props.length).toBeGreaterThan(4);
  });

  it("every documented component has a generated table", () => {
    // Not every export needs one — a component whose whole API is its children declares no
    // props of its own — but a MISSING table is almost always a rename the reference has not
    // followed, so the failure names it.
    const missing = ENTRIES.filter((entry) => !API[entry.name]).map((entry) => entry.name);
    expect(missing).toEqual([]);
  });

  it("every prop the reference shows carries a doc comment", () => {
    // The floor under the whole generated half: a prop with no doc comment renders as a bare
    // name and a type, which teaches nothing a reader could not have guessed. ENGINEERING
    // §1.7 requires JSDoc on every exported prop precisely so this table can carry it, and
    // the props that fail are almost always ones added in a hurry.
    //
    // PARTS ARE WALKED TOO (widened 2026-08-21). The first spelling looped `ENTRIES` alone,
    // which lists compound ROOTS — so `MenuItem`, `SelectItem`, every Dialog part and
    // `TabsList.size` were outside it, and 64 undocumented props sat behind a green law. That
    // is the law being narrower than the rule it claims to enforce, which is the same defect
    // as a law that cannot fail, only quieter: it passes for a reason unrelated to the
    // guarantee. `TabsList.size` is the one that shows why it matters — it carries the same
    // decision as SegmentedControl's (the index sits on the list, not on each tab) and was
    // invisible purely because its registry entry is keyed `Tabs`.
    const undocumented: string[] = [];
    const check = (name: string) => {
      for (const prop of API[name]?.props ?? []) {
        // `className`, `style` and `children` are the universal ones, documented once in the
        // reference page's "Everywhere" section rather than 31 times in 31 tables.
        if (prop.name === "className" || prop.name === "style") continue;
        if (prop.doc.length < 10) undocumented.push(`${name}.${prop.name}`);
      }
    };
    for (const entry of ENTRIES) {
      check(entry.name);
      for (const part of entry.parts ?? []) check(part.part);
    }
    expect(undocumented).toEqual([]);
  });

  it("no props table renders an empty description cell", () => {
    /**
     * The half the coverage law above deliberately does not cover, and the half a reader
     * actually meets. That law exempts `className` and `style` because their meaning is one
     * fact and 58 JSDoc copies of it would be 58 things to keep in step. Correct — but the
     * exemption rendered a BLANK CELL for six of every table's rows, so a reader scanning the
     * props learned nothing and had nothing pointing them at the section that would have told
     * them. Found by eye on a table that had shipped that way from the start.
     *
     * This reads what the PAGE will render rather than what the generator emitted, which is
     * the difference that makes it a law about the reader's experience instead of about the
     * data behind it. A prop whose doc is empty and whose name the renderer does not answer
     * fails here.
     */
    const blank: string[] = [];
    for (const [component, entry] of Object.entries(API)) {
      for (const prop of entry.props) {
        if (propDescription(prop).trim().length < 10) blank.push(`${component}.${prop.name}`);
      }
    }
    expect(blank).toEqual([]);
  });

  it("a per-component note is APPENDED to the universal sentence, never a replacement", () => {
    // The failure this catches is the cheap fix: a renderer that returns the JSDoc when there
    // is one and the shared sentence when there is not. A reader of MenuContent would then be
    // told where the class lands and never told what it does, which is the more basic fact.
    const menu = API.MenuContent!.props.find((prop) => prop.name === "className")!;
    expect(menu.doc, "the fixture needs a component that carries its own note").not.toBe("");
    const rendered = propDescription(menu);
    expect(rendered).toContain("appended to the ones this component resolves");
    expect(rendered).toContain("not on the positioner");

    // ...and the universal sentence is not doubled when the note restates its opening.
    expect(rendered.match(/Your classes/g)?.length).toBe(1);
  });

  it("no declaration places a symbol the package does not export", () => {
    // The `accentColor` failure, made structural — re-keyed 2026-09-05 when `axes` was deleted.
    //
    // It read every axis NAME as a claim about the API. The claim survives the field: a
    // `declaration` is hand-written JSX naming parts, so a renamed part leaves a page printing
    // a composition that does not compile, and nothing else in the suite reads those names.
    //
    // Against the CHECKER's answer, not the AST's, and the difference is the whole law. The
    // generated table shows the props the package DECLARES; a symbol can be perfectly real and
    // absent from it. Checking the displayed list would have failed on true sentences — a law
    // that is wrong about the general case while looking right on the one its author had in
    // mind, which is the shape three audits in this repo have now named.
    // AGAINST THE PACKAGE'S EXPORTS, not the props map, and the difference is a real symbol.
    // `resolvedPropNames()` is keyed on components that export a props TYPE, and three of
    // Command's parts declare no props at all — so the first spelling reported `CommandEmpty`,
    // which is exported, rendered and law-covered elsewhere, as "not an export". A law that
    // reports a real thing as missing is worse than no law.
    const exported = new Set(
      readPackageExports(join(here, "../../../../../packages/ui/src/index.ts")),
    );

    // Vacuity guard: the index is read as text, so a reformat that broke that parser would
    // otherwise make every name below "not wrong" and this the most confident empty law here.
    expect(exported.size).toBeGreaterThanOrEqual(50);
    expect(exported.has("Button")).toBe(true);

    const declared = ENTRIES.filter((entry) => entry.declaration);
    expect(declared.length, "no declaration to check; this walk has gone stale").toBeGreaterThan(5);

    const wrong: string[] = [];
    for (const entry of declared) {
      const own = new Set([entry.name, ...(entry.parts ?? []).map((part) => part.part)]);
      for (const match of entry.declaration!.matchAll(/<([A-Z][A-Za-z0-9]*)/g)) {
        const symbol = match[1]!;
        // A declaration may place a component from elsewhere in the library — `<Button>` inside
        // a trigger's `render` — so the check is that the name is REAL, and that a name from
        // this component's own family is one it actually has.
        if (!exported.has(symbol)) wrong.push(`${entry.slug}: <${symbol}> is not an export`);
        else if (symbol.startsWith(entry.name) && !own.has(symbol)) {
          wrong.push(`${entry.slug}: <${symbol}> is not one of its parts`);
        }
      }
    }
    expect(wrong).toEqual([]);
  }, 120_000);
});

describe("the walk reads a type operator as the operator, not as its target", () => {
  /**
   * Added 2026-08-26, for the half of the `Omit`/`Pick` branch that was never implemented.
   *
   * `Pick` was admitted into the branch on the day the generator shipped and then applied no
   * key filter at all: the target was collected and the keys thrown away, so a `Pick<T, K>`
   * resolved to every declared member of `T` — the operator INVERTED, and the mirror of the
   * `Omit` defect the branch's own comment records repairing ("a law that reports a refusal as
   * a feature is worse than no law").
   *
   * IT NEEDS A FIXTURE, and that is the point rather than a convenience. The only `Pick<` in
   * `packages/ui/src` is an internal alias `propsTypeLocations()` never reaches, so the defect
   * was LATENT: a law reading only what the package writes today could not fail until the day
   * the first narrowed part's API shipped an over-wide table. Neither existing law here can
   * see it either — the drift law compares against the artifact this generator wrote, and the
   * agreement law asks whether the registry's axis names are IN the checker's resolved set,
   * never whether the generated table is a SUBSET of it.
   *
   * The `Omit` arm is the calibration: same fixture, same walk, and it was already right, so a
   * failure in the `Pick` arm alone cannot be the harness misreading the source.
   */
  const FIXTURE = `
    type OwnProps = {
      /** The index. */
      size?: "1" | "2";
      /** The family. */
      tone?: "neutral" | "destructive";
      /** The rung. */
      emphasis?: "loud" | "quiet";
    };
    type NarrowedProps = Pick<OwnProps, "size" | "tone">;
    type WidenedProps = Omit<OwnProps, "emphasis">;
    type PickedNativeProps = Pick<React.ComponentPropsWithoutRef<"button">, "type">;
  `;

  it("`Pick` keeps only its keys, and `Omit` removes only its keys", () => {
    // The two arms answer DIFFERENTLY on one fixture, which is what makes it a fixture about
    // the operator rather than about the target: `Pick<…, "size" | "tone">` and
    // `Omit<…, "emphasis">` name the same two props by opposite routes, and the third prop is
    // what tells a working filter from a missing one. With the filter absent, `Pick` returned
    // all three.
    expect(propsOfSource(FIXTURE, "NarrowedProps").props.map((p) => p.name)).toEqual([
      "size",
      "tone",
    ]);
    expect(propsOfSource(FIXTURE, "WidenedProps").props.map((p) => p.name)).toEqual([
      "size",
      "tone",
    ]);
  });

  it("and a `Pick` of a native element does not claim the whole element", () => {
    // The second manifestation of the same root: `collect` sets the element note when it meets
    // `ComponentPropsWithoutRef<"button">`, and an un-narrowed `Pick` let that escape — so the
    // page would have printed "also takes every button prop" for a type that takes exactly
    // `type`. The picked platform keys are not listed, because their declarations live in
    // React's own lib and this walk reads the package's source; saying nothing is the honest
    // answer, and it is the one that does not overstate the API.
    expect(propsOfSource(FIXTURE, "PickedNativeProps").element).toBeNull();
  });
});

describe("a table cell takes a prop's first sentence, not its whole JSDoc", () => {
  /**
   * The split's two hazards, and both are real strings in this package: a period inside a code
   * span (`DialogProps["defaultOpen"]`, a `§30.` citation) is not a sentence end, and a full
   * stop followed by a lower-case word is an abbreviation rather than a boundary.
   */
  it("splits at the first real sentence end", () => {
    expect(propSummary("Open state. A palette is almost always controlled.")).toBe("Open state.");
    expect(propSummary("One sentence with no end")).toBe("One sentence with no end");
    expect(propSummary("Ends here! And then more.")).toBe("Ends here!");
  });

  /**
   * THIS FIXTURE IS THE LAW (2026-09-04). It read `§30. the rule` first — a lower-case word
   * after the stop, which the capital guard below already rejects — so deleting the backtick
   * tracking entirely left this check green. A law over a general case has to be built on an
   * input where the general case and the special case give DIFFERENT answers.
   *
   * NO SHIPPED DOC EXERCISES IT TODAY: a scan of all 442 finds zero code spans holding a
   * sentence-shaped break. The guard stays because the failure is silent — a sentence cut in
   * half mid-identifier — and it is one `§30. The rule` away.
   */
  it("a period inside a code span is not a sentence end", () => {
    expect(propSummary("See `§30. The rule` for this. Then more.")).toBe(
      "See `§30. The rule` for this.",
    );
    expect(propSummary('Takes `A. B` values. Then more.')).toBe("Takes `A. B` values.");
  });

  it("a full stop before a lower-case word is not a sentence end", () => {
    expect(propSummary("Set it, e.g. a row, and it stays. Then more.")).toBe(
      "Set it, e.g. a row, and it stays.",
    );
  });

  it("it actually shortens the package's own worst cells", () => {
    // The vacuity guard, and the measurement that made the change: a summary that equalled the
    // doc everywhere would pass every check above and change nothing on the page.
    const docs = Object.values(API).flatMap((entry) => entry.props.map((prop) => prop.doc));
    const long = docs.filter((doc) => doc.split(/\s+/).length > 40);
    expect(long.length, "no long JSDoc left; this split has nothing to do").toBeGreaterThan(50);
    for (const doc of long) {
      expect(
        propSummary(doc).split(/\s+/).length,
        `a long doc came through whole: "${doc.slice(0, 60)}…"`,
      ).toBeLessThan(doc.split(/\s+/).length);
    }
  });
});

describe("the generated tables state the legal values, not the alias that hides them", () => {
  /**
   * The reference printed `Size` 38 times, `Tone` 13, `TypeSize` 11 (2026-09-07). Every one of
   * those is a closed union — the system's central claim — and the one machine-readable
   * document this site publishes named none of their values. `values` is the repair, and this
   * is the law that says the values it names are the package's own.
   *
   * KEYED ON THE RESOLVED ALIAS NAME, which is the only key that is about the right thing. Not
   * the PROP name: `size` is `Size` on a Button and `TypeSize` on a Text, so a law keyed there
   * would have to know which is which and would be wrong for one of them. And not the VALUES,
   * which is circular — a list matches itself.
   *
   * ONE DIRECTION ONLY, deliberately. `RadiusLevel`, `ShellPresentation`, `TextFieldType` and
   * `AttachmentState` are finite unions and are not axes; a law demanding that every resolved
   * union BE an axis would false-red on all four, and the cheapest way to quiet it would be an
   * authored allowlist, which is a second home for the axis vocabulary. So the claim is: every
   * axis the package publishes reaches these tables intact.
   */

  /** The alias each axis is published as. The VALUES are never written here — only the pairing
      between an axis and the type name it wears, which is the one fact the artifact cannot
      state about itself. `null` means the axis reaches no generated table at all, and the
      arm below checks that the reason still holds. */
  const PUBLISHED_AS: Record<string, string | null> = {
    size: "Size",
    tone: "Tone",
    emphasis: "Emphasis",
    material: "Material",
    weight: "Weight",
    typeSize: "TypeSize",
    appearance: "Appearance",
    density: "Density",
    radius: "RadiusLevel",
    contrast: "Contrast",
    pointer: "Pointer",
    depth: "Depth",
    // Box's spacing props arrive from `BoxStyleProps`, an imported type the generator
    // deliberately does not expand (its banner says why), so no prop in any table is typed by
    // them and there is no alias to check. The arm below is what keeps that sentence true.
    space: null,
    marginSpace: null,
    paddingSpace: null,
  };

  /** Every alias the artifact resolved, and what it resolved to. */
  const byAlias = (): Map<string, string[]> => {
    const found = new Map<string, string[]>();
    for (const entry of Object.values(API)) {
      for (const prop of entry.props) {
        if (!prop.values) continue;
        const already = found.get(prop.type);
        // One name, one answer. Two components typing `size` as `Size` and getting different
        // lists would mean the generator resolved one of them against something else, and a
        // law that took the first would report the other as correct.
        if (already) expect(already, `${prop.type} resolved two ways`).toEqual(prop.values);
        found.set(prop.type, prop.values);
      }
    }
    return found;
  };

  it("something resolved at all", () => {
    // Vacuity. `values` is emitted only where the checker can name every member, so a
    // regression that stopped resolving anything would leave every assertion below asking
    // about aliases that are simply absent — and `toBeDefined` is the one that would catch it.
    const aliases = byAlias();
    expect(aliases.size).toBeGreaterThan(15);
    expect(aliases.get("Size")).toBeDefined();
  });

  it("every axis the package publishes has a home in this table", () => {
    // Totality against the axis vocabulary, so a NEW axis fails here rather than shipping
    // undocumented. `componentAxes` and `themeAxes` overlap on `size` and `material` and agree
    // on both; a disagreement would fail the value law below rather than being hidden here.
    const axes = [...Object.keys(componentAxes), ...Object.keys(themeAxes)];
    expect(axes.length).toBeGreaterThan(10);
    expect(axes.filter((axis) => !(axis in PUBLISHED_AS))).toEqual([]);
    // And no stale entry: an axis deleted from the package must be deleted here too.
    expect(Object.keys(PUBLISHED_AS).filter((name) => !axes.includes(name))).toEqual([]);
  });

  it("each published axis resolves to its own values, in its own order", () => {
    // ORDER IS PART OF IT. Every one of these is a ladder — solid, thin, regular, thick — and
    // the checker sorts a union by internal type id, which put `Emphasis` at
    // `medium | loud | quiet` before the generator learned to read the order off the syntax.
    // A shuffled ladder on a reference page looks like information.
    const aliases = byAlias();
    const wrong: string[] = [];
    for (const [axis, values] of Object.entries({ ...componentAxes, ...themeAxes })) {
      const alias = PUBLISHED_AS[axis];
      if (!alias) continue;
      const resolved = aliases.get(alias);
      if (!resolved) {
        wrong.push(`${axis}: nothing in the tables resolves \`${alias}\``);
        continue;
      }
      if (JSON.stringify(resolved) !== JSON.stringify([...values])) {
        wrong.push(`${axis}: \`${alias}\` is ${JSON.stringify(resolved)}, the axis is ${JSON.stringify(values)}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it("the three axes with no alias have no alias because Box's style props are not extracted", () => {
    // The `null` rows above are a claim about the generator, not a shrug. `p`, `m` and `gap`
    // arrive from `BoxStyleProps`, which the walk does not follow, so they appear in no table
    // and the space scales have nothing to be checked against. The day that changes, this
    // fails and the rows get their alias.
    const declared = new Set(API.Box!.props.map((prop) => prop.name));
    expect([...declared].filter((name) => ["p", "m", "gap", "px", "py"].includes(name))).toEqual([]);
  });
});

/**
 * THE TABLE IS NOT A SUBSET OF THE TYPE (2026-09-07, the audit).
 *
 * The law this generator had never had, and `api.test.ts` said so out loud in a comment
 * one screen up: "the agreement law asks whether the registry's axis names are IN the
 * checker's resolved set, never whether the generated table is a SUBSET of it". It was, four
 * times over, and the drift law could not see it because a drift law compares the artifact
 * against what this same generator writes — a walk that drops a prop drops it on both sides.
 *
 * What it dropped was every prop declared inside a UNION ARM. Four exported props types are
 * written `Base & (A | B)`, which is how this system spells a guarantee the compiler enforces:
 * `iconOnly: true` REQUIRES an accessible name. `Button.iconOnly` and `Toggle.iconOnly` were
 * in no document anywhere, `Badge`'s naming requirement was missing, and `ComposerInput` — the
 * whole of whose declared surface is that union — printed "It declares no props of its own"
 * under a type that requires `aria-label`. Two more entries were empty because a props type
 * aliased from ANOTHER FILE resolved to nothing.
 *
 * SO THE LAW READS THE CHECKER, which is the only reader that cannot make the walk's mistake:
 * it resolves the props type the way `tsc` does and answers with every property, inherited
 * ones included. Those are subtracted — a table documents what a component declares, and
 * saying "and every prop of a `<button>`" once is the whole point of the `element` field — and
 * so are the refusals, which are the props the type states in order to reject them.
 */
describe("every prop the type declares reaches the table", () => {
  it("names nothing the walk dropped", () => {
    const resolved = resolvedPropNames();
    expect(resolved.size, "the checker resolved nothing; this law is reading air").toBeGreaterThan(50);

    // The platform's surface, resolved per element and subtracted. Asked rather than guessed:
    // an earlier spelling inferred it from what sibling components printed, which reported
    // 1,171 React props as dropped and would have gone blind on any prop two siblings share.
    const native = new Map<string, Set<string>>();
    const nativeFor = (element: string | null): Set<string> => {
      if (!element) return new Set();
      if (!native.has(element)) native.set(element, nativePropNames(element));
      return native.get(element)!;
    };
    expect(nativeFor("button").has("formAction"), "the native walk resolved nothing").toBe(true);

    // ONLY WHERE THE ELEMENT IS KNOWN, and the limit is stated rather than hidden. An entry
    // whose props extend a Base UI component's rather than a native element's records no
    // `element`, so there is nothing to subtract and every inherited React prop would read as
    // dropped. The guard below is what keeps that from quietly becoming "this law checks four
    // components": the four types the walk really did drop are all in the checked set, and the
    // set has to stay large.
    // The layouts (Column joined 2026-11-30) are out for a stated reason of their own: their props are the SHARED
    // table (`system/props.ts`), which the reference renders once rather than repeating on
    // four pages — the same reason `api.generated.ts` carries no rows for them, and a fact the
    // legal-values law one screen up already leans on.
    const SHARED_TABLE = new Set(["Box", "Flex", "Stack", "Grid", "Column"]);
    const checkable = [...resolved].filter(
      ([component]) => API[component]?.element && !SHARED_TABLE.has(component),
    );
    expect(checkable.length).toBeGreaterThan(30);
    for (const name of ["Button", "Toggle", "Badge", "ComposerInput", "ToolbarButton"]) {
      expect(
        checkable.some(([component]) => component === name),
        `${name} is outside this law's reach, which is where the defect it exists for lived`,
      ).toBe(true);
    }

    const missing: string[] = [];
    for (const [component, names] of checkable) {
      const entry = API[component]!;
      const printed = new Set(entry.props.map((prop) => prop.name));
      // A refusal is a key the type states in order to REJECT it, which is the opposite of a
      // prop the table documents.
      const refused = new Set(typeRefusalsFor(component).map((row) => row.prop));
      const platform = nativeFor(entry.element);
      for (const name of names) {
        if (printed.has(name) || refused.has(name) || platform.has(name)) continue;
        // `ref` and `key` are React's own, on every element, and no entry prints them.
        if (name === "ref" || name === "key") continue;
        missing.push(`${component}.${name}`);
      }
    }
    expect(missing).toEqual([]);
  }, 240_000);

  it("the union arms are really in there, by name", () => {
    // The four types the walk used to drop whole, asserted as values rather than as a rule, so
    // this fails on the exact defect even if the general law above is ever weakened.
    expect(API["Button"]?.props.map((prop) => prop.name)).toContain("iconOnly");
    expect(API["Toggle"]?.props.map((prop) => prop.name)).toContain("iconOnly");
    expect(API["Badge"]?.props.map((prop) => prop.name)).toContain("aria-label");
    expect(API["ComposerInput"]?.props.map((prop) => prop.name)).toContain("aria-label");
  });

  it("a props type aliased from another file resolves", () => {
    // `ToolbarButtonProps = ComponentRefusals & ButtonProps`, declared in button.tsx.
    expect(API["ToolbarButton"]?.props.map((prop) => prop.name)).toContain("loading");
    expect(API["CommandTrigger"]?.props.length).toBeGreaterThan(0);
  });

  it("and a refusal mixin is not read as a prop list", () => {
    // Following an alias across files reaches `ComponentRefusals` too. The tables document
    // what a component TAKES; printing `variant` there is the reference asserting the opposite
    // of the design.
    const leaking = Object.entries(API).filter(([, entry]) =>
      entry.props.some((prop) => ["variant", "asChild", "m", "mt", "highContrast"].includes(prop.name)),
    );
    expect(leaking.map(([name]) => name)).toEqual([]);
  });
});
