"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

import { HostCloseContext, HostTitleContext, type HostTitleProps } from "../../system/host-title.ts";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { DirectionProvider } from "@base-ui/react/direction-provider";

import type { Size } from "../../system/axes.ts";
import {
  FloatingBody,
  FloatingDirectionContext,
  PortalScope,
  SIDE_OFFSET,
  openChange,
  useAmbientDirection,
  useCloseWarning,
  useNameWarning,
  type OpenChangeDetails,
  type OverlayOpenChangeReason,
} from "../../system/floating.tsx";
import { useLensRef } from "../../system/refraction.tsx";
import {
  rootsInButton,
  unwrapLazy,
  useMergedRefs,
  type RenderElement,
} from "../../system/render.ts";
import { ScrollArea } from "../scroll-area/scroll-area.tsx";
import { OWNED_BODY_STEP, OWNED_TITLE_STEP } from "../../system/type-steps.ts";
import { GlassScope, useMaterial, type SurfaceMaterial, themeDefaults } from "../../theme/theme.tsx";
import { Heading } from "../heading/heading.tsx";
import { PanelTitleMarker } from "../page/page.tsx";
import { PageScope } from "../../system/page.tsx";
import { Text } from "../text/text.tsx";
import { useSize } from "../../system/size.ts";

/* Size crosses the portal by CONTEXT, exactly as Dialog's does — a portalled popup renders
   outside its trigger's DOM position, so an attribute cannot reach it and React context can.
   The popup stamps the index on its own element, which is where the surface size join fires. */
/* `themeDefaults.size`, never a literal: this default is only reachable in an invalid tree
   (a part outside its root), and nine private copies of the number 2 is nine claims about a
   rest that the app can now move (2026-09-05). */
const PopoverSizeContext = React.createContext<Size>(themeDefaults.size);

/** Why a popover is opening or closing. A dialog's reasons, plus a hover or a focus on the trigger. */
export type PopoverOpenChangeReason = OverlayOpenChangeReason | "trigger-hover" | "trigger-focus";
/** The second argument to a popover's `onOpenChange`: the reason, the native event, and `cancel()`. */
export type PopoverOpenChangeDetails = OpenChangeDetails<PopoverOpenChangeReason>;

export type PopoverProps = ComponentRefusals & {
  /**
   * Sets the size step of the panel's padding and corner.
   * It doesn't change the size of your own content. Set the text size on that content yourself.
   * `PopoverTitle` and `PopoverDescription` follow this size.
   */
  size?: Size;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled starting state. */
  defaultOpen?: boolean;
  /**
   * Called when the panel opens or closes. `details.reason` says why, and `details.cancel()`
   * refuses the change.
   */
  onOpenChange?: (open: boolean, details: PopoverOpenChangeDetails) => void;
  /** The `PopoverTrigger` and the `PopoverContent`, in that order. The panel attaches to the
      trigger. */
  children?: React.ReactNode;
};

/**
 * A popover (§31) — an anchored panel holding whatever you put in it, with the page still live
 * behind it.
 *
 * It is the floating family's fourth member and the first whose CONTENT the system does not
 * own. A menu holds rows, a select holds options, an alert holds a fixed question with two
 * answers — each of those is an arrangement the system designed. A popover holds a form, a
 * summary, a colour picker, a filter panel: things only the call site knows the shape of. So
 * what this component owns is the pane and its behaviour, and everything inside it is yours.
 *
 * **The page stays live, and that is the whole distinction from Dialog.** Nothing is trapped,
 * nothing is scrolled-locked, and pressing outside dismisses. A panel that must be answered
 * before anything else can happen is a `Dialog`; a panel that stops you to ask one question is
 * an `AlertDialog`. Those are three different promises and the component you choose is how you
 * make one.
 *
 * **It is anchored, and the anchoring is the system's.** There are no positioning props beyond
 * which side to prefer: a panel that could be placed anywhere is a panel every call site places
 * differently.
 */
