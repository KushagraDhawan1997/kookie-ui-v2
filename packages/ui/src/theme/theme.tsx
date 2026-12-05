"use client";

import type { RadixReflexRefusals, ThemeRefusals } from "../system/refused.ts";
import * as React from "react";

import { composeRender, type RenderElement } from "../system/render.ts";
import { CardScopeReset } from "../system/nesting.tsx";
import { ToneScopeContext } from "../system/tone-scope.ts";
import { MATERIALS, SIZES, glassStep, type Material, type Size } from "../system/axes.ts";
import type { GlassStep } from "../tokens/config.ts";
import type { AccentTint } from "../tokens/color-config.ts";
import { DEV } from "../system/dev.ts";

/**
 * EVERY THEME AXIS AND EVERY VALUE IT TAKES — one home, and the unions derive from it
 * (2026-08-16, generalising the `DEPTHS` move earlier the same day).
 *
 * Each axis used to be a bare union, so a value list existed nowhere and anyone who needed
 * one wrote it out: eight law files each carried their own depth pair, and both docs surfaces
 * carried their own copy of all seven axes. Those copies cannot fail — they agree today and
 * go quietly stale the moment an axis widens, which is precisely what a widened axis needs
 * catching. The docs restated them because they HAD to: the lists were not exported, so the
 * entropy was forced rather than chosen.
 *
 * The shape deliberately mirrors `themeDefaults` below, key for key, and a law asserts the
 * two agree — a default outside its own axis's list would be unreachable.
 *
 * NOT to be confused with the harness's `POINTERS` / `APPEARANCES` in test/browser.tsx, which
 * are a different fact wearing similar names: those are the RESOLVED worlds a law walks
 * (`fine | coarse`, `light | dark`), and they deliberately exclude `auto` and `inherit`,
 * which are instructions about where to look rather than values anything resolves to.
 */
export const themeAxes = {
  appearance: ["inherit", "light", "dark"],
  density: ["compact", "default", "comfortable"],
  radius: ["none", "small", "medium", "large", "full"],
  contrast: ["normal", "high"],
  /** §4, §5 — the app's own resting index, added 2026-09-05. It is a RUNG, not a measurement:
      `size="3"` means every family on this ladder rests at its third step, which is 40px of
      button and its own padding pick on a card. It stamps NO attribute here — components stamp
      their own `data-size`, exactly as they do for `material`, because a descendant-keyed rule
      re-creates the inheritance defect the `@property inherits: false` guards were written for
      four times over. The type family is deliberately outside it (Text rests at 3 on a nine-step
      ladder; §15's composition ladder is what ranks type), and so are the inert atoms, which
      rest at nothing and take the line they sit in. */
  size: SIZES,
  /** §16, §17 — `auto` follows `@media (pointer: coarse)`; pinning forces the whole coarse
      world — geometry AND the handheld type band, which is also how both are judged on a
      desktop. There is no separate `device` prop: coarse means handheld (dropped 2026-08-05,
      LOG records what to bring back if a touch-at-a-distance case ever needs the two apart). */
  pointer: ["fine", "coarse", "auto"],
  /** §10 — does light exist: do surfaces sit up, and (since 2026-08-07) do raised controls
      catch it. The semantic is elevation-as-identity; the palette rows behind it — 3 for
      surfaces, 2 for controls — are merely its current resolution. An app choice made once,
      never a per-card knob. Named `depth` since 2026-08-10: it was `surfaces`, which named the
      family it dresses rather than the question it answers, and that name was needed by the
      look axis's own halves. */
  depth: ["flat", "elevated"],
  /* The look axis is GONE from this table (§19): `controlLook` deleted 2026-08-19 (the
     fill-first flip made its two values byte-identical), `surfaceLook` deleted 2026-08-20
     (its non-default value was never judged or used — the lab's borderless pane is the one
     surface identity). Fields and marks wear the dress unconditionally; a card rests on the
     seal with `--surface-edge` stood down, and conformance/flat re-declare that role. */
  /**
   * What the app is made of. One value covers the whole scope, so a dialog and a menu under one
   * theme are the same glass. There is no per-component thickness and no ceiling to hit at the
   * top of the scale.
   *
   * What makes a dialog read heavier than a menu is not its material. It is coverage and the
   * scrim. The same glass over 900 pixels of application hides far more than the same glass over
   * a 170-pixel menu, and a dialog also pushes the page back behind a scrim it already owns.
   *
   * `"9"`, solid, is the default, and it is a material rather than the absence of one: it is the
   * top of the scale, where light stops passing through. That is also why this is not a boolean.
   * A `glass` flag would still need a step beside it, which is two props for one fact.
   *
   * Where the glass shows is decided by placement. Mark a region with `<Box backdrop>`, or pass
   * `backdrop` on a single component. An unmarked control in ordinary flow renders solid and
   * costs nothing.
   */
  material: MATERIALS,
} as const;

