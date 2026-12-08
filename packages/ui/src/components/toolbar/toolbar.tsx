"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import * as React from "react";

import type { Size } from "../../system/axes.ts";
import { FloatingDirectionContext, PortalScope, SIDE_OFFSET, useAmbientDirection } from "../../system/floating.tsx";
import { useLensRef } from "../../system/refraction.tsx";
import { rootsInButton, unwrapLazy, type RenderElement } from "../../system/render.ts";
import { BackdropContext, GlassScope, PanelBandScope, useMaterial } from "../../theme/theme.tsx";
import { BAND_STEP, SizeScopeContext, useSize } from "../../system/size.ts";
import { BAND_TITLE_STEP } from "../../system/type-steps.ts";
import { SpokenTitleContext, usePageMirror, usePageScope, usePageTitle } from "../../system/page.tsx";
import { Button, type ButtonProps } from "../button/button.tsx";
import { Menu, MenuContent, MenuGroup, MenuItem, MenuTrigger } from "../menu/menu.tsx";
import { Separator } from "../separator/separator.tsx";
import { Text } from "../text/text.tsx";

/**
 * Is this control hosted in a capsule? (§45, 2026-09-06, Kushagra: "not in the toolbar group,
 * because toolbar group has a bg now.")
 *
 * The group is a WELL, and a control in a well is a mark ON it rather than a box on a box — two
 * fills stacked read as one thing with a lighter thing inside it, which is what a filled button
 * inside a filled capsule draws. So the row's controls rest at the system's rung and a group's
 * rest quiet, and neither is a decision a call site has to remember: the group says where its
 * children are and the button reads it. A stated `emphasis` still wins in both places.
 */
const InToolbarGroup = React.createContext(false);

/* Is this control inside a Toolbar at all? (2026-12-08, the Search part's clear button.) A
   control that is not a `ToolbarButton`, such as the button inside a field that stands in a
   band, reads where it sits through `useToolbarSeat` and rests as a band's button does. */
const InToolbar = React.createContext(false);

/**
 * Where a control sits: `"band"` in a toolbar's row, `"group"` inside a `ToolbarGroup` or a
 * floating toolbar, `null` outside any toolbar. A part that draws its own button inside a field
 * reads it so the button rests as `ToolbarButton` does (RULES.md 4): the system's rung in a
 * band, quiet in a group. Internal: the package index does not export it.
 */
export function useToolbarSeat(): "band" | "group" | null {
  const band = React.use(InToolbar);
  const group = React.use(InToolbarGroup);
  return group ? "group" : band ? "band" : null;
}

/**
 * Is this control being drawn into the overflow MENU rather than into the row? (§45, 2026-09-08.)
 *
 * A control that does not fit is not redrawn as something else — it is the SAME element, asked
 * where it is. `ToolbarButton` answers by rendering a `MenuItem`, `ToolbarGroup` by rendering a
 * `MenuGroup`, and an app's own cluster answers through `useToolbarOverflow()`. That is the same
 * shape `InToolbarGroup` above already has: a part reads where it sits and dresses itself, so a
 * call site never states the same fact twice.
 */
const InOverflow = React.createContext(false);

/* The axis the toolbar's arrow keys walk, for the one control that has to know it: a menu
   button in a VERTICAL toolbar. Base UI's menu trigger opens on ArrowDown/ArrowUp whatever it
   sits in, so in a column those keys opened the menu instead of moving to the next control. */
const ToolbarOrientation = React.createContext<"horizontal" | "vertical">("horizontal");

/**
 * True while this subtree is being drawn into a `ToolbarOverflow`'s menu instead of into the row.
 *
 * The package's own parts answer it themselves — a `ToolbarButton` becomes a menu row and a
 * `ToolbarGroup` becomes a menu group with nothing to write. Reach for this in an app's own
 * cluster, which the toolbar cannot see inside: a `Flex` of two groups is a sensible row and a
 * nonsense menu, so the component that renders it is the one that knows what it should be there.
 */
export function useToolbarOverflow(): boolean {
  return React.use(InOverflow);
}

/**
 * A row of controls with one tab stop. The arrow keys move focus between the controls.
 *
 * Use a `Flex` to group controls into clusters. The toolbar spaces the clusters and gives
 * its `size` to every control inside it. The toolbar has no fill, so it takes no `tone`,
 * `emphasis` or `material`.
 */