export function Popover({ size: sizeProp, onOpenChange, children, ...props }: PopoverProps) {
  const size = useSize(sizeProp);
  // THE DIRECTION CONTEXT IS NOT OPTIONAL WIRING (§20, added 2026-08-26, ultracode audit).
  // This component once provided none, so it took the context's default: a `direction` that
  // `PortalScope` STAMPS on the portal wrapper unconditionally, so an `<html dir="rtl">` app
  // opened a panel stamped `dir="ltr"` — the stale-stamp failure of 2026-08-09 reached by a
  // third road. And an unprovided context RESOLVES TO THE NEAREST ENCLOSING ONE, so a popover
  // inside a Dialog read the dialog's context rather than its own.
  const dir = useAmbientDirection();

  return (
    <PopoverSizeContext.Provider value={size}>
      <FloatingDirectionContext.Provider value={dir}>
        {/* Base UI positions from its own direction context, not from CSS (§20) — an anchored
            panel's side and alignment are mirrored there, so the provider is what makes
            `side="left"` mean the reader's left. */}
        <DirectionProvider direction={dir.direction}>
          <BasePopover.Root {...props} {...(onOpenChange !== undefined ? { onOpenChange: openChange(onOpenChange) } : {})}>
            {children}
          </BasePopover.Root>
        </DirectionProvider>
      </FloatingDirectionContext.Provider>
    </PopoverSizeContext.Provider>
  );
}

/**
 * Props for the control that opens the popover.
 *
 * `render` takes an element, not a function. To style the trigger while the panel is open, use
 * the `data-popup-open` attribute in CSS.
 */
export type PopoverTriggerProps = ComponentRefusals & Omit<
  React.ComponentPropsWithoutRef<typeof BasePopover.Trigger>,
  "render"
> & {
  /** Usually a Kookie Button: `<PopoverTrigger render={<Button/>}>Filters</PopoverTrigger>`. */
  render?: RenderElement;
  ref?: React.Ref<HTMLButtonElement>;
};

/**
 * The control that opens it. Pass your own `<Button>` through `render` — the trigger is
 * whatever you already have, and this component only adds the wiring (`aria-expanded`,
 * `aria-haspopup`, the anchor the panel measures itself against).
 */
export function PopoverTrigger({ render, nativeButton, ref, ...props }: PopoverTriggerProps) {
  // The trigger is the one node a popover owns that stands in ordinary flow, so it is where
  // the ambient direction is read (§20 — Menu's own sentence). Both refs get the node: the
  // caller's is not spent.
  const { measure } = React.use(FloatingDirectionContext);
  // `nativeButton` INFERRED, not defaulted (added 2026-08-23, ultracode audit). Base UI
  // branches its whole a11y contract on it and defaults it to true, so this component shipped
  // `render={<a href/>}` as `<a type="button" tabindex="0">` — `type` on an anchor being the
  // linked resource's MIME type — and a DISABLED one as a tab stop carrying an inert
  // `disabled` attribute and no `aria-disabled`: a focusable, unannounced dead link.
  //
  // That is the Button defect of 2026-08-03, and this was its FOURTH shipping: Button caught
  // it, Menu re-shipped and caught it in the 2026-08-09 audit, Dialog and AlertDialog carry
  // the same guard, and Popover was written without it. Chromium prints Base UI's own warning
  // twice on the anchor path, which is how long it had been saying so.
  //
  // `rootsInButton` is now shared (system/render.ts) rather than a fifth private copy, and it
  // RECURSES because the blessed shape is `render={<Button render={<a href/>}/>}` — a
  // component, so a one-level check answers wrong and the two components disagree about one
  // node. It unwraps lazily at every level for the RSC boundary (§5).
  const target = render === undefined ? undefined : unwrapLazy(render);
  const isNativeButton = nativeButton ?? (target === undefined || rootsInButton(target));
  const setTrigger = useMergedRefs(ref, measure);
  return (
    <BasePopover.Trigger
      {...(target ? { render: target } : {})}
      nativeButton={isNativeButton}
      {...props}
      ref={setTrigger}
    />
  );
}

export type PopoverContentProps = ComponentRefusals & Omit<
  React.ComponentPropsWithoutRef<"div">,
  "color" | "style" | "className"
> & {
  /** Which side of the trigger to prefer. The panel flips itself when that side has no room. */
  side?: "top" | "right" | "bottom" | "left";
  /** How it lines up along that side. */
  align?: "start" | "center" | "end";
  /** The gap from the trigger, in pixels. Defaults to the family's own. */
  sideOffset?: number;
  /**
   * The panel's content, and it belongs to you. One part is worth reaching for: a
   * `PopoverTitle`, without which the panel has no accessible name.
   */
  children?: React.ReactNode;
  /** Adds your classes to the panel. They don't replace the component's own classes. */
  className?: string;
  /** Adds inline styles to the panel. A width that you set here is the panel's width. */
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLDivElement>;
};

/**
 * The panel, and everything needed to put it over the page: portal, theme, positioner, popup.
 *
 * It centres on its trigger by default, where a menu starts at the trigger's edge — a popover
 * holds content of its own rather than a list hanging off a control. Placement is the system's;
 * the defaults are designed and a call site rarely states any of them.
 */
