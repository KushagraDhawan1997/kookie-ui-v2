"use client";

/**
 * The sidebar's contents — plain nav groups since 2026-09-09 (Kushagra: "lets try sidebar").
 * It was a NavTree from 2026-08-26, which is a machine for DISCLOSURE, and this navigation has
 * none to do: three chapter sections, a component list and two instruments, all of it two
 * levels deep with nothing to open. Sections are headings again (`ShellNavGroup`, which is the
 * part that connects a heading to the rows under it) and every row is a `ShellNavItem` link.
 *
 * What is given up is the collapse: the component list is ~50 rows and they are all in the
 * scroller all the time. What is bought is that every destination is one press away and the
 * column has one kind of thing in it.
 *
 * A client component for exactly one reason — `usePathname`, because "you are here" is
 * information and the row announces it as `aria-current="page"` as well as painting it.
 *
 * DATA IS PASSED IN, not imported. The component registry's entries carry live React elements
 * for their examples, so importing it here would drag every documented component into the
 * client bundle to render a list of names. The layout reads both registries on the server and
 * hands this the two fields a link needs.
 */
import type * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, ShellNavGroup, ShellNavItem, ShellScroll } from "@kushagradhawan/kookie-ui-react";

import {
  AgentIcon,
  AllComponentsIcon,
  AppearanceIcon,
  BlocksIcon,
  BoardIcon,
  BuildIcon,
  ColorIcon,
  CompassIcon,
  CursorIcon,
  DepthIcon,
  DeviceIcon,
  FormIcon,
  GesturesIcon,
  IconsIcon,
  IdeaIcon,
  InstallIcon,
  KeyboardInputIcon,
  LayoutIcon,
  MaterialIcon,
  MegaphoneIcon,
  MotionIcon,
  PointerIcon,
  RadiusIcon,
  SearchIcon,
  SizeIcon,
  StructureIcon,
  TouchIcon,
  TypeIcon,
  WhatsNewIcon,
  WindowIcon,
} from "../icons";

/**
 * THE ROWS CARRY NO GLYPH. One word turns them back on and nothing else has to move.
 *
 * The table below is intact and every wrapper it names is still exported from `../icons`, so
 * this is a switch rather than a deletion — the alternative was ripping out the table and the
 * fifty-odd imports above it, which makes the way back a rewrite instead of an edit.
 *
 * What it costs while it is off: the table still references those wrappers, so the glyphs are
 * still in the client bundle. If that matters more than the easy way back, the change is to
 * delete this table and its import block; nothing else reads either.
 */
const ROW_ICONS = true;

/* ONE glyph per row, keyed by href because the section data crosses the server boundary as
   `{href, label}` (see the DATA IS PASSED IN note above) and a React component cannot ride in
   it without dragging the elements the other way. A row with no entry here renders bare — the
   lookup is optional by construction, so a new chapter or component fails nothing and simply
   shows up iconless until it is named here. */
export const NAV_ICONS: Record<string, React.ComponentType> = {
  "/build/installation": InstallIcon,
  "/foundations/appearance": AppearanceIcon,
  "/build/quickstart": BuildIcon,
  "/build/agents": AgentIcon,
  "/start/principles": IdeaIcon,
  "/foundations/color": ColorIcon,
  "/foundations/typography": TypeIcon,
  "/foundations/icons": IconsIcon,
  "/foundations/layout": LayoutIcon,
  "/foundations/scale": SizeIcon,
  "/foundations/shape": RadiusIcon,
  "/foundations/materials": MaterialIcon,
  "/foundations/depth": DepthIcon,
  "/foundations/motion": MotionIcon,
  "/foundations/interaction": CursorIcon,
  "/patterns/responsiveness": DeviceIcon,
  "/start/composition": StructureIcon,
  "/patterns/forms": FormIcon,
  "/patterns/modality": WindowIcon,
  "/patterns/navigation": CompassIcon,
  "/patterns/feedback": MegaphoneIcon,
  "/patterns/search": SearchIcon,
  "/patterns/ai": AgentIcon,
  "/inputs/touch": TouchIcon,
  "/inputs/pointer": PointerIcon,
  "/inputs/keyboard": KeyboardInputIcon,
  "/inputs/gestures": GesturesIcon,

  "/builder": BoardIcon,
  "/blocks": BlocksIcon,
  "/whats-new": WhatsNewIcon,

  "/components": AllComponentsIcon,
};