export type ToolbarProps = ComponentRefusals & Omit<React.ComponentPropsWithoutRef<"div">, "color"> & {
  /**
   * Sets the size step of every control in the row that doesn't set its own `size`.
   * The default is one step above the app's `size`, which is `3` in a default app.
   */
  size?: Size;
  /**
   * Sets the direction of the row and of the arrow keys. The default is `horizontal`.
   * Use `vertical` for a strip of tools along an edge.
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Set `backdrop` when content passes behind the row, such as in a floating header.
   * Every control in the row then uses the theme's material. The row itself stays transparent.
   * A `backdrop` prop on a control overrides it.
   */
  backdrop?: boolean;
  /**
   * Floats the toolbar over the page, attached to this: a text selection's `Range`, an element,
   * or anything with `getBoundingClientRect()`. The toolbar is then one glass capsule above it,
   * or below when there is no room above, and it follows the anchor as the page scrolls.
   * It never takes focus, so a selection under it stays selected. `null` hides it.
   */
  anchor?: ToolbarAnchor | null;
  /** Called when a floating toolbar is dismissed with Escape or a press outside it. */
  onDismiss?: () => void;
  ref?: React.Ref<HTMLDivElement>;
};

/** What a floating toolbar attaches to. */
export type ToolbarAnchor =
  | Element
  | Range
  | { getBoundingClientRect(): DOMRect; contextElement?: Element };

/**
 * A row of controls with one keyboard tab stop, which is the reason it is a component at all.
 *
 * `role="toolbar"` moves focus between its controls with the arrow keys, so the whole row is one
 * stop rather than one per button. Everything visible follows from that: it is one control row
 * at its index, split with `space-between`, and its `size` reaches every control inside it.
 * What it does not state is the grouping — a `Flex` clusters, and the row spaces the clusters.
 */
export function Toolbar({
  size: sizeProp,
  orientation = "horizontal",
  className,
  backdrop,
  anchor,
  onDismiss,
  children,
  ...props
}: ToolbarProps) {
  // The APP's index, then the band's step above it — the caller's own value read first, so an
  // explicit `size` still wins the way it does everywhere else. Two statements rather than one
  // expression: `??` short-circuits, so `sizeProp ?? BAND_STEP[useSize()]` skips the hook on
  // every render where a size is stated, which is a conditional hook and breaks the moment a
  // caller's size becomes undefined.
  const app = useSize();
  const size = sizeProp ?? BAND_STEP[app];
  // A stated anchor, even `null`, makes it the floating toolbar: the same row, drawn as one
  // capsule over the page instead of in a band.
  if (anchor !== undefined) {
    return (
      <FloatingToolbar
        anchor={anchor}
        size={size}
        orientation={orientation}
        {...(onDismiss === undefined ? {} : { onDismiss })}
        {...(className === undefined ? {} : { className })}
        {...props}
      >
        {children}
      </FloatingToolbar>
    );
  }
  // In a glass dialog, sheet or popover a band's controls are glass again. The scope itself
  // knows whether the nearest pane is such a panel (theme.tsx, PanelBandScope).
  const marked =
    backdrop === undefined ? children : <BackdropContext.Provider value={backdrop}>{children}</BackdropContext.Provider>;
  return (
    <BaseToolbar.Root
      orientation={orientation}
      data-size={size}
      className={className ? `kui-toolbar ${className}` : "kui-toolbar"}
      {...props}
    >
      <SizeScopeContext.Provider value={size}>
        <ToolbarOrientation.Provider value={orientation}>
        {/* The region mark rides context, not the DOM — Box's own mechanism, for Box's own
            reason: components resolve their material in React, so an attribute here would be a
            second and unread home for one fact. Nothing is provided when nothing is said, so a
            toolbar inside a marked region keeps that region's answer. */}
        <InToolbar.Provider value>
          <PanelBandScope>{marked}</PanelBandScope>
        </InToolbar.Provider>
        </ToolbarOrientation.Provider>
      </SizeScopeContext.Provider>
    </BaseToolbar.Root>
  );
}

type PositionerAnchor = React.ComponentProps<typeof BasePopover.Positioner>["anchor"];