export function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = SIDE_OFFSET,
  children,
  className,
  style,
  ref,
  ...props
}: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <PortalScope>
        <BasePopover.Positioner side={side} align={align} sideOffset={sideOffset}>
          <PopoverPopup className={className} style={style} ref={ref} {...props}>
            {children}
          </PopoverPopup>
        </BasePopover.Positioner>
      </PortalScope>
    </BasePopover.Portal>
  );
}

/** The pane's identity: Card's constants plus the floating family's (§10, §22). The tone
    indirection needs a family for `--tone-border`, the fill is the seal, and `data-size` is
    stamped because the surface size join fires on this element. */
function popupProps(size: Size, material: SurfaceMaterial, className?: string) {
  const identity = "kui-surface kui-floating kui-popover-popup";
  return {
    "data-size": size,
    "data-tone": "neutral",
    "data-emphasis": "quiet",
    "data-bordered": true,
    // Solid is the seal and writes no attribute (§10); the value is the THEME's, read inside
    // the portal so it is the world the popup lands in that answers.
    ...(material !== "solid" ? { "data-material": material } : {}),
    className: className ? `${identity} ${className}` : identity,
  } as const;
}

/**
 * Split out for the reason every floating popup in this package is: `useMaterial()` has to be
 * read INSIDE `PortalScope` (2026-08-16). React context follows the tree and not the DOM, so a
 * popover opened from a trigger inside a glass Card would otherwise resolve that card's glass
 * scope and come back `solid` — wrong, because the panel paints over the page rather than
 * inside the card.
 */
function PopoverPopup({
  children,
  className,
  style,
  ref,
  ...props
}: {
  children?: React.ReactNode | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
  ref?: React.Ref<HTMLDivElement> | undefined;
}) {
  // A floating pane is over content BY CONSTRUCTION (2026-08-17, the backdrop selectivity): it
  // covers the app, so it always has something to bend and always expresses the theme.
  const material = useMaterial({ backdrop: true });
  const lensRef = useLensRef<HTMLDivElement>(material, ref);
  // Base UI's popup renders `role="dialog"`, so a panel with no `PopoverTitle` and no
  // `aria-label` announces as "dialog" and nothing else — the measured case `useNameWarning`
  // was written for (2026-08-21), and this component shipped without the call while Dialog and
  // AlertDialog both made it. A popover with no heading is an ORDINARY shape, which is what
  // makes the omission expensive here rather than theoretical (added 2026-08-26, audit).
  const nameRef = useNameWarning("Popover");
  const closeRef = useCloseWarning("Popover");
  // WHO OPENED IT DECIDES WHERE FOCUS LANDS (2026-12-06, the loop's `popover-no-initialfocus`:
  // Airbnb's guests popover opened with a ring on its first stepper). A keyboard open moves
  // focus to the first control, where the ring is the keyboard's place. A pointer open focuses
  // the panel itself: the person is about to press something, and a text field focused for
  // them would draw a ring nobody asked for. Tab still starts at the first control.
  const popupEl = React.useRef<HTMLDivElement | null>(null);
  const setPopup = useMergedRefs(lensRef, nameRef, closeRef, popupEl);
  return (
    <BasePopover.Popup
      {...popupProps(React.use(PopoverSizeContext), material, className)}
      style={style}
      ref={setPopup}
      initialFocus={(type) => (type === "keyboard" ? true : popupEl.current)}
      {...props}
    >
      {/* THE CONTENT SCROLLS, THE PANEL NEVER DOES — Menu's 2026-08-17 adoption, one family
          member over (added 2026-08-23). The popup keeps its glass, corner and cast; the
          viewport inside carries the overflow, so an overlong panel no longer clips its own
          bottom with no way to reach it. Before this the sheet's own comment recommended a
          ScrollArea to the CALLER, which is a component asking a call site to solve a problem
          only the component can see: `--available-height` is a fact the positioner reports to
          the pane, and a caller wrapping its own content cannot read it.

          `focusable` IS LEFT ALONE, and that is the one place this deliberately departs from
          Menu. Menu passes `focusable={false}` because ARIA voids `role="presentation"` on a
          focusable element and because a roving-focus widget must not grow a tab stop inside
          itself — and it can afford to, since the menu scrolls its own highlight into view. A
          popover holds ARBITRARY content and traps nothing, so nothing else will scroll it: a
          keyboard user reaching a scrollable region needs it focusable (WCAG 2.1.1). The two
          answers differ because the two panels differ, which is the whole reason this is
          stated rather than copied. */}
      <ScrollArea>
        <FloatingBody>
          <HostTitleContext.Provider value={PopoverHostTitle}>
          <HostCloseContext.Provider value={PopoverClose as React.ComponentType<{ render: React.ReactElement }>}>
            <GlassScope material={material}>
              <PageScope kind="panel">{children}</PageScope>
            </GlassScope>
          </HostCloseContext.Provider>
        </HostTitleContext.Provider>
        </FloatingBody>
      </ScrollArea>
    </BasePopover.Popup>
  );
}

