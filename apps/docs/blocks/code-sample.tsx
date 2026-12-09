/**
 * The code-sample BLOCK: a labelled, copyable, annotatable code figure. The first entry in
 * the blocks registry (`blocks/index.tsx`), and the one the docs themselves consume — every
 * MDX fence and every example's source renders through this file, so the block ships with a
 * real consumer rather than a demo.
 *
 * WHAT A BLOCK IS HERE (THESIS §6): copied source, not published code — and copy-paste is
 * only safe when the copied file makes no design decisions of its own. shadcn's copy-paste is centerless *by construction* because the decisions travel
 * in the copy; here every colour, distance and step resolves through the package, so the
 * center stays in the dependency and the copy carries only arrangement and behaviour.
 * Behaviour is allowed (the copy button's state, the expand control); invented values are not.
 *
 * THE FIVE JOBS: show (the element), name (the header's label or title), take (the copy
 * button), point (the author's annotations — line and word highlight, focus, diff, error
 * marks), and bound (`maxLines`, scroll-not-clip, expand as convenience).
 * Everything else the ecosystem ships is another component wearing this one's name (code
 * groups are Tabs; preview is the Example frame) or decoration (window chrome, icons).
 *
 * THE CHROME'S SHAPE: a NAME is the title of a Toolbar above the code, with the copy button at
 * its end, both on the box's outer line. With no name, the copy button is a Toolbar of its own
 * floating over the code's top-right corner. Show all floats bottom-centre. All of it is GLASS
 * (`backdrop`), because the controls float over code or sit in the box's band.
 * SIZE PRICES EVERYTHING — pane, code step, label, copy and expand buttons all ride one
 * index — the ownership rule (§25, §30).
 *
 * WHAT THE COPY BUTTON HANDS OVER IS THE STRIPPED SOURCE — `plainText(lines)`, the code with
 * every `[!code …]` annotation removed, derived from the same tokens the paint renders, so
 * the clipboard and the pixels cannot disagree. Diff markers are real spans (a pseudo cannot
 * coexist with the line-number counter) but `aria-hidden` and `user-select: none`, so neither
 * assistive technology nor a drag-selection ever meets them.
 *
 * Async, and therefore server-only: tokenizing is build-time work, so a code fence costs the
 * reader nothing but the markup it produces. The client components are the copy button and,
 * only when the bound binds, the expand control.
 */
/* THE STYLESHEET IS IMPORTED BY THE FILE THAT EMITS ITS CLASSES. Import it anywhere else and
   deleting that file stops pulling `code.css` in — `.kd-line` stops being a block, every line
   of every fence runs together onto one line, and a type checker sees nothing wrong. The
   classes below are this file's, so the import is this file's; a law in `blocks.test.tsx`
   pairs the two. */
import "./code.css";

import * as React from "react";
import {
  CodeBlock,
  type Size,
  Surface,
  Toolbar,
  ToolbarTitle,
} from "@kushagradhawan/kookie-ui-react";

import { CopyButton } from "./copy-button";
import { Expandable } from "./expandable";
import {
  isLang,
  leadingColumns,
  plainText,
  tokenize,
  type CodeLine,
  type Lang,
} from "./highlight";

/** What the header row calls each language. The grammar's id is a tool's name for it
    (`tsx`, `bash`); this is the reader's. */
const LANG_LABEL: Record<Lang, string> = {
  tsx: "TSX",
  ts: "TypeScript",
  jsx: "JSX",
  js: "JavaScript",
  css: "CSS",
  json: "JSON",
  bash: "Terminal",
  html: "HTML",
  mdx: "MDX",
};

/**
 * How many lines a well shows before it bounds itself.
 *
 * It is a DEFAULT rather than a per-call-site prop because the fault it fixes is the one
 * nobody remembers to fix: a fence or an example runs long, the page becomes a mile of
 * scrolling code, and the author who wrote it never sees the page it landed on. A bound is
 * not a property of any one route, so the number lives here and no call site states it.
 *
 * NOT SILENT: bounded means SCROLLABLE, and the expand control names what it is holding back
 * ("Show all N lines"), so nothing is hidden without saying how much.
 *
 * An unbounded well is `maxLines={Infinity}` — deliberately awkward, because wanting one is
 * rare and the reason should be visible at the call site.
 */
