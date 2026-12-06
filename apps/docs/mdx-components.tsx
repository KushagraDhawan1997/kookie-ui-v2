/**
 * Markdown, resolved into KookieUI (2026-08-21).
 *
 * This file is the whole reason the docs can use a compiler without using a framework: MDX
 * hands over an element name, and every answer here is a component from the package. A `##`
 * is a `<Heading>` on the house ladder (§15: page 8, section 7, subsection 6), a paragraph is
 * `<Text>` at the reading step, a fence is the same `CodeSample` the component pages use, a
 * rule is a `<Separator>`. Nothing in a chapter can paint a colour or invent a distance,
 * because a chapter has no vocabulary for either.
 *
 * VERTICAL RHYTHM IS THE CALLER'S, and it has to be: components never own outer spacing (the
 * non-negotiable). The chapter page puts the whole flow in a `<Stack>`, so the base distance
 * between blocks is that gap; a heading adds to it through `<Box mt>`, the sanctioned escape.
 *
 * THE RHYTHM IS STATED, because until 2026-08-25 it was not. Measured on a chapter, this file
 * produced ONE distance doing four jobs: paragraph to paragraph 12px, paragraph to code block
 * 12px, and heading to its own body 12px. A 12px gap under a 24px line is half a line, so
 * paragraphs fused into a wall and a fence read as another paragraph. Only the 36px above an
 * `h2` was differentiated at all. Differentiated rhythm is the composition brief's own rule
 * (§15) — within-group and between-group must differ by at least two layout-space steps — so
 * the renderer that publishes that rule was the one screen on the site breaking it.
 *
 * Four intervals now, each meaning exactly one thing, and each landing ON a layout-space step
 * rather than between two (`mt` composes with the flow gap, so the sum is what the eye reads):
 *
 *   sibling to sibling      16  (`FLOW_GAP` alone)          — two thirds of the 24px line
 *   heading to its body     16  (`FLOW_GAP` alone)          — a heading belongs to what follows
 *   figure, top and bottom  32  (`FIGURE_MARGIN` + gap)     — a fence is not another paragraph
 *   subsection break (h3)   40  (`mt="6"` + gap)
 *   section break (h2)      48  (`mt="7"` + gap)
 *
 * Heading space is asymmetric by 3:1, which is the brief's rule and the reason a section break
 * now reads as one instead of as a slightly larger paragraph gap.
 *
 * THE MEASURE IS SPLIT FROM THE FIGURE WIDTH, and that split is what buys both halves. Prose
 * ran 93 characters per line, measured — against a 45–75 ideal and an 80 ceiling anything
 * technical is usually granted. Narrowing the whole column would have cramped every code
 * sample, so `prose.css` gives text `--kd-measure` (40rem, measured at 80 characters) and lets
 * a figure keep the column. They share a left edge, so there is still one axis; only the right
 * edge differs, which is the arrangement HIG and Material both use for the same reason.
 *
 * EVERY ELEMENT RESOLVES TO A COMPONENT NOW. Writing the docs turned three absences nobody had
 * noticed into recorded gaps (LOG 2026-08-21), which is the pattern this repo keeps having:
 * /preview forced the composition rules, the builder forced `componentAxes`, and the canon
 * forced the prose primitives — `Link` shipped as a result, the static `Table` followed
 * 2026-08-31 (§36) taking `.kd-table` with it, and `List` closed the set 2026-09-12, taking
 * `.kd-list`.
 */