export type Appearance = (typeof themeAxes.appearance)[number];
export type Density = (typeof themeAxes.density)[number];
export type RadiusLevel = (typeof themeAxes.radius)[number];
export type Contrast = (typeof themeAxes.contrast)[number];
export type Pointer = (typeof themeAxes.pointer)[number];
export type Depth = (typeof themeAxes.depth)[number];

/** Kept as its own export because eight law files import it by name; it IS `themeAxes.depth`,
    and a law asserts the two are the same array rather than two lists that agree. */
export const DEPTHS = themeAxes.depth;

export type ThemeProps = ThemeRefusals & RadixReflexRefusals & {
  /**
   * Sets the material for every component in this scope.
   *
   * The values are `"1"` to `"9"`. `"1"` is clear glass, and each step adds one more layer of the
   * same glass, so less of the content behind it shows through. `"9"` is solid and lets no light
   * through, and it is the default. One value applies to the whole scope, so a menu and a dialog
   * in the same theme use the same glass.
   *
   * Glass shows only where something sits over other content. Mark a region with
   * `<Box backdrop>`, or set `backdrop` on one component. Other controls stay solid.
   */
  material?: Material;
  /**
   * Sets the default size step for every sized component in this scope.
   *
   * The values are `"1"` to `"4"`, and the default is `"2"`. A `size` on a component always wins.
   * A `Field` or a `Composer` also wins for the controls inside it.
   *
   * It does not change type. `Text`, `Heading` and `Blockquote` use their own nine-step scale.
   * `Code`, `Kbd`, `Badge` and `Chip` take the size of the line they sit in.
   */
  size?: Size;
  /**
   * Sets the colour scheme for this scope: `light`, `dark` or `inherit`.
   *
   * `inherit` writes nothing, so the nearest ancestor decides. Use it on the root theme when a
   * script in the document head sets the appearance on `<html>`. This prevents a flash of the
   * wrong scheme with server rendering. Set `light` or `dark` to fix one section, such as a
   * light panel inside a dark app.
   */
  appearance?: Appearance;
  /**
   * Sets how much space the app gives its controls: `compact`, `default` or `comfortable`.
   *
   * It changes layout gaps, control heights and control padding. It does not change type, icons
   * or checkboxes. Set it once for the app. For one denser area, such as a toolbar, wrap that
   * area in a nested `Theme`.
   */
  density?: Density;
  /**
   * Sets the corner radius for the app: `none`, `small`, `medium`, `large` or `full`.
   *
   * The default is `full`, which gives controls a pill shape. `none` gives square corners. A
   * radio button, a slider thumb, a switch thumb and a switch track keep their round shape at
   * every value.
   */
  radius?: RadiusLevel;
  /**
   * Turns on high contrast for this scope: `normal` or `high`.
   *
   * `high` makes borders, fills and tracks meet the accessibility contrast minimums. If you leave
   * it unset, the scope follows the user's `prefers-contrast: more` setting. `normal` ignores
   * that setting.
   *
   * Put it on the same element as an `appearance` that is not `inherit`. If the appearance is
   * set on `<html>`, set `data-contrast` on `<html>` too. A development build warns when the
   * two are on different elements.
   */
  contrast?: Contrast;
  /**
   * Sets the input type for this scope: `fine`, `coarse` or `auto`.
   *
   * The default is `auto`, which follows the device's `pointer: coarse` media query. `coarse`
   * gives touch-sized controls and larger reading type, as on a phone. Set it to check the
   * touch layout on a desktop.
   */
  pointer?: Pointer;
  /**
   * Sets whether surfaces and raised controls cast shadows: `elevated` or `flat`.
   *
   * The default is `elevated`. `flat` removes the shadows. Set it once for the app. No component
   * has its own shadow prop.
   */
  depth?: Depth;
  /**
   * Gives this scope its own accent colour: `blue`, `purple`, `pink`, `orange`, `amber` or
   * `green`.
   *
   * Leave it unset to keep the app's accent. Set it on a nested `Theme` to colour one section,
   * such as a pink panel inside a grey app. Every control inside uses the new colour, in light,
   * dark and high contrast. Menus and dialogs opened from inside keep it.
   */
  accent?: AccentTint;
  /**
   * The content that this theme applies to. The theme renders an element to hold its attributes.
   */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /**
   * Renders the theme on an element that you supply, instead of an extra wrapper element.
   *
   * Do not use `<body>` or `<html>`. Popups render into `<body>`, and a theme on it puts every
   * popup below the app's own layers. A development build warns if you do.
   */
  render?: RenderElement;
};