export const CODE_MAX_LINES = 24;

/**
 * How much a bound has to be holding back before it is worth a control.
 *
 * Binding at ONE line over puts a button on the page, a scroll region under it and a press
 * between the reader and one line of code. The chrome cost is fixed and the saving is not, so
 * below some overflow the bound spends more than it buys — and what it spends is not pixels,
 * it is a press.
 *
 * A SHARE OF THE BOUND, not a second stated number, and the share is what makes it right at
 * both ends. An absolute slack would override an explicit small bound: a call site asking for
 * `maxLines={2}` has said something deliberate, and hiding three lines there DOUBLES what is
 * on screen — worth pressing for — while hiding three against 24 is noise. One third: six at
 * the default, so 25 to 32 lines show whole and 33 bounds to 24.
 *
 * `Infinity` stays unbounded by arithmetic rather than by a branch: no count exceeds it.
 */
export const CODE_BOUND_SLACK = (maxLines: number) => Math.ceil(maxLines / 3);

export type CodeSampleProps = {
  code: string;
  lang: string;
  /** One index for the whole figure: the pane, the code step, the label and both buttons. */
  size?: Size;
  /** A file path, when the sample IS a file. Replaces the language label, because where the
      code lives is more use than what it is written in once you can see it. */
  title?: string;
  /** Suppress the header row. For the rare fence that is one word long, where a label and a
      copy button are more chrome than content. */
  bare?: boolean;
  /** Fence meta for Shiki's own directives — `{1,3-5}` highlights lines, `/word/` highlights
      a word. The chrome facts (`title`, `lineNumbers`, `maxLines`, `bare`) are real props;
      the MDX fence adapter parses them out of the meta string with `parseMeta`. */
  meta?: string;
  /** Number the lines. CSS counters — never markup, so never in a selection or the copy. */
  lineNumbers?: boolean;
  /** Bound the well to this many lines. Bounded means scrollable (see the element); an
      expand button appears only when the code actually exceeds the bound. Defaults to
      `CODE_MAX_LINES`; `Infinity` opts out. */
  maxLines?: number;
  /** The sample is already inside a pane, so the well draws none of its own — see the element.
      A well inside a ground is the same ground twice. */
  hosted?: boolean;
};

/**
 * WHICH PART OF A PANEL EACH COMPONENT IS, so a reader can scan a sample's anatomy: the pane,
 * its toolbar, its header and its body. A component name in the code takes its part's colour
 * from `--kd-part-<part>` (`code.css`).
 * With no colour stated, or for a name not listed here, it keeps the theme's colour.
 */
export const CODE_PARTS: Record<string, "padding" | "toolbar" | "header" | "body"> = {
  Dialog: "padding",
  DialogContent: "padding",
  AlertDialog: "padding",
  AlertDialogContent: "padding",
  Card: "padding",
  Sheet: "padding",
  SheetContent: "padding",
  Popover: "padding",
  PopoverContent: "padding",
  Toolbar: "toolbar",
  ToolbarTitle: "toolbar",
  ToolbarButton: "toolbar",
  ToolbarGroup: "toolbar",
  DialogClose: "toolbar",
  SheetClose: "toolbar",
  PopoverClose: "toolbar",
  DialogTitle: "header",
  DialogDescription: "header",
  AlertDialogTitle: "header",
  AlertDialogDescription: "header",
  SheetTitle: "header",
  SheetDescription: "header",
  PopoverTitle: "header",
  PopoverDescription: "header",
  ScrollArea: "body",
  Stack: "body",
  Flex: "body",
  Grid: "body",
  Box: "body",
  Field: "body",
  FieldLabel: "body",
  FieldDescription: "body",
  FieldError: "body",
  Text: "body",
  Heading: "body",
};

/* THE REST STEPS BACK, so the component names are what a scan finds: props, values and
   keywords take `--kd-code-quiet`, brackets `--kd-code-faint`, and a component name with no part
   `--kd-code-plain` (`code.css`), so only the parts carry colour. With
   neither stated, every token keeps the theme's colour. */
const QUIET = /--code-token-(?:keyword|string|string-expression|function|link)\b/;
const FAINT = /--code-token-punctuation\b/;