export type NavLink = { href: string; label: string };
export type NavSection = {
  id: string;
  title: string;
  links: readonly NavLink[];
};

/** One row. The href IS the identity, which is the whole current-page wiring. */
function NavRow({ href, label, current }: NavLink & { current: boolean }) {
  // CHAPTERS ONLY (2026-11-03, Kushagra: the icons "look bad, even in sidebar"). A chapter's
  // glyph names one clear idea; sixty component glyphs at 16px mixed filled and outline,
  // drawings of the thing and drawings of a use, and several read as noise. So the component
  // and block rows are words, as in Xcode's navigator, and the chapter rows keep their icon.
  const Icon = ROW_ICONS ? NAV_ICONS[href] : undefined;
  return (
    <ShellNavItem
      current={current}
      render={<Link href={href} />}
      {...(Icon ? { leading: <Icon /> } : {})}
    >
      {label}
    </ShellNavItem>
  );
}

/**
 * The instruments, in the navigation rather than only in the header.
 *
 * The BUILDER is public on purpose (LOG 2026-08-21): a system whose claim is "the guidelines
 * are enforced" owes a reader somewhere to go and watch that happen, and the builder's live
 * review is the shortest demonstration there is.
 *
 * `/preview` AND `/matrix` ARE NOT LINKED FROM HERE any more (Kushagra, 2026-08-29). Both
 * routes still exist and both are still built and law-checked — the playground law walks the
 * package's exports against what `/preview` renders, and neither is going anywhere. They are
 * simply not for a reader: one is the judging surface for a visual change and the other is a
 * cell inspector for one exact axis combination, and a docs navigation that lists them is
 * offering a stranger two rooms with nothing in them for a stranger. Someone who wants them
 * types the path.
 *
 * A plain array rather than a prop, because unlike the chapters and the components these are
 * not derived from anything — there are two of them and they are named here.
 */
const WORKBENCH: NavLink[] = [{ href: "/builder", label: "Builder" }];

export function DocsNav({
  sections,
  componentGroups,
  blocks,
}: {
  sections: readonly NavSection[];
  /** The components, one group per kind (see sidebar-groups.ts). */
  componentGroups: readonly NavSection[];
  blocks: readonly NavLink[];
}) {
  const pathname = usePathname();
  const row = (link: NavLink) => (
    <NavRow key={link.href} {...link} current={pathname === link.href} />
  );

  return (
    /* `fade` pairs with the pane's floating chrome (2026-08-30): the rows pass behind the
       wordmark row and the footer, and the fade is what keeps them legible while they do. */
    <ShellScroll fade>
      {/* The pane's chrome FLOATS over this scroller, so the nav spends the published reach
          (§27, the safe-area pattern at pane scale): the rows REST clear of the chrome and
          scroll behind it. Minus the viewport's own re-pad, because the scroller already
          insets by the pane's padding.

          NO TOP ROOM HERE SINCE 2026-12-09 (Kushagra: "Where is this extra space above getting
          started coming from"). Since 2026-12-06 the pane's own scroller starts its content one
          section gap under a floating band (shell.css), so the reach stated here as well put
          "Getting started" 49px lower than that gap. The parent sets the gap; the nav says none. */}
      <Box
        style={{
          paddingBlockEnd:
            "calc(var(--kui-pane-inset-block-end) - var(--kui-sf-p))",
        }}
      >
        {sections.map((section) => (
          <ShellNavGroup key={section.id} label={section.title}>
            {section.links.map(row)}
          </ShellNavGroup>
        ))}
        {/* Components in groups of things changed together (2026-12-01, Kushagra), each its
            own heading like the chapter sections. "All components" keeps the Components
            heading of its own above them, so it never reads as part of the first group. */}
        <ShellNavGroup label="Components">
          {row({ href: "/components", label: "All components" })}
        </ShellNavGroup>
        {componentGroups.map((group) => (
          <ShellNavGroup key={group.id} label={group.title}>
            {group.links.map(row)}
          </ShellNavGroup>
        ))}
        {/* Blocks are a flat list like the components (2026-09-19, Kushagra): every block is
            one press away, and the index keeps its row as the components' does. */}
        <ShellNavGroup label="Blocks">
          {row({ href: "/blocks", label: "All blocks" })}
          {blocks.map(row)}
        </ShellNavGroup>
        <ShellNavGroup label="Workbench">
          {WORKBENCH.map(row)}
        </ShellNavGroup>
      </Box>
    </ShellScroll>
  );
}