/** §20 — the one Theme placement the stacking frame cannot survive. A portal's home is
    `document.body`; a theme rendered ONTO body (or html) makes every portal its DOM
    descendant, so "portals paint above the app" quietly becomes a z-index war again. */
const warnOnBodyMount = (node: HTMLElement | null) => {
  if (!DEV || !node) return;
  // Tag, not identity against document.body: identity would go quiet exactly where the
  // mistake is made (frameworks own THE body; a test can only ever mount a nested one).
  if (node.tagName === "BODY" || node.tagName === "HTML") {
    console.warn(
      "[kookie-ui] <Theme> is mounted on <body>/<html>. Portalled popups land inside this " +
        "theme, so the stacking frame cannot hold them above app content (§20). Mount the " +
        "theme on an element inside <body> instead.",
    );
  }
  warnOnFramedAncestor(node);
  warnOnSplitContrast(node);
  warnOnMissingStylesheet(node);
};

/**
 * THE ONE FAILURE THAT DRAWS NOTHING (2026-09-07).
 *
 * Every other mistake in this package produces something: a wrong colour, a wrong size, a
 * compile error. Forgetting `import "@kushagradhawan/kookie-ui-react/styles.css"` produces an unstyled page
 * with no diagnostic anywhere — the markup is right, the props are right, the components
 * mount, and the result is unrecognisable. It is the cheapest mistake to make and the one
 * with the least evidence attached, and until now nothing in the package said a word about it.
 *
 * IT READS A TOKEN, NOT A STYLESHEET. There is no reliable way to ask a document whether a
 * particular file was loaded — a bundler may inline it, a framework may split it, and walking
 * `document.styleSheets` for a name is a guess about someone else's build. What is true in
 * every one of those cases is that the tokens resolve, so the question worth asking is the one
 * with the same answer as "did the CSS arrive": read a designed value off the theme's own
 * element and see whether anything comes back. `--control-height-2` is the sentinel because it
 * is unmistakably ours and it is declared at `:root`, so it is present the moment the entry
 * stylesheet is.
 *
 * ON THE THEME'S ELEMENT, deliberately, rather than on `documentElement`: the read then works
 * under a shadow root and inside a portal, where a `:root` lookup answers for a document the
 * component may not be in.
 */
const warnOnMissingStylesheet = (node: HTMLElement) => {
  // Only the outermost Theme. A nested one resolves the same tokens by inheritance, so every
  // nested Theme would repeat one page's warning once per subtree.
  if (!node.matches?.(".kui-theme:not(.kui-theme *)")) return;
  if (getComputedStyle(node).getPropertyValue("--control-height-2").trim()) return;
  console.warn(
    "[kookie-ui] The stylesheet is missing: no Kookie tokens resolve on this <Theme>, so " +
      "every component will render unstyled. Add `import \"@kushagradhawan/kookie-ui-react/styles.css\";` " +
      "once, at your app's entry point.",
  );
};

