/**
 * The specimen BLOCK: a live component and its source, as ONE figure.
 *
 * ONE CONTAINER, NOT TWO SIBLINGS. The obvious alternative is a Card holding the specimen and
 * a code well beneath it, a step apart, with the gap meant to make them read as one figure. It
 * does not: two boxes a step apart are two boxes, and the reader has to be TOLD they belong
 * together. The argument against a single container — that "two wells stacked read as one
 * region rather than as a thing and its source" — is sound about two WELLS, and says nothing
 * about one pane holding both, which is what every peer ships and what this is.
 *
 * THE ARRANGEMENT: one ground box. Its top is the preview area, edge to edge, in a Card's
 * material with no shadow; the code sits under it on the ground, one padding step down. The
 * figure's settings and copy float over the preview's top-right corner as one glass group in a
 * real Toolbar, on the box's outer line.
 *
 * IT IS A BLOCK AND NOT A DOCS COMPONENT, which took one change to be true. The pairing lived
 * in `app/(docs)/example.tsx` and could not be copied, because it read its source off disk
 * with `process.cwd()` — a docs-app assumption no copied file can carry. That read stays in
 * the docs app; this file takes `children` and a `code` string, which is the whole difference
 * between a block and a page component. `Example` is now a thin wrapper that does the reading.
 *
 * WHOSE PANE IS THE SPECIMEN'S: a component that IS a pane (Card, Surface, Composer) must not
 * be wrapped in another one — the docs shipped card-inside-card on four component pages for
 * weeks because nothing static could see it. The caller states it with `pane={false}` rather
 * than this file guessing, because the answer lives in the caller's own subject: the docs
 * derive it from the example's source, and a consumer knows what they are passing.
 */
import * as React from "react";
import { Box, Card, Flex, Surface, Toolbar, ToolbarGroup, type Size } from "@kushagradhawan/kookie-ui-react";

/**
 * The index the figure's chrome row rests at, and the one home for it.
 *
 * A `Toolbar` prices every control in it, so the copy button, the props trigger and everything
 * inside the panel that trigger opens all resolve from this one number. It is EXPORTED because
 * one consumer needs it as a value rather than by inheritance: the props panel lays its rows out
 * on a grid, and a grid track is a length, so that file has to name the step the controls in it
 * will land on. It named `2` while this said `3` for a day — see `playground.tsx`.
 */
export const FIGURE_CHROME_SIZE = "3" as const;

import { CodeSampleView } from "./code-sample";
import { CopyButton } from "./copy-button";
import { FileTabs, type TabbedFile } from "./file-tabs";
import { plainText, tokenize, type Lang } from "./highlight";

/** One file in the figure's code half. Several get a file picker above the code; one gets none. */
export type SpecimenSource = {
  /**
   * What a reader calls this file. Required once there are several, because it is the segment's
   * label; optional for a single source, where the figure shows no name at all (a docs example's
   * path is a fact about this repo and tells a reader nothing about where the code goes).
   */
  name?: string;
  code: string;
  /** The fence language, as `code-sample` spells them (`tsx`, `ts`, `css`, `bash`, …). */
  lang: string;
};

