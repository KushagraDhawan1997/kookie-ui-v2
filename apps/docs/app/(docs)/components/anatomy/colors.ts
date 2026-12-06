/**
 * THE ANATOMY COLOURS, one home (2026-12-01, Kushagra: "match component names to their color in
 * anatomy diagram"). One colour per part, never reused, muted toward gray. `INK` is the dark shade
 * for a label or a name; `COLORS` the see-through region fill. The code block's part names read
 * the same values, so a name in the code and its region in the drawing match.
 *
 * - padding: the pane itself (Dialog, AlertDialog, Card, Sheet, Popover content), the outer line
 * - toolbar: Toolbar, ToolbarTitle, ToolbarButton, DialogClose
 * - header: DialogTitle, DialogDescription (and the alert's title and description)
 * - body: what the body holds (ScrollArea, Stack, Field)
 * - gutter: the inner line, where words sit
 */
export const INK = {
  padding: "#8a5254",
  toolbar: "#85613f",
  header: "#665a7c",
  body: "#4c6b5b",
};

export const INK_GUTTER = "#4d6a88";

export const COLORS = {
  padding: "rgba(185,125,128,.12)",
  toolbar: "rgba(190,150,115,.20)",
  header: "rgba(140,122,165,.16)",
  body: "rgba(115,150,132,.11)",
  gutter: "rgba(105,140,175,.18)",
};

/** The same inks for a dark page: each hue lifted to read on a near-black ground, still muted. */
export const INK_DARK = {
  padding: "#d49a9d",
  toolbar: "#cfa77f",
  header: "#ad9fc6",
  body: "#91bba4",
};

export const INK_GUTTER_DARK = "#93b2d1";
