/**
 * Emits tokens.css from config.ts. The multiplier wiring below IS DECISIONS.md §12's
 * table expressed as code — scale is global zoom, density is control-only, radius-factor
 * is radius-only. Semantic tokens reference palette tokens; they never restate a number
 * (§6: consistency comes from shared reference, not numeric coincidence).
 *
 * Run: node --experimental-strip-types src/tokens/generate.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { generateLayoutCss } from "../system/layout-css.ts";
import { decl, indent } from "./emit.ts";
import { accentTints, tones, undilutedTones, type ToneName } from "./color-config.ts";
import { colorDeclarations, contrastHighDeclarations } from "./color.ts";
import {
  borderWidth,
  coarse,
  controlGap,
  cursor,
  defaultRadiusLevel,
  density,
  dress,
  typeBands,
  focusRing,
  fontFamily,
  avatarBadge,
  avatarBadgeOut,
  avatarOverlap,
  avatarScale,
  avatarSizes,
  badgeLift,
  badgeBox,
  breadcrumbGlyph,
  badgeText,
  chipScale,
  kbdScale,
  monoScale,
  fontSize,
  fontWeight,
  handheldMedia,
  narrowMedia,
  iconSize,
  layoutSpace,
  letterSpacing,
  titleSpace,
  lineHeight,
  markRadius,
  radiusAtom,
  markSteps,
  material,
  radiusLevels,
  radiusOverlay,
  radiusSurface,
  controlChrome,
  controlChromeActive,
  controlLight,
  disabledDim,
  glassRungs,
  dividerMix,
  disabledSteps,
  scrollbar,
  gripCast,
  kbdRelief,
  glassTransmitRows,
  glassInk,
  floatingDark,
  floatingLight,
  floatingTrim,
  GLASS_STEPS,
  type GlassStep,
  shellWidth,
  shellGap,
  floatingChrome,
  floatingMinWidth,
  panelPadding,
  tooltipPadding,
  tooltipMaxWidth,
  overlayWidth,
  columnWidth,
  alertWidth,
  dialogInset,
  scrim,
  shadow,
  sliderTrack,
  progressTrack,
  space,
  segmentInset,
  switchInset,
  switchW,
  tabInset,
  tabRule,
  toolbarGroupInset,
  surfaceChrome,
  surfaceColor,
  groundColor,
  pageColor,
  surfacePadding,
  inputFontFloor,
  targetMin,
  touchTargetMin,
  type DensityLevel,
  type DensitySet,
  type RadiusLevel,
} from "./config.ts";

const HEADER = `/* GENERATED FILE — do not edit.
   Source: src/tokens/generate.ts from src/tokens/config.ts.
   Hand edits are overwritten by the next build and fail the drift test. */`;

const zoom = (px: number) => `calc(${px}px * var(--scale))`;

export function generateTokens(): string {
  const lines: string[] = [];
  const put = (name: string, value: string) => lines.push(decl(name, value));

  lines.push(HEADER, ":root {");

  lines.push("  /* factor (§5, §12). --scale is reserved, not public: no Theme prop yet. */");
  put("scale", "1");

  lines.push("", "  /* the touch floor (§16) — raw px on purpose: a physical floor, not a zoomable length */");
  put("touch-target-min", `${touchTargetMin}px`);
  lines.push("  /* and the LOCKED floor (§16, tier 1) — WCAG 2.2 SC 2.5.8 AA. Read by the one family");
  lines.push("     that leaves the height ladder: a floating row stands the skeleton's min-height down. */");
  put("target-min", `${targetMin}px`);
  lines.push("  /* and the zoom floor (§4), which is zero here: a fine pointer never zooms on focus.");
  lines.push("     The coarse world re-declares it — see pointerWorld(). */");
  put("input-font-floor", "0px");

  lines.push("", "  /* space palette (§3) — layout currency; density never touches it */");
  space.forEach((px, i) => put(`space-${i + 1}`, zoom(px)));

  lines.push("", `  /* radius palette (§6) at the ${defaultRadiusLevel} level */`);
  lines.push(...radiusPalette(defaultRadiusLevel));

  lines.push("", "  /* type (§15) — scale and the type bands (§17) reach it, never density */");
  fontSize.forEach((px, i) => put(`font-size-${i + 1}`, zoom(px)));
  lineHeight.forEach((px, i) => put(`line-height-${i + 1}`, zoom(px)));
  letterSpacing.forEach((em, i) => put(`letter-spacing-${i + 1}`, `${em}em`));
  // The room above a title (config: titleSpace). A pick from the spacing palette, emitted as
  // the palette's own designed value rather than as a reference to it, the way a font size is:
  // it is a TYPE value, so scale and the type bands reach it and density does not, and a band
  // that re-prices a step never has to name a spacing token to do it.
  for (const [step, pick] of Object.entries(titleSpace)) put(`title-space-${step}`, zoom(space[pick! - 1]!));
  for (const [name, weight] of Object.entries(fontWeight)) put(`font-weight-${name}`, String(weight));
  put("font-body", fontFamily.body);
  put("font-heading", fontFamily.heading);
  put("font-mono", fontFamily.mono);
  put("mono-scale", String(monoScale));
  put("kbd-scale", String(kbdScale));
  put("chip-scale", String(chipScale));
  put("avatar-scale", String(avatarScale));
  put("avatar-overlap", String(avatarOverlap));
  avatarSizes.forEach((px, i) => put(`avatar-size-${i + 5}`, `calc(${px}px * var(--scale))`));
  put("badge-box", String(badgeBox));
  put("badge-text", String(badgeText));
  put("badge-lift", String(badgeLift));
  put("avatar-badge", String(avatarBadge));
  put("avatar-badge-out", String(avatarBadgeOut));
  put("breadcrumb-glyph", String(breadcrumbGlyph));

  lines.push(
    "",
    "  /* the icon box (§4) — size-indexed and POINTER-indexed (2026-08-10), never density-indexed:",
    "     a glyph is read at the distance the screen is held, and a compact control is the same",
    "     control with less air around it. The pointer worlds re-declare it below; :root carries",
    "     the fine ladder, which is also the un-themed default. */",
  );
  lines.push(...iconFamily("fine"));

  lines.push(
    "",
    "  /* the mark family (§4) — the painted box of a control that IS its own mark: checkbox,",
    "     radio, switch track, slider thumb. ONE ladder, and it is the line box: a mark occupies",
    "     exactly one line of the label it sits beside. Emitted as the resolved length rather",
    "     than var(--line-height-N) so a band re-pricing type cannot leave a mark behind — the",
    "     pointer worlds re-declare it below, which is where the coarse rise comes from. */",
  );
  lines.push(...markFamily(markSteps));

  lines.push(
    "",
    "  /* and the mark's own corner (§6) — its own picks into the palette, because riding",
    "     --radius-control-N made it hold a fraction of a box a mark does not have (0.250 ->",
    "     0.385 across the index, and 0.462 at comfortable size 4, a circle in all but name).",
    "     Density never touches it: the box it rounds does not move either. */",
  );
  lines.push(...markRadiusFamily(defaultRadiusLevel));
  lines.push(
    "",
    "  /* The atom corner (§6, §15): EM, one value per radius level — the atoms' box is a",
    "     property of their glyphs, so a palette pick would hold a fraction of a box they do",
    "     not have (the mark family's lesson, reached by inheritance). Resolves at USE, so",
    "     each atom prices the corner against its own font. Density never touches it. */",
  );
  lines.push(...atomRadiusFamily(defaultRadiusLevel));

  lines.push(
    "",
    "  /* the slider's track thickness (§4, §11) — raw designed px per size, ~0.25 of the fine",
    "     mark (the palette has nothing between 4 and 8, the mark's own wall one part over).",
    "     Density- and pointer-invariant: the coarse target is the CONTROL's height, and iOS",
    "     holds its track at 4pt against a 28pt thumb for the same reason. Emitted once at",
    "     :root — no scope below re-prices it, so there is nothing to re-declare. */",
  );
  sliderTrack.forEach((px, i) => lines.push(decl(`slider-track-${i + 1}`, zoom(px))));

  lines.push(
    "",
    "  /* and the progress bar's thickness (§11) — ONE value, no index: the ladder above holds",
    "     a fraction of the MARK, and a bar has no mark, so riding it would round a box the",
    "     component does not have (§6's checkbox-corner sentence, one family over). Separator's",
    "     shape instead: one designed thickness, extent from the container. Emitted at :root",
    "     alone — nothing below re-prices a value no axis reaches. */",
  );
  put("progress-track", zoom(progressTrack));

  lines.push(
    "",
    "  /* the switch's inline width (§4, §6, 2026-08-08) — ONE ladder indexed by the track's",
    "     mark step (the track is mark(n + 1)), priced per pointer world through the SAME band",
    "     picks that price the marks: a coarse switch widens one entry for the same reason it",
    "     rises one step, nothing designed twice. The pointer worlds re-declare it below. */",
  );
  lines.push(...switchFamily(markSteps));

  lines.push(
    "",
    "  /* and its thumb's inset (§4) — one designed value, all sizes, both worlds: the thumb",
    "     is the track minus this, so the diameter derives and the gap never does. */",
  );
  put("switch-inset", zoom(switchInset));

  lines.push(
    "",
    "  /* the segmented control's channel inset (§26) — the switch's sentence one control over:",
    "     the SEGMENT is the track minus this, so the box derives and the gap never does. Its own",
    "     entry rather than a share of --switch-inset: the second member of a family self-keys and",
    "     the third promotes, and a shared inset would owe a family name. */",
  );
  put("segment-inset", zoom(segmentInset));

  lines.push(
    "",
    "  /* and the toolbar group's well (§45) — the same subtraction a third time, for plain",
    "     buttons rather than a grip: the hosted button is the group minus this on every side.",
    "     Its own entry for --tab-inset's reason: three facts that agree on a number are not one",
    "     fact. */",
  );
  put("toolbar-group-inset", zoom(toolbarGroupInset));

  lines.push(
    "",
    "  /* and the tab rule's thickness (§26) — ONE value, no index, for Progress's reason: the",
    "     thickness that reads as a rule is a perception floor, not a fraction of the tab above",
    "     it. Emitted at :root alone; no axis re-prices it. */",
  );
  put("tab-rule", zoom(tabRule));
  put("tab-inset", zoom(tabInset));

  lines.push(
    "",
    "  /* chrome widths (§8, §13). These were raw px literals in the hand-authored layers until",
    "     2026-08-03 — the only geometry in a control that did not answer --scale, so a bordered",
    "     button at scale 2 kept a 1px hairline while every other length doubled. */",
  );
  put("border-width", zoom(borderWidth));
  put("focus-ring-width", zoom(focusRing.width));
  put("focus-ring-offset", zoom(focusRing.offset));

  lines.push(
    "",
    "  /* colour arithmetic (§7, §10) — the rungs on glass and the dividers across a fill. Mode-",
    "     invariant, so emitted at :root alone; a stylesheet never types a colour number. */",
  );
  put("glass-loud-l", `${glassRungs.loudPane.lightness}`);
  put("glass-loud-c", `${glassRungs.loudPane.chroma}`);
  put("glass-loud-alpha", `${glassRungs.loudPane.alpha}`);
  put("on-glass-loud-c", `${glassRungs.loudOnGlass.chroma}`);
  put("on-glass-loud-alpha", `${glassRungs.loudOnGlass.alpha.rest}`);
  put("on-glass-loud-alpha-hover", `${glassRungs.loudOnGlass.alpha.hover}`);
  put("on-glass-loud-alpha-active", `${glassRungs.loudOnGlass.alpha.active}`);
  put("on-glass-medium-mix", `${glassRungs.mediumOnGlass.rest}%`);
  put("on-glass-medium-mix-hover", `${glassRungs.mediumOnGlass.hover}%`);
  put("on-glass-medium-mix-active", `${glassRungs.mediumOnGlass.active}%`);
  put("split-divider-mix", `${dividerMix.splitButton}%`);
  put("loud-seam-mix", `${dividerMix.loudSeam}%`);

  lines.push("", "  /* §8 — pointer feedback; `button` is the contested one, so it is overridable */");
  put("cursor-button", cursor.button);
  put("cursor-loading", cursor.loading);
  put("cursor-disabled", cursor.disabled);
  put("cursor-text", cursor.text);

  lines.push("", "  /* semantic: surface radii by size index, overlay flat (§6, §10) */");
  lines.push(...surfaceRadiusFamily());

  lines.push("", "  /* semantic: control family at the default density (§4, §6, §12); the gap is");
  lines.push("     the label cluster's — size-indexed, never density's (§4) */");
  lines.push(...controlFamily(density.default));
  lines.push(...defaultLevelAnswer(density.default));
  lines.push(...controlGapFamily("fine"));

  lines.push("", "  /* layout space (§3, §12) at the default density — the 1:1 identity map. Every distance");
  lines.push("     BETWEEN things (gap, Box p/m, surface padding) reads this layer, never the palette;");
  lines.push("     control innards keep the raw palette because their density answer is the designed set. */");
  lines.push(...layoutSpaceFamily("default"));

  lines.push("", "  /* surface padding (§10) — picks into layout space, so density reaches cards through one lever */");
  lines.push(...surfacePaddingFamily());

  lines.push("", "  /* the menu popup (§22) — padding is a layout-space pick (re-declared per density scope,");
  lines.push("     the surface-padding trap), the width floor rides --scale alone so it lives here only. */");
  lines.push(...floatingPanelFamily());
  lines.push(decl("floating-min-w", zoom(floatingMinWidth)));
  lines.push(decl("tooltip-max-w", zoom(tooltipMaxWidth)));

  lines.push("", "  /* the overlay pane (§24) — a MAXIMUM width per size index, published to the pane by");
  lines.push("     the surface layer's overlay join, and the gutter a dialog keeps from the window");
  lines.push("     edge. The widths ride --scale and answer neither density nor pointer: how wide a");
  lines.push("     modal should be is a question about reading measure, not about air. */");
  lines.push(...overlayWidth.map((px, i) => decl(`overlay-w-${i + 1}`, zoom(px))));
  lines.push(...columnWidth.map((px, i) => decl(`column-w-${i + 1}`, zoom(px))));
  lines.push("  /* and the ALERT's width (§25) — FIXED, not a maximum: closed content, closed box */");
  lines.push(...alertWidth.map((px, i) => decl(`alert-w-${i + 1}`, zoom(px))));
  lines.push(...dialogFamily());

  lines.push("", "  /* the SHELL's pane defaults (§26) — raw px through --scale (the overlayWidth genus).");
  lines.push("     A pane's width prop overrides by writing the same custom property the stylesheet");
  lines.push("     reads, which is the whole future resize architecture. Density- and pointer-");
  lines.push("     invariant: a pane is a room, not a control. The gap is the shell family's one");
  lines.push("     layout-space pick — see shellFamily(). */");
  lines.push(decl("shell-sidebar-w", zoom(shellWidth.sidebar)));
  lines.push(decl("shell-inspector-w", zoom(shellWidth.inspector)));
  lines.push(decl("shell-bottom-h", zoom(shellWidth.bottom)));
  lines.push(...shellFamily());

  lines.push("}", "");

  // THE LIGHT PALETTE HAS TWO WAYS OF BEING REACHED AND ONE BODY (grouped 2026-08-26, audit).
  //
  // `:root` is the UN-THEMED document: <html> carrying no stamp at all must still render a
  // complete light system (the standalone path the emitted stylesheet promises — Theme's
  // default appearance is `light`, but a portal, a `<body>` child, or an app that stamps
  // nothing lives outside every Theme element). `[data-appearance="light"]` is the STATED
  // light: the pre-paint script's <html data-appearance="light">, and — the case :root can
  // never serve, because :root only ever matches <html> and Theme renders a div — a light
  // Theme nested inside a dark region, which would otherwise INHERIT the dark custom
  // properties. An escape that does nothing is not an escape (§5, §16).
  //
  // Two reasons, one set of values, so it is ONE rule with two selectors — the spelling the
  // contrast-high emitter below has always used for exactly this pair (`bases`). It shipped
  // as two full copies until the 2026-08-26 audit: 556 byte-identical declarations, 22,669
  // raw bytes, which Lightning cannot merge because `:root` also carries the axis-invariant
  // layer and its merge is gated on the bodies being equal (inside the P3 @supports block,
  // where the bodies DO match, it merges this very pair on its own).
  //
  // The axis-invariant layer above stays `:root`-ONLY and must never join this list. A
  // density or pointer scope re-declares members of that set (the control family, layout
  // space) nearer to the element, so re-stating them on any [data-appearance] element would
  // clobber an ancestor's density answer by proximity: <Theme density="compact"><Theme
  // appearance="light"> would silently return the inner subtree to the default cells. That
  // is why the fix SPLITS :root instead of widening it, and it is the whole reason the
  // duplication looked load-bearing.
  //
  // Cascade-neutral by construction: both selectors are (0,1,0), the two rules are adjacent
  // so the dark block still follows and still wins its tie on <html data-appearance="dark">,
  // and the names in this body and the names left in :root are disjoint sets (law-pinned).
  lines.push(
    `:root, [data-appearance="light"] {`,
    "  /* colour, generated (§7) — light mode */",
    ...colorDeclarations("light"),
    ...surfaceWorld("light"),
    ...dressWorld("light"),
    ...surfaceEdge(),
    "}",
    "",
  );

  // The surface declarations repeat inside the dark scope because a var() resolves where it
  // is declared: --color-text baked at :root would carry the LIGHT neutral-12 into a dark
  // subtree (the same lesson --focus-ring taught in §8).
  lines.push(
    `[data-appearance="dark"] {`,
    ...colorDeclarations("dark"),
    ...surfaceWorld("dark"),
    ...dressWorld("dark"),
    ...surfaceEdge(),
    "}",
    "",
  );

  // P3 rides on top of the sRGB values rather than replacing them, so a narrow-gamut display
  // keeps a complete system. It is worth the bytes where sRGB constrains a hue most: sky,
  // cyan and blue gain 21-31% chroma, while indigo and violet gain 3-5% (§7).
  lines.push(
    "@supports (color: color(display-p3 0 0 0)) {",
    "  :root {",
    ...indent(colorDeclarations("light", "p3")),
    "  }",
    `  [data-appearance="light"] {`,
    ...indent(colorDeclarations("light", "p3")),
    "  }",
    `  [data-appearance="dark"] {`,
    ...indent(colorDeclarations("dark", "p3")),
    "  }",
    "}",
    "",
  );

  // contrast="high" is an accessibility setting (§7): it shifts values, it never remaps which
  // step a role reads. Emitted for the explicit prop and for the platform signal, so a user
  // who asked their OS for more contrast gets it without anyone wiring the prop up.
  for (const gamut of ["srgb", "p3"] as const) {
    const wrap = (body: string[]) =>
      gamut === "p3"
        ? ["@supports (color: color(display-p3 0 0 0)) {", ...indent(body), "}"]
        : body;
    for (const mode of ["light", "dark"] as const) {
      // Light needs BOTH bases. :root carries the un-themed document, but Theme renders a div,
      // so a :root-only block means the prop matches nothing at all in the default appearance
      // — the axis was inert in light until 2026-08-03. The dark base already worked only
      // because Theme co-locates data-appearance and data-contrast on one element (§5, §7).
      const bases = mode === "light" ? [":root", `[data-appearance="light"]`] : [`[data-appearance="dark"]`];
      const decls = [...contrastHighDeclarations(mode, gamut)];
      // (The element-scoped `scopedHigh` arm mechanism lived here 2026-08-19 → 2026-08-26,
      // carrying the glass edge trade; the trade died with its premise and the mechanism
      // went with its last consumer — a mechanism with no consumer is entropy.)
      // High contrast leans on the glass, it does not unmake it (§7, §10, 2026-08-05):
      // each thickness takes its own designed alphaHigh triple — MORE opaque, never fully,
      // so the ladder keeps three distinct thicknesses. Emptying edge and rim sends the
      // border back to the tone system — the glass blocks consume the edge with a
      // var(--tone-border) fallback that resolves AT THE ELEMENT, which is what a scope-level
      // override here could never do. srgb pass only: none of this varies by gamut.
      if (gamut === "srgb") {
        for (const t of GLASS_STEPS) {
          decls.push(
            ...materialAlpha(t, material[mode][t].alphaHigh),
            // THE RIM STAYS (2026-08-20, Kushagra: high contrast made glass look "cheap and
            // incorrect… it's not taste"). It used to be emptied here, and the reason was
            // written beside it: "or high contrast would resurrect the glint it just
            // removed" — the glint being the LIFTED rim variant, which was deleted
            // 2026-08-17 when the ring took the edge. So the stand-down outlived its
            // mechanism and went on deleting a thing nobody was defending against.
            //
            // On its own terms it was also backwards. The rim is a gradient painted INSIDE
            // the pane (grain, bloom, sheen — `--kui-sf-light`, a background-image); it
            // cannot lower the contrast of anything, and removing it only deletes the cue
            // that the pane is a physical thing catching light. An accessibility setting
            // that removes information is wrong in its own terms, not merely to taste.
            //
            // AND SINCE 2026-08-26 NOTHING ELSE TRADES (Kushagra: "None of normal contrast
            // appearance reduces contrast. We increased veil, why should there any other
            // difference"). The edge trade — ring-opacity zeroed, the control hairline
            // stood down, a pigment border handed to every pane — is DELETED whole. Its
            // premise ("the ring is white… 1.000:1 on every side", audit 2026-08-18) died
            // on 2026-08-24 when the ring model was corrected: light keeps its catch and
            // takes pigment through the shade arc and flanks, and a mounted law holds the
            // ring VISIBLE against the page in both modes. A boundary the setting can
            // trust already paints at rest; replacing light with a flat hairline was
            // deleting information, the rim's own 2026-08-20 sentence one part over.
            // High contrast's one glass lever is the VEIL.
            //
            // THE CONTROL-SCALE VEIL TAKES THE SAME FLOOR (2026-08-26, Kushagra from the
            // preview's hostile bed: "glass is also broken in HC in controls"). alphaHigh
            // raised every SURFACE pane and never named the control cell, so a glass
            // button under contrast="high" kept its normal 30-66% veil — the baseline the
            // setting promises never reached the smallest panes. The value DERIVES: the
            // control's designed offset from the surface's resting alpha, carried onto the
            // surface's own floor — a derivation, never a second judged number
            // (glyphStroke's rule), so re-judging either designed row moves this with it.
            decl(
              `material-${t}-control-alpha`,
              `${Math.min(98, material[mode][t].alphaHigh[0] + (material[mode][t].control.alpha - material[mode][t].alpha[0]))}%`,
            ),
            // And the REGION cell, by the same derivation, capped where the offset would
            // carry it past opaque (2026-09-18).
            decl(
              `material-${t}-region-alpha`,
              `${Math.min(98, material[mode][t].alphaHigh[0] + (material[mode][t].region.alpha - material[mode][t].alpha[0]))}%`,
            ),
          );
        }
        // The resting edges yield for the same reason the material's does, and by the same
        // mechanism (§19's survivor). A dress edge is deliberately soft, and the surface's
        // resting edge is deliberately ABSENT (light is the edge, lab port 2026-08-17) — a
        // user who asks for high contrast is asking for the tone system's boundary, not the
        // app's taste. `initial` stands each role down and the consumption site's fallback
        // (var(--tone-border), var(--mark-edge)) resolves AT THE ELEMENT, where the tone
        // lives and where contrastHighDeclarations has already strengthened both; a
        // scope-level colour here could never do that. Proximity is safe without scoped
        // arms since the look axis died (surfaceLook 2026-08-20, controlLook 2026-08-19):
        // these roles live only in the appearance scopes, and any Theme that re-declares
        // them also co-locates data-contrast, so this compound wins on specificity at that
        // same element. (The look blocks used to land on the Theme element ITSELF and beat
        // this block by inheritance — the 2026-08-17 proximity trap; no look blocks, no trap.)
        decls.push(
          decl("surface-edge", "initial"),
          decl("dress-field-edge", "initial"),
          decl("dress-mark-edge", "initial"),
        );
        // No ring stand-down and no pigment substitute here — deleted 2026-08-26, see the
        // veil comment above. The specular ring, the glint band and the control hairline
        // all paint under high contrast exactly as they do in standard: they are light
        // INSIDE the pane and cannot lower any boundary's contrast, and since 2026-08-24
        // the ring itself carries the pigment arcs that make it a boundary.
        // Floating panes take the same defence as in-flow glass under HC, in BOTH modes (see
        // the --material-*-alpha-floating emission).
        for (const t of GLASS_STEPS) {
          decls.push(decl(`material-${t}-alpha-floating`, `${material[mode][t].alphaHigh[0]}%`));
        }
        // The scrim leans the way the glass does (§24): more pigment, and the defocus goes.
        // A blurred backdrop is a legibility AID for the app behind it and a legibility COST
        // for the boundary between the two — a user who asked for high contrast is asking for
        // that boundary, so the dim carries the whole job. `initial` on the filter is the
        // material edge's own spelling: guaranteed-invalid, so the consuming var()'s fallback
        // resolves at the element and the backdrop simply stops filtering.
        decls.push(decl("scrim-fill", scrim[mode].fillHigh), decl("scrim-filter", "initial"));
      }
      // AND a nested appearance scope, which is the case this block was blind to until
      // 2026-08-20 (found by eye: a dark card looked identical at both contrasts, while the
      // glass beside it changed — glass answers through an element-scoped arm below).
      //
      // Every name here is one `colorDeclarations` also writes, and those live in the
      // APPEARANCE scopes. So any `<Theme appearance>` between the element carrying
      // data-contrast and the component re-declares the whole standard palette NEARER to it,
      // and a custom property resolves by proximity — the high-contrast values never arrive.
      // Measured: --control-edge, --field-edge, --neutral-6 and --color-track all equal their
      // standard values inside `<html data-contrast="high"><Theme appearance="dark">`, which
      // is the shape the pre-paint script and every dark section produce.
      //
      // The ancestor half is deliberately NOT mode-keyed: a light Theme can nest inside a dark
      // document, so what matters is only that SOME ancestor asked for high contrast. The
      // descendant carries its own opt-out guard, so a nested `contrast="normal"` still escapes.
      //
      // The platform-signal arm below needs none of this: its base is already
      // `[data-appearance="mode"]:not(...)`, which matches a nested scope on its own. So
      // `prefers-contrast: more` has always worked here and the explicit prop never did,
      // which is why this survived every audit.
      const high = [
        ...bases.map((b) => `${b}[data-contrast="high"]`),
        `[data-contrast="high"] [data-appearance="${mode}"]:not([data-contrast="normal"])`,
      ].join(", ");
      // The platform signal reaches anything that has not explicitly opted out. Theme stamps
      // data-contrast ONLY when the axis was actually chosen, so an unconfigured Theme node
      // carries no attribute and this guard still matches it (§7).
      const auto = bases.map((b) => `${b}:not([data-contrast="normal"])`).join(", ");
      // The scoped arms repeat the same two guards one level down: `[contrast] [data-material]`
      // for the explicit prop, and the platform signal's own `:not([data-contrast="normal"])`
      // base. BOTH forms are needed and neither replaces the other — the block above still
      // covers the co-located case, where these descendant selectors do not match the element
      // itself.
      lines.push(
        ...wrap([
          `${high} {`,
          ...decls,
          "}",
          `@media (prefers-contrast: more) {`,
          `  ${auto} {`,
          ...indent(decls),
          "  }",
          "}",
        ]),
        "",
      );
    }
  }

  // Density is a designed set, not a multiplier: each level re-declares the control family
  // and, since 2026-08-04, re-picks the layout-space layer (§12). Surface padding references
  // layout space, so it must be re-declared IN THE SAME SCOPE — the substitution-at-
  // declaration lesson (§6): a var() bakes where it is declared, and a --surface-p-N left in
  // :root would carry the default rhythm into a compact subtree. No pointer cells for either:
  // nothing here varies by pointer (§16 — gutters must not inflate on the smaller screen),
  // and the single-attribute block still matches under any [data-pointer] scope.
  //
  // `default` is emitted too, and it is not redundant with :root: Theme stamps data-density
  // on every Theme node, and a nested default Theme inside a compact region otherwise
  // INHERITS the compact custom properties — the same "an escape that does nothing is not an
  // escape" bug the pointer fine world fixed (§16). Emitted before the pointer worlds, so a
  // coarse device's later [data-pointer] blocks still win the same-specificity tie.
  for (const level of Object.keys(density) as DensityLevel[]) {
    lines.push(
      `[data-density="${level}"] {`,
      ...controlFamily(density[level]),
      ...layoutSpaceFamily(level),
      ...surfacePaddingFamily(),
      ...floatingPanelFamily(),
      ...dialogFamily(),
      ...shellFamily(),
      "}",
      "",
    );
  }

  // Radius levels re-price the palette. The default level is emitted too — Theme stamps
  // data-radius on every node, so a nested medium Theme inside a small-radius region would
  // otherwise inherit the small palette (the density default-escape bug, one axis over).
  // Each block also re-declares the surface radius semantics IN ITS OWN SCOPE: they are not
  // density-indexed, so no cell carries them, and a :root-only declaration would stay baked
  // to the default palette inside any [data-radius] subtree (substitution-at-declaration, §6).
  for (const level of Object.keys(radiusLevels) as RadiusLevel[]) {
    lines.push(
      `[data-radius="${level}"] {`,
      ...radiusPalette(level),
      ...surfaceRadiusFamily(),
      ...markRadiusFamily(level),
      ...atomRadiusFamily(level),
      "}",
      "",
    );
  }

  // ...but the semantic control radii have to be re-declared alongside them, and this is the
  // part that reading the CSS will not tell you: a custom property that references another is
  // substituted WHERE IT IS DECLARED, not where it is used. `--radius-control-2: var(--radius-2)`
  // sitting in `:root` is therefore already baked to the default palette by the time any
  // `[data-radius]` block further down the tree changes `--radius-2`. The earlier claim that
  // the two axes composed because neither wrote the other's token was wrong, and only a browser
  // could say so.
  //
  // Emitting every (radius x density) cell fixes it exactly: the pair is co-located because
  // Theme always writes both attributes on one element, and the combined selector outranks
  // either alone. The single-attribute blocks stay for raw-attribute use.
  // `full` also carries the PILL PADDING as raw designed numbers (§4, §6, decided 2026-08-05):
  // a pill's corner curve swings inward at the text's cap line, so a bare edge pads wider —
  // and unlike the control radii there is no palette indirection to carry the level, so the
  // full cells must state the values themselves, per density and (below) per pointer world.
  for (const level of Object.keys(radiusLevels) as RadiusLevel[]) {
    for (const d of Object.keys(density) as DensityLevel[]) {
      lines.push(
        `[data-radius="${level}"][data-density="${d}"] {`,
        ...controlRadiusFamily(density[d], level),
        ...pillAnswer(density[d], level),
        "}",
        "",
      );
    }
    lines.push(
      `[data-radius="${level}"] {`,
      ...controlRadiusFamily(density.default, level),
      ...pillAnswer(density.default, level),
      "}",
      "",
    );
  }

  // The tone indirection (§7's role layer, §9's axes). A component never names a tone: it
  // writes `data-tone` and reads `--tone-*`, so one recipe serves every tone and the CSS cost
  // is O(tones + rungs) instead of O(tones x rungs x components) — §2's additivity claim, at
  // the one place it is actually decided.
  //
  // Safe against the substitution-at-declaration rule (§6) because the direction is right:
  // `data-tone` sits on the control, `data-appearance` on a Theme ABOVE it, so `var(--accent-9)`
  // resolves here against whichever mode is already in scope.
  for (const tone of Object.keys(tones) as ToneName[]) {
    lines.push(`[data-tone="${tone}"] {`, ...toneRoles(tone), "}", "");
  }

  // TINT OVER BASE (2026-12-01). Every surface names the colour it paints as its BED, and
  // everything it holds re-derives the soft roles as that bed plus the family's tint (color.ts
  // solves the shares). Re-declared on a surface's CHILDREN, never on the surface itself: a
  // tinted surface's own fill reads these roles, so reading them against its own bed would be a
  // cycle. A nested surface reads its parent's bed by DEPTH — each depth publishes its bed under
  // its own name, so a surface never reads and writes one name. Four deep is page, ground, card,
  // notice; deeper surfaces reuse the fourth. Every Theme restarts at the page, because a nested
  // Theme may flip the appearance, and the shares are that appearance's own.
  {
    const S = ".kui-surface";
    const glass = ':where([data-material^="g"], [data-material="on-glass"])';
    const DEPTH = 4;
    const exact = (d: number) =>
      d === 0
        ? ":root, .kui-theme"
        : `${`${S} `.repeat(d - 1)}${S}:not(${`${S} `.repeat(d)}*)`;
    const roles = (bed: string) => {
      const mix = (_ink: string, share: string) => `color-mix(in srgb, var(${share}-ink) var(${share}), ${bed})`;
      const out: string[] = [];
      for (const tone of Object.keys(tones) as ToneName[]) {
        const ink = `var(--${tone}-${tone === "neutral" ? 12 : 9})`;
        out.push(
          `  --${tone}-soft-solid: ${mix(ink, `--${tone}-tint-soft-solid`)};`,
          `  --${tone}-a3-solid: ${mix(ink, `--${tone}-tint-a3`)};`,
          `  --${tone}-raised: ${mix(ink, `--${tone}-tint-raised`)};`,
          `  --${tone}-raised-hover: ${mix(ink, `--${tone}-tint-raised-hover`)};`,
          `  --${tone}-raised-active: ${mix(ink, `--${tone}-tint-raised-active`)};`,
          `  --${tone}-border: ${mix(ink, `--${tone}-tint-border`)};`,
        );
      }
      const n = "var(--neutral-12)";
      for (const [names, share] of [
        [["neutral-soft", "neutral-soft-solid"], "--tint-soft"],
        [["neutral-soft-hover", "neutral-soft-hover-solid"], "--tint-soft-hover"],
        [["neutral-soft-active", "neutral-soft-active-solid"], "--tint-soft-active"],
        [["dress-field-fill", "dress-field-fill-solid"], "--tint-field"],
        [["dress-field-fill-hover", "dress-field-fill-hover-solid"], "--tint-field-hover"],
        [["dress-field-fill-active", "dress-field-fill-active-solid"], "--tint-field-active"],
        [["dress-mark-fill", "dress-mark-fill-solid"], "--tint-mark"],
        [["dress-mark-fill-hover", "dress-mark-fill-hover-solid"], "--tint-mark-hover"],
        [["dress-mark-fill-active", "dress-mark-fill-active-solid"], "--tint-mark-active"],
        [["color-track"], "--tint-track"],
        [["color-border"], "--tint-line"],
      ] as const) {
        for (const name of names) out.push(`  --${name}: ${mix(n, share)};`);
      }
      return out;
    };
    lines.push(`${exact(0)} {`, "  --kui-bed-0: var(--color-page);", "  --kui-bed-self: var(--kui-bed-0);", "}", "");
    for (let d = 1; d <= DEPTH; d++) {
      // A solid surface names its own colour (--kui-bed-self, surfaces.css: its fill with its
      // even glow over it); glass names its parent's.
      lines.push(
        `${exact(d)} {`,
        `  --kui-bed-${d}: var(--kui-bed-self);`,
        "}",
        `${exact(d)}${glass} {`,
        `  --kui-bed-${d}: var(--kui-bed-${d - 1});`,
        `  --kui-bed-self: var(--kui-bed-${d});`,
        "}",
        "",
      );
    }
    // Which bed an element stands on is set per depth; the roles are written once against it,
    // and resolve on that element because both are declared there.
    for (let d = 0; d <= DEPTH; d++) {
      const target =
        d === 0
          ? ":root > *, .kui-theme"
          : d === DEPTH
            ? `${exact(d).replace(/:not\(.*\)$/, "")} > *`
            : `${exact(d)} > *`;
      lines.push(`${target} {`, `  --kui-bed: var(--kui-bed-${d});`, "}");
    }
    lines.push(":root > *, .kui-theme, .kui-surface > * {", ...roles("var(--kui-bed)"), "}", "");
  }

  // §16 — the pointer axis. Coarse is a second designed geometry, emitted as cells exactly
  // like density x radius above and for the same substitution-at-declaration reason. Theme
  // stamps every resolved axis on one element, so the combined selectors always co-locate.
  //
  // Three scopes: [data-pointer="coarse"] (pinned), [data-pointer="auto"] under the media
  // query (the default — the correct thing when nobody thinks), and [data-pointer="fine"]
  // (the escape from a coarse ancestor; it must RE-declare the fine sets, because a nested
  // scope that declares nothing inherits the coarse values, not the :root ones).
  lines.push(...pointerWorld("fine", density));
  lines.push(...pointerWorld("coarse", coarse));
  lines.push(
    `@media ${handheldMedia} {`,
    ...indent(pointerWorld("auto", coarse)),
    "}",
    "",
  );

  // §17 — the TWO type bands (split 2026-08-05). A band re-prices the palette in place, the
  // radius-level mechanism one family over: re-picking within the family via var() is
  // impossible here, because a band maps step 5 onto step 5's own name and a custom property
  // that references itself is invalid at computed-value time, taking the whole chain down.
  //
  // Each band emits only the steps it MOVES. That is what lets two bands coexist without
  // fighting: `handheld` owns 1-4, `narrow` owns 8-9, and neither can silently overwrite the
  // other's answer on a phone, where both apply.
  //
  // The HANDHELD band rides the pointer axis's own scopes — its declarations are emitted
  // inside pointerWorld() above, not here. Since the `device` prop was dropped (2026-08-05,
  // LOG), coarse means handheld with no daylight between them: pinning `pointer` forces the
  // whole coarse world, type included, and `pointer="fine"` is the escape (it re-declares
  // the identity steps, because an escape that does nothing is not an escape). The fine
  // world deliberately does NOT touch steps 8-9 — being fine says nothing about width.
  const narrow = moved(typeBands.narrow);

  lines.push(...accentTintWorld(lines));

  // The NARROW band, and it carries no attribute at all — deliberately. Width is not a device
  // fact and there is nothing here to escape: a Theme pinned to `desktop` inside a 375px
  // window still has a 375px window. It sits on :root and inherits into every Theme scope,
  // because nothing else declares these steps. Last in source order, which is what lets it
  // win the :root-versus-:root tie against the base palette.
  lines.push(
    `@media ${narrowMedia} {`,
    "  :root {",
    ...indent(bandTypePalette(typeBands.narrow, narrow)),
    "  }",
    "}",
    "",
  );

  // AND A PAGE IN A PANEL TAKES THE NARROW TITLE (2026-11-27, Kushagra: "why is appearance that
  // large", of a page in a dialog's pane inside a wide window). A dialog, sheet or popover is
  // never a window's width, so a page inside one takes the narrow steps whatever the window is.
  // NOT a container query (2026-11-28, Kushagra: "What is this demo", of a page collapsed to no
  // width): a container gives its parent no width of its own, so a page that was one, or whose
  // header was one, collapsed or broke its title wherever something sized itself by the page.
  lines.push(
    ".kui-overlay .kui-page-header {",
    ...bandTypePalette(typeBands.narrow, narrow),
    "}",
    "",
  );

  return lines.join("\n");
}

/**
 * Every block one pointer value needs: the control family per density level, the handheld
 * type band (§17 — since the `device` prop was dropped, coarse means handheld and the band
 * rides these scopes), plus the (pointer x radius x density) cells for the semantic control
 * radii — the same cells the radius x density interaction needed, one axis deeper (§16).
 */
function pointerWorld(pointer: string, sets: Record<DensityLevel, DensitySet>): string[] {
  const P = `[data-pointer="${pointer}"]`;
  const out: string[] = [];

  // The gap re-declares per pointer world (the coarse cluster spreads with its box, §16) —
  // and only per world: density blocks inherit it, which IS the density-invariance.
  // The zoom floor rides the pointer world rather than a bare @media, so it resolves through
  // the same [data-pointer] scopes everything else does — pinnable, escapable, and readable as
  // a computed value in the suite. Raw px: Safari's threshold does not zoom with --scale.
  const zoomFloor = `  --input-font-floor: ${pointer === "fine" ? "0px" : `${inputFontFloor}px`};`;
  // The handheld band, over exactly the steps it owns. `fine` emits the identity — the
  // escape from a coarse ancestor must RE-declare, because a nested scope that declares
  // nothing inherits. Neither world touches steps 8-9: width is the narrow band's question,
  // and a pointer says nothing about how wide the window is.
  const bandSteps = moved(typeBands.handheld);
  const picks = pointer === "fine" ? fontSize.map((_, i) => i + 1) : typeBands.handheld;
  const band = bandTypePalette(picks, bandSteps);
  // The mark family rides the band rather than being designed twice (§4): a checkbox is one
  // line of its label in both worlds, so the coarse rise is the type rise and nothing else.
  // Re-declared here in full — all four steps, not just the moved ones — because these are
  // resolved lengths, and a scope that declares nothing inherits the world above it.
  const marks = markFamily(picks);
  // The switch's width rides the same picks (§4): its track is mark(n + 1), so the world
  // that re-prices the marks re-prices the width through the identical mapping — declared
  // in full beside them, for the same a-scope-that-declares-nothing-inherits reason.
  const switchWidths = switchFamily(picks);
  // The icon box joins the world (2026-08-10). It does NOT ride the type picks like the marks
  // do — an icon is drawn on the ecosystem's 16/20/24 grid, and a glyph rastered off-grid
  // blurs — so it is its own designed ladder per world. Declared in full for the same reason
  // the marks are: these are resolved lengths, and a scope that declares nothing inherits.
  const icons = iconFamily(pointer === "fine" ? "fine" : "coarse");
  out.push(`${P} {`, ...controlFamily(sets.default), ...controlGapFamily(pointer === "fine" ? "fine" : "coarse"), zoomFloor, ...band, ...marks, ...switchWidths, ...icons, "}", "");
  for (const d of Object.keys(sets) as DensityLevel[]) {
    if (d === "default") continue;
    out.push(`${P}[data-density="${d}"] {`, ...controlFamily(sets[d]), "}", "");
  }

  for (const level of Object.keys(radiusLevels) as RadiusLevel[]) {
    for (const d of Object.keys(sets) as DensityLevel[]) {
      out.push(`${P}[data-radius="${level}"][data-density="${d}"] {`, ...controlRadiusFamily(sets[d], level), ...pillAnswer(sets[d], level), "}", "");
    }
    out.push(`${P}[data-radius="${level}"] {`, ...controlRadiusFamily(sets.default, level), ...pillAnswer(sets.default, level), "}", "");
  }

  return out;
}

/** The material alpha triple, spelled once: surfaceWorld() and the contrast="high" loop both
 * emit these three names, and until 2026-08-06 each spelled them by hand — renaming the family
 * meant finding both. */
/** §10's transmission seam: a shadow row with every layer's alpha scaled by what the pane
    lets through. Derivation, not authorship — the palette row stays the one source. */
const fadeShadow = (row: string, factor: number): string =>
  row.replace(/\/ ([0-9.]+)\)/g, (_, a: string) => `/ ${Number((parseFloat(a) * factor).toFixed(3))})`);

// chromeRow()/floatingRow() died with the flat fade (2026-08-19, flat casts nothing): they
// read which palette row a chrome role names so a derivation could fade THAT row — the
// two-homes guard that caught the 2026-08-16 stale-literal drift. The floating chrome's
// only derivation now is elevated's direct config value, and a mechanism with no consumer
// is entropy (the curtain's lesson), so the guard went with the fade it guarded. If a
// derived-from-a-role fade ever returns, re-read the row from the role's own value — never
// keep a second hand-kept index.
// The glass TRANSMIT rows come from their own config statement since 2026-08-17 — they used
// to be parsed out of the chrome roles, and the day the solid chrome took the lab's literal
// values (no var(--shadow-N) to parse) that weld either threw here or, worse, silently moved
// the surface transmit down a row with surfaceChrome. Two facts, two homes.
const surfaceRow = () => glassTransmitRows.surface - 1;
const controlRow = () => glassTransmitRows.control - 1;

const materialAlpha = (name: string, alpha: readonly number[]): string[] => {
  const [rest, hover, active] = alpha;
  return [
    decl(`material-${name}-alpha`, `${rest}%`),
    decl(`material-${name}-alpha-hover`, `${hover}%`),
    decl(`material-${name}-alpha-active`, `${active}%`),
  ];
};

/** Every role a component may read, bound to one tone family (§7). Exported for the
 * preview, which builds its role table and accent swap FROM this list — an exhaustive
 * switch, so adding a role here fails the preview build until the page can show it. */
export const ROLES = [
  "soft",
  "soft-hover",
  "soft-active",
  // The soft trio's opaque twins (2026-08-19): what the glass scopes re-point the trio to,
  // because the material veil multiplies an alpha source (see color.ts).
  "soft-solid",
  "soft-hover-solid",
  "soft-active-solid",
  "solid",
  "solid-hover",
  "solid-active",
  "border",
  "text",
  "label",
  "contrast",
  // The GLYPH (§7, §11, 2026-08-23): the family placed where a small MARK is visible on this
  // mode's page. NOT a diluted role — chroma is held at the family's maximum and only
  // lightness moves, which is the same distinction that lets the ink survive `undilutedTones`.
  "glyph",
  // The ink ladder (§15): the type rungs' per-family resolutions. `text` stays what it was —
  // the surface layer consumes it — and ink is the type layer's own trio.
  "ink",
  "ink-muted",
  "ink-faint",
  // The CURRENT colour (§21, 2026-08-26): a current row's icon and label, one value. A
  // per-mode pick between ink and glyph (color-config's currentInk) — an identity role like
  // both of its candidates, so it survives `undilutedTones` untouched.
  "current",
  // The tone-forward surface fill (§10): alpha, visible because it carries chroma — Notice's
  // dressing. The default surface never uses alpha; it seals (--color-surface below).
  "a3",
  // Its opaque twin (2026-08-26), for the one bed where an alpha source is a defect: GLASS.
  // Same argument as the soft trio's twins, and it needs a name of its own because `soft` is
  // a wash role (neutral for every family) and is a4's twin in dark.
  "a3-solid",
  // RAISED (2026-11-25): a control's soft fill ON that tinted surface, one solid step up, with
  // hover and pressed the two after. The surface hands them to the controls inside it.
  "raised",
  "raised-hover",
  "raised-active",
  // TINT OVER BASE (2026-12-01): the family's ink and its raised shares, so a tinted surface
  // can tint its own controls from its OWN colour (surfaces.css, medium).
  "tint-raised",
  "tint-raised-ink",
  "tint-raised-hover",
  "tint-raised-hover-ink",
  "tint-raised-active",
  "tint-raised-active-ink",
] as const;

/**
 * NO TONE PAINTS A FADED FILL (§7, §9, 2026-08-23 — Kushagra, from the tone x emphasis board:
 * *"why do these buttons continue to have a light filter?"*).
 *
 * The wash trio and its opaque glass twins read NEUTRAL for every family, not only for the
 * undiluted ones. A medium button, a quiet one under the pointer and a chip's chip are grey
 * whatever tone they carry, and the family arrives in the label instead.
 *
 * This is the accent rule generalised, and the generalisation is narrower than it first looks
 * because the roles are not interchangeable. The surface tint (`a3`) and the two faded inks
 * stay per-family below: a Notice is a tone-forward SURFACE and its tint is that component's
 * whole design, and a `destructive` paragraph at medium emphasis is meant to be a quieter red
 * rather than a grey. Buttons and chips read `--tone-soft`; Notice reads `--tone-a3`; text
 * reads the ink trio. Three different roles, so "no faded fills" costs the other two nothing.
 */
const WASH_ROLES: ReadonlySet<string> = new Set([
  "soft",
  "soft-hover",
  "soft-active",
  "soft-solid",
  "soft-hover-solid",
  "soft-active-solid",
  // THE BORDER JOINED THEM (Kushagra, same session: "The border shouldn't be colored too,
  // then right? On button I mean"). The first cut kept it out on the grounds that "a border is
  // a line, not a wash" — which is an argument about SHAPE, and the rule is about DILUTION.
  // `--{tone}-border` is step 7, a pale tint of the pigment: destructive resolves it to a
  // washed pink (p3 0.963 0.775 0.756) and that is diluted colour whatever geometry it is cut
  // into. On a bordered button the ring was also saying the family a THIRD time, in its
  // faintest voice, next to a grey fill and a coloured label.
  //
  // Measured, it reaches exactly one thing. Marks and fields REPLACE this role before reading
  // it (`--control-edge` / `--field-edge`, both solved achromatic), the switch swaps in the
  // track, and a surface's edge is shadowed by `--surface-edge` — so a toned Card, a Notice, a
  // checkbox and a text field are all byte-identical across this change. What moves is the
  // `bordered` ring, which is a RANK half-step (§9) and never was a family statement.
  "border",
]);

/**
 * What an UNDILUTED tone refuses on top of the washes above (§7, §11, 2026-08-23).
 *
 * Membership is decided by ONE question: does this role spend the family's chroma to get where
 * it is going? `a3` is the pigment at an alpha, so what reaches the eye is mostly the bed; the
 * two faded inks are the loud ink mixed toward transparent. Those dilute. `solid` does not (it
 * IS the pigment), and neither does `ink` — measured, the ink holds full chroma and inverts
 * between modes (`#2a6caa` light, `#95c2f2` dark) while the solid is one hex in both, which is
 * exactly the signature of a value that moves LIGHTNESS to stay legible rather than draining
 * colour to stay quiet.
 *
 * `border`, `text`, `label` and `contrast` are deliberately OUT. A border is a line, not a
 * wash, and `label`/`contrast` are the inks that sit ON a fill — part of what makes a rung
 * readable rather than a quieter version of it.
 */
const DILUTED_ROLES: ReadonlySet<string> = new Set([
  "ink-muted",
  "ink-faint",
  "a3",
  // The twin travels with the role it is a twin OF, or an undiluted tone would paint one
  // family solid and another neutral for the same rung depending on the material.
  "a3-solid",
  // And what rests on that surface travels with it: a neutral bed gets a neutral control.
  "raised",
  "raised-hover",
  "raised-active",
  // The share and colour those controls are painted with travel with them.
  "tint-raised",
  "tint-raised-ink",
  "tint-raised-hover",
  "tint-raised-hover-ink",
  "tint-raised-active",
  "tint-raised-active-ink",
]);

/** Every role that resolves NEUTRAL for this tone — the union the emitter walks. */
function neutralRolesFor(tone: string): ReadonlySet<string> {
  const undiluted = (undilutedTones as readonly string[]).includes(tone);
  return new Set([...WASH_ROLES, ...(undiluted ? DILUTED_ROLES : [])]);
}

export { DILUTED_ROLES, WASH_ROLES, neutralRolesFor };

/**
 * ACCENT TINTS (2026-11-16, Kushagra) — SwiftUI's `.tint()` for a subtree. `<Theme
 * accent="pink">` stamps `data-accent`, and every `--accent-*` inside it re-points at that
 * family's own name, so a pink section in a grey app is pink at every rung, in every mode and
 * contrast, with no second generator run: the family's names already carry the right value
 * for whatever appearance is in scope, and `var()` resolves on the tinted element.
 *
 * READ BACK FROM THE EMITTED LINES, not restated. The accent names are whatever the light
 * block declares, and the tokens DERIVED from accent (the focus ring, the selected edge, the
 * code inks) are whatever the light and dark blocks write as `var(--accent-…)`. A derived
 * token has to be re-declared on the tinted element because it was computed where it was
 * declared, on the root, against the grey. One that differs by mode (the focus ring) gets a
 * dark arm.
 *
 * THE TRIPLED ATTRIBUTE IS SPECIFICITY, ON PURPOSE. A Theme stamps `data-accent` beside its
 * own appearance and contrast, and the high-contrast scopes re-declare accent rungs at up to
 * three attributes (`[data-contrast="high"] [data-appearance="dark"]:not(…)`). At three, and
 * last in source order, the tint wins every tie on its own element.
 *
 * Known edge: the dark arm matches by ancestry, so a tint inside a LIGHT Theme nested inside
 * a dark one takes the dark ring. Every pigment rung is still right there; only the ring's
 * pick differs.
 */
function accentTintWorld(emitted: readonly string[]): string[] {
  const block = (selector: string): string[] => {
    const start = emitted.indexOf(`${selector} {`);
    const end = emitted.indexOf("}", start);
    return emitted.slice(start + 1, end);
  };
  const parse = (l: string) => l.match(/^\s*--([\w-]+): (.*);$/);
  const light = block(`:root, [data-appearance="light"]`).map(parse).filter((m) => m !== null);
  const dark = block(`[data-appearance="dark"]`).map(parse).filter((m) => m !== null);

  const accentNames = light.map((m) => m[1]!).filter((n) => n.startsWith("accent-"));
  const derived = (decls: RegExpMatchArray[]) =>
    new Map(
      decls
        .filter((m) => !m[1]!.startsWith("accent-") && m[2]!.includes("var(--accent-"))
        .map((m) => [m[1]!, m[2]!] as const),
    );
  const lightDerived = derived(light);
  const darkDerived = derived(dark);
  const darkOnly = [...darkDerived].filter(([n, v]) => lightDerived.get(n) !== v);

  const tint = `[data-accent][data-accent][data-accent]`;
  const out: string[] = [
    `${tint} {`,
    ...[...lightDerived].map(([n, v]) => decl(n, v)),
    "}",
    "",
  ];
  if (darkOnly.length > 0) {
    out.push(
      `[data-appearance="dark"]${tint}, [data-appearance="dark"] ${tint} {`,
      ...darkOnly.map(([n, v]) => decl(n, v)),
      "}",
      "",
    );
  }
  for (const family of accentTints) {
    out.push(
      `[data-accent="${family}"][data-accent][data-accent] {`,
      ...accentNames.map((n) => decl(n, `var(--${family}-${n.slice("accent-".length)})`)),
      "}",
      "",
    );
  }
  return out;
}

function toneRoles(tone: ToneName): string[] {
  // A neutral-resolving role reads NEUTRAL's value — not `transparent`, and not its own value
  // at a lower alpha. The wash still has to exist: a medium button and a current row both need
  // a fill, and what they lose is the claim that the fill is the family.
  const neutral = neutralRolesFor(tone);
  return ROLES.map((role) =>
    decl(`tone-${role}`, `var(--${neutral.has(role) ? "neutral" : tone}-${role})`),
  );
}


/**
 * The surface world (§10): material recipes and foreground context roles. No shadows and no
 * elevation anywhere — elevation was deleted as an axis (LOG 2026-08-03); detachment is a
 * per-component fact decided when Popover and Dialog are built. Emitted per mode — every
 * value differs by mode or references a stepped colour that does, and a var() resolves
 * where declared.
 */
/**
 * The GRAIN (§10, ported from the material lab 2026-08-16): barely-there white noise, baked
 * into an SVG turbulence filter at ~4.5% alpha. It is what stops a large pane of glass
 * reading as flat vector fill — real glass has tooth. Inlined as a data URI because it is a
 * texture, not an asset: nothing to fetch, nothing to cache, no request at paint.
 */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.045 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";

/**
 * A pane's own lighting, as ONE background-image list (§10). Four layers, painted top down,
 * ported whole from the lab 2026-08-16 — the package had only the last of them, which is why
 * ported glass read as a tinted rectangle beside the lab it came from:
 *
 *   grain   texture, so a big pane is not flat vector fill
 *   bloom   light ENTERING at the top-left corner — the pane is lit from a place, not evenly
 *   sheen   the broad wash down from the top edge
 *   rim     the 1px catch on the very edge (what the package already had)
 *
 * It stays a background-image and never becomes a shadow, for the reason §10 has always
 * given: `none` is illegal inside a shadow list and flat worlds declare `none`, so a shadow
 * rim would mean rewriting every one-box-shadow law. Depth stays the app's.
 */
const rim = (sheen: number): string =>
  [
    GRAIN,
    // At sheen 0 the two wash layers are omitted entirely rather than emitted transparent:
    // a control takes this form, and a fully transparent gradient still costs a paint layer.
    ...(sheen > 0
      ? [
          `radial-gradient(130% 80% at 16% -12%, rgb(255 255 255 / ${Number((sheen * 1.4).toFixed(2))}%), transparent 55%)`,
          `linear-gradient(180deg, rgb(255 255 255 / ${sheen}%), transparent 45%)`,
        ]
      : []),
    // The 1px top edge line is GONE (2026-08-17, Kushagra: the dialog drew "double lines",
    // the loud button a stripe). It predates the ring: since the pane's edge became the
    // conic ::after ring, this background layer was a SECOND edge stacked on the first —
    // the lab's panes have washes and the ring, never a background edge line. the ring
    // owns the edge outright now, and the lifted variant died with the layer (2026-08-17).
  ].join(", ");

/** A rung's WASH on a glass control (lab grid, 2026-08-17): bloom + sheen only — grain
    arrives from the control rim layer, the edge from the ring. */
const wash = (sheen: number): string =>
  [
    `radial-gradient(130% 80% at 16% -12%, rgb(255 255 255 / ${Number((sheen * 1.4).toFixed(2))}%), transparent 55%)`,
    `linear-gradient(180deg, rgb(255 255 255 / ${sheen}%), transparent 45%)`,
  ].join(", ");

/**
 * The RING (§10, ported from the lab 2026-08-17): the pane's 1px conic edge light, built
 * from the mode's four-colour palette. The from-angle is the light model's fixed 165° + 180
 * (the ring is lit OPPOSITE the shadow's fall, same source). Emitted as a full background
 * value the ::after ring rule consumes — the geometry (mask, padding) lives once in the
 * stylesheet, only the LIGHT is per mode. Thick's spectral fold is DELETED (2026-08-25,
 * Kushagra — the blue arc read as a coloured hairline on plain grounds; the band had refused
 * the same stops as pink haze the day before), so all three thicknesses share this build.
 */
/** The stop layout, in ONE place: four colours wrapped so the first and last meet (the conic's
    own argument — a linear gradient's bright band terminates where the corner curves away).
    It had two identical copies, and a third was about to be written for the glint. */
type RingStops = { a: string; b: string; c: string; d: string };
const conicRing = ({ a, b, c, d }: RingStops): string =>
  `conic-gradient(from 345deg, ${a}, ${b} 22%, ${c} 34%, ${d} 44%, ${d} 56%, ${c} 66%, ${b} 78%, ${a})`;

/**
 * THE SAME LIGHT, PARAMETERISED BY THE EDGE INSTEAD OF THE ANGLE (§10, 2026-09-11, Kushagra:
 * the edge highlight).
 *
 * A conic gradient is measured as an ANGLE FROM THE BOX'S CENTRE, and what a lit edge owes is a
 * function of its own NORMAL. On a square the two coincide, which is where the recipe was
 * judged. On anything else they come apart, and they come apart in proportion to the aspect
 * ratio: from the centre of a 760x64 toolbar the two short ends subtend about six degrees
 * between them while the long edges take the rest, so the whole sweep — catch, flanks, shade
 * and back — is spent along the top and bottom and the catch lands as a BLOB at one end.
 * Rendered at three aspect ratios the same material reads as three different objects: a square
 * card lit from the upper left, a toolbar with a bright spot on its right end, and a rail lit
 * at the top and again at the bottom.
 *
 * A linear gradient is measured along a DIRECTION, so it is constant perpendicular to that
 * direction — which is the property a distant light has and the conic does not. The top edge of
 * a wide pane is then lit evenly along its length, the bottom is shaded evenly along its
 * length, and the two short ends carry the transition. That is Apple's own read: the specular
 * holds along an edge and turns at the corners.
 *
 * The stops are NOT the conic's numbers reused. A conic wraps, so it must return to `a` at 100%
 * and its shade sits in the middle; a linear does not wrap, so the same light is monotone —
 * catch, flanks, shade, and it stays shaded.
 *
 * 180deg, AND THE ANGLE IS THE WHOLE MECHANISM — 165deg was built first, to keep the conic's
 * slight leftward bias, and measured no better than the thing it replaced. A linear gradient is
 * constant PERPENDICULAR to its direction, so only a vertical one is constant along a
 * horizontal edge; tilt it 15 degrees and the top edge varies across its own length again.
 * Measured on a 540x56 pane in dark, sampling the top lip's peak luminance at nine points
 * across the width: the conic spreads 68% and spikes mid-edge (the blob), 165deg spread 69% —
 * the same unevenness rotated into a ramp — and 180deg spreads 10%. On a 150x150 square, where
 * the conic was judged and where angle and normal nearly agree, 180deg is 31% against the
 * conic's 38%, so the case the recipe was tuned on does not regress either.
 *
 * A vertical light is also the honest physical read: the top edge's normal points at the light
 * and is fully lit, the bottom's points away and is fully shaded, and the two sides sit at the
 * midpoint and ramp between them — which is what a distant source overhead does, and what the
 * conic can only approximate on a box whose width and height happen to match.
 */
const linearRing = ({ a, b, c, d }: RingStops): string =>
  `linear-gradient(180deg, ${a}, ${b} 18%, ${c} 35%, ${d} 70%, ${d})`;

/** Which model the lip is drawn with. `conic` is the shipped one and what every current value
    was judged against; `linear` is the edge-normal read above. One line, and it moves the ring,
    the glint and both control rows together — they are one light model or they are two. */
const lip = (stops: RingStops): string =>
  material.lipModel === "linear" ? linearRing(stops) : conicRing(stops);

const ringBg = (mode: "light" | "dark"): string => lip(material.ring[mode]);

/**
 * THE GLINT IS THE RING'S LIGHT HALF (§10, 2026-09-02, Kushagra: light glass "looks dirty…
 * blurry and ugly", dark "looks SO good, its sharp").
 *
 * The two had shared one palette since the band shipped (2026-08-24), and the comment beside
 * the token said the split was a value a future may want. It came due, and the measurement is
 * what says so. Regular glass, top edge, sampled through a mounted control: in DARK the page
 * reads 20, the lip peaks at 168 and the body sits at 29 — the lip stands 139 above the body.
 * In LIGHT the page reads 246, the lip peaks at 249 and the body at 243 — it stands SIX. The
 * same recipe, twenty-three times weaker.
 *
 * The cause is one palette doing two jobs. The RING is the edge, and on a white page an edge
 * has to be drawn in pigment — which is exactly what 2026-08-24 fixed, moving light's b/c/d
 * to black so a glass field would stop vanishing. The GLINT is the specular, light lying on
 * the bezel, and it inherited those same three stops and feathered them across the whole lip:
 * measured with the band alone, a grey wash reaching ~4px inboard of three of the four edges,
 * up to −12 against the body, with no line anywhere to justify it. In dark every stop is
 * already light, so the band reads as light on a dark rim and the mode looks right.
 *
 * So the rule, stated once: A GLOW MAY ONLY ADD LIGHT. Any stop that darkens is dropped to
 * alpha 0 rather than deleted — the stop stays at its own position with its own channels and
 * simply contributes nothing, so the emitted value still shows which arc was stood down. It
 * is NOT load-bearing for the paint: gradient interpolation is premultiplied by spec, so a
 * transparent stop of any colour cannot drag its neighbours toward grey. Light's catch
 * survives and its three pigment arcs go; dark is byte-identical, because nothing in dark
 * darkens. The EDGE is untouched in both modes: the ring still carries the pigment, and the
 * pigment is still what draws a light-mode boundary (measured, ring alone: −25 at the shade
 * side, −28 at the trailing flank, −16 at the leading one).
 *
 * This is not the §10 lock's business. The lock binds COMPONENTS — every pane resolves all
 * five parts identically, and a component may vary where a part is painted, never what it is.
 * A per-mode value is the other axis, the one the ring palette itself has always lived on.
 */
const lightsOnly = (stop: string): string => {
  const m = stop.match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)$/);
  // A thrown error rather than a pass-through: an unparsed stop would ship the darkening arcs
  // back into the band silently, which is the defect this exists to remove.
  if (!m) throw new Error(`the ring palette changed spelling and the glint cannot read it: ${stop}`);
  const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const lightens = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.5;
  return lightens ? stop : `rgb(${r} ${g} ${b} / 0)`;
};

const glintStops = (stops: RingStops): RingStops => ({
  a: lightsOnly(stops.a),
  b: lightsOnly(stops.b),
  c: lightsOnly(stops.c),
  d: lightsOnly(stops.d),
});

const glintBg = (mode: "light" | "dark"): string => lip(glintStops(material.ring[mode]));

/**
 * The CONTROL's ring (§10, ported from the lab 2026-08-24): dark controls carry roughly
 * double the card's specular — the lab's own judged row (2026-08-15, "not enough") — because
 * a small dark pane's rim is most of its evidence. Light controls share the pane's ring
 * VERBATIM, emitted from the same source so the two cannot drift: the lab never split light,
 * and a second copy that agrees today is the copy that silently disagrees tomorrow.
 */
const ringControlBg = (mode: "light" | "dark"): string =>
  mode === "light" ? ringBg(mode) : lip(material.ringControlDark);

/** The control's glint, the same derivation one row down: light shares the pane's (so the two
    cannot drift), dark keeps the doubled row, and in dark every stop already lightens — so
    this is byte-identical to `ringControlBg` today and stops being so the moment a control
    ring is given a pigment arc. */
const glintControlBg = (mode: "light" | "dark"): string =>
  mode === "light" ? glintBg(mode) : lip(glintStops(material.ringControlDark));


function surfaceWorld(mode: "light" | "dark"): string[] {
  const m = material[mode];
  const glass = (name: GlassStep) => {
    return [
      ...materialAlpha(name, m[name].alpha),
      decl(`material-${name}-filter`, m[name].filter),
      // THE LENS-LESS ROW (2026-09-11). The near-clear ladder above is licensed by the lens —
      // "blur HIDES a backdrop, a lens RE-STATES it" — and the lens is Chromium-only and gated
      // off on WebKit outright since 2026-09-08. So every Safari, every iOS browser (they are
      // all WebKit) and every Firefox has been running a ladder deliberately weakened for a
      // mechanism it does not have. The material lab already answered this for exactly this
      // engine tier and the port left it behind: "where refraction cannot bend light at the
      // bezel, frost carries the material alone — the documented blur/alpha trade, run in the
      // one direction left to us."
      //
      // Blur is the only lever that moves: saturation and brightness stay the judged values, so
      // one thing changes rather than a second material appearing. The surface layer selects
      // between the two rows per ELEMENT (see `[data-lens]` there) rather than at :root, which
      // is what keeps a nested appearance Theme from re-declaring the row nearer and winning.
      decl(`material-${name}-filter-frost`, m[name].frost),
      // The pane's lighting (§10, 2026-08-05): a top rim catch painted as a background layer —
      // NOT a shadow, so depth stays the app's identity (depth="elevated") and the
      // one-box-shadow law never learns glass exists.
      //
      // The FLAT EDGE IS DELETED (2026-09-02). `--material-<t>-edge` was a uniform translucent
      // hairline, the pre-lab spelling of the material's boundary; the conic ring replaced it
      // on 2026-08-24 and it survived as the fallback for engines without
      // `background-clip: border-area`, which was the only way the field family could paint a
      // ring at all. When that family's lip moved onto the same `::after` annulus every other
      // glass member uses, the fork went and the fallback went with it — measured across every
      // glass element on the preview, in both appearances: zero elements painted it. Six more
      // numbers that reach no output, which is the 2026-08-26 audit's own finding about the
      // `rim` alpha that used to sit beside them.
      //
      // The rim's ONE number is `sheen`, and `tokens.test.ts` walks every material leaf
      // against this file.
      decl(`material-${name}-rim`, rim(m[name].sheen)),
      // The CONTROL's lighting is the pane's minus the wash (§10, 2026-08-16). A pane's fill
      // is a near-white veil, so a broad white bloom and sheen read as light lying ON it; a
      // control's fill is its IDENTITY — a loud accent, a destructive red — and the same two
      // layers read as that identity fading. Measured: a loud accent button under the pane
      // recipe went pale blue with a halo, which is what "why is this save button so light"
      // was looking at. Grain and the edge catch survive, because texture and a lit edge are
      // properties of the material; the wash is a property of a pane.
      decl(`material-${name}-rim-control`, rim(0)),
      // CONTROL-scale material (lab 2026-08-14, ported 2026-08-17): the family re-prices the
      // ladder for its box — half the blur and a leaner veil, and NOT a sheen of its own,
      // which is the line above stated from the config's side. One alpha, no hover/active
      // steps: on glass, hover is LIGHT (filterHover bumps brightness, the veil holds) — the
      // lab's answer to "hover mode looks weird".
      decl(`material-${name}-control-alpha`, `${m[name].control.alpha}%`),
      decl(`material-${name}-control-filter`, m[name].control.filter),
      decl(`material-${name}-control-filter-frost`, m[name].control.frost),
      decl(`material-${name}-control-filter-hover`, m[name].control.filterHover),
      // LOUD runs its own filter (lab, rendered 2026-08-17: saturate 220% brightness 1.1
      // against the cell's 140-180%): a committed pigment wants the backdrop glowing
      // through it, not politely tinted. Dark's lock: saturate 180%, no brightness lift.
      decl(`material-${name}-control-filter-loud`, m[name].control.filterLoud),
      // REGION-scale material (2026-09-18): the third scale of one material — a denser veil
      // and a further blur for the panes that hold paragraphs over passing content (shell
      // panes, Sheet, Composer). Same saturation and brightness as the pane row: one thing
      // moves per scale, not a second material. See config's region comment.
      decl(`material-${name}-region-alpha`, `${m[name].region.alpha}%`),
      decl(`material-${name}-region-filter`, m[name].region.filter),
      decl(`material-${name}-region-filter-frost`, m[name].region.frost),
      // FLOATING panes move away from their mode's ground: dark lifts toward white (lab
      // 2026-08-15), light dims toward black (2026-09-21 — a white glint needs something
      // under it, and a menu has no scrim to grey its backdrop). The token exists in both
      // modes, so the floating rules stay mode-blind.
      decl(
        `material-${name}-fill-floating`,
        mode === "dark"
          ? `color-mix(in srgb, color-mix(in srgb, var(--color-surface) ${floatingDark.base}%, white) var(--material-${name}-alpha-floating), transparent)`
          : `color-mix(in srgb, color-mix(in srgb, var(--color-surface) ${floatingLight.base}%, black) var(--material-${name}-alpha-floating), transparent)`,
      ),
      // Dark's floating alpha is its own token so contrast="high" can REACH it (audit
      // 2026-08-18: the dark floating veil was baked from literals, so HC strengthened
      // every in-flow pane and left the one actually covering live content at its standard
      // alpha). Light has its own since 2026-09-21, for the same reason: its floating veil
      // stopped reading --material-*-alpha the day it took a dim of its own.
      decl(`material-${name}-alpha-floating`, `${(mode === "dark" ? floatingDark : floatingLight).alpha[name]}%`),
      // The RING: every thickness builds from the palette — the spectral fold is deleted
      // (2026-08-25; its blue arc read as a coloured hairline at 1px, and the band had
      // refused the same stops as pink haze the day before).
      decl(`material-${name}-ring`, ringBg(mode)),
      // The control's ring: light shares the pane's verbatim, dark is the lab's doubled row.
      decl(`material-${name}-ring-control`, ringControlBg(mode)),
      // The GLINT's colour (2026-08-24, SPLIT from the ring 2026-09-02): the ring palette
      // with every darkening stop dropped — a glow may only add light. The token existed as
      // its own name from the day the band shipped, against exactly this: "the band and the
      // lip are two consumers a future value may split again". See `lightsOnly` for the
      // measurement that made the split due. Dark is byte-identical; light loses the wash.
      decl(`material-${name}-glint`, glintBg(mode)),
      decl(`material-${name}-glint-control`, glintControlBg(mode)),
    ];
  };
  // The SOLID pane's lighting — the lab's matte recipe, NOT the rim() builder's glass one
  // (2026-08-17): grain + one sheen to a 55% stop, no bloom, no top catch. One value for
  // both depth worlds; a matte slab has no lifted glint to catch.
  // EVEN IN DARK (2026-11-30, Kushagra: "why can't it be uniform, instead of a gradient"): a fade
  // restarted at the top of every nested box. Dark lights the whole slab evenly, softly
  // (config's sealGlowDark, 2026-12-01).
  // Light is even too since 2026-12-01, at the fade's average (config's sealGlowLight).
  const solidRim = [
    GRAIN,
    (() => {
      const glow = mode === "dark" ? material.sealGlowDark : material.sealGlowLight;
      return `linear-gradient(rgb(255 255 255 / ${glow}%), rgb(255 255 255 / ${glow}%))`;
    })(),
  ].join(", ");
  // The GROUND's lighting (§10, 2026-08-26): a recess, and it LIGHTENS ONLY. The ground's own
  // colour is the wall — it shows at the top edge, where nothing is laid over it — and one white
  // wash lifts the floor below. No dark layer anywhere: a black wash reads as a band painted ON
  // the box rather than as the box being recessed, and it is loudest where the box is smallest.
  // The ramp is `transparent` at the very top so the first pixels are the token itself.
  const g = material.groundRim[mode];
  const groundRim = `linear-gradient(180deg, transparent 0, rgb(255 255 255 / ${g.lift}%) ${g.liftTo}px)`;
  return [
    "",
    `  /* Tell the UA which world it is painting in (§5). Without it a dark subtree keeps the`,
    `     light scrollbar track, and a consumer's <input> or <select> renders with a white UA`,
    `     background — the one part of the page the token layer cannot reach by itself. */`,
    `  color-scheme: ${mode};`,
    "",
    `  /* material recipes (§10) — material is a fill MODIFIER, not a fill: the consuming`,
    `     layer mixes the component's OWN fill toward transparent at these alphas, so tone`,
    `     and loudness ride into the veil for free. hover/active are §8's steps on glass's`,
    `     one ramp — read by controls and interactive surfaces; a static surface reads the`,
    `     rest alpha alone. */`,
    ...GLASS_STEPS.flatMap((t) => glass(t)),
    decl("material-opaque-alpha", `${material.fallbackAlpha}%`),
    // The POOL (§10, ported 2026-08-17): the shade settling at a pane's bottom INSIDE it —
    // matter, not elevation, so it joins the cast in both depth worlds. Solid's is its seat
    // line (dark solid: a no-op layer, list-legal where `none` is not).
    decl("material-pool-surface", material.pool[mode].surface),
    decl("material-pool-control", material.pool[mode].control),
    decl("material-pool-solid", material.pool[mode].solid),
    decl("material-solid-rim", solidRim),
    // The same glow as a share, for the surface's BED (tint over base): what a control on the
    // pane tints from is the fill with this glow over it.
    decl("seal-glow", `${mode === "dark" ? material.sealGlowDark : material.sealGlowLight}%`),
    decl("material-ground-rim", groundRim),
    // The louder rungs' washes on glass controls (lab grid): thickness-invariant, per mode.
    decl("material-control-wash-loud", wash(material.controlWash.loud[mode])),
    decl("material-control-wash-medium", wash(material.controlWash.medium[mode])),
    // Quiet paint on glass is ALPHA (lab 2026-08-15): the pane re-points the quiet ink
    // roles, the border, the row wash and the keycap treatment to these.
    decl("material-ink-muted", glassInk[mode].muted),
    decl("material-ink-faint", glassInk[mode].faint),
    decl("material-glass-border", glassInk[mode].border),
    decl("material-glass-lift", glassInk[mode].lift),
    decl("material-glass-dip", glassInk[mode].dip),
    decl("material-glass-well", glassInk[mode].well),
    decl("material-glass-well-hover", glassInk[mode].wellHover),
    decl("material-glass-well-active", glassInk[mode].wellActive),
    decl("material-glass-tint", glassInk[mode].tint),
    decl("material-glass-raise", glassInk[mode].raise),
    decl("material-glass-raise-hover", glassInk[mode].raiseHover),
    decl("material-glass-raise-active", glassInk[mode].raiseActive),
    decl("material-ink-disabled", glassInk[mode].disabled),
    decl("material-row-wash", glassInk[mode].wash),
    decl("material-grip-fill", glassInk[mode].grip),
    decl("material-kbd-fill", glassInk[mode].kbdFill),
    decl("material-kbd-edge", glassInk[mode].kbdEdge),
    decl("material-kbd-ink", glassInk[mode].kbdInk),
    decl("material-ring-opacity", `${material.ring[mode].opacity}`),
    decl("material-floating-trim", `${floatingTrim[mode]}`),
    decl("material-on-glass-alpha", `${material.onGlassAlpha}%`),
    "",
    `  /* the scrim (§10, §24) — the dialog backdrop's dim and blur, and NOT a member of the`,
    `     material ladder above: a material defends a foreground by mixing that component's`,
    `     own fill, while this pushes the whole app back so the thing on top of it is`,
    `     unambiguously the thing you are using. Black in both modes on purpose — a scrim`,
    `     mixed from the page colour vanishes in dark, which is where dimming needs the most`,
    `     help, and it is why dark leans harder. contrast="high" and reduced transparency`,
    `     share one answer (see the high-contrast block): drop the blur, take fillHigh. */`,
    decl("scrim-well", scrim.well),
    decl("scrim-fill", scrim[mode].fill),
    decl("scrim-fill-high", scrim[mode].fillHigh),
    decl("scrim-filter", scrim[mode].filter),
    "",
    `  /* foreground context (§10, §15) — what a surface re-scopes for everything inside it.`,
    `     Three rungs, the type ladder's resolutions: loud reads text, medium muted, quiet`,
    `     faint. These ARE neutral's inks, referenced rather than restated (2026-08-10): the`,
    `     tone-less default is the neutral family, so a second spelling here is a second home`,
    `     for one value — and it was one, right up until the ladder was solved and this block`,
    `     would have kept the old picked steps.`,
    ``,
    `     Muted lands on apcaFloors.body: real information said quietly (a placeholder, a`,
    `     group label, a timestamp). Faint is BELOW the reading floor on purpose — the`,
    `     exception rung, for something deliberately stood down, like an option that cannot`,
    `     be chosen. It must never carry a reading-length line, which is the call site's law.`,
    `     The CAPTION role was deleted the same day: its two consumers (a menu's and a`,
    `     select's group label) are exactly what muted is now for, and a fourth ink nothing`,
    `     reads is the emitted-lever mistake §15 already made once with font-weight-bold. */`,
    decl("color-text", "var(--neutral-ink)"),
    decl("color-text-muted", "var(--neutral-ink-muted)"),
    decl("color-text-faint", "var(--neutral-ink-faint)"),
    "",
    `  /* the seal (§10) — a surface without a material is OPAQUE; translucency is material's`,
    `     job alone. Paper above the page, so a card is visible where it lives. The hover and`,
    `     active steps serve the card-as-button pattern: the seal darkening under the pointer. */`,
    decl("color-surface", surfaceColor[mode].rest),
    decl("color-surface-hover", surfaceColor[mode].hover),
    decl("color-surface-active", surfaceColor[mode].active),
    "",
    `  /* the GROUND (§10, 2026-08-20) — what an object sits ON, the seal's opposite number. A`,
    `     bounded region of a page holding cards, or a bed inside a card holding something`,
    `     quieter. An absolute pair rather than an alpha step: dark's ramp is built from white,`,
    `     so a relative ground would land ABOVE the seal and the cards would be darker than the`,
    `     ground holding them. See config's groundColor for the measurement. */`,
    decl("color-ground", groundColor[mode]),
    "",
    `  /* the PAGE (§10, §13, 2026-08-20) — the ground this library has always presupposed (the`,
    `     seal's comment above calls a card "paper above the page") and never named, so an app`,
    `     painting its background picked a raw palette step. A NAME and nothing more: the page`,
    `     is the app's call, no component reads this, and a law forbids one from starting. A`,
    `     page made of CARDS is --color-ground above — the pair Apple splits into two page`,
    `     colours collapses here, because a ground already is the second one. */`,
    decl("color-page", pageColor[mode]),
    "",
    `  /* the tone-independent hairline (§7, §11). --tone-border answers "the edge of a thing in`,
    `     THIS family"; this answers "the edge of a thing that has no family" — a Separator, and`,
    `     the resting box of a control whose tone belongs to its ON state alone (Checkbox, Radio,`,
    `     Switch: neutral off, accent on). Without it, such a control has to choose between`,
    `     stamping accent and wearing a tinted edge at rest, or stamping neutral and having no`,
    `     way to name accent when it is checked — and naming a FAMILY in a component stylesheet`,
    `     is what the role-not-family law forbids. One step under neutral's own border role`,
    `     (2026-09-15): a line with no family is quieter than the edge a pane draws. */`,
    decl("color-border", "var(--neutral-5)"),
    "",
    `  /* the shadow palette (§13) — a resource for Box and blocks, never read by a component;`,
    `     elevation stays deleted. Row 1 is the inset well, row 2 the control drop. */`,
    ...shadow[mode].map((row, i) => decl(`shadow-${i + 1}`, row)),
    "",
    `  /* the elevated world's dressing (§5, §10) — surface depth is var(--shadow-4), the lab's`,
    `     SOLID card row, while row 5 is what a glass pane transmits; control depth is the lab's`,
    `     LIT RUNG authored whole rather than a palette row, because row 2's blast read swollen`,
    `     on a 32px box and row 2 survives as the GLASS transmit source. Both rows moved in the`,
    `     lab port (2026-08-17) and this comment still said 3 and 2 until 2026-08-20 — two lines`,
    `     above the declarations that disagreed with it. Dark's inset rim-lights retired with`,
    `     the port. The edge stays --tone-border. The control light is the CATCH half:`,
    `     background-image layers, not shadow, so flat can declare none (§10's rim). */`,
    decl("surface-chrome", surfaceChrome[mode]),
    decl("control-chrome", controlChrome[mode]),
    // The lit rung's press variant (2026-08-17, the lab's .l2-lit): a press tightens the
    // blast. Consumed through a --kui- pointer the depth scopes declare, so flat stands it
    // down with the world. (The -medium variant was deleted 2026-08-19 — the fourth flip
    // left it consumed by nothing.)
    decl("control-chrome-active", controlChromeActive[mode]),
    decl("control-light", controlLight[mode]),
    // The keycap's base identity (2026-08-17): relief instead of the lit chrome, an alpha
    // edge instead of a drawn hairline — the pane treatment promoted to the default; the
    // pane rule now overrides only the cast (to none).
    decl("kbd-edge", kbdRelief[mode].edge),
    decl("kbd-relief", kbdRelief[mode].relief),
    // The grips' own cast (2026-08-17): cap-scale, read by the slider and switch thumbs in
    // place of the button-priced --control-chrome. A role VALUE, not a world switch — the
    // grip casts always.
    decl("grip-cast", gripCast[mode]),
    // The scrollbar (2026-08-17): overlay thumb on the alpha ramp, designed size/inset.
    decl("scrollbar-size", `${scrollbar.size}px`),
    decl("scrollbar-inset", `${scrollbar.inset}px`),
    decl("scrollbar-thumb", `var(--neutral-a${scrollbar.thumbStep})`),
    decl("scrollbar-thumb-active", `var(--neutral-a${scrollbar.thumbActiveStep})`),
    decl("scrollbar-fade", typeof scrollbar.fade === "number" ? `${scrollbar.fade}px` : scrollbar.fade),
    decl("scrollbar-fade-curve", `${scrollbar.fadeCurve}`),
    // The dead dim for non-tone roles (2026-08-17): one factor, see config.
    decl("disabled-dim", `${disabledDim}%`),
    decl("disabled-fill", `var(--neutral-${disabledSteps[mode].fill})`), // opaque since 2026-09-08 (solid = solid)
    decl("disabled-fill-solid", `var(--neutral-${disabledSteps[mode].fill})`),
    decl("disabled-surface-fill", `var(--neutral-${disabledSteps[mode].surface})`),
    decl("disabled-border", `var(--neutral-a${disabledSteps[mode].border})`),
    // The dead INK (2026-08-22). recipes.css had written this step by hand in five places, and
    // surfaces.css could not write it at all — a rung there may not name a tone family, which
    // is the law that made the omission visible when the interactive surface needed a dead
    // colour for its words. One home now, and both layers read it.
    decl("disabled-ink", `var(--neutral-${disabledSteps[mode].ink})`),
    // The CHOSEN signal (2026-08-22, §11): the edge a card wears when it is the one picked.
    // A role rather than `--accent-solid` at the call site, for the same reason `--focus-ring`
    // is one — a signal is a thing the system can re-price in one place, and a surface rung may
    // not name a family. It is deliberately NOT --focus-ring: being chosen and being focused
    // are two different statements that must stay separately correctable, even while they
    // resolve to the same pigment today.
    decl("selected-edge", `var(--accent-solid)`),
    `  /* transmission (§10, 2026-08-07) — what a PANE casts is the app's shadow passed`,
    `     through glass: the surface row faded per thickness, DERIVED from the palette so`,
    `     there is exactly one source of shadow truth. Consumed only where the elevated`,
    `     scope hands it to a material surface; flat declares none. */`,
    ...GLASS_STEPS.map((t) =>
      decl(`surface-chrome-${t}`, fadeShadow(shadow[mode][surfaceRow()]!, material.transmission[t])),
    ),
    `  /* and the CONTROL row transmitted, for glass controls — a glass field or button casts`,
    `     fainter for the same reason a pane does (§10, 2026-08-07). */`,
    ...GLASS_STEPS.map((t) =>
      decl(`control-chrome-${t}`, fadeShadow(shadow[mode][controlRow()]!, material.transmission[t])),
    ),
    `  /* and the PRESS tighten transmitted (2026-08-19): a pressed loud glass control was the`,
    `     one caster whose blast never moved — the glass chain resolved before the active`,
    `     variant could be consulted (audit 2026-08-18). Faded like everything glass casts. */`,
    ...GLASS_STEPS.map((t) =>
      decl(`control-chrome-active-${t}`, fadeShadow(controlChromeActive[mode], material.transmission[t])),
    ),
    `  /* the FLOATING chrome (§22) — what a popup casts. Both variants emitted per appearance`,
    `     because both worlds declare one, and flat's is the list-legal NO-OP: flat casts`,
    `     nothing, floating panes included (2026-08-19 — separation in flat is the hairline's`,
    `     job, not a faded shadow's). */`,
    decl("floating-chrome-elevated", floatingChrome[mode]),
    decl("floating-chrome-flat", "0 0 0 0 transparent"),
  ];
}

/** §19's survivor — the fill-first dress, per appearance: what a field and a mark rest on,
 *  unconditional since the look axis died (controlLook 2026-08-19, surfaceLook 2026-08-20).
 *
 *  Emitted in every appearance scope for the reason every colour role is — a var() bakes
 *  where it is DECLARED, so a single :root copy would carry light's pigment into every dark
 *  region. A neutral STEP is not mode-blind either: the ramp runs the opposite way in the two
 *  appearances, which is why the steps live in config's per-mode `dress` table. */
function dressWorld(mode: "light" | "dark"): string[] {
  const out: string[] = [
    "",
    `  /* the fill-first dress (§19), per appearance: an index means the opposite thing in`,
    `     the two modes, so the ladders are not each other's copy. contrast="high" reaches a`,
    `     dressed boundary by STANDING THIS ROLE DOWN — the pass writes`,
    `     --dress-<family>-edge: initial, and each consumption site's own fallback`,
    `     (--field-edge, --control-edge, --tone-border) then resolves AT THE ELEMENT, where`,
    `     the pass has already re-solved it. Never by re-declaring these: the dress is on the`,
    `     ALPHA ramp and the high-contrast pass re-declares opaque steps only. */`,
  ];
  for (const [family, slots] of Object.entries(dress[mode])) {
    for (const [slot, step] of Object.entries(slots) as [string, number][]) {
      // INNARDS are alpha (2026-08-17, Kushagra — dark cards: "towards the bottom, switch,
      // input etc nothing is visible"). A card's lighting makes its own ground a gradient —
      // sheen at the top, the pool's shade at the bottom — so a field or mark priced as an
      // opaque index against the flat seal vanishes exactly where the pane darkens. The
      // alpha ramp states the same rendered value ON the seal (that is its solve) and
      // composites relative to the local ground everywhere else — the tone-soft move, one
      // layer down.
      // FILLS ARE OPAQUE SINCE 2026-09-08 (solid = solid — see color.ts's soft ladder); the edges
      // stay on the alpha ramp, a hairline being a line and not a box.
      out.push(decl(`dress-${family}-${slot}`, slot.includes("edge") ? `var(--neutral-a${step})` : `var(--neutral-${step})`));
      // The alpha dress's opaque twin (2026-08-19), same step said opaquely — the glass
      // scopes re-point to it so the veil's percentage stays the veil (audit 2026-08-18).
      if (!slot.includes("edge")) out.push(decl(`dress-${family}-${slot}-solid`, `var(--neutral-${step})`));
    }
  }
  return out;
}

/** §19's other survivor — the surface family's resting pigment edge, stood DOWN. The pane is
 *  borderless at rest (lab port 2026-08-17: light is the edge — the ring on glass, the pool
 *  and cast on solid), so this role holds a live `transparent` and exists to be re-declared:
 *  the contrast="high" pass and `depth="flat"` each set it to `initial`, and the consumption
 *  fallback (var(--tone-border)) resolves AT THE ELEMENT, where the tone lives — the material
 *  edge's own pattern. Lives in the appearance scopes like the dress, and for the same
 *  proximity reason: any Theme that re-declares it co-locates data-contrast, so the HC
 *  compound wins on specificity at that same element. */
function surfaceEdge(): string[] {
  return [
    "",
    `  /* the surface family's resting edge (§19, §10): stood down — light is the edge. Flat`,
    `     and contrast="high" re-declare this to \`initial\` so var(--tone-border) resolves`,
    `     at the element. */`,
    decl("surface-edge", "transparent"),
  ];
}

/** The radius palette for one level (§6). Steps 1-5 control, 6-9 surfaces, 10 the overlay. */
function radiusPalette(level: RadiusLevel): string[] {
  const { steps, full } = radiusLevels[level];
  const out = steps.map((px, i) => decl(`radius-${i}`, px === 0 ? "0px" : zoom(px)));
  out.push(decl("radius-full", full === 0 ? "0px" : `${full}px`));
  return out;
}

/** Surface and overlay radii (§6, §10, §24): size-indexed picks into their own bands. The
 *  overlay band leans one step up the surface band — a dialog wears the corner of the card
 *  one size up (config's radiusOverlay). Both families re-declare in every level block for
 *  the same reason (substitution-at-declaration, §6). */
function surfaceRadiusFamily(): string[] {
  return [
    ...radiusSurface.map((step, i) => decl(`radius-surface-${i + 1}`, `var(--radius-${step})`)),
    ...radiusOverlay.map((step, i) => decl(`radius-overlay-${i + 1}`, `var(--radius-${step})`)),
  ];
}

/** The mark corner (§6) for one radius level: the family's own picks, density-invariant.
 *
 * At `full` it holds at `large`'s values, which is the surface band's own sentence one band
 * over — full means a corner stops getting rounder, never that it retreats — and here it is
 * also what keeps a checkbox from becoming a radio. The control band cannot serve this: it
 * states the capsule at `full` and, more quietly, it is DENSITY-indexed, so an axis that never
 * touches the mark's box was moving the mark's corner (0.462 of the box at comfortable size 4,
 * measured; the `full` ceiling could not see it because no theme was involved). */
/** The atom corner (§6, §15): one designed EM per level — see config's radiusAtom. The em
 *  is emitted as raw text, so it substitutes at USE and resolves against the consuming
 *  atom's own font-size; nothing here may wrap it in a var() that would bake it early.
 *
 *  CODE HOLDS AT `large` (2026-09-05, Kushagra: "you know how checkbox rejects the theme's
 *  roundness, I want code, not code block, code to also reject it"). `full` is the DEFAULT
 *  level, so this is what a code chip has looked like everywhere: measured on a mounted one,
 *  0.75em against a 22px box is 0.516 of its own height — past half, which the engine clamps,
 *  so the chip is a stadium. Beside it a Chip measured 0.506 and a Badge is a capsule by
 *  identity, so at the default radius the three atoms are one shape and the family's two
 *  near-twins become indistinguishable: `Code` means literal code inside a sentence and
 *  `Chip` means a word with a tint, and the ontology chapter separates them by what they DO
 *  while the corner was saying they are the same thing.
 *
 *  It is the checkbox's ceiling verbatim, one family over, and it is the same argument: a
 *  circular checkbox reads as a radio, a pilled code chip reads as a chip. §6's kill switch
 *  is untouched — `none` still squares a chip, and `small`/`medium`/`large` still move it —
 *  so this is a ceiling, never a pin, and it cannot RETREAT (full and large emit one value,
 *  which is the surface band's own sentence: full means a corner stops getting rounder).
 *
 *  Measured after: 0.45em is 0.309 of the same box, which lands inside the mark family's own
 *  0.25-0.38 band — a rounded rect, not a lozenge.
 *
 *  Only Code. Kbd measures 0.472 of its box at `full` and a physical keycap is a rounded rect
 *  too, but that is a second judgment about a different member and nobody has made it. */
function atomRadiusFamily(level: RadiusLevel): string[] {
  const em = (at: RadiusLevel): string => {
    const value = radiusAtom[at];
    return value === 0 ? "0px" : `${value}em`;
  };
  return [
    decl("radius-atom", em(level)),
    decl("radius-code", em(level === "full" ? "large" : level)),
  ];
}

function markRadiusFamily(level: RadiusLevel): string[] {
  const steps = radiusLevels[level === "full" ? "large" : level].steps;
  return markRadius.map((pick, i) => {
    const px = steps[pick]!;
    return decl(`radius-mark-${i + 1}`, px === 0 ? "0px" : zoom(px));
  });
}

/** Layout space for one density level (§3, §12): designed picks into the untouched palette. */
function layoutSpaceFamily(level: DensityLevel): string[] {
  return layoutSpace[level].map((step, i) => decl(`layout-space-${i + 1}`, `var(--space-${step})`));
}

/** Surface padding (§10): fixed picks into layout space — density speaks through the layer. */
function surfacePaddingFamily(): string[] {
  return surfacePadding.map(
    (step, i) => decl(`surface-p-${i + 1}`, `var(--layout-space-${step})`),
  );
}

/** The panel band (§10, §22, §23): picks into layout space for a surface smaller than a card —
    a var() bakes where it is declared, so this re-emits in every density scope exactly like
    surface padding does. */
function floatingPanelFamily(): string[] {
  return [
    ...panelPadding.map((step, i) => decl(`panel-p-${i + 1}`, `var(--layout-space-${step})`)),
    // The tooltip's pair rides along, for the same substitution reason: a var() bakes where it
    // is declared, so both re-emit in every density scope.
    decl("tooltip-p-block", `var(--layout-space-${tooltipPadding.block})`),
    decl("tooltip-p-inline", `var(--layout-space-${tooltipPadding.inline})`),
  ];
}

/** The dialog's gutter from the window edge (§24): one pick into layout space, re-emitted
    per density scope for the same substitution reason as the two families above. */
function dialogFamily(): string[] {
  return [decl("dialog-inset", `var(--layout-space-${dialogInset})`)];
}

/** The floating shell's gap (§26): one pick into layout space, re-emitted per density scope
    for the same substitution reason as the three families above — a compact app's floating
    shell tightens with the rest of its distances. */
function shellFamily(): string[] {
  /* ONE NAME, since 2026-09-12. `--shell-drawer-scale` rode along here for the recession — how
     far back the frame went while a drawer was live — and the last pane that receded the frame
     now pushes it instead, so nothing read the token; the depth cue had no consumer left. */
  return [decl("shell-gap", `var(--layout-space-${shellGap})`)];
}

/** The control radii for one designed set at one level (§6). At `full` the band is the rule
 * itself — half the size's control height — rather than the palette's 9999px. A capsule was
 * only ever "half the height", and 9999 reached it by CSS clamping against the RENDERED box,
 * which is the wrong box the moment a control's height is not the token's: a textarea three
 * rows tall became a stadium, its first line deep inside the corner curve. The surface band
 * made this exact move already — full re-prices it to designed large corners, never a capsule
 * (§6) — this is the control band's version. Stated per cell, where the heights are declared
 * on the same element, so substitution-at-declaration picks up each world's own ladder. */
/** The default radius level's answer for one designed set — what controlFamily inlines. */
function defaultLevelAnswer(set: DensitySet): string[] {
  return [...controlRadiusFamily(set, defaultRadiusLevel), ...pillAnswer(set, defaultRadiusLevel)];
}

function controlRadiusFamily(set: DensitySet, level: RadiusLevel): string[] {
  if (level === "full")
    return set.radius.flatMap((_, i) => [
      decl(`radius-control-${i + 1}`, `calc(var(--control-height-${i + 1}) / 2)`),
      ...rowRadius(i, level),
    ]);
  return set.radius.flatMap((step, i) => [
    decl(`radius-control-${i + 1}`, `var(--radius-${step})`),
    ...rowRadius(i, level),
  ]);
}

/** The ROW corner (§6, §21, added 2026-08-09 after the audit) — the control band's own `full`
 * sentence, for the family that left the height ladder.
 *
 * A row's box is its text line plus one designed inset, not `--control-height-N`, so at `full`
 * the control band handed it half a box it does not have: measured 18/20/24/28 declared against
 * a row that can only paint 12/14/17/19, and the panel's concentric corner — row corner plus
 * panel padding — inherited the whole error, missing in 21 of 24 cells by up to 9px. This is the
 * same defect the control band fixed for a grown textarea and the mark band fixed for a
 * checkbox: a corner holding a fraction of the wrong box. Third time, one sentence.
 *
 * Every other level is the identity, so nothing but `full` moves. The `full` arm names the row's
 * own two tokens rather than a computed number, because both are re-priced per world (coarse
 * raises the line through the type bands, density moves the inset) — and both are declared on
 * the same element this lands on, where var() resolves against that element's computed values
 * regardless of source order. */
function rowRadius(i: number, level: RadiusLevel): string[] {
  const n = i + 1;
  if (level === "full")
    return [decl(`radius-row-${n}`, `calc((var(--line-height-${n}) + 2 * var(--row-inset-${n})) / 2)`)];
  return [decl(`radius-row-${n}`, `var(--radius-control-${n})`)];
}

/** The four size-indexed control tokens for one designed set (§12, §16). No gap here: the
 * icon-label gap is the label cluster's (§4), size- and pointer-indexed but never density's. */
function controlFamily(set: DensitySet): string[] {
  const out: string[] = [];
  const put = (name: string, value: string) => out.push(decl(name, value));

  set.height.forEach((px, i) => put(`control-height-${i + 1}`, zoom(px)));
  // Raw px, alongside the height it has to hold a fraction of — NOT a pick into the space
  // palette (changed 2026-08-05). The palette's control band grows faster per step than the
  // height ladder does, so an index could not hold that fraction and the padding drifted to
  // half the box at size 4. See the note on `density` in config.ts.
  set.px.forEach((px, i) => put(`control-px-${i + 1}`, zoom(px)));
  // LEVEL-BLIND on purpose (§6, re-settled 2026-08-09 the hour `full` became the default,
  // after two measured detours — an inheriting binding baked at :root, and a level-flavored
  // family re-created the density-clobbers-radius race the composition law exists to catch).
  // A density or pointer scope may never know the radius level: the pill stays the identity
  // and the radius stays the palette pick, so an outer [data-radius] stamp composes. The
  // LEVEL answers live where level is stated: every (level x density) cell, every level
  // block, and :root for the default (below). The one shape this leaves degraded is a raw
  // [data-density] stamp with NO radius stamp anywhere under a set-dependent default —
  // recorded in §6; Theme and the html-stamp path co-locate, so no real path hits it.
  set.px.forEach((_, i) => put(`control-px-pill-${i + 1}`, `var(--control-px-${i + 1})`));
  set.radius.forEach((step, i) => {
    put(`radius-control-${i + 1}`, `var(--radius-${step})`);
    put(`radius-row-${i + 1}`, `var(--radius-control-${i + 1})`);
  });

  // The inset a control keeps around anything it hosts in a slot, and the height that leaves
  // for the hosted control. ONE designed number drives both, which is the point: the space
  // above, below and beside a trailing button is the same number, where before the sides came
  // from --control-px (12px at size 2) and the top and bottom came from whatever was left over
  // (~1px) — a 13:1 asymmetry nobody chose.
  //
  // The hosted height is derived rather than designed a second time, because two designed
  // ladders that must agree are two ladders that will drift. It is also what stops a field
  // GROWING past its own size token: a nested control that exceeds the content box stretched
  // the wrapper by 2 x --border-width in 16/16 measured cells.
  set.slotInset.forEach((px, i) => put(`slot-inset-${i + 1}`, zoom(px)));

  // The block air a ROW keeps around its one line of text (§21, 2026-08-09). Per size, but
  // gently — flat at the bottom, a step at the top (a constant inset read cramped at size 4,
  // Kushagra, same day): a row's box is its text line plus this — the height ladder is for
  // controls that stand alone, and the pointer answer arrives through the type bands (coarse
  // raises the line, the same derivation prices both worlds).
  set.rowInset.forEach((px, i) => put(`row-inset-${i + 1}`, zoom(px)));

  return out;
}

/** The icon-label gap for one pointer world (§4, §12): size-indexed, density-invariant. */
function controlGapFamily(world: keyof typeof controlGap): string[] {
  return controlGap[world].map((step, i) => decl(`control-gap-${i + 1}`, `var(--space-${step})`));
}

/** The pill padding for one designed set (§4, §6): what a bare edge pads under `radius="full"`.
 * Raw zoomed lengths, like px — the full level has no palette step to point these at. */
/** The pill ANSWER for one set at one level (§4, §6): under `full` a bare edge pads the
    designed raw numbers; at every other level the pill token is the plain padding, stated
    as the identity reference so it substitutes against the scope's own px. Emitted
    co-located wherever a scope states a level — never as an inheriting indirection, which
    bakes where it is declared (measured 2026-08-09). */
function pillAnswer(set: DensitySet, level: RadiusLevel): string[] {
  if (level === "full") return set.pxPill.map((px, i) => decl(`control-px-pill-${i + 1}`, zoom(px)));
  return [1, 2, 3, 4].map((n) => decl(`control-px-pill-${n}`, `var(--control-px-${n})`));
}

/** The steps a band actually MOVES — every index whose pick is not the identity. Derived
 * rather than listed, so tuning a pick moves the emitted set with it and a band can never
 * declare a step it does not change (which is what would let two bands fight). */
function moved(picks: readonly number[]): number[] {
  return picks.flatMap((step, i) => (step === i + 1 ? [] : [i]));
}

/** The mark ladder (§4) for one set of type picks: `--mark-N` is the line box of the step the
 * band actually renders, so the marks rise on a phone for the same reason the label does.
 * `picks` is the band's mapping — the identity in the fine world, `typeBands.handheld` in the
 * coarse one. Resolved to a length here rather than pointing at `--line-height-N`, because a
 * var() bakes where it is declared (§6): a :root-level indirection would carry the desktop
 * line box into the coarse scope, which is the one place this family has to move. */
/** §4 — the icon box for one pointer world. Its own designed ladder rather than a ride on
 *  the line box (the mark family's mechanism): an icon is drawn on a 16/20/24 grid and a
 *  glyph rastered off-grid blurs its strokes, so the value has to land on the grid rather
 *  than wherever a type step puts it. */
function iconFamily(pointer: "fine" | "coarse"): string[] {
  return iconSize[pointer].map((px, i) => decl(`icon-size-${i + 1}`, zoom(px)));
}

function markFamily(picks: readonly number[]): string[] {
  return markSteps.map((_, i) => decl(`mark-${i + 1}`, zoom(lineHeight[picks[i]! - 1]!)));
}

/** The switch's width ladder (§4) for one set of type picks. `switchW` is designed against
 * the mark the track IS — entries for mark steps 2 through 5 — and size n's cell reads the
 * entry for the step the band renders at n + 1. The fine world's picks are the identity, so
 * it reads the ladder straight; the coarse world's picks are the handheld band's, so a
 * switch widens exactly one entry where its track rose exactly one step, and the size-4
 * collapse (steps 4 and 5 priced alike) reaches the width for the same reason it reaches
 * the height. */
function switchFamily(picks: readonly number[]): string[] {
  return switchW.map((_, i) => decl(`switch-w-${i + 1}`, zoom(switchW[picks[i + 1]! - 2]!)));
}

/** One band of the type palette (§15, §17), over the steps it moves: each pick re-prices the
 * step's designed TRIPLE — font-size, line height, letter spacing move together or not at
 * all. `indices` is passed rather than derived so the fine-pointer ESCAPE can emit the
 * identity over exactly the set its band owns. */
function bandTypePalette(picks: readonly number[], indices: readonly number[]): string[] {
  const at = (i: number) => picks[i]! - 1;
  return [
    ...indices.map((i) => decl(`font-size-${i + 1}`, zoom(fontSize[at(i)]!))),
    ...indices.map((i) => decl(`line-height-${i + 1}`, zoom(lineHeight[at(i)]!))),
    ...indices.map((i) => decl(`letter-spacing-${i + 1}`, `${letterSpacing[at(i)]!}em`)),
    // And the step's room above, where both the step and the step it now reads have one.
    ...indices
      .filter((i) => titleSpace[i + 1] !== undefined && titleSpace[at(i) + 1] !== undefined)
      .map((i) => decl(`title-space-${i + 1}`, zoom(space[titleSpace[at(i) + 1]! - 1]!))),
  ];
}

const here = dirname(fileURLToPath(import.meta.url));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const artifacts = [
    { path: join(here, "tokens.css"), name: "tokens.css", content: generateTokens() },
    { path: join(here, "../system/layout.css"), name: "layout.css", content: generateLayoutCss() },
  ];

  // `--check` verifies and writes NOTHING. `build` runs it in that mode, because a build that
  // regenerates into src/ silently repairs the very drift the law tests are there to catch:
  // turbo ran build and test as concurrent graph roots, the generator won every race, and the
  // "committed artifact matches the generator" law read a file that had just been rewritten.
  // Ordering the two does not fix it — whichever runs first, build still repairs the evidence.
  // Only a build that does not write can be trusted to leave a hand edit visible.
  if (process.argv.includes("--check")) {
    const drifted = artifacts.filter((a) => readFileSync(a.path, "utf8") !== a.content);
    for (const a of drifted) console.error(`${a.name}: DRIFT — committed file does not match the generator`);
    if (drifted.length) {
      console.error("Run `pnpm --filter @kushagradhawan/kookie-ui-react run tokens` and commit the result.");
      process.exit(1);
    }
    console.log(`generated files in sync: ${artifacts.map((a) => a.name).join(", ")}`);
  } else {
    for (const a of artifacts) {
      writeFileSync(a.path, a.content);
      console.log(`${a.name}: ${a.content.length} bytes (raw)`);
    }
  }
}