export type SpecimenProps = {
  /** The live thing. Rendered first, on paper, above its own source. */
  children: React.ReactNode;
  /**
   * The source shown beneath it. A LIST, because a block is allowed to be several files and a
   * figure that can only show one of them makes the page choose between showing the thing and
   * showing what to copy.
   *
   * One entry draws no file picker, because a picker with one choice says nothing.
   * Strings rather than paths: this block does not read files.
   */
  sources: readonly SpecimenSource[];
  /**
   * A control for the figure, placed beside the copy button.
   *
   * A NODE rather than a schema, because what a control IS belongs to whatever is driving the
   * specimen — this block draws a figure and has no opinion about what can be tuned in it. The
   * docs pass a trigger that opens their knobs; a copied one may pass nothing and lose not a
   * line.
   *
   * IT FLOATS OVER THE PREVIEW, in the glass group beside the copy button. Two arrangements judged
   * out: knobs inline in this row (they wrap into three lines and push the specimen down the
   * figure) and a panel column beside the stage (it takes a third of the width from the thing
   * the page is about, and leaves an empty column under itself on any page with two knobs).
   * What both pay for is a promise nobody asked for — that every axis is visible at rest. The
   * axes are already written out in the page's own Axes section; the figure is where you TRY
   * them.
   */
  controls?: React.ReactNode;
  /**
   * Paint something behind the specimen — a CSS `background` shorthand.
   *
   * It exists for the glass case: `backdrop` says content passes BEHIND a pane, so a glass
   * specimen over a flat ground has nothing to refract and the material reads as switched off.
   * The VALUE comes from the caller because a copied block may not depend on this site's own
   * photograph.
   */
  stageBackground?: string;
  /** One index for the whole figure: the ground, the paper, the code step and the chrome. */
  size?: Size;
  /**
   * Does the specimen bring its own pane? `false` leaves the preview area as the grey ground,
   * for a Card or anything else that already draws a box, so the example's card is the only one.
   */
  pane?: boolean;
  /**
   * Does the subject take the stage's whole measure?
   *
   * The stage centres what it holds, which is right for a control and wrong for a REGION. A
   * footer, a page section, an app frame — anything whose own layout answers to how much room it
   * has — is a flex item under that centring, so it shrink-wraps to its content and then decides
   * its layout against the width it just chose. Measured: a footer demo comes out 454px wide
   * inside a 684px stage, and its column count follows the smaller number — two columns in a
   * figure with room for three, with nothing on the page to say why.
   *
   * So the stage stretches its subject on the inline axis and keeps centring it on the block
   * one, which is the same stage with one axis released rather than a second arrangement.
   * Stated by the caller for `pane`'s own reason: whether a subject is a region is a fact about
   * the subject, and this file has only a rendered element to look at.
   */
  fill?: boolean;
  /**
   * Number the code's lines. ON by default in a figure, which is the one place this block
   * differs from the standalone code sample beneath it: a figure's source is a whole file or a whole example, and a reader
   * pointing at it — in a comment, in a message, in their own head — needs somewhere to point.
   * A fence inside a sentence is usually two lines with nothing to count.
   *
   * CSS counters all the way down, so the digits are never in the markup, never in a selection
   * and never in what the copy button hands over — `code.css` carries that, and this prop only
   * decides whether the class is on.
   */
  lineNumbers?: boolean;
  /** Bound the code to this many lines. Bounded means scrollable, with an expand control.
      Unset, the well's own `CODE_MAX_LINES` applies — a figure whose source runs long bounds
      itself, which is the fault no call site remembers to fix. */
  maxLines?: number;
  /**
   * The floor under the specimen's half of the figure. A CSS length, so a figure whose subject
   * is genuinely tall can say so.
   *
   * It exists because most subjects are small. A single switch or a row of chips makes a pane
   * barely taller than the control, and the figure then reads as a caption strip rather than
   * as a stage — and a page of them has no rhythm at all,
   * because every figure is a different height for reasons the reader cannot see.
   */
  minHeight?: string;
};

/* THE WRAPPER IS THE ONE PLACE THAT TOKENIZES. Tokenizing once for the paint and again for
   the clipboard is two renderings of one list held together by a comment; splitting wrapper
   from view means `plainText` reads the same `lines` the view paints, and the guarantee is
   structural rather than argued. */

export async function Specimen({ sources, ...view }: SpecimenProps) {
  const files = await Promise.all(
    sources.map(async (source) => {
      const { lines, focused, diff } = await tokenize(source.code, source.lang as Lang);
      return {
        ...(source.name === undefined ? {} : { name: source.name }),
        lines,
        focused,
        diff,
        copyText: plainText(lines),
        lang: source.lang,
      };
    }),
  );
  return <SpecimenView files={files} {...view} />;
}