function tokenColor(token: CodeLine["tokens"][number]): string | undefined {
  const color = token.color;
  if (!color) return color;
  if (color.includes("--code-token-constant")) {
    const part = CODE_PARTS[token.text];
    return part ? `var(--kd-part-${part}, ${color})` : `var(--kd-code-plain, ${color})`;
  }
  if (QUIET.test(color)) return `var(--kd-code-quiet, ${color})`;
  if (FAINT.test(color)) return `var(--kd-code-faint, ${color})`;
  return color;
}

/** One rendered line: a block-level span carrying the author's flags as classes, so the
    theme (`code.css`) owns every colour and this file owns none. */
/**
 * THE SPACE BETWEEN SIBLING ELEMENTS, so a sample's anatomy reads in one scan (RULES 11: the gap
 * inside a group is at least two steps smaller than the gap around it). A gap appears only
 * between siblings where at least one spans more than one line, a block: one-line siblings stay
 * tight as one group. Children of a pane (Dialog, DialogContent, Card: its trigger, content,
 * toolbars and scroll area) take the larger gap; blocks deeper inside a part take the smaller.
 * Visual only: no line is added, so the numbers and the copy are the code's own.
 */
const LAYOUT = new Set(["Stack", "Flex", "Grid", "Box"]);

function siblingGaps(lines: readonly CodeLine[]): Map<number, "pane" | "inner"> {
  const text = lines.map((line) => line.tokens.map((token) => token.text).join(""));
  const depth = (t: string) => t.length - t.trimStart().length;
  const opens = (t: string) => /^<([A-Z][A-Za-z0-9.]*)/.exec(t.trim())?.[1];
  const oneLine = (t: string) => {
    const s = t.trim();
    if (/\/>$/.test(s)) return true;
    const both = /^<([A-Z][A-Za-z0-9.]*)\b.*<\/([A-Z][A-Za-z0-9.]*)>$/.exec(s);
    return Boolean(both && both[1] === both[2]);
  };
  const gaps = new Map<number, "pane" | "inner">();
  for (let i = 1; i < text.length; i++) {
    if (!opens(text[i]!)) continue;
    const d = depth(text[i]!);
    let j = i - 1;
    while (j >= 0 && text[j]!.trim() === "") j--;
    if (j < 0 || depth(text[j]!) !== d) continue;
    const prev = text[j]!.trim();
    // The previous sibling's first line: the closest line above at this depth that opens a tag.
    let start = j;
    if (!opens(prev)) {
      if (!(prev.startsWith("</") || prev === "/>")) continue;
      start = -1;
      for (let k = j - 1; k >= 0; k--) {
        if (depth(text[k]!) === d && opens(text[k]!)) {
          start = k;
          break;
        }
      }
      if (start < 0) continue;
    } else if (!oneLine(prev)) {
      continue; // the line above opens a parent written at this depth: not a sibling
    }
    const prevBlock = start !== j;
    const thisBlock = !oneLine(text[i]!);
    if (!prevBlock && !thisBlock) continue;
    // The element that holds them, and the one that holds that: a layout box written straight
    // inside a pane (a Card's Stack) is the pane's column, so its children are the pane's too.
    const holder = (from: number, below: number) => {
      for (let k = from; k >= 0; k--) {
        if (depth(text[k]!) < below && opens(text[k]!)) return k;
      }
      return -1;
    };
    const p1 = holder(start - 1, d);
    const parent = p1 < 0 ? undefined : opens(text[p1]!);
    const p2 = p1 < 0 ? -1 : holder(p1 - 1, depth(text[p1]!));
    const grand = p2 < 0 ? undefined : opens(text[p2]!);
    const column = parent !== undefined && LAYOUT.has(parent) && grand !== undefined && CODE_PARTS[grand] === "padding";
    gaps.set(i, (parent && CODE_PARTS[parent] === "padding") || column ? "pane" : "inner");
  }
  return gaps;
}