export type PopoverTitleProps = ComponentRefusals & Omit<
  React.ComponentPropsWithoutRef<"h2">,
  "color" | "style" | "className"
> & {
  /**
   * The panel's name. It is the visible heading, and screen readers announce the panel by it.
   * Name the content, such as "Filters", not the type of control.
   */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLHeadingElement>;
};

/** The panel's name. It exists because `aria-labelledby` needs something to point at — the
    §10 anatomy criterion's one sanctioned shape, and the same one Dialog's title has. */
export function PopoverTitle({ children, ...props }: PopoverTitleProps) {
  const size = React.use(PopoverSizeContext);
  return (
    // The panel's spacing reads these two classes (surfaces.css), the dialog's own: a popover's
    // title and description get a dialog's gaps, because the same layout must not space
    // differently by which panel holds it (2026-11-25).
    <BasePopover.Title
      render={<Heading className="kui-dialog-title" size={OWNED_TITLE_STEP[size]} />}
      {...props}
    >
      {children}
      <PanelTitleMarker title={children} />
    </BasePopover.Title>
  );
}

export type PopoverDescriptionProps = ComponentRefusals & Omit<
  React.ComponentPropsWithoutRef<"p">,
  "color" | "style" | "className"
> & {
  /**
   * The supporting text under the title. Screen readers announce it with the title, so don't
   * repeat the title here.
   */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLParagraphElement>;
};

/**
 * The supporting line under a popover's title, at the step and the ink the system owns for it.
 *
 * It is a real description in the accessibility tree, not just smaller text: Base UI wires it to
 * the panel, so a screen reader announces it with the title.
 */
export function PopoverDescription({ children, ...props }: PopoverDescriptionProps) {
  const size = React.use(PopoverSizeContext);
  return (
    <BasePopover.Description
      render={
        <Text
          className="kui-dialog-description"
          size={OWNED_BODY_STEP[size]}
          emphasis="medium"
          render={<p />}
        />
      }
      {...props}
    >
      {children}
    </BasePopover.Description>
  );
}

/** Props for the button that closes the popover. `render` takes an element, not a function. */
export type PopoverCloseProps = ComponentRefusals & Omit<
  React.ComponentPropsWithoutRef<typeof BasePopover.Close>,
  "render"
> & {
  /** Usually a Kookie Button: `<PopoverClose render={<Button/>}>Done</PopoverClose>`. */
  render?: RenderElement;
  ref?: React.Ref<HTMLButtonElement>;
};

/**
 * Dismisses the panel. Place a real `<Button>` through `render` — the system draws no ✕ here,
 * for the reason it draws none on a Dialog (§24): this panel has two other ways out, an outside
 * press and Escape, and a corner glyph on a small pane competes with whatever the panel is
 * actually for. Notice draws one because it has neither of those.
 */
export function PopoverClose({ render, nativeButton, ref, ...props }: PopoverCloseProps) {
  // The trigger's fix, one export over and for the same reason: a close button rendered as an
  // anchor is the commonest shape after the trigger, and Base UI's default would give it
  // `type="button"` and an unannounced disabled state.
  const target = render === undefined ? undefined : unwrapLazy(render);
  const isNativeButton = nativeButton ?? (target === undefined || rootsInButton(target));
  return (
    <BasePopover.Close
      {...(target ? { render: target } : {})}
      nativeButton={isNativeButton}
      {...props}
      {...(ref !== undefined ? { ref } : {})}
    />
  );
}

/** The title a Navigator in this panel asks for: the panel's own, or a copy at its step. */
function PopoverHostTitle({ children, decorative, className }: HostTitleProps) {
  const size = React.use(PopoverSizeContext);
  if (decorative) {
    return (
      <Heading size={OWNED_TITLE_STEP[size]} {...(className === undefined ? {} : { className })} aria-hidden>
        {children}
      </Heading>
    );
  }
  return <PopoverTitle {...(className === undefined ? {} : { className })}>{children}</PopoverTitle>;
}