/**
 * §7 — THE PAIR HAS TO CO-LOCATE, AND `appearance="inherit"` IS WHERE IT COMES APART
 * (added 2026-08-26, ultracode audit).
 *
 * Every emitted high-contrast token block names an appearance and a contrast together: on one
 * element (`:root[data-contrast="high"]`, `[data-appearance="dark"][data-contrast="high"]`) or
 * with the appearance on a DESCENDANT (`[data-contrast="high"] [data-appearance="dark"]:not(…)`,
 * added 2026-08-20 for the nested case). It has to be that way — every name those blocks
 * re-declare is also written by the appearance scopes, so a bare `[data-contrast="high"]` block
 * would lose by proximity to any `<Theme appearance>` between it and the component.
 *
 * `appearance="inherit"` writes no attribute at all — that is the whole dark-SSR design — so a
 * Theme resolving `inherit` and asking for `high` renders `data-contrast="high"` with nothing to
 * pair it with, and the appearance it is really under sits on an ANCESTOR (`<html>`), which no
 * arm looks at. Measured: `--neutral-6` and a TextField's painted border came back byte-identical
 * at `contrast="normal"` and `contrast="high"` inside `<html data-appearance="dark">`.
 *
 * This is the §20 shape again — the mechanism is right and nothing said so when it was absent —
 * and it gets §20's answer for the same reason: the repair belongs in the emitted CSS (an arm
 * for appearance-on-an-ancestor), and until it exists a silent accessibility no-op is the worst
 * of the available failures. `prefers-contrast: more` is unaffected: its guard's base already
 * carries the appearance, which is why the platform signal always worked here and only the
 * explicit prop was dead.
 *
 * It looks for a descendant appearance before warning, because that arm DOES fire: a
 * `<Theme contrast="high">` wrapping a `<Theme appearance="dark">` is a working shape and must
 * stay quiet. A descendant mounted later is missed, which is the safe direction — this
 * under-warns, it never cries wolf.
 *
 * IF THE EMITTED CSS GAINS AN ANCESTOR-APPEARANCE ARM, DELETE THIS. `theme.browser.test.tsx`
 * holds the two implementations to each other: one law reads the emitted selectors and fails
 * the day such an arm appears, naming this function.
 */
const warnOnSplitContrast = (node: HTMLElement | null) => {
  if (!DEV || !node) return;
  if (node.getAttribute("data-contrast") !== "high") return;
  if (node.hasAttribute("data-appearance")) return;
  if (node.querySelector("[data-appearance]")) return;
  console.warn(
    '[kookie-ui] <Theme contrast="high"> resolved appearance="inherit", so it stamped ' +
      "data-contrast with no data-appearance beside it and the high-contrast palette selects " +
      "nothing (§7). The two attributes have to sit on one element: put data-contrast on <html> " +
      "beside data-appearance — which is what the pre-paint script does — or give this Theme an " +
      "explicit appearance.",
  );
};

/**
 * §20's SECOND unsurvivable placement (added 2026-08-09, audit).
 *
 * `isolation: isolate` makes the outermost `.kui-theme` a stacking context whose own
 * `z-index` is `auto` — it paints at step 8. An ancestor that is positioned with a POSITIVE
 * z-index paints at step 9, and step 9 beats step 8 regardless of DOM order, so a
 * body-level portal lands underneath app content: exactly the failure the frame exists to
 * prevent, and the frame cannot see it, because a stacking context says nothing about where
 * it paints among its own siblings.
 *
 * CSS cannot fix it — the frame cannot reach outside itself — so the answer is the same one
 * §20 already gives the body case: a dev-build warning at the one moment the shape is
 * visible. Measured boundary, and the warning matches it exactly: `z-index: 1+` inverts;
 * `z-index: 0` does NOT (the shell becomes a stacking context at step 8 too and loses on DOM
 * order, so Tailwind's `z-0` is safe), and neither does a stacking context created without a
 * z-index (`isolation`, `transform`, `opacity`). Warning on those would be noise, and a
 * warning that cries wolf is one nobody reads.
 */
const warnOnFramedAncestor = (node: HTMLElement) => {
  // Only the frame itself: a nested Theme is not the stacking context and has no claim.
  if (!node.matches?.(".kui-theme:not(.kui-theme *)")) return;
  for (let el: HTMLElement | null = node; el && el !== document.body; el = el.parentElement) {
    const cs = getComputedStyle(el);
    const z = Number.parseInt(cs.zIndex, 10);
    if (cs.position === "static" || !Number.isFinite(z) || z <= 0) continue;
    console.warn(
      `[kookie-ui] <Theme> sits inside a positioned element with z-index: ${z} ` +
        `(<${el.tagName.toLowerCase()}>). The stacking frame cannot lift portalled popups ` +
        "above it — they will paint underneath app content (§20). Remove the z-index, or " +
        "set it to 0, or move the Theme outside that element.",
    );
    return;
  }
};

type Resolved = Required<
  Pick<
    ThemeProps,
    "appearance" | "density" | "radius" | "contrast" | "pointer" | "depth" | "material" | "size"
  >
>;