/** A `Range` is measured afresh on every update, and scrolls with the element that holds it. */
function toPositionerAnchor(anchor: ToolbarAnchor): PositionerAnchor {
  if (typeof Range !== "undefined" && anchor instanceof Range) {
    const node = anchor.commonAncestorContainer;
    const holder = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
    return {
      getBoundingClientRect: () => anchor.getBoundingClientRect(),
      getClientRects: () => anchor.getClientRects(),
      ...(holder ? { contextElement: holder } : {}),
    };
  }
  return anchor as PositionerAnchor;
}

type FloatingToolbarProps = Omit<ToolbarProps, "anchor" | "size" | "backdrop" | "orientation"> & {
  anchor: ToolbarAnchor | null;
  size: Size;
  orientation: "horizontal" | "vertical";
};

/**
 * The toolbar off the page's flow: an edit bar over a selection, actions over a picked object.
 *
 * It is a popover's placement with a toolbar's body. The pane is ONE capsule, the group's own
 * well in glass, because a floating bar is a cluster of tools and not a card holding content:
 * no card padding, no card corner, no second box around the group. The controls inside rest
 * quiet, as in any group. It opens without moving focus and presses on it are held, so the
 * selection it acts on is still there when a button runs.
 */
function FloatingToolbar({ anchor, onDismiss, size, orientation, className, children, ref, ...props }: FloatingToolbarProps) {
  const dir = useAmbientDirection();
  const positioned = React.useMemo(() => (anchor === null ? undefined : toPositionerAnchor(anchor)), [anchor]);
  return (
    <FloatingDirectionContext.Provider value={dir}>
      <DirectionProvider direction={dir.direction}>
        <BasePopover.Root
          open={positioned !== undefined}
          onOpenChange={(open) => {
            if (!open) onDismiss?.();
          }}
        >
          <BasePopover.Portal>
            <PortalScope>
              <BasePopover.Positioner
                anchor={positioned}
                side="top"
                align="center"
                sideOffset={SIDE_OFFSET}
                className="kui-toolbar-positioner"
              >
                <FloatingToolbarPopup
                  size={size}
                  orientation={orientation}
                  {...(className === undefined ? {} : { className })}
                  {...(ref === undefined ? {} : { ref })}
                  {...props}
                >
                  {children}
                </FloatingToolbarPopup>
              </BasePopover.Positioner>
            </PortalScope>
          </BasePopover.Portal>
        </BasePopover.Root>
      </DirectionProvider>
    </FloatingDirectionContext.Provider>
  );
}

/** Split out so the material is read inside the portal, as every floating popup's is. */
function FloatingToolbarPopup({
  size,
  orientation,
  className,
  children,
  ref,
  onMouseDown,
  ...props
}: Omit<FloatingToolbarProps, "anchor" | "onDismiss">) {
  const material = useMaterial({ backdrop: true });
  const lensRef = useLensRef<HTMLDivElement>(material, ref);
  const cls = "kui-control kui-toolbar-group kui-floating kui-toolbar-floating";
  return (
    <BasePopover.Popup
      initialFocus={false}
      finalFocus={false}
      render={<BaseToolbar.Root orientation={orientation} />}
      {...props}
      role="toolbar"
      ref={lensRef}
      data-size={size}
      data-material={material === "solid" ? undefined : material}
      className={className ? `${cls} ${className}` : cls}
      onMouseDown={(event: React.MouseEvent<HTMLDivElement>) => {
        onMouseDown?.(event);
        // A press on the bar must not collapse the selection it acts on, or move focus off it.
        event.preventDefault();
      }}
    >
      <SizeScopeContext.Provider value={size}>
        <ToolbarOrientation.Provider value={orientation}>
          <GlassScope material={material}>
            <InToolbarGroup.Provider value>{children}</InToolbarGroup.Provider>
          </GlassScope>
        </ToolbarOrientation.Provider>
      </SizeScopeContext.Provider>
    </BasePopover.Popup>
  );
}

/**
 * A group of controls that belong together, drawn as one capsule.
 *
 * The group has the same height as a button beside it. Buttons inside the group are `quiet`
 * by default. The group takes its size from the toolbar. To group controls without a capsule,
 * use a `Flex`.
 */