function Line({ line, marker, gap }: { line: CodeLine; marker: boolean; gap?: "pane" | "inner" | undefined }) {
  const classes = ["kd-line"];
  if (gap === "pane") classes.push("kd-line-gap");
  if (gap === "inner") classes.push("kd-line-gap-inner");
  if (line.highlight) classes.push("kd-line-highlight");
  if (line.add) classes.push("kd-line-add");
  if (line.remove) classes.push("kd-line-remove");
  if (line.focus) classes.push("kd-line-focus");
  if (line.level) classes.push(`kd-line-${line.level}`);

  /* THE LINE'S OWN INDENT, handed to the stylesheet as a column count.

     This is the one thing about a wrap that CSS cannot work out for itself: a continuation
     belongs under the line it continues, and where that line STARTS is inside its own text.
     A stylesheet can only hang from the pane's wall, which puts every continuation at column
     zero — reading as a shallower nesting level than the line it belongs to, which is worse
     than not hanging at all.

     Written only where there is one, so an unindented line grows no attribute and the
     stylesheet's own default answers for it. */
  const indent = leadingColumns(line);

  return (
    <span
      className={classes.join(" ")}
      {...(indent
        ? { style: { "--kd-indent": `${indent}ch` } as React.CSSProperties }
        : {})}
    >
      {marker ? (
        // A real span rather than a pseudo — the ::before slot belongs to the line-number
        // counter. Hidden from AT and from selection; the copy path never sees it because
        // copy text is derived from tokens, and this is not one.
        <span className="kd-line-marker" aria-hidden>
          {line.add ? "+" : line.remove ? "−" : ""}
        </span>
      ) : null}
      {line.tokens.map((token, index) => (
        <span
          key={index}
          className={token.word ? "kd-word" : undefined}
          style={{
            color: tokenColor(token),
            ...(token.italic ? { fontStyle: "italic" } : null),
          }}
        >
          {token.text}
        </span>
      ))}
    </span>
  );
}

/**
 * Tokenize, then render. The split exists because tokenizing is SERVER work and rendering is
 * not: a docs page with live controls rewrites one token's text when a control moves, and it
 * cannot call Shiki to do it — so the view below takes lines that are already
 * tokenized and is an ordinary synchronous component that a client component may render.
 *
 * One renderer, not two. The alternative is a second component painting `.kd-line` markup for
 * the live case, which is the shape this repo's own rule forbids: a mechanism with two
 * implementations owes a law that they agree, and the cheaper answer is to have one.
 */
export async function CodeSample({ code, lang, meta, ...view }: CodeSampleProps) {
  // An unlisted language would tokenize as plain text, which renders exactly like a fence
  // nobody got round to labelling — a silent downgrade. The docs law walks fences against
  // LANGS so this throw is a backstop rather than the enforcement, but a backstop that says
  // which fence and which language is worth the two lines.
  if (!isLang(lang)) {
    throw new Error(
      `Unknown code language "${lang}". Add it to LANGS in highlight.ts, or fix the fence.\n${code.slice(0, 80)}`,
    );
  }
  const { lines, focused, diff } = await tokenize(code, lang, meta);
  return <CodeSampleView lines={lines} focused={focused} diff={diff} lang={lang} {...view} />;
}

export type CodeSampleViewProps = Omit<CodeSampleProps, "code" | "meta"> & {
  /** Already tokenized. The one thing the view cannot do for itself. */
  lines: readonly CodeLine[];
  /** Some line said `[!code focus]`, so the rest stand down. */
  focused: boolean;
  /** Some line is an add or a remove, so every line gets a marker gutter. */
  diff: boolean;
};