/**
 * What a Theme resolves when nobody chooses (§5). EXPORTED since 2026-08-09, the day the
 * radius default moved to `full` and two docs surfaces kept rendering `medium`: the preview's
 * environment panel and /matrix each held their own copy of these values, which is the
 * two-homes drift in the one place whose job is showing what the system does. A consumer
 * that needs a concrete starting value derives it from here; nobody restates it.
 */
export const themeDefaults: Resolved = {
  appearance: "light",
  density: "default",
  radius: "full",
  contrast: "normal",
  /* THE ONE PLACE THE NUMBER 2 IS WRITTEN (2026-09-05). Every family on the 1-4 ladder resolves
     its rest through `useSize`, which ends here — so what used to be nineteen destructuring
     defaults plus one literal in the size hook is now a single value with a single reader per
     component. It moved to 2 the same day for Card, Surface and Dialog, the last three resting
     at 3: an index has to mean the same thing across families, or the number says nothing
     (Kushagra). */
  size: "2",
  pointer: "auto",
  /* `elevated` since 2026-08-17 (Kushagra: match the lab). The lab has no flat world —
     contact, drop, blast and the pool are what its material IS, so the resting default
     casts. `depth="flat"` survives as the opt-out. */
  depth: "elevated",
  material: "9",
};

/**
 * `contrastSet` is not an axis — it records whether anyone ever CHOSE the contrast axis.
 * `@media (prefers-contrast: more)` has to reach a theme that never asked for a contrast, and
 * has to leave alone one that explicitly asked for `normal`. The generated guard spells that
 * as `:not([data-contrast="normal"])`, which only works if an unconfigured Theme stamps no
 * attribute at all — so the flag decides whether the attribute is written (§7).
 */
type Ctx = Resolved & { contrastSet: boolean; rooted: boolean; accent: AccentTint | null };

const ThemeContext = React.createContext<Ctx>({
  ...themeDefaults,
  contrastSet: false,
  rooted: false,
  accent: null,
});

/**
 * The resolved theme at this point in the tree: every axis, already answered.
 *
 * It returns what the nearest `<Theme>` decided, with the defaults filled in — so `appearance`
 * is `light` or `dark` here and never `inherit`. Read it when a component has to branch on an
 * axis in JavaScript; almost nothing does, because the axes are stamped as attributes and CSS
 * resolves them without a render.
 */
export const useTheme = (): Resolved => React.use(ThemeContext);

/**
 * Is there a real `<Theme>` above this point? (§20, added 2026-08-09.)
 *
 * `useTheme()` cannot answer it: the default context is a full `Resolved` set, so an
 * un-themed tree and a tree under `<Theme appearance="light">` are indistinguishable — which
 * is exactly what made the portal wrapper a defect. A wrapper that re-stamps every axis is
 * right when a React Theme chose those axes and wrong when nobody did, because the axes are
 * then carried on the DOM (`<html data-appearance="dark">`, the standalone path the emitted
 * stylesheet promises and `card.browser.test.tsx` law-enforces) and `<html>` is an ancestor
 * of the portal's landing spot already. Measured before the fix: a dark, elevated, compact
 * document opened a white, flat, default-density menu.
 *
 * Not exported from the package: a consumer has no use for it, and the question it answers is
 * about our own portalling, not about the theme.
 */
export const useThemeRooted = (): boolean => React.use(ThemeContext).rooted;

/**
 * GLASS DOES NOT STACK ON GLASS (§10, 2026-08-15/16, Kushagra: "generally, glass on glass
 * doesn't be allowed"), enforced structurally rather than by asking a call site.
 *
 * A pane reads as glass because it defocuses what is BEHIND it. Put a second pane on top and
 * there is nothing left to defocus — the backdrop it samples has already been blurred by its
 * parent — so the child spends a full readback to blur an already-blurred image and reads as
 * a sticker. That is a fact about nesting, which is exactly the kind of thing a component
 * cannot know about itself and a consumer should never have to declare.
 *
 * So a member that paints a veil marks its subtree, and every member below it resolves solid.
 * A `<Theme>` RESETS the mark, which is what makes portals correct: `MenuContent` renders a
 * bare Theme inside its portal (§20), so a menu opened from a glass card is glass again — it
 * paints over the page, not inside the card — while a field composed inside that same card is
 * opaque, with nobody having typed anything.
 *
 * TRI-STATE since 2026-08-17 (selectivity, Kushagra: "cards have no reason to have thin
 * material, yet if I want dropdown menu to have thin material, I am forced to use it on
 * theme"). The scope now records what kind of pane is above: `"glass"` (backdrop spent —
 * members go on-glass), `"solid"` (an opaque pane — members are on calm ground and resolve
 * solid, paying nothing), or `null` (no pane — the element sits on whatever the app put
 * behind it, and expresses the theme's material if its kind warrants it).
 */