export type ToolbarGroupProps = ComponentRefusals & Omit<React.ComponentPropsWithoutRef<"div">, "color"> & {
  /** Turns every control in the group off at once. */
  disabled?: boolean;
  /**
   * Set `backdrop` when content passes behind the group. The group then uses the theme's
   * material. If you don't set it, the group follows the nearest `<Box backdrop>` or the toolbar's
   * `backdrop`.
   */
  backdrop?: boolean;
  ref?: React.Ref<HTMLDivElement>;
};

/**
 * A capsule holding controls that belong together.
 *
 * It is a well, so a button inside it rests quiet: two fills stacked read as one thing with a
 * lighter thing inside it. It always draws — a group that painted nothing would be a `Flex`
 * wearing a part's name — and it is the pane for glass, scoping its subtree so one backdrop
 * filter serves the whole capsule.
 */
export function ToolbarGroup({ className, backdrop, ref, children, ...props }: ToolbarGroupProps) {
  const size = useSize();
  // §10 — the group is the PANE here, and the only one. It expresses the theme's material where
  // a backdrop exists and resolves solid everywhere else (selectivity), and it SCOPES its
  // subtree, so a button inside a glass group resolves on-glass: the veil's alpha, no second
  // backdrop-filter, no second lens. One glass per stack, structurally — which also means a
  // band whose loose controls each state `backdrop` does not double up inside a group.
  const material = useMaterial(backdrop === undefined ? undefined : { backdrop });
  const lensRef = useLensRef<HTMLDivElement>(material, ref);
  const overflow = React.use(InOverflow);

  /* IN THE MENU IT IS A GROUP, which is the same fact in the other room: a capsule says these
     controls belong together, and so does a menu group. Everything the capsule IS — the well,
     the height ladder, the hosted inset, the glass — is how that fact is drawn in a ROW, and
     none of it means anything in a list of rows. The children are unchanged and answer for
     themselves one line down. */
  if (overflow) {
    return (
      <MenuGroup {...(className === undefined ? {} : { className })}>
        {children}
      </MenuGroup>
    );
  }

  return (
    <BaseToolbar.Group
      ref={lensRef}
      data-size={size}
      // Solid is the absence of a material, so it writes no attribute (§10).
      data-material={material === "solid" ? undefined : material}
      className={
        className ? `kui-control kui-toolbar-group ${className}` : "kui-control kui-toolbar-group"
      }
      {...props}
    >
      {/* `children` is destructured rather than left in the spread: JSX children do win over
          a spread `children` prop, but relying on that is a mechanism nobody wrote down. */}
      <GlassScope material={material}>
        <InToolbarGroup.Provider value>{children}</InToolbarGroup.Provider>
      </GlassScope>
    </BaseToolbar.Group>
  );
}

/* ── The overflow (§45, 2026-09-08) ───────────────────────────────────────────────────────── */

/**
 * A cluster of controls that moves into a `⋯` menu when the row runs out of room.
 *
 * The controls move into the menu from the end of the cluster. A `ToolbarButton` shows as a
 * menu item there, and uses its `aria-label` as its text. Use `useToolbarOverflow()` in your
 * own components to render a different form in the menu.
 */
export type ToolbarOverflowProps = ComponentRefusals &
  Omit<React.ComponentPropsWithoutRef<"div">, "color"> & {
    /** The accessible name of the `⋯` button. The default is `More`. */
    label?: string;
  /** The controls in the cluster, in order. The controls that don't fit show in the `⋯` menu. */
  children?: React.ReactNode;
    ref?: React.Ref<HTMLDivElement>;
  };

export type ToolbarOverflowItemProps = ComponentRefusals & {
  /**
   * How long this control stays in the row as it narrows. Higher stays longer. The default is
   * `0`. Controls of equal rank move into the menu from the end of the cluster.
   */
  rank?: number;
  /** The control. */
  children?: React.ReactNode;
};

/**
 * One control in a `ToolbarOverflow`, with a rank (2026-11-03, Kushagra: toolbars that shed by
 * rank, "yes"). As the row narrows, the lowest rank moves into the `⋯` menu first, so the
 * action the screen exists for is the last to go. It draws nothing of its own; the control
 * inside it still answers whether it is in the row or the menu.
 * Wrap one control in each: two inside one child share that child's seat, and the last to
 * report sets its rank.
 */
