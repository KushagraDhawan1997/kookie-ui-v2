"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

import { usePageScope } from "../../system/page.tsx";
import { BackdropContext } from "../../theme/theme.tsx";
import { ScrollArea } from "../scroll-area/scroll-area.tsx";
import { ShellScroll } from "../shell/shell.tsx";

export type GroupedListProps = ComponentRefusals & {
  /** The groups, usually `RowGroup`s, and a title above them if the region has one. */
  children?: React.ReactNode;
  /** Adds a class to the outer element. */
  className?: string;
  /** Inline styles for the outer element, not for the viewport that scrolls. */
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLDivElement>;
  /** The accessible name of the list, when nothing on screen names it. */
  "aria-label"?: string;
  /** The id of an element that names the list, usually the region's title. */
  "aria-labelledby"?: string;
  /**
   * Fades the content at each edge that has more content beyond it. The default is `true`,
   * because a grouped list fills its region and rows scroll behind its bands.
   */
  fade?: boolean;
  /**
   * Set when a picture or other content sits behind the list, such as an image under a settings
   * screen. Each group's box then takes the theme's glass, the way a `Card` with `backdrop`
   * does. Unset, the list follows the nearest `<Box backdrop>` region.
   */
  backdrop?: boolean;
};

/**
 * Tells a `RowGroup` that it sits on a grouped list's ground. Only a GroupedList provides it.
 * Not exported from the package.
 */
export const GroupedListContext = React.createContext(false);

/**
 * GroupedList (2026-11-29, Kushagra: "row group is only visible on a ground"; "the region needs
 * to set it"). The body of a region whose content is grouped rows: the settings screen every
 * platform draws. It fills the region, scrolls, and paints the ground the groups' boxes sit on.
 *
 * IT IS THE REGION'S SCROLLER, because only the thing that owns an area can paint it. A list
 * inside the scroller would have to paint its parent, and decisions in this system flow down.
 * So it is a ScrollArea, the way ShellScroll is one: in a dialog, sheet or popover it stands
 * where the ScrollArea goes, and in a Shell pane where ShellScroll goes. Which one it is, the
 * region says through the page scope; the list only reads it.
 *
 * Apple's shape (UIKit's inset grouped table, SwiftUI's Form): the grouping belongs to the list,
 * never to a row or to the screen around it.
 */
export function GroupedList({ className, fade = true, backdrop, ...props }: GroupedListProps) {
  const scope = usePageScope();
  const classes = className ? `kui-grouped-list ${className}` : "kui-grouped-list";
  const Scroller = scope?.kind === "pane" ? ShellScroll : ScrollArea;
  const list = (
    <GroupedListContext.Provider value={true}>
      <Scroller {...props} fade={fade} className={classes} />
    </GroupedListContext.Provider>
  );
  // A stated backdrop opens the region for the groups inside, Card's own line (2026-12-05).
  return backdrop === undefined ? list : <BackdropContext.Provider value={backdrop}>{list}</BackdropContext.Provider>;
}
