/**
 * The canon, as DATA (ENGINEERING §1.1 — the system is data, code is a small interpreter).
 *
 * One entry per chapter. This single array is the navigation tree, the route table, the
 * previous/next chain and the subject of the coverage laws; the chapter pages are one
 * renderer over it. That is the same shape the component reference, the builder catalog and
 * the preview registry already have, for the same reason: a second list is a second thing to
 * keep in step, and this repo's failures are overwhelmingly two homes for one fact.
 *
 * METADATA LIVES HERE, NOT IN FRONTMATTER, and that is a decision (LOG 2026-08-21). Chapter
 * ORDER has to be authored — a directory listing cannot express it — so a registry exists
 * either way, and frontmatter beside it would be a second home for the same fields. Keeping
 * it in TypeScript also means `tsc` checks it: the component reference caught a documented
 * prop that had never existed exactly this way, and a markdown site would have shipped that
 * sentence.
 */
import type * as React from "react";
import type { MDXComponents } from "mdx/types";

import Installation from "../../content/build/installation.mdx";
import Theming from "../../content/foundations/appearance.mdx";
import Quickstart from "../../content/build/quickstart.mdx";
import Agents from "../../content/build/agents.mdx";
import LinterChapter from "../../content/build/linter.mdx";
import Principles from "../../content/start/principles.mdx";
import Composition from "../../content/start/composition.mdx";
import Forms from "../../content/patterns/forms.mdx";
import Modality from "../../content/patterns/modality.mdx";
import Navigation from "../../content/patterns/navigation.mdx";
import Feedback from "../../content/patterns/feedback.mdx";
import SearchChapter from "../../content/patterns/search.mdx";
import Color from "../../content/foundations/color.mdx";
import Typography from "../../content/foundations/typography.mdx";
import Icons from "../../content/foundations/icons.mdx";
import LayoutChapter from "../../content/foundations/layout.mdx";
import SizeChapter from "../../content/foundations/scale.mdx";
import Radius from "../../content/foundations/shape.mdx";
import Materials from "../../content/foundations/materials.mdx";
import Depth from "../../content/foundations/depth.mdx";
import Motion from "../../content/foundations/motion.mdx";
import States from "../../content/foundations/interaction.mdx";
import Responsiveness from "../../content/patterns/responsiveness.mdx";
import Ai from "../../content/patterns/ai.mdx";
import Touch from "../../content/inputs/touch.mdx";
import Pointer from "../../content/inputs/pointer.mdx";
import Keyboard from "../../content/inputs/keyboard.mdx";
import Gestures from "../../content/inputs/gestures.mdx";

export type SectionId = "start" | "build" | "foundations" | "patterns" | "inputs";

export type Section = {
  id: SectionId;
  title: string;
  /** What the whole section is for. Shown on the section's own index and in search. */
  blurb: string;
};

export const SECTIONS: readonly Section[] = [
  {
    /* CONCEPTS MERGED IN HERE 2026-09-09 (Kushagra: "merge getting started and concepts, lead
       with principles + vocab before installation"). The two sections were four rows and two
       rows, and the split asked a reader to decide whether they wanted ideas or instructions
       before they had either. Reading them in one run is the order that works: what the system
       believes, the words it uses, then the install — so you meet `emphasis` and `tone` as
       ideas rather than as props that appeared in a snippet. */
    id: "start",
    title: "Getting started",
    blurb:
      "Read the principles Kookie is built on, and the rules for putting components together.",
  },
  {
    id: "build",
    title: "Build",
    blurb: "Install the package, build your first screen, and set up the tools your AI agent uses.",
  },
  {
    id: "patterns",
    title: "Patterns",
    blurb:
      "Build the structures that repeat across an app, such as forms, dialogs, navigation and feedback.",
  },
  {
    id: "foundations",
    title: "Foundations",
    blurb:
      "The reference for the values every component is built from: theme, colour, type, layout, size, depth and states.",
  },
  {
    id: "inputs",
    title: "Inputs",
    blurb: "How people reach your app, by touch, pointer, keyboard and gesture, and what Kookie does for each.",
  },
];