export function ToolbarOverflowItem({ rank = 0, children }: ToolbarOverflowItemProps) {
  const seat = React.use(OverflowSeat);
  // THE RANK IS REPORTED FROM THE SEAT, NOT READ OFF THE ELEMENT (2026-11-03). A cluster written
  // in a server component reaches this client component as elements whose `type` is a client
  // reference, so comparing `type` against this function was false in the docs app while every
  // test passed. The seat already knows its index, the way it knows its width.
  React.useLayoutEffect(() => {
    seat?.(rank);
  }, [seat, rank]);
  return <>{children}</>;
}

/** Set by each seat of a `ToolbarOverflow`: reports the rank of the item inside it. */
const OverflowSeat = React.createContext<((rank: number) => void) | null>(null);

/**
 * A cluster that collapses into a `⋯` menu when the row runs out of room.
 *
 * It measures — on mount and on resize, never at interaction time — because how full a band is
 * depends on what the current screen put in it, which no breakpoint can state. Controls that do
 * not fit render inside the menu instead, where a `ToolbarButton` draws itself as a menu row.
 */
export function ToolbarOverflow({
  label = "More",
  className,
  children,
  ref,
  ...props
}: ToolbarOverflowProps) {
  const items = React.Children.toArray(children);
  const count = items.length;
  /* Each seat's rank, reported by a `ToolbarOverflowItem` inside it while it is in the row, and
     kept, like its width, while it is in the menu. A child with no item has rank 0. */
  const ranks = React.useRef<number[]>([]);
  const reporters = React.useMemo(
    () =>
      Array.from({ length: count }, (_, i) => (rank: number) => {
        if (ranks.current[i] === rank) return;
        ranks.current[i] = rank;
        setTick((n) => n + 1);
      }),
    [count],
  );

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  /* One natural width per child, measured while that child was in the row. Hiding a child
     erases the very number that decides whether to bring it back, so the cache is the whole
     mechanism rather than an optimisation. */
  const widths = React.useRef<number[]>([]);
  const triggerWidth = React.useRef(0);
  /* Which children are in the menu, as a sorted list of indices. A string, so an unchanged set
     is an unchanged state and the effect settles. */
  const [hiddenKey, setHiddenKey] = React.useState("");
  const hidden = React.useMemo(
    () => new Set(hiddenKey === "" ? [] : hiddenKey.split(",").map(Number)),
    [hiddenKey],
  );
  /* Bumped by the resize observer. State rather than a direct call so the measurement stays in
     one place — the layout effect below — instead of existing twice. */
  const [tick, setTick] = React.useState(0);

  /* A different set of children is a different set of widths. Measured lengths keyed by index
     would otherwise survive a navigation that changed what the band holds. KEYED BY THE
     CHILDREN'S KEYS, not their count (2026-11-03 audit): a reorder kept the count, so index 1
     kept the old child's width and rank. And everything comes back into the row to be measured
     again, since a child still in the menu has no width and the effect waits for one. */
  const keys = items.map((item) => (React.isValidElement(item) ? String(item.key) : "")).join("\u0000");
  const previousKeys = React.useRef(keys);
  if (previousKeys.current !== keys) {
    previousKeys.current = keys;
    widths.current = [];
    ranks.current = [];
    if (hiddenKey !== "") setHiddenKey("");
  }

  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    /* The row's children are the visible SEATS, in the cluster's order, followed by the
       trigger. Each seat names its child's index, so a measurement lands on the right child
       whichever children are in the menu. */
    const kids = Array.from(root.children) as HTMLElement[];
    for (const el of kids) {
      const seat = el.dataset.seat;
      if (seat !== undefined) widths.current[Number(seat)] = el.offsetWidth;
    }
    const trigger = kids.find((el) => el.dataset.seat === undefined);
    if (trigger) triggerWidth.current = trigger.offsetWidth;

    const gap = Number.parseFloat(getComputedStyle(root).columnGap) || 0;
    const available = root.clientWidth;

    /* A child nobody has ever seen in the row has no width, and guessing one would be a
       decision made out of nothing. It cannot happen after the first pass, where everything
       starts visible. A seat that drew nothing is out of the flex layout entirely, so it spends
       no gap either: counting one for it would reserve room for a control that does not exist. */
    for (let i = 0; i < count; i++) if (widths.current[i] === undefined) return;
    const rowWidth = (out: Set<number>) => {
      let total = 0;
      let drawn = 0;
      for (let i = 0; i < count; i++) {
        const width = widths.current[i]!;
        if (out.has(i) || width === 0) continue;
        total += width + (drawn > 0 ? gap : 0);
        drawn += 1;
      }
      return total;
    };

    const out = new Set<number>();
    if (rowWidth(out) > available) {
      /* The trigger only exists once something is hidden, so the first pass into this branch has
         no measurement of it. The row's own height is the estimate — an icon-only control is
         about as wide as the row is tall — and the pass that follows this state change corrects
         it exactly, before paint. Nothing oscillates: whether the trigger exists at all is
         decided by the full row's width, which is arithmetic over widths that never move. */
      const budget = available - (triggerWidth.current || root.clientHeight) - gap;
      /* THE ORDER CONTROLS LEAVE IN: lowest rank first, and the end of the cluster first among
         equals, which is the order every cluster shed in before ranks existed. */
      const rank = (i: number) => ranks.current[i] ?? 0;
      const shedOrder = Array.from({ length: count }, (_, i) => i).sort(
        (a, b) => rank(a) - rank(b) || b - a,
      );
      for (const i of shedOrder) {
        if (rowWidth(out) <= budget) break;
        /* An empty seat costs nothing, and hiding it would put a child that draws nothing into
           the menu, where it would draw nothing either. */
        if (widths.current[i]! > 0) out.add(i);
      }
    }
    const next = [...out].sort((a, b) => a - b).join(",");
    if (next !== hiddenKey) setHiddenKey(next);
  }, [hiddenKey, count, tick]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setTick((n) => n + 1));
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const attach = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
    },
    [ref],
  );

  return (
    <div
      ref={attach}
      className={className ? `kui-toolbar-overflow ${className}` : "kui-toolbar-overflow"}
      {...props}
    >
      {items.map((item, i) =>
        hidden.has(i) ? null : (
          // THE SEAT IS THE INDEX, not an identity: it is a position in the row, and it must
          // stay put when the child inside it draws nothing. (No disable comment, because this
          // config ships no `react/no-array-index-key` rule to disable — an unknown rule name is
          // itself a lint error, which is how the comment came to fail the build it was meant to
          // quiet.)
          <div key={i} className="kui-toolbar-overflow-seat" data-seat={i}>
            <OverflowSeat.Provider value={reporters[i] ?? null}>{item}</OverflowSeat.Provider>
          </div>
        ),
      )}
      {hidden.size > 0 ? (
        <Menu>
          <MenuTrigger
            render={
              <ToolbarButton iconOnly aria-label={label}>
                {/* Self-keyed, the way `BreadcrumbEllipsis` draws its own: the second member of a
                    shape states it and the third promotes it. Filled dots, so there is no stroke
                    for the icon grid to price. */}
                <svg viewBox="0 0 16 16" aria-hidden xmlns="http://www.w3.org/2000/svg">
                  <circle cx="3.25" cy="8" r="1.25" fill="currentColor" />
                  <circle cx="8" cy="8" r="1.25" fill="currentColor" />
                  <circle cx="12.75" cy="8" r="1.25" fill="currentColor" />
                </svg>
              </ToolbarButton>
            }
          />
          <MenuContent align="end">
            {/* Each item in the menu keeps its seat's reporter, so a rank that changes while the
                menu is open still reaches the row, and an inner overflow's items never report to
                this one's seats. */}
            <InOverflow.Provider value>
              {items.map((item, i) =>
                hidden.has(i) ? (
                  <OverflowSeat.Provider key={i} value={reporters[i] ?? null}>
                    {item}
                  </OverflowSeat.Provider>
                ) : null,
              )}
            </InOverflow.Provider>
          </MenuContent>
        </Menu>
      ) : null}
    </div>
  );
}