export function CodeSampleView({
  lines,
  focused,
  diff,
  lang,
  size = "2",
  title,
  bare,
  lineNumbers,
  maxLines = CODE_MAX_LINES,
  hosted,
}: CodeSampleViewProps) {
  const copyText = plainText(lines);

  const paneClasses = [
    lineNumbers ? "kd-numbered" : null,
    focused ? "kd-focused" : null,
  ].filter(Boolean);
  const className = paneClasses.length ? paneClasses.join(" ") : undefined;

  const gaps = siblingGaps(lines);
  const content = lines.map((line, index) => (
    <Line key={index} line={line} marker={diff} gap={gaps.get(index)} />
  ));

  // The bound binds only when the code exceeds it BY ENOUGH TO BE WORTH A PRESS — decided
  // here, from the line count the renderer already holds, never by measuring the DOM (v1's
  // defect class). Under the slack the well simply shows everything: the alternative, bounding
  // without the button, would hide lines while saying nothing, which is the one thing the
  // bound's own sentence forbids.
  const bounded = lines.length > maxLines + CODE_BOUND_SLACK(maxLines);

  // The copy button FLOATS top-right over the pane, as glass: a floating control over content
  // takes `backdrop`. It hangs from a positioned wrapper OUTSIDE the pane (inside, it breaks
  // the scroller's bleed — see the element), offset by the same inset token the pane pads with,
  // so it rests exactly one inset off the corner.
  /* The NAME FLOATS OVER THE PANE TOO, as the mirror of the copy button: same corner, same
     inset, opposite side, same material.

     A PATH IS COPIABLE AND A LANGUAGE IS NOT, so the two are not one component. `examples/
     dialog.tsx` is a thing you want in your clipboard — it is how you find the file — so it is
     the same `CopyButton` the code uses, with the path as both its label and its payload. A
     language name is a caption: there is nothing to copy and nothing to press, so it stays an
     inert `Chip`. They look different because they DO different things, which is this
     system's own rule rather than an inconsistency to tidy away.

     The chip keeps `backdrop` and the button takes it by construction, so both resolve the
     theme's material — and the atom family paints the same ring and rim the button does,
     which is what makes the two read as one kind of chrome. */
  /* A LANGUAGE IS LABELLED ONLY WHERE THE LABEL CHANGES WHAT YOU DO.

     Every fence on this site that is not a shell command is source you paste into a file, and
     `TSX` on a React library's docs is a label that is always true — it says nothing, on every
     fence. `Terminal` is the one that survives: it tells a reader the lines go
     in a shell rather than in their editor, which is the only thing here a reader could get
     wrong. CSS, JSON and HTML are unlabelled for the same reason as TSX — a stylesheet looks
     like a stylesheet, and knowing which file it belongs in is a question the prose around it
     answers, not a chip.

     Keyed on `bash` rather than on a list, so adding a language does not silently add a label:
     a new one has to argue its way in here. */
  const name = title ?? (lang === "bash" ? LANG_LABEL[lang] : null);

  /* THE COPY BUTTON, WHEN THERE IS NO NAME: a real Toolbar holding only copy, floating over
     the code's top-right corner on the box's outer line. The code scrolls under it and starts
     where it always does: no band is reserved. The empty first child holds the reading wall,
     because a toolbar cannot guess which side its one control belongs on. */
  const topbar = (
    <Toolbar size="3">
      <span />
      <CopyButton code={copyText} size="3" iconOnly />
    </Toolbar>
  );

  const named = name !== null;
  /* A NAMED SAMPLE IS A BOX WITH A ROW: the well inside it is hosted and bare, so the box is
     drawn once and the copy button is the row's. */
  const wellHosted = hosted || named;
  const wellBare = bare || named;

  /* THE NUMBER COLUMN IS AS WIDE AS THE LONGEST NUMBER, so the digits start on the box's text
     line and the code starts a small step after them (see `code.css`). */
  const digits = lineNumbers
    ? ({ "--kd-digits": String(lines.length).length } as React.CSSProperties)
    : undefined;

  const well = (
    <>
      {bounded ? (
        <Expandable
          size={size}
          maxLines={maxLines}
          lineCount={lines.length}
          topbar={wellBare ? undefined : topbar}
          {...(wellHosted ? { hosted: true } : {})}
          className={className}
          style={digits}
        >
          {content}
        </Expandable>
      ) : (
        <CodeBlock
          size={size}
          {...(wellBare ? {} : { topbar })}
          {...(wellHosted ? { hosted: true } : {})}
          {...(className ? { className } : {})}
          {...(digits ? { style: digits } : {})}
        >
          {content}
        </CodeBlock>
      )}
    </>
  );

  /* THE NAME IS THE ROW'S TITLE. A named sample is a box: a Toolbar first, holding the name as
     an ordinary `ToolbarTitle` in the text face (mono at a title's size reads too big) and the
     copy button at its end, both on the box's outer line. The code starts one padding step
     under the row, and the box sets that gap. */
  if (name === null) return well;

  return (
    <Surface size={size} className="kd-figure">
      <Toolbar size="3">
        <ToolbarTitle>{name}</ToolbarTitle>
        <CopyButton code={copyText} size="3" iconOnly />
      </Toolbar>
      {well}
    </Surface>
  );
}