const PaneContext = React.createContext<"glass" | "solid" | null>(null);

/**
 * The resolution a member gets when a glass ancestor already spent the backdrop: the veil's
 * alpha, no backdrop-filter, no lens. It is a RESOLVED value, never an authorable one — it
 * is deliberately absent from `Material` and from `themeAxes`, because nothing may ask for
 * it and a Theme that could set it would be re-introducing glass-on-glass by the back door.
 */
export const ON_GLASS = "on-glass";
export type SurfaceMaterial = GlassStep | "solid" | typeof ON_GLASS;

/**
 * Marks a REGION where content passes behind the components in it (2026-08-17, Kushagra:
 * "a button should behave non glassy until it's over a hostile background — there is no
 * point of having a glass button unless there is something behind to refract"). Placement
 * is a fact about a PLACE, not about each control: a toolbar floating over a canvas is
 * marked once, and every button, field and select inside it expresses the theme's material;
 * the same toolbar in a sidebar is solid, pays no backdrop-filter and builds no lens.
 * Provided by `<Box backdrop>`; a component's own `backdrop` prop is the one-off escape.
 */
export const BackdropContext = React.createContext<boolean>(false);

/**
 * The material this element should stamp. SELECTIVE since 2026-08-17 (Kushagra): material is
 * priced where a backdrop exists, never everywhere the theme reaches.
 *
 *   on a GLASS pane   → `on-glass` (backdrop spent: the veil's alpha, no filter — 2026-08-16,
 *                       "a glass element acting on top of glass renders solid WITH ALPHA")
 *   on a SOLID pane   → `solid` BY DEFAULT, because the pane resets the ambient region — but
 *                       an explicit statement made inside the pane (the `backdrop` prop, a
 *                       `<Box backdrop>` opened within, the hook's own argument) resolves the
 *                       theme's material: a solid surface HOSTS glass (2026-08-19, Kushagra)
 *   no pane above     → `backdrop ? theme material : solid`. A floating pane is over content
 *                       by construction and always passes true; an in-flow component reads
 *                       its own `backdrop` prop first and the ambient BackdropContext second,
 *                       so a marked region turns a whole toolbar's controls to glass while a
 *                       bare control on calm ground resolves solid and pays nothing. This
 *                       replaced the express-by-default resolution the same day it shipped —
 *                       a glass control on a calm card had nothing to refract and still paid
 *                       a full readback per element.
 *
 * Public, because a consumer's own pane is a first-class case (Kushagra, 2026-08-16: "I want
 * consumers to be easily be able to add materials on their custom components"): the whole of
 * it is `<div className="kui-surface" data-material={useMaterial({ backdrop: true })} />`.
 */
export function useMaterial(opts?: { backdrop?: boolean }): SurfaceMaterial {
  const { material } = React.use(ThemeContext);
  const pane = React.use(PaneContext);
  const region = React.use(BackdropContext);
  const step = glassStep(material);
  if (pane === "glass") return step === "solid" ? "solid" : ON_GLASS;
  // A SOLID pane is not an arm of its own (2026-08-19, Kushagra: "the whole point of a solid
  // surface is to be able to host glass"). Glass-on-glass is physics — the backdrop is spent,
  // so the glass arm above overrides the author. Solid-hosts-nothing was only ever an
  // INFERENCE ("nothing passes behind an opaque pane"), and an explicit `backdrop` — the
  // prop, a `<Box backdrop>` region opened INSIDE the pane, or `useMaterial({backdrop:true})`
  // — is the author contradicting that inference in writing: a map or a feed composed inside
  // a card is exactly §10's case list. The inference survives as the DEFAULT because
  // GlassScope resets BackdropContext below: a region marked OUTSIDE the pane never leaks
  // through it, so an unmarked control on a solid card still resolves solid and pays nothing.
  return (opts?.backdrop ?? region) ? step : "solid";
}

/** True when this element sits straight on content in a backdrop region, with no pane between:
    the place where a control is its own small piece of glass (2026-12-05). */
export function useOnContent(): boolean {
  const m = useMaterial();
  return m !== "solid" && m !== ON_GLASS;
}