export type Chapter = {
  /** The URL, and the registry's key: `<section>/<name>`. */
  slug: string;
  title: string;
  section: SectionId;
  /** One sentence: what a reader gets from this chapter. Used on section indexes, in the
      previous/next chain and as the page description. */
  blurb: string;
  /**
   * The work that should send a coding agent to this chapter, as a noun phrase. Optional: a
   * chapter that carries one is listed at the top of the package's AGENTS.md as "before you
   * build this, read that", and a chapter without one is reachable from the directory below
   * it. Kept to the chapters whose rules the types and the linter cannot check.
   */
  task?: string;
  /**
   * The DECISIONS.md sections this chapter publishes. The docs are a re-voicing of an
   * existing canon rather than new thinking, so a chapter that cites nothing is either a
   * chapter about nothing or a decision that never made it into the spec — the coverage law
   * treats both as failures and resolves every reference against the real document.
   */
  spec: string[];
  /** Path INSIDE `content/`. The table of contents is read from this file's source and the
      laws walk it; the `content/` prefix lives in `toc.ts` so Turbopack can scope the read
      to a subfolder rather than tracing the whole project into the server bundle. */
  source: string;
  /**
   * Example files this chapter renders with `<Example name="…" />`, named without the
   * `examples/` prefix or the extension.
   *
   * Declared rather than inferred, because the MDX compiles to a component and nothing static
   * can see which names it passes. The component reference keys its specimens by convention
   * (`examples/<slug>.tsx`), which a chapter cannot use — a chapter is not a component — so a
   * chapter states its own. Both directions are law-checked: a name here must exist in the
   * registry, and a registered example must be claimed by a component, a variant, or a
   * chapter.
   */
  examples?: string[];
  /**
   * The compiled chapter.
   *
   * Typed with its `components` prop rather than as a bare `ComponentType`, because that prop
   * is real and a law depends on it: `next build` wires the mapping automatically through
   * `mdx-components.tsx`, but the suite mounts chapters directly and has to hand the mapping
   * over itself. A bare type would make the law's own render a type error, which is how a
   * mechanism ends up asserted by a cast.
   */
  Content: React.ComponentType<{ components?: MDXComponents }>;
};