export type SpecimenViewProps = Omit<SpecimenProps, "sources"> & {
  /** Already tokenized — see `CodeSample`'s own split for why the two halves exist. */
  files: readonly (Omit<TabbedFile, "name"> & { name?: string })[];
};

export function SpecimenView({
  children,
  files,
  controls,
  stageBackground,
  size = "2",
  pane = true,
  fill = false,
  lineNumbers = true,
  maxLines,
  // Two steps of the palette's gutter band: arithmetic on a token, never a picked length.
  minHeight = "calc(2 * var(--layout-space-12))",
}: SpecimenViewProps) {
  /* ONE BOX. The figure is a ground: its top is the PREVIEW AREA, running edge to edge and
     reaching the box's top corners, and the code sits under it on the ground. The preview area
     wears a Card's material (its fill and its light) and casts nothing: it is the top of the
     box, not an object lying on it. Its straight bottom edge runs the full width, and the box's
     own clip rounds its top corners, so it states no corner of its own.

     An example that is already a card (`pane={false}`) keeps the grey ground under it, so its
     card is the only card. A picture fills the whole preview area, and the subject keeps its
     inset on top of it.

     THE STAGE CENTRES ITS SUBJECT on both axes, and `fill` releases the inline one for a
     region whose layout answers to the room it has. */
  const stage = (
    <Flex
      className="kd-figure-stage"
      {...(fill
        ? { direction: "column" as const, justify: "center" as const, align: "stretch" as const }
        : { align: "center" as const, justify: "center" as const })}
      style={{ minBlockSize: minHeight, ...(stageBackground ? { background: stageBackground } : {}) }}
    >
      {children}
    </Flex>
  );

  const single = files.length === 1 ? files[0]! : undefined;
  const previewClass = files.length === 0 ? "kd-figure-preview kd-figure-preview-only" : "kd-figure-preview";

  return (
    <Surface size={size} className="kd-figure">
      {pane ? (
        /* The figure prices the preview from its own index: the paper is part of the frame. */
        <Card size={size} className={previewClass}>
          {stage}
        </Card>
      ) : (
        <Box className={previewClass}>{stage}</Box>
      )}
      {/* ONE FILE OR SEVERAL. One file is the code alone, with its copy in the floating group
          over the preview. Several get a row above the code: a segmented control picking the
          file, and the copy for the file it shows at that row's end. */}
      {files.length === 0 ? null : single ? (
        <CodeSampleView
          lines={single.lines}
          focused={single.focused}
          diff={single.diff}
          lang={single.lang}
          size={size}
          {...(lineNumbers ? { lineNumbers: true } : {})}
          {...(maxLines === undefined ? {} : { maxLines })}
          hosted
          bare
        />
      ) : (
        <FileTabs
          files={files.map((file, index) => ({
            ...file,
            // A segment needs a label; an unnamed file in a set says so rather than going blank.
            name: file.name ?? `File ${index + 1}`,
          }))}
          size={size}
          {...(lineNumbers ? { lineNumbers: true } : {})}
          {...(maxLines === undefined ? {} : { maxLines })}
        />
      )}
      {/* THE FLOATING GROUP: a real Toolbar over the preview's top-right corner, on the box's
          outer line. Written last so it paints over the preview without a z-index. Settings and
          the one file's copy share one glass group, because both act on the figure. With
          nothing to hold, it does not render. */}
      {single || controls ? (
        <Box className="kd-figure-float" data-float="">
          <Toolbar size={FIGURE_CHROME_SIZE}>
            <ToolbarGroup backdrop>
              {controls}
              {single ? <CopyButton code={single.copyText} size={FIGURE_CHROME_SIZE} iconOnly /> : null}
            </ToolbarGroup>
          </Toolbar>
        </Box>
      ) : null}
    </Surface>
  );
}