/** Marks a subtree as sitting on a pane. Every member that paints marks — a glass pane so its
    members go on-glass, a solid pane so its members know they stand on calm ground and stop
    expressing the theme's material (the selectivity rule's second half: a button on an opaque
    card never wears glass the card itself refused). */
export function GlassScope({
  material,
  children,
}: {
  material: SurfaceMaterial;
  children: React.ReactNode;
}) {
  // The pane RESETS the region (2026-08-19): its own face is the ground its members stand on,
  // so a `<Box backdrop>` marked outside it stops at its edge — on a solid pane because the
  // pane sealed that backdrop away, on a glass pane because the backdrop is spent. A member
  // that wants glass INSIDE a pane states its own placement (the prop, or a fresh region
  // opened inside), which is also what keeps a nested <Theme> honest: Theme resets the pane
  // mark for portals, and without this reset that made an in-flow nested Theme inside a glass
  // card re-open glass-on-glass through the stale outer region.
  return (
    <PaneContext.Provider value={material === "solid" ? "solid" : "glass"}>
      <BackdropContext.Provider value={false}>{children}</BackdropContext.Provider>
    </PaneContext.Provider>
  );
}

/**
 * A toolbar in glass is raised glass. It began as a panel's band (2026-11-25, Kushagra: "Needs glass", then yes to making it the
 * default; and of why a panel and not a notice, "those have a scrim behind, so its not apples
 * to apples"). Inside a glass panel a member resolves `on-glass`: the veil with no filter and no
 * lens, because the panel already spent the backdrop. That rule holds for the panel's CONTENT.
 * Its bands are the exception: Close, the tools beside it and the action row are chrome that
 * sits on the panel the way a Shell pane's band sits on the app, and content may pass behind
 * them. So a Toolbar in a glass dialog, sheet or popover clears the pane mark and marks its own
 * region, and its controls express the theme's material like any band over content.
 *
 * It was limited to a GLASS pane that is a PANEL until 2026-12-05, when it widened to every
 * glass pane (below): a toolbar on a card, on a ground or in a card inside a dialog is raised
 * glass too. Outside any glass pane nothing changes. A `ToolbarGroup` inside the band is the
 * glass capsule and scopes its own buttons back to `on-glass`, so the stack is still one glass
 * deep from the band down.
 */
export function PanelBandScope({ children }: { children: React.ReactNode }) {
  // EVERY TOOLBAR IN GLASS IS RAISED GLASS (2026-12-05, Kushagra: "Yes, when themes material
  // allows", to toolbar buttons being raised glass however deep they sit). Not only a panel's
  // bands now: a toolbar on a card on a glass ground clears the mark too. A solid theme never
  // makes a glass pane, so there nothing changes.
  const pane = React.use(PaneContext);
  if (pane !== "glass") return children;
  return (
    <PaneContext.Provider value={null}>
      <BackdropContext.Provider value={true}>{children}</BackdropContext.Provider>
    </PaneContext.Provider>
  );
}

/**
 * NO TEXT INFLATION ON iOS (§17, 2026-10-22). Safari on iPhone enlarges the text of any block it
 * judges too small once that block lays out wider than the screen, so a sideways-scrolling code
 * sample renders bigger than the prose beside it. The handheld band already sizes type for a held
 * screen; Safari's guess on top is not wanted. `100%` turns the adjustment off and changes no
 * stated size, and the property inherits, so the outermost Theme covers the app.
 *
 * INLINE, NOT IN THE STYLESHEET, and that is the whole reason this lives here. iPhone Safari reads
 * only the `-webkit-` spelling, and an app's own CSS minifier drops it whenever the app's browser
 * list has no iOS Safari in it (Next.js's default list does not): ui.kookie.design and
 * flow.kookie.design both served `html{-moz-text-size-adjust:100%;text-size-adjust:100%}`, so the
 * rule never reached an iPhone. A style attribute is not minified, so the prefix ships.
 */
const NO_INFLATION = { WebkitTextSizeAdjust: "100%", textSizeAdjust: "100%" } as const satisfies React.CSSProperties;

/**
 * Scopes the design tokens (§5). Nestable, and inherits every prop it is not given, which is
 * what makes a subtree theme cheap: a denser toolbar or an airier hero is a Theme on an element
 * that already exists, via `render`, not a new wrapper and not a per-component prop.
 *
 * It renders a real element because the tokens are scoped by attribute selectors and an
 * attribute needs a node to live on.
 *
 * Each prop maps to one data attribute, and the generated stylesheet does the rest — density
 * re-declares the control family, radius re-prices the palette, contrast shifts the bands.
 * They compose rather than race, because no two of them write the same token (§6, §12).
 */