/**
 * A `Button` that joins the toolbar's keyboard navigation. It takes every `Button` prop.
 *
 * It is `medium` by default, and `quiet` inside a `ToolbarGroup`. Set `emphasis` to override
 * both. In a floating header, set `backdrop` so that the button uses the theme's material.
 */
export type ToolbarButtonProps = ComponentRefusals & ButtonProps;

/**
 * A `Button` enrolled in the toolbar's keyboard, and the reason it cannot just be a `Button`.
 *
 * A plain button in a toolbar is its own tab stop, so a row of six is six stops. This one joins
 * the composite instead. It rests quiet inside a `ToolbarGroup` and at the system's rung outside
 * one, and a stated `emphasis` beats both. It throws outside a toolbar rather than degrading.
 */
export function ToolbarButton(props: ToolbarButtonProps) {
  const render = (props as { render?: RenderElement }).render;
  // Quiet inside a capsule, the system's rung outside one — and a stated value beats both.
  const hosted = React.use(InToolbarGroup);
  // Both contexts are read before either branch: a hook that runs on one path and not the other
  // is the oldest way to break a component.
  const overflow = React.use(InOverflow);
  const orientation = React.use(ToolbarOrientation);
  const emphasis = props.emphasis ?? (hosted ? ("quiet" as const) : undefined);

  // In a column, Up and Down belong to the toolbar. A menu trigger rendering this hands its
  // open-on-arrow handler in through `onKeyDown`; those two keys skip it and bubble to the
  // toolbar's own navigation instead.
  const incomingKeyDown = (props as { onKeyDown?: React.KeyboardEventHandler<HTMLElement> }).onKeyDown;
  const onKeyDown =
    orientation === "vertical" && incomingKeyDown
      ? (event: React.KeyboardEvent<HTMLElement>) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") return;
          incomingKeyDown(event);
        }
      : incomingKeyDown;

  /* IN THE MENU IT IS A ROW, and it already carries everything a row needs. An icon-only control
     in a band says its name in `aria-label` because there is nowhere else to put it — which is
     exactly the words a menu row wants — and its children are the artwork, which is exactly what
     `leading` holds. So nothing is written twice and nothing is converted: the same element
     answers where it is.

     What does NOT come across is every prop that prices a BOX. `iconOnly`, `emphasis`,
     `bordered` and `loading` are the button's rungs and geometry, and a row has none of them; a
     menu ranks by order and wording (menu.tsx says so on `MenuItem`). `tone` crosses only where
     both vocabularies agree, which is `destructive` — the one meaning a row may carry. */
  if (overflow) {
    const { children, disabled, onClick, className, style, tone, iconOnly, leading } = props as ButtonProps & {
      onClick?: React.MouseEventHandler<HTMLElement>;
    };
    // A button that already shows its words keeps them as the row's words, and its own leading
    // icon as the row's. Only an icon-only button's children are artwork (2026-11-11: a text
    // button's label was landing in the icon slot, and the row had no words).
    const words = iconOnly ? (props as { "aria-label"?: string })["aria-label"] : children;
    return (
      <MenuItem
        leading={iconOnly ? children : leading}
        {...(render === undefined ? {} : { render })}
        {...(disabled === undefined ? {} : { disabled })}
        {...(onClick === undefined ? {} : { onClick })}
        {...(className === undefined ? {} : { className })}
        {...(style === undefined ? {} : { style })}
        {...(tone === "destructive" ? { tone } : {})}
      >
        {words}
      </MenuItem>
    );
  }

  return (
    <BaseToolbar.Button
      // WHAT THE RENDERED ELEMENT ACTUALLY IS, asked rather than assumed (2026-09-06, found in
      // `pnpm dev` — the command this repo's history says nobody runs). It shipped as a flat
      // `false`, which tells Base UI the element is NOT a native button, so it applies the
      // non-native kit: `role="button"`, `aria-disabled`, a tab index. Our Button renders a real
      // `<button>` unless a `render` says otherwise, so the flat value was a lie in the common
      // case — a control announcing `role="button"` on top of being one, which is the 2026-08-06
      // Button-as-link finding arriving from the other side.
      //
      // `rootsInButton` is the question already written for this (system/render.ts): it follows
      // a chain of `render` props to the element that will exist, and answers false for an
      // anchor. Base UI warns loudly on the mismatch, and warned here — every law in this file
      // was green throughout, because none of them read what the element ANNOUNCES.
      nativeButton={render === undefined ? true : rootsInButton(render)}
      render={
        <Button
          {...(props as ButtonProps)}
          {...(emphasis ? { emphasis } : {})}
          {...(onKeyDown ? { onKeyDown } : {})}
        />
      }
    />
  );
}