export const CHAPTERS: readonly Chapter[] = [
  /* THE IDEAS COME FIRST. Order in this array IS the order in the navigation and in
     `READING_ORDER`, so this is the whole of the decision. */
  {
    slug: "start/principles",
    title: "Principles",
    section: "start",
    blurb:
      "Six principles decide every answer Kookie gives, from target sizes to which component fits a job.",
    spec: [
      "THESIS §1",
      "THESIS §2",
      "THESIS §3",
      "THESIS §4",
      "THESIS §5",
      "THESIS §6",
    ],
    source: "start/principles.mdx",
    Content: Principles,
  },
  {
    slug: "start/composition",
    title: "Composition",
    section: "start",
    blurb:
      "Follow these steps in order to put components together into a screen. Each step says what to do, how to tell that it is done, and what usually goes wrong.",
    task: "Any screen with more than one component",
    spec: ["§15", "§11"],
    source: "start/composition.mdx",
    examples: ["composition.one-action", "composition.grouping", "composition.tone"],
    Content: Composition,
  },
  {
    slug: "build/installation",
    title: "Installation",
    section: "build",
    blurb:
      "Add the package to your app, import one stylesheet, and wrap your app in a Theme. You also add a small script so dark mode is correct on the first paint.",
    spec: ["§5", "§13"],
    source: "build/installation.mdx",
    Content: Installation,
  },
  {
    slug: "build/quickstart",
    title: "Quickstart",
    section: "build",
    blurb:
      "Build a share dialog by answering one question at a time. Each answer picks the component.",
    spec: ["§3", "§15"],
    source: "build/quickstart.mdx",
    examples: ["quickstart", "quickstart.mode", "quickstart.access", "quickstart.send"],
    Content: Quickstart,
  },
  {
    slug: "build/agents",
    title: "AI agents",
    section: "build",
    blurb:
      "An AI agent writes good code with this library when it knows which props and values the library does not accept. Turn on the tools that tell it, then check its output against the composition rules.",
    spec: ["§47", "§48"],
    source: "build/agents.mdx",
    Content: Agents,
  },
  {
    slug: "build/linter",
    title: "Linter",
    section: "build",
    blurb:
      "The linter reads your code and reports where it breaks a Kookie rule, in your editor and for your AI agent. Each report says what to use instead.",
    spec: ["§58"],
    source: "build/linter.mdx",
    Content: LinterChapter,
  },

  {
    slug: "foundations/appearance",
    title: "Appearance",
    section: "foundations",
    blurb:
      "The person chooses light or dark and contrast. Your app sets its density, shape, material and depth. A Theme carries both.",
    spec: ["§5", "§12"],
    source: "foundations/appearance.mdx",
    Content: Theming,
  },
  {
    slug: "foundations/color",
    title: "Colour",
    section: "foundations",
    blurb:
      "Choose the meaning of a colour, and the theme picks the exact value. You get twelve colour families, text colours that always stay readable, and one setting for high contrast.",
    spec: ["§7", "§11"],
    source: "foundations/color.mdx",
    Content: Color,
  },
  {
    slug: "foundations/typography",
    title: "Typography",
    section: "foundations",
    blurb:
      "Text and Heading share one nine-step scale. The step you pick and the heading level you render are two separate choices.",
    spec: ["§15", "§17"],
    source: "foundations/typography.mdx",
    examples: ["typography.rank"],
    Content: Typography,
  },
  {
    slug: "foundations/icons",
    title: "Icons",
    section: "foundations",
    blurb:
      "Use an icon when it does a job better than a word, give every icon-only button a name, and size icons with the control.",
    task: "A button, a menu row or a navigation item with an icon",
    spec: ["§4", "§8"],
    source: "foundations/icons.mdx",
    Content: Icons,
  },
  {
    slug: "foundations/layout",
    title: "Layout",
    section: "foundations",
    blurb:
      "A component never sets its own outer spacing. The container sets every distance, because only the container knows how its children relate.",
    spec: ["§3", "§12"],
    source: "foundations/layout.mdx",
    examples: ["box.container", "box.bleed"],
    Content: LayoutChapter,
  },
  {
    slug: "foundations/scale",
    title: "Scale",
    section: "foundations",
    blurb:
      "Every size prop picks a step, not a measurement. The theme decides what each step is worth on a button, a card or a heading.",
    spec: ["§4", "§16"],
    source: "foundations/scale.mdx",
    Content: SizeChapter,
  },
  {
    slug: "foundations/shape",
    title: "Shape",
    section: "foundations",
    blurb:
      "One word sets the corner radius for your whole app. Each kind of component then gets a corner that suits the size of its box.",
    spec: ["§6"],
    source: "foundations/shape.mdx",
    examples: ["shape.levels"],
    Content: Radius,
  },
  {
    slug: "foundations/materials",
    title: "Materials",
    section: "foundations",
    blurb:
      "Decide whether your app is made of solid panels or glass. One value applies to the whole app. It has an effect only where content can pass behind a surface.",
    spec: ["§10"],
    source: "foundations/materials.mdx",
    examples: ["materials.steps", "materials.own-surface"],
    Content: Materials,
  },
  {
    slug: "foundations/depth",
    title: "Depth",
    section: "foundations",
    blurb:
      "No component picks its own shadow. Decide one time whether your app has a light source, and every surface uses that decision.",
    spec: ["§5", "§11"],
    source: "foundations/depth.mdx",
    examples: ["depth.flat-and-elevated"],
    Content: Depth,
  },
  {
    slug: "foundations/motion",
    title: "Motion",
    section: "foundations",
    blurb:
      "When you hover, press or open something, the change shows at once, with no animation. Only three busy indicators move, and they slow down if you ask your system for reduced motion.",
    spec: ["§8"],
    source: "foundations/motion.mdx",
    examples: ["feedback.import"],
    Content: Motion,
  },
  {
    slug: "foundations/interaction",
    title: "Interaction",
    section: "foundations",
    blurb:
      "Every control shares one set of states: hover, press, focus, disabled and invalid. CSS controls all of them, so no JavaScript runs when you point at a control.",
    spec: ["§8", "§9"],
    source: "foundations/interaction.mdx",
    examples: ["interaction.states"],
    Content: States,
  },

  {
    slug: "patterns/forms",
    title: "Forms",
    section: "patterns",
    blurb:
      "A form is a set of labelled values and one action that saves them. Every label belongs to its field, and no field should be louder than the one beside it.",
    task: "A form, a settings page, or any field with a label",
    spec: ["§11", "§15"],
    source: "patterns/forms.mdx",
    examples: ["forms.field", "forms.choices", "forms.card", "forms.error", "forms.helper-text"],
    Content: Forms,
  },
  {
    slug: "patterns/modality",
    title: "Modality",
    section: "patterns",
    blurb:
      "Decide how much to interrupt the person who uses your app. The smallest interruption is a menu, which is open for a moment. The largest is an alert, which stops all work for one question.",
    task: "A dialog, alert, popover, menu or sheet",
    spec: ["§24", "§25"],
    source: "patterns/modality.mdx",
    examples: ["modality.undo", "modality.alert"],
    Content: Modality,
  },
  {
    slug: "patterns/navigation",
    title: "Navigation",
    section: "patterns",
    blurb:
      "You build the app frame as a pattern, not as one component that you add. The size of the window decides its shape.",
    task: "The app frame, page titles and tabs between pages",
    spec: ["§26", "§27", "§18"],
    source: "patterns/navigation.mdx",
    examples: ["shell", "navigation.segmented"],
    Content: Navigation,
  },
  {
    slug: "patterns/feedback",
    title: "Feedback",
    section: "patterns",
    blurb:
      "An interface tells you four things about its own work: it is busy, it has made progress, it finished, or it failed. This chapter shows the right way to show each one.",
    task: "Loading, progress, success, error and empty states",
    spec: ["§11", "§8"],
    source: "patterns/feedback.mdx",
    examples: ["feedback.loading", "feedback.import", "button.done", "feedback.tone", "feedback.notice"],
    Content: Feedback,
  },
  {
    slug: "patterns/search",
    title: "Search",
    section: "patterns",
    blurb:
      "Your agent answers one question for every search: where do the results show? Kookie decides the rest from the size of the window.",
    task: "A search field, a command palette or a Search page",
    spec: ["§44", "§18", "§27"],
    source: "patterns/search.mdx",
    examples: ["search.page", "search.dropdown", "command.docs-search"],
    Content: SearchChapter,
  },
  {
    slug: "patterns/responsiveness",
    title: "Responsiveness",
    section: "patterns",
    blurb:
      "Adapt your interface to the person who uses it, not only to the width of the window. Touch and mouse need different target sizes. That is a different question from how a layout reflows.",
    task: "A layout that changes with space, or a touch target",
    spec: ["§2", "§17", "§18"],
    source: "patterns/responsiveness.mdx",
    examples: ["responsiveness.container"],
    Content: Responsiveness,
  },
  {
    slug: "patterns/ai",
    title: "AI in the product",
    section: "patterns",
    blurb:
      "Kookie decides where AI lives in your app, not what it says. Pick the chat app or the assistant layout by what the person came to do.",
    task: "A chat, an assistant beside the work, or what an AI makes",
    spec: ["§27"],
    source: "patterns/ai.mdx",
    examples: ["ai.chat-app", "ai.assistant"],
    Content: Ai,
  },

  {
    slug: "inputs/touch",
    title: "Touch",
    section: "inputs",
    blurb:
      "Make targets big enough for a finger, keep text fields from zooming the page, and never depend on hover.",
    task: "A screen people use on a phone or tablet",
    spec: ["§4", "§16", "§17"],
    source: "inputs/touch.mdx",
    Content: Touch,
  },
  {
    slug: "inputs/pointer",
    title: "Pointer",
    section: "inputs",
    blurb:
      "Kookie tells a mouse from a finger, applies hover only where a pointer can hover, and keeps the cursor honest.",
    spec: ["§4", "§17"],
    source: "inputs/pointer.mdx",
    examples: ["responsiveness.pointer"],
    Content: Pointer,
  },
  {
    slug: "inputs/keyboard",
    title: "Keyboard",
    section: "inputs",
    blurb:
      "Show where focus is, move with Tab and the arrow keys, back out with Escape, and step values with the keyboard.",
    spec: ["§8", "§9"],
    source: "inputs/keyboard.mdx",
    Content: Keyboard,
  },
  {
    slug: "inputs/gestures",
    title: "Gestures",
    section: "inputs",
    blurb:
      "Give every gesture a visible control that does the same thing, and avoid adding gestures of your own.",
    spec: ["§27", "§42"],
    source: "inputs/gestures.mdx",
    Content: Gestures,
  },
];

export const BY_SLUG = new Map(
  CHAPTERS.map((chapter) => [chapter.slug, chapter]),
);

export const chaptersIn = (section: SectionId) =>
  CHAPTERS.filter((chapter) => chapter.section === section);

/** Reading order across the whole canon — sections in declared order, chapters in declared
    order within each. What previous/next walks. */
export const READING_ORDER: readonly Chapter[] = SECTIONS.flatMap((section) =>
  chaptersIn(section.id),
);

export function neighbours(slug: string): {
  prev?: Chapter | undefined;
  next?: Chapter | undefined;
} {
  const index = READING_ORDER.findIndex((chapter) => chapter.slug === slug);
  if (index === -1) return {};
  return {
    prev: READING_ORDER[index - 1],
    next: READING_ORDER[index + 1],
  };
}