export function Theme({ children, className, style, render, ...props }: ThemeProps) {
  // The internal context, not useTheme(): Theme needs `contrastSet`, which is bookkeeping for
  // the platform-signal guard and deliberately not part of the public shape.
  const parent = React.use(ThemeContext);

  const resolved = React.useMemo<Resolved>(
    () => ({
      appearance: props.appearance ?? parent.appearance,
      density: props.density ?? parent.density,
      radius: props.radius ?? parent.radius,
      contrast: props.contrast ?? parent.contrast,
      pointer: props.pointer ?? parent.pointer,
      depth: props.depth ?? parent.depth,
      material: props.material ?? parent.material,
      size: props.size ?? parent.size,
    }),
    // The eight fields, not `parent` itself: the parent ctx is a fresh object whenever ANY
    // ancestor axis moves, including ones this scope overrides — depending on the identity
    // would rebuild `resolved` (and so re-render every consumer below) on changes that
    // cannot reach it.
    [
      props.appearance,
      props.density,
      props.radius,
      props.contrast,
      props.pointer,
      props.depth,
      props.material,
      props.size,
      parent.appearance,
      parent.density,
      parent.radius,
      parent.contrast,
      parent.pointer,
      parent.depth,
      parent.material,
      parent.size,
    ],
  );

  const contrastSet = props.contrast !== undefined || parent.contrastSet;
  // Null until some Theme chooses, like contrast: an unconfigured app stamps no attribute and
  // keeps its build accent. Carried in context so every nested Theme, and the bare Theme a
  // portal renders, re-stamps it, since each Theme's appearance block re-declares the accent.
  const accent = props.accent ?? parent.accent;

  const ctx = React.useMemo<Ctx>(
    () => ({ ...resolved, contrastSet, rooted: true, accent }),
    [resolved, contrastSet, accent],
  );

  // `inherit` means "whatever the nearest ancestor resolved to", so it emits no attribute of
  // its own and lets the outer scope keep applying.
  // Every resolved axis is stamped on ONE element, always — the generated cells select on
  // attribute combinations, and a custom property reference resolves where it is declared,
  // so the pair (or triple) has to co-locate for the combined selector to exist (§6, §16).
  const attrs: Record<string, string> = {
    ...(resolved.appearance !== "inherit" ? { "data-appearance": resolved.appearance } : {}),
    "data-density": resolved.density,
    "data-radius": resolved.radius,
    ...(contrastSet ? { "data-contrast": resolved.contrast } : {}),
    "data-pointer": resolved.pointer,
    "data-depth": resolved.depth,
    ...(accent ? { "data-accent": accent } : {}),
  };

  // kui-theme makes the element a query container (§2): responsive props measure the nearest
  // ancestor Box OR Theme, so a tiered Box directly under a Theme has a slot to read.
  const themeClass = className ? `kui-theme ${className}` : "kui-theme";
  const merged = {
    ...attrs,
    className: themeClass,
    style: parent.rooted ? style : { ...NO_INFLATION, ...style },
    ref: warnOnBodyMount,
  };

  // The pane mark resets here, deliberately: a Theme is a new world, and the portal wrapper
  // IS a bare Theme (§20), which is what lets a menu opened from inside a glass card be glass
  // again while a field composed inside that card stays opaque.
  return (
    <ThemeContext.Provider value={ctx}>
      <PaneContext.Provider value={null}>
        {/* A Theme is a fresh plane (2026-08-21). The card mark is cleared for the same
            reason the pane mark is: a portalled panel renders its own bare Theme, so a Card
            inside a menu or a dialog opened FROM a card is an ordinary card rather than a
            nested one. Context only, so this adds no DOM. */}
        <CardScopeReset>
          {/* And the lent tone (system/tone-scope.ts): a dialog opened from a notice's action is
              a new plane, not part of the strip, so its buttons rest on their own default. */}
          <ToneScopeContext value={null}>
            {render ? composeRender(render, merged, children) : <div {...merged}>{children}</div>}
          </ToneScopeContext>
        </CardScopeReset>
      </PaneContext.Provider>
    </ThemeContext.Provider>
  );
}