/** A thin line between two clusters in a toolbar. Its direction is always opposite to the toolbar's. */
export type ToolbarSeparatorProps = ComponentRefusals & Omit<React.ComponentPropsWithoutRef<typeof Separator>, "orientation">;

/**
 * A hairline between two clusters, announced as a separator inside the toolbar's keyboard.
 *
 * It is the system's `Separator`, so it resolves the same colour and thickness as every other
 * rule on the page.
 */
export function ToolbarSeparator(props: ToolbarSeparatorProps) {
  return <BaseToolbar.Separator render={<Separator {...props} />} />;
}

/**
 * The title of the toolbar, at the start of the row.
 *
 * If you give it children, it shows them. If you don't, it shows the title of the `Page` in the
 * same panel after that title scrolls out of view. With no words to show, it renders nothing.
 */
export type ToolbarTitleProps = ComponentRefusals & {
  /** The title text. Leave it out to show the title of the `Page` in this panel. */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** The id of the title, so that you can point `aria-labelledby` at it. */
  id?: string;
  /**
   * The element the title IS, when it must be more than words: a panel's own title part, so one
   * heading both names the panel and sits in the row. It keeps its own element, and takes the
   * row's title size and spacing.
   */
  render?: React.ReactElement<{ className?: string; id?: string; style?: React.CSSProperties; children?: React.ReactNode }>;
};