import * as React from "react";
import type { MDXComponents } from "mdx/types";
import NextLink from "next/link";
import {
  Blockquote,
  Box,
  Code,
  Heading,
  Link,
  List,
  ListItem,
  Separator,
  Stack,
  Text,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@kushagradhawan/kookie-ui-react";

import { CodeSample } from "./blocks/code-sample";
import { parseMeta } from "./blocks/highlight";
import { Example } from "./app/(docs)/example";
import { ReviewRules } from "./app/(docs)/review-rules";
import { ColorGrounds, ColorInks, ColorScales } from "./app/(docs)/color-figures";
import { IconSizes } from "./app/(docs)/icon-sizes";
import {
  FitFigure,
  AppearanceFigure,
  OneActionFigure,
  GroupingFigure,
  RankFigure,
  ToneFigure,
  SameSizeFigure,
  OwnsTheJobFigure,
  RealWordsFigure,
  MaterialsFigure,
  TypographyFigure,
  ColourFigure,
  DepthFigure,
  IconsFigure,
  InteractionFigure,
  OneFormFigure,
  CompositionFigure,
  CalendarBoardFigure,
  ControlFigure,
  CraftFigure,
  FitPersonFigure,
  ServeFigure,
} from "./app/(docs)/principle-figures";
import { nodeText, slugify } from "./app/(docs)/slug";
import type { TypeSize } from "@kushagradhawan/kookie-ui-react";

/** The distance between two ordinary siblings, and the only one this file states twice — it
    is also the distance under a heading, because those are the same relationship seen from
    two sides: a block and the block it belongs with. */
const FLOW_GAP = "5";

/** What a figure adds on EACH side, on top of the flow gap. A fence, an example and a table
    are not paragraphs, and the eye needs to be told that before it reads the contents. */
const FIGURE_MARGIN = "3";

/** A heading that carries its own anchor. The id is what the table of contents links to and
    what a URL fragment lands on, so it is computed from the rendered words through the one
    slug function both sides share (`slug.ts`).

    `marginTop` is what the level MEANS, not a decoration on it: composed with `FLOW_GAP` it
    is the break the reader is being asked to take, and the ladder above states each sum. */
function anchored(level: 2 | 3 | 4, size: TypeSize, marginTop: "3" | "5" | "7") {
  const Component = ({ children }: { children?: React.ReactNode }) => {
    const id = slugify(nodeText(children));
    const element =
      level === 2 ? <h2 id={id} /> : level === 3 ? <h3 id={id} /> : <h4 id={id} />;
    return (
      <Box mt={marginTop} className={`kd-heading kd-heading-${level}`}>
        <Heading size={size} weight="medium" render={element}>
          {children}
          {/* The "#" is drawn by prose.css, so it never lands in the heading's text. */}
          <a className="kd-anchor" href={`#${id}`} aria-label="Link to this section" />
        </Heading>
      </Box>
    );
  };
  Component.displayName = `MdxH${level}`;
  return Component;
}

/** A block that is not prose. It takes air on both sides and it keeps the column rather than
    the reading measure — `prose.css` narrows everything else. */
function Figure({ children }: { children: React.ReactNode }) {
  return (
    <Box my={FIGURE_MARGIN} className="kd-figure">
      {children}
    </Box>
  );
}

/**
 * Pull the fence apart. MDX gives `<pre>` exactly one child — a `<code>` carrying the source
 * as text and the language as `language-*` — so this reads both off that child and renders
 * `CodeSample` instead of either element. The `code` mapping below therefore never sees a
 * fenced block: it is the INLINE case only, which is why it can be `<Code>` unconditionally.
 */
function fence(props: { children?: React.ReactNode }): React.ReactElement {
  const child = React.Children.only(props.children) as React.ReactElement<{
    className?: string;
    children?: string;
    metastring?: string;
  }>;
  const className = child.props.className ?? "";
  const lang = className.replace(/^language-/, "") || "tsx";
  const code = typeof child.props.children === "string" ? child.props.children : "";
  // The fence's meta string — ```ts title="x.ts" lineNumbers maxLines=20 {1,3} /word/ —
  // put on the element by our remark plugin (MDX drops it otherwise). The chrome facts
  // become props; what parseMeta does not claim rides through to Shiki's own directives.
  const meta = parseMeta(child.props.metastring);
  /* NUMBERED UNLESS THE FENCE REFUSES (2026-09-02, Kushagra: "I want them on"). The chapters and
     the figures now agree — a reader pointing at a line has somewhere to point in both — and
     `lineNumbers=false` is what a fence says when it is one command with nothing to count.

     The default lives HERE and not in the block: numbering every sample is this site's house
     rule, and `code-sample.tsx` is copied source that must not arrive carrying it. */
  return (
    <Figure>
      <CodeSample
        code={code}
        lang={lang}
        {...(meta.title !== undefined ? { title: meta.title } : {})}
        {...(meta.bare ? { bare: true } : {})}
        {...((meta.lineNumbers ?? true) ? { lineNumbers: true } : {})}
        {...(meta.maxLines !== undefined ? { maxLines: meta.maxLines } : {})}
        {...(meta.rest ? { meta: meta.rest } : {})}
      />
    </Figure>
  );
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // A chapter never renders its own `h1` — the page does, from the registry, so the title
    // in the navigation and the title on the page are one fact. An `h1` inside a chapter is
    // a second one, and the docs law fails on it.
    // THE LADDER, and the jump between rungs is the point. §15 asks adjacent levels to differ
    // by at least 1.33x, and the old mapping (7, 6, 5 — 30, 24, 20) cleared that at neither
    // step: 1.25 and 1.20, which is a rounding error wearing a hierarchy's name. Worse at the
    // top, where a 30px `h2` sat under a 40px `h1` at 1.33 — the floor — so the 144 section
    // headings on this site out-weighed the page title they were under.
    //
    // 40 / 24 / 18 instead: 1.67 then 1.33, both real. The section heading is CALMER than it
    // was, not louder, because the 48px break above it is what says "new section" — space
    // ranks more cheaply than size, and it does not have to shout over the title to do it.
    h2: anchored(2, "6", "7"),
    h3: anchored(3, "4", "5"),
    // Unreachable: a law forbids a chapter from going deeper than `h3`. Mapped anyway, so a
    // stray heading degrades to a small one rather than to an unstyled UA `<h4>`.
    h4: anchored(4, "3", "3"),

    p: ({ children }) => (
      <Text size="3" render={<p />}>
        {children}
      </Text>
    ),

    // Reading-length prose rests LOUD (§15: full contrast is the accessible resting state
    // for reading), so emphasis appears nowhere in this file's paragraphs. `strong` is a
    // weight step, never a colour or a rung.
    strong: ({ children }) => (
      <Text weight="medium" render={<strong />}>
        {children}
      </Text>
    ),
    em: ({ children }) => <em>{children}</em>,

    // Lists: the package's own since 2026-09-12 (§15) — the `.kd-list` rules prose.css drew
    // by hand came across unchanged. A nested markdown list is a `List` inside a `ListItem`,
    // which takes its parent's step and ink with no size stated. Markdown's `start` (a list
    // written from "3.") passes through, since it changes what the numbers say.
    ul: ({ children }) => <List>{children}</List>,
    ol: ({ children, start }) => (
      <List ordered {...(start !== undefined ? { start } : {})}>
        {children}
      </List>
    ),
    li: ({ children }) => <ListItem>{children}</ListItem>,

    blockquote: ({ children }) => <Blockquote>{children}</Blockquote>,
    // A thematic break outranks a figure, so it takes more air than one: 40px a side.
    hr: () => (
      <Box my="6">
        <Separator />
      </Box>
    ),
    code: ({ children }) => <Code>{children}</Code>,
    pre: fence,

    /**
     * An internal link is `next/link`; an external one is a plain anchor that says where it
     * goes. Both are `<Text render>` for the ink and the underline arrives from prose.css —
     * §11 has planned `Link` (accent, with states) since the defaults table was written, and
     * until it ships this is the app drawing one link for itself rather than the system
     * shipping one for everybody.
     */
    a: ({ href, children }) => {
      const target = href ?? "";
      const external = /^https?:/.test(target);
      return (
        <Link
          render={
            external ? (
              <a href={target} rel="noreferrer noopener" target="_blank" />
            ) : (
              <NextLink href={target} />
            )
          }
        >
          {children}
        </Link>
      );
    },

    // Tables: the package's own since 2026-08-31 (§36) — the static table these docs drew
    // by hand in prose.css for ten days was the forcing case, and the swap is the one-import
    // kind. Markdown's `align` attribute is dropped: the package's word is `align` on the
    // head and the cell, and a chapter that needs a numeric column writes the JSX.
    table: ({ children }) => (
      <Figure>
        <Table size="2">{children}</Table>
      </Figure>
    ),
    thead: ({ children }) => <TableHeader>{children}</TableHeader>,
    tbody: ({ children }) => <TableBody>{children}</TableBody>,
    tr: ({ children }) => <TableRow>{children}</TableRow>,
    th: ({ children }) => <TableHead>{children}</TableHead>,
    td: ({ children }) => <TableCell>{children}</TableCell>,

    /**
     * Components a chapter may use by name, with no import line of its own.
     *
     * Deliberately a SHORT list. Every entry here is something a chapter cannot express in
     * markdown and the system genuinely owns — `Example` renders a real file from the example
     * registry, `ReviewRules` reads the linter's own rule set. The moment this list grows a
     * decorative member (a callout, a tip box, a coloured aside) the chapters stop being prose
     * and start being a second component library, which is exactly the drift these docs are
     * an argument against. Set-apart prose is a blockquote; the system ships one.
     */
    /* WRAPPED IN A FIGURE, like a fence. `Example` renders a live specimen, which is a block
       that is not prose by exactly the same test a code sample is — so it takes the same air
       on both sides and the same escape from the reading measure. Unwrapped it landed on the
       flow gap alone: measured on a chapter, 16px above and below against a fence's 32.

       The margin belongs here rather than on the specimen, because a component never owns its
       outer spacing (the non-negotiable) and this file is the caller — which is what the note
       at the head of this file already says about every other distance in a chapter. */
    Example: (props: React.ComponentProps<typeof Example>) => (
      <Figure>
        <Example {...props} />
      </Figure>
    ),
    ReviewRules,
    /* A prompt for the person to give their agent (2026-11-24, Kushagra: prompts sit on the
       recipe page). Shown here with a copy button; `markdown.ts` drops it from the twin, because
       an agent reading "Regroup this screen" in its own copy would take it as an order. */
    Prompt: ({ text }: { text: string }) => <Blockquote>{text}</Blockquote>,
    /* The colour chapter's figures: the palette drawn from its own tokens, in both modes. */
    ColorScales: () => (
      <Figure>
        <ColorScales />
      </Figure>
    ),
    ColorInks: () => (
      <Figure>
        <ColorInks />
      </Figure>
    ),
    ColorGrounds: () => (
      <Figure>
        <ColorGrounds />
      </Figure>
    ),
    /* The Icons chapter's size table, from the package's own `iconSize`. */
    IconSizes: () => (
      <Figure>
        <IconSizes />
      </Figure>
    ),

    /* The Principles chapter's figures: real screens on the figures' grey ground, one per principle that a
       picture shows better than words. */
    CompositionFigure: () => (
      <Figure>
        <CompositionFigure />
      </Figure>
    ),
    CalendarBoardFigure: () => (
      <Figure>
        <CalendarBoardFigure />
      </Figure>
    ),
    CraftFigure: () => (
      <Figure>
        <CraftFigure />
      </Figure>
    ),
    FitPersonFigure: () => (
      <Figure>
        <FitPersonFigure />
      </Figure>
    ),
    ServeFigure: () => (
      <Figure>
        <ServeFigure />
      </Figure>
    ),
    ControlFigure: () => (
      <Figure>
        <ControlFigure />
      </Figure>
    ),
    ColourFigure: () => (
      <Figure>
        <ColourFigure />
      </Figure>
    ),
    DepthFigure: () => (
      <Figure>
        <DepthFigure />
      </Figure>
    ),
    IconsFigure: () => (
      <Figure>
        <IconsFigure />
      </Figure>
    ),
    InteractionFigure: () => (
      <Figure>
        <InteractionFigure />
      </Figure>
    ),
    MaterialsFigure: () => (
      <Figure>
        <MaterialsFigure />
      </Figure>
    ),
    TypographyFigure: () => (
      <Figure>
        <TypographyFigure />
      </Figure>
    ),
    GroupingFigure: () => (
      <Figure>
        <GroupingFigure />
      </Figure>
    ),
    RankFigure: () => (
      <Figure>
        <RankFigure />
      </Figure>
    ),
    ToneFigure: () => (
      <Figure>
        <ToneFigure />
      </Figure>
    ),
    SameSizeFigure: () => (
      <Figure>
        <SameSizeFigure />
      </Figure>
    ),
    OwnsTheJobFigure: () => (
      <Figure>
        <OwnsTheJobFigure />
      </Figure>
    ),
    RealWordsFigure: () => (
      <Figure>
        <RealWordsFigure />
      </Figure>
    ),
    OneActionFigure: () => (
      <Figure>
        <OneActionFigure />
      </Figure>
    ),
    AppearanceFigure: () => (
      <Figure>
        <AppearanceFigure />
      </Figure>
    ),
    FitFigure: () => (
      <Figure>
        <FitFigure />
      </Figure>
    ),
    OneFormFigure: () => (
      <Figure>
        <OneFormFigure />
      </Figure>
    ),

    // Anything a chapter passes in at the call site wins over the defaults above.
    ...components,
  };
}

/** The wrapper a chapter's flow is rendered into. Exported so the chapter page and any law
    that mounts a chapter agree on the rhythm rather than each choosing one.

    `kd-prose` is what carries the reading measure onto the text blocks and lets a figure keep
    the column — see `prose.css`. The class rather than a `style` because the rule it turns on
    is a child selector, which no inline value can express. */
export function ProseFlow({ children }: { children: React.ReactNode }) {
  return (
    <Stack gap={FLOW_GAP} className="kd-prose">
      {children}
    </Stack>
  );
}