/**
 * What the row is about, at the leading edge where macOS puts a document's name.
 *
 * Given no children it MIRRORS the page's title — the large heading that has scrolled out of
 * view — which is the whole reason a band and a page know about each other. Given children it
 * says those instead. Its type step is the row's `size`, one step above the body the system
 * owns, so a title and a message can never drift apart.
 */
export function ToolbarTitle({ className, children, style, id, render }: ToolbarTitleProps) {
  const size = useSize();
  const store = usePageScope();
  const pageTitle = usePageTitle(store);
  const mirrorRef = usePageMirror(store);
  const mirroring = children === undefined || children === null;
  const words = mirroring ? pageTitle : children;
  if (words === null || words === undefined) return null;
  const cls = className ? `kui-toolbar-title ${className}` : "kui-toolbar-title";
  // ONE ELEMENT, NOT A HEADING IN A SPAN (2026-11-03): the row's title wrapping a panel's
  // heading was a block inside phrasing content, which HTML forbids. Rendered AS the heading,
  // the element is the heading's, and the row adds its spacing and its own title step.
  if (render) {
    // A server-rendered call site hands the element over as a lazy reference (render.ts).
    const target = unwrapLazy(render as RenderElement) as typeof render;
    const own = target.props.className;
    // In the row the part is the row's title already, so it must not mark itself to be shown
    // here a second time (page.tsx, PanelTitleMarker).
    const titled = React.cloneElement(target, {
      className: own ? `${cls} ${own}` : cls,
      ...(style === undefined ? {} : { style }),
      ...(id === undefined ? {} : { id }),
      // EVERY TITLE IN A ROW IS THE ROW'S STEP (2026-11-25, Kushagra: a title in a row "should
      // be identical everywhere", "18 is the right choice"). A panel's title written in the
      // row keeps its element, so it still names the panel, and takes the row's title step
      // like the title a row shows for a page that has scrolled away. Until this it kept the
      // panel's own step, and the same words were 20px in one row and 18px in the next.
      "data-size": BAND_TITLE_STEP[size],
      children: words,
    } as Partial<typeof target.props>);
    return <SpokenTitleContext.Provider value={true}>{titled}</SpokenTitleContext.Provider>;
  }
  return (
    <Text
      // The step the SYSTEM owns for a size it also owns (§15, §25): a band's title is one
      // line the component arranges, not a composition somebody built, so it can neither rest
      // at Text's own 3 nor take a prop. It is one step ABOVE the owned body step, which is
      // what a title has over a message — derived, so the two ladders cannot drift.
      size={BAND_TITLE_STEP[size]}
      weight="medium"
      className={cls}
      {...(style === undefined ? {} : { style })}
      {...(id === undefined ? {} : { id })}
      {...(mirroring ? { "data-mirror": "", ref: mirrorRef } : {})}
    >
      {words}
    </Text>
  );
}
