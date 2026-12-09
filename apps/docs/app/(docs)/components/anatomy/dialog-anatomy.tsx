"use client";

/**
 * DIALOG ANATOMY (2026-11-30, Kushagra, the safe-areas thread: "add anatomy diagrams to dialog
 * page ... should be in documentation"). Moved from the scratch page he reviewed it on.
 *
 * Boxes and circles, not the real component: the drawing shows the two lines, the regions and
 * which parent sets each gap, which a live dialog cannot show. Each number below names the
 * token it stands for at size 2.
 */
import * as React from "react";

import { COLORS, INK, INK_GUTTER } from "./colors";

const OUTER = 24; // padding = the outer line: --space-6
const PAD = 15; // gutter: --kui-field-inset = --control-px-pill-2 (14) + --border-width (1)
const INNER = OUTER + PAD;
const WIDTH = 440; // --overlay-w-2, a size-2 dialog
const TITLE_SPACE = 16; // toolbar to header: --title-space-5, set by the title (step 5, kept)
const SECTION = 24; // region to region: --layout-space-6
const HEAD_GAP = 4; // title to description: --layout-space-2
const ITEM = 8; // label to box, box to note: --layout-space-3
// A panel's toolbar runs one step up: its row is --control-height-3. The body runs behind both
// floating bands and keeps this clear.
const TOP_BAND = 40;
const FOOT_BAND = 40;
// A size-2 box in the content: --control-height-2.
const CONTROL = 32;

// Hatch colour = the parent that sets the gap. Gray: the dialog. Purple: the header. Green: a
// field or group. No hatch: the caller's own gap.
const OWNER = { dialog: "90,90,90", header: "140,122,165", field: "115,150,132" };

function DialogGap({ h, on }: { h: number; on: boolean }) {
  return <div style={{ height: h, background: on ? gapHatch(OWNER.dialog) : undefined, position: "relative", zIndex: 6 }} />;
}

const dark = "#bbb";
const light = "#e2e2e2";
const box = "#f1f1f1";
const edge = "1px solid rgba(0,0,0,.45)";

const Bar = ({ w, h = 10, c = light, ml = 0 }: { w: number | string; h?: number; c?: string; ml?: number }) => (
  <div style={{ width: w, height: h, borderRadius: h / 2, background: c, marginLeft: ml, border: edge, boxSizing: "border-box" }} />
);

// ONE LINE OF TEXT AT ITS REAL LINE HEIGHT (2026-12-01, Kushagra: "Anatomy should reflect irl
// line height for text"). The row is the line box; the bar inside it stands for the glyphs.
// Measured in the real size-2 dialog: title 20px on 28, description 14px on 20, body 16px on 24.
const TYPE = { title: { lh: 28, bar: 11 }, note: { lh: 20, bar: 8 }, body: { lh: 24, bar: 9 } } as const;
// THE REAL SHAPE (2026-12-01, Kushagra: "can the anatomy draw squircle or the actual shape?").
// Read off the live size-2 components: a dialog or alert panel 64.52px, a card 51.616px, both
// with `corner-shape: squircle` (the authored corner times --kui-corner-k); a field 16px.
const squircle = (radius: number) => ({ borderRadius: radius, cornerShape: "squircle" }) as React.CSSProperties;
const PANEL_SHAPE = squircle(64.52);
const CARD_SHAPE = squircle(51.616);
const FIELD_RADIUS = 16;

const Line = ({ w, type, c, ml = 0 }: { w: number | string; type: keyof typeof TYPE; c?: string; ml?: number }) => (
  <div style={{ height: TYPE[type].lh, display: "flex", alignItems: "center" }}>
    <Bar w={w} h={TYPE[type].bar} {...(c ? { c } : {})} ml={ml} />
  </div>
);
const Dot = ({ d, c = light }: { d: number; c?: string }) => (
  <div style={{ width: d, height: d, borderRadius: d / 2, background: c, flex: "none", border: edge, boxSizing: "border-box" }} />
);

function Guides() {
  const v = (x: number, color: string, side: "left" | "right") => (
    <div style={{ position: "absolute", top: 0, bottom: 0, [side]: x, borderLeft: `1px dashed ${color}`, pointerEvents: "none", zIndex: 10 }} />
  );
  return (
    <>
      {v(OUTER, "#b9787b", "left")}
      {v(INNER, "#6f90b2", "left")}
      {v(OUTER, "#b9787b", "right")}
      {v(INNER, "#6f90b2", "right")}
    </>
  );
}


// Spacing areas (padding, gutters) are hatched; content areas (toolbar, header, body) are flat.
// THE GAP BETWEEN PARTS (2026-12-01, Kushagra: "the inter component spacing is too much to show
// using the hatch, we can try lightening the hatch"). Lighter than the padding's hatch, so the
// parts read first and the gaps only on a second look.
const gapHatch = (rgb: string) => `repeating-linear-gradient(45deg, rgba(${rgb},.12) 0 1px, transparent 1px 6px)`;

const hatch = (rgb: string) =>
  `repeating-linear-gradient(45deg, rgba(${rgb},.2) 0 1px, transparent 1px 6px), rgba(${rgb},.06)`;

function Gap({ h, label, on }: { h: number; label?: string; on: boolean }) {
  return (
    <div
      data-label={label}
      data-ink={INK.body}
      data-ax={label ? 120 : undefined}
      style={{ height: h, marginInline: PAD, background: on ? gapHatch(OWNER.field) : undefined, position: "relative", zIndex: 5 }}
    />
  );
}

function Region({
  on,
  name,
  color,
  children,
  style,
  ink,
  ax,
  ay,
  label,
  side,
}: {
  side?: "left";
  label?: false;
  ax?: number;
  ay?: number;
  ink: string;
  on: boolean;
  name: string;
  color: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div data-label={label === false ? undefined : name} data-ink={ink} data-ax={ax} data-ay={ay} data-side={side} style={{ position: "relative", ...style }}>
      {on && (
        <div style={{ position: "absolute", inset: 0, background: color, outline: `1px solid ${color}`, pointerEvents: "none", zIndex: 5 }} />
      )}
      {children}
    </div>
  );
}

type Callout = { name: string; ink: string; ax: number; ay: number; ly: number; left: boolean };

// Labels sit outside the drawing, each with a leader into its region (anchored at the region's
// right edge, or its left edge for a label with data-side="left"). Stacked per side, top to
// bottom, with a minimum gap. The drawing is the frame's first child; its edges place the labels.
function Callouts({ frame, show }: { frame: React.RefObject<HTMLDivElement | null>; show: boolean }) {
  const [items, setItems] = React.useState<Callout[]>([]);
  const [edges, setEdges] = React.useState({ left: 0, right: WIDTH });
  React.useEffect(() => {
    const root = frame.current;
    if (!root || !show) return setItems([]);
    const base = root.getBoundingClientRect();
    const drawing = ((root.querySelector("[data-drawing]") ?? root.firstElementChild) as HTMLElement).getBoundingClientRect();
    setEdges({ left: drawing.left - base.left, right: drawing.right - base.left });
    const found = [...root.querySelectorAll<HTMLElement>("[data-label]")].map((el) => {
      const r = el.getBoundingClientRect();
      const left = el.dataset.side === "left";
      const inset = Number(el.dataset.ax ?? Math.min(6, r.width / 2));
      return {
        name: el.dataset.label!,
        ink: el.dataset.ink!,
        ax: left ? r.left - base.left + inset : r.right - base.left - inset,
        ay: r.top - base.top + r.height * Number(el.dataset.ay ?? 0.5),
        ly: 0,
        left,
      };
    });
    found.sort((x, y) => x.ay - y.ay);
    for (const side of [true, false]) {
      let last = -Infinity;
      for (const c of found.filter((c) => c.left === side)) {
        c.ly = Math.max(c.ay, last + 28);
        last = c.ly;
      }
    }
    setItems(found);
  }, [frame, show]);
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none", zIndex: 20 }}>
      {items.map((c) => {
        const x0 = c.left ? edges.left - 8 : edges.right + 8;
        const x1 = c.left ? edges.left - 20 : edges.right + 20;
        const tip = c.left ? x1 - 4 : x1 + 4;
        return (
          <g key={c.name}>
            <circle cx={c.ax} cy={c.ay} r={2.5} fill={c.ink} />
            <polyline points={`${c.ax},${c.ay} ${x0},${c.ay} ${x1},${c.ly} ${tip},${c.ly}`} fill="none" stroke={c.ink} strokeWidth={1} />
            <text x={c.left ? x1 - 7 : x1 + 7} y={c.ly} textAnchor={c.left ? "end" : "start"} dominantBaseline="middle" fontSize={10} fontFamily="var(--font-mono)" fill={c.ink}>
              {c.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}


// THE WINDOW BEHIND (2026-12-01, Kushagra: "it needs context of the window at the back"). A
// dialog and an alert sit over a dimmed page, so the drawing shows one: a gray window with
// faint page content, the scrim over it, and the panel on top. It spans the column.
const WINDOW_GUTTER = 32;
const SHEET_INSET = 8; // a sheet floats a hair off the window's edges

function WindowBehind({
  children,
  place = "center",
}: {
  children: React.ReactNode;
  /** center: a modal panel. end: a sheet on the window's end edge. anchor: a popover or menu
      under its trigger, with no scrim because the page stays usable. */
  place?: "center" | "end" | "anchor";
}) {
  return (
    <div
      style={{
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 0 0 1px rgba(0,0,0,.18)",
        background: "#f4f4f4",
      }}
    >
      {/* The browser's own bar: the window, not the page, so the scrim never covers it
          (2026-12-01, Kushagra: "The traffic light will be part of browser window"). */}
      <div style={{ height: 28, display: "flex", alignItems: "center", gap: 6, padding: "0 12px", background: "#fafafa", borderBottom: "1px solid rgba(0,0,0,.08)" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 9, height: 9, borderRadius: 5, background: "#d6d6d6" }} />
        ))}
      </div>
      <div
        style={{
          position: "relative",
          // At least 3:2; a taller panel makes it taller. A spacer at 3:2 and the panel share one
          // grid cell, so the row is whichever is taller.
          display: "grid",
          alignItems: "center",
        }}
      >
        {place === "anchor" ? null : <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.10)" }} />}
        <div style={{ gridArea: "1 / 1", aspectRatio: "3 / 2" }} />
        <div
          style={{
            gridArea: "1 / 1",
            position: "relative",
            alignSelf: place === "center" ? "center" : "stretch",
            padding: place === "end" ? SHEET_INSET : place === "anchor" ? `${WINDOW_GUTTER * 2}px ${WINDOW_GUTTER * 3}px` : `${WINDOW_GUTTER * 1.5}px ${WINDOW_GUTTER}px`,
            display: "flex",
            justifyContent: place === "end" ? "flex-end" : place === "anchor" ? "flex-start" : "center",
          }}
        >
          <div data-drawing style={{ display: "flex" }}>{children}</div>
        </div>
      </div>
    </div>
  );
}

// No labels (2026-12-01, Kushagra): centred in its window, the panel's regions read alone.
function Mock(props: { looseOn: "outer" | "inner"; lines: boolean; regions: boolean }) {
  return (
    <WindowBehind>
      <MockDialog {...props} />
    </WindowBehind>
  );
}

function MockDialog({ looseOn, lines, regions }: { looseOn: "outer" | "inner"; lines: boolean; regions: boolean }) {
  const loose = looseOn === "outer" ? 0 : PAD;
  const gutter = (side: "left" | "right") =>
    (
      <div data-label={undefined} data-ink={INK_GUTTER} data-ay={0.75} style={{ position: "absolute", top: 0, bottom: 0, [side]: 0, width: PAD, background: regions ? hatch("105,140,175") : undefined, pointerEvents: "none", zIndex: 5 }} />
    );
  return (
    <div
      style={{
        position: "relative",
        width: WIDTH,
        boxSizing: "border-box",
        background: "#fff",
        ...PANEL_SHAPE,
        overflow: "hidden",
        boxShadow: "0 0 0 1px rgba(0,0,0,.45)",
        padding: OUTER,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {(
          [
            { top: 0, left: 0, right: 0, height: OUTER },
            { bottom: 0, left: 0, right: 0, height: OUTER },
            { top: OUTER, bottom: OUTER, left: 0, width: OUTER },
            { top: OUTER, bottom: OUTER, right: 0, width: OUTER },
          ] as React.CSSProperties[]
        ).map((pos, i) => (
          <div
            key={i}
            data-label={undefined}
            data-ax={60}
            data-ink={INK.padding}
            style={{
              position: "absolute",
              ...pos,
              background: regions ? hatch("185,125,128") : undefined,
              pointerEvents: "none",
              zIndex: 5,
            }}
          />
        ))}
      {lines && <Guides />}

      <Region on={regions} name="Toolbar (floats)" color={COLORS.toolbar} ink={INK.toolbar} style={{ position: "absolute", top: OUTER, left: OUTER, right: OUTER, zIndex: 7, display: "flex", justifyContent: "flex-end" }}>
        <Dot d={TOP_BAND} />
      </Region>

      <Region on={regions} name="Body (scrolls)" color={COLORS.body} ink={INK.body} label={false}>
        <DialogGap h={TOP_BAND} on={regions} />
        <DialogGap h={TITLE_SPACE} on={regions} />
        <Region on={regions} name="Header" color={COLORS.header} ink={INK.header} side="left">
          <Line w={190} type="title" c={dark} ml={loose} />
          <div style={{ height: HEAD_GAP, background: regions ? gapHatch(OWNER.header) : undefined, position: "relative", zIndex: 5 }} />
          <Line w={180} type="note" ml={loose} />
        </Region>
        <DialogGap h={SECTION} on={regions} />

        {/* The policy: paragraphs of words on the inner line. Their gaps are the caller's
            Stack, so they carry no hatch. */}
        <div style={{ position: "relative" }}>
          {gutter("left")}
          {gutter("right")}
          {[0, 1].map((n) => (
            <div key={n} style={{ position: "relative", paddingTop: n ? 12 : 0 }}>
              <Line w={340} type="body" ml={PAD} />
              <Line w={330} type="body" ml={PAD} />
              <Line w={345} type="body" ml={PAD} />
              <Line w={200} type="body" ml={PAD} />
            </div>
          ))}
        </div>
        <DialogGap h={SECTION} on={regions} />
        <DialogGap h={FOOT_BAND} on={regions} />
      </Region>

      <Region on={regions} name="Actions (floats)" color={COLORS.toolbar} ink={INK.toolbar} style={{ position: "absolute", bottom: OUTER, left: OUTER, right: OUTER, zIndex: 7, display: "flex", justifyContent: "flex-end" }}>
        <Bar w={84} h={FOOT_BAND} c={dark} />
      </Region>
    </div>
  );
}

export function DialogAnatomy() {
  return <Mock looseOn="outer" lines regions />;
}

// ALERT DIALOG (2026-11-30, Kushagra: "anatomy is fixed ... make it all clip to outer surface
// area"; "then add its anatomy"). One line: the alert owns its layout and holds no field, so
// title, text and actions all sit on the outer line. Every gap is the alert's own.
const ALERT_WIDTH = 320; // --alert-w-2
const ALERT_TEXT_GAP = 16; // text to actions: --layout-space-5
const ALERT_ACTION_GAP = 8; // between the actions: --layout-space-3

function AlertGap({ h, w, on }: { h?: number; w?: number; on: boolean }) {
  return (
    <div
      style={{
        height: h,
        width: w,
        flex: w ? "none" : undefined,
        alignSelf: w ? "stretch" : undefined,
        background: on ? gapHatch(OWNER.dialog) : undefined,
        position: "relative",
        zIndex: 6,
      }}
    />
  );
}

// Simpler (2026-12-01, Kushagra: "can be simpler without losing meaning", then "I dont want to
// lose colors"): the one line and its padding, the header and the actions in their colours.
// The alert sets every gap itself, so the gaps carry no hatch; nothing is the caller's.
function MockAlert() {
  return (
    <div
      style={{
        position: "relative",
        width: ALERT_WIDTH,
        boxSizing: "border-box",
        background: "#fff",
        ...PANEL_SHAPE,
        overflow: "hidden",
        boxShadow: "0 0 0 1px rgba(0,0,0,.45)",
        padding: OUTER,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {(
        [
          { top: 0, left: 0, right: 0, height: OUTER },
          { bottom: 0, left: 0, right: 0, height: OUTER },
          { top: OUTER, bottom: OUTER, left: 0, width: OUTER },
          { top: OUTER, bottom: OUTER, right: 0, width: OUTER },
        ] as React.CSSProperties[]
      ).map((pos, i) => (
        <div key={i} style={{ position: "absolute", ...pos, background: hatch("185,125,128"), pointerEvents: "none", zIndex: 5 }} />
      ))}
      {(["left", "right"] as const).map((side) => (
        <div key={side} style={{ position: "absolute", top: 0, bottom: 0, [side]: OUTER, borderLeft: "1px dashed #b9787b", pointerEvents: "none", zIndex: 10 }} />
      ))}

      <Region on name="Header" color={COLORS.header} ink={INK.header} side="left">
        <Line w={190} type="title" c={dark} />
        <AlertGap h={HEAD_GAP} on={false} />
        <Line w={250} type="note" />
        <Line w={140} type="note" />
      </Region>
      <AlertGap h={ALERT_TEXT_GAP} on={false} />
      <Region on={false} name="Actions" color={COLORS.toolbar} ink={INK.toolbar} style={{ display: "flex" }}>
        <div style={{ flex: 1, height: CONTROL, borderRadius: CONTROL / 2, background: light, border: edge, boxSizing: "border-box" }} />
        <AlertGap w={ALERT_ACTION_GAP} on={false} />
        <div style={{ flex: 1, height: CONTROL, borderRadius: CONTROL / 2, background: dark, border: edge, boxSizing: "border-box" }} />
      </Region>
    </div>
  );
}

export function AlertDialogAnatomy() {
  return (
    <WindowBehind>
      <MockAlert />
    </WindowBehind>
  );
}

// CARD (2026-11-30). The same two lines as a dialog. A card has no title or action parts of
// its own: its title and actions are toolbars written first and last, which stand on the
// outer line. The gaps between the parts are the caller's Stack, so they carry no hatch.
const CARD_GAP = 16; // the caller's Stack gap: --layout-space-5

// Simpler, the alert's way (2026-12-01): the two lines and the padding, the title and the body in
// their colours, buttons in grays, and no hatch on gaps (they are the caller's Stack or the
// field's own).
function MockCard() {
  return (
    <div
      style={{
        position: "relative",
        width: WIDTH,
        boxSizing: "border-box",
        background: "#fff",
        ...CARD_SHAPE,
        overflow: "hidden",
        boxShadow: "0 0 0 1px rgba(0,0,0,.45)",
        padding: OUTER,
      }}
    >
      {(
        [
          { top: 0, left: 0, right: 0, height: OUTER },
          { bottom: 0, left: 0, right: 0, height: OUTER },
          { top: OUTER, bottom: OUTER, left: 0, width: OUTER },
          { top: OUTER, bottom: OUTER, right: 0, width: OUTER },
        ] as React.CSSProperties[]
      ).map((pos, i) => (
        <div key={i} style={{ position: "absolute", ...pos, background: hatch("185,125,128"), pointerEvents: "none", zIndex: 5 }} />
      ))}
      <Guides />
      <Region on name="Title" color={COLORS.header} ink={INK.header} style={{ height: TOP_BAND, display: "flex", alignItems: "center" }}>
        <Line w={110} type="title" c={dark} />
      </Region>
      <div style={{ height: CARD_GAP }} />
      <Region on name="Body" color={COLORS.body} ink={INK.body} ax={PAD + 12} ay={0.4}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: PAD, background: hatch("105,140,175"), pointerEvents: "none", zIndex: 5 }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: PAD, background: hatch("105,140,175"), pointerEvents: "none", zIndex: 5 }} />
        <Line w={50} type="note" c={dark} ml={PAD} />
        <div style={{ height: ITEM }} />
        <div style={{ height: CONTROL, borderRadius: FIELD_RADIUS, background: box, border: edge, boxSizing: "border-box", position: "relative" }} />
        <div style={{ height: ITEM }} />
        <Line w={130} type="note" ml={PAD} />
        <div style={{ height: CARD_GAP }} />
        <Line w={60} type="note" c={dark} ml={PAD} />
        <div style={{ height: ITEM }} />
        <div style={{ height: CONTROL, borderRadius: FIELD_RADIUS, background: box, border: edge, boxSizing: "border-box", position: "relative" }} />
      </Region>
      <div style={{ height: CARD_GAP }} />
      <Region on={false} name="Actions" color={COLORS.toolbar} ink={INK.toolbar} style={{ display: "flex", justifyContent: "flex-end" }}>
        <Bar w={70} h={FOOT_BAND} c={dark} />
      </Region>
    </div>
  );
}

// THE SECOND SHAPE: a card that mostly shows something, its one action in the title's toolbar
// (2026-12-01, Kushagra: "with action in toolbar as an alternative too?", "And second anatomy
// too?"). The title and the action share one row on the outer line; the words below sit on the
// inner one.
function MockCardAction() {
  return (
    <div style={panel(WIDTH, CARD_SHAPE)}>
      <Padding />
      <Guides />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: TOP_BAND }}>
        <Region on name="Title" color={COLORS.header} ink={INK.header} side="left" style={{ height: TOP_BAND, display: "flex", alignItems: "center", flex: 1 }}>
          <Line w={90} type="title" c={dark} />
        </Region>
        <Region on={false} name="Action" color={COLORS.toolbar} ink={INK.toolbar} ax={20} style={{ display: "flex" }}>
          <Bar w={84} h={TOP_BAND} c={light} />
        </Region>
      </div>
      <div style={{ height: CARD_GAP }} />
      <Region on name="Body" color={COLORS.body} ink={INK.body} ax={PAD + 12}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: PAD, background: hatch("105,140,175"), pointerEvents: "none", zIndex: 5 }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: PAD, background: hatch("105,140,175"), pointerEvents: "none", zIndex: 5 }} />
        <Line w={80} type="body" c={dark} ml={PAD} />
        <div style={{ height: 4 }} />
        <Line w={240} type="body" ml={PAD} />
      </Region>
    </div>
  );
}

function CardFrame({ children, left = 0 }: { children: React.ReactNode; left?: number }) {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} style={{ position: "relative", width: WIDTH + 190 + left, maxWidth: "100%", paddingLeft: left, boxSizing: "border-box" }}>
      {children}
      <Callouts frame={frame} show />
    </div>
  );
}

export function CardAnatomy() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <CardFrame left={64}>
        <MockCard />
      </CardFrame>
      <CardFrame left={64}>
        <MockCardAction />
      </CardFrame>
    </div>
  );
}


// PANELS THAT ARE NOT MODAL, AND THE SHEET (2026-12-01, Kushagra: "add anatomy diagram to all
// components" with parts). Every number measured off the live size-2 component.

const Padding = ({ inset = OUTER }: { inset?: number }) => (
  <>
    {(
      [
        { top: 0, left: 0, right: 0, height: inset },
        { bottom: 0, left: 0, right: 0, height: inset },
        { top: inset, bottom: inset, left: 0, width: inset },
        { top: inset, bottom: inset, right: 0, width: inset },
      ] as React.CSSProperties[]
    ).map((pos, i) => (
      <div key={i} style={{ position: "absolute", ...pos, background: hatch("185,125,128"), pointerEvents: "none", zIndex: 5 }} />
    ))}
  </>
);

const panel = (width: number, shape: React.CSSProperties, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "relative",
  width,
  boxSizing: "border-box",
  background: "#fff",
  overflow: "hidden",
  boxShadow: "0 0 0 1px rgba(0,0,0,.45)",
  padding: OUTER,
  display: "flex",
  flexDirection: "column",
  ...shape,
  ...extra,
});

// A field: its label and note on the inner line, its box on the outer one. Its own gaps are
// the field's (green hatch).
function FieldMock({ note }: { note?: boolean }) {
  return (
    <div style={{ position: "relative" }}>
      <Line w={60} type="note" c={dark} ml={PAD} />
      <Gap h={ITEM} on />
      <div style={{ height: CONTROL, borderRadius: FIELD_RADIUS, background: box, border: edge, boxSizing: "border-box" }} />
      {note ? (
        <>
          <Gap h={ITEM} on />
          <Line w={150} type="note" ml={PAD} />
        </>
      ) : null}
    </div>
  );
}

const Trigger = ({ w }: { w: number }) => (
  <div style={{ width: w, height: CONTROL, borderRadius: CONTROL / 2, background: "#fff", border: edge, boxSizing: "border-box" }} />
);

// SHEET: a dialog attached to the window's end edge, full height. Its title in the toolbar,
// the description on the outer line under it, then the body and the action row.
const SHEET_W = 440; // --overlay-w-2
function MockSheet() {
  return (
    <div style={panel(SHEET_W, PANEL_SHAPE, { height: "100%" })}>
      <Padding />
      <Guides />
      <Region on name="Toolbar" color={COLORS.toolbar} ink={INK.toolbar} label={false} style={{ height: TOP_BAND, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Line w={90} type="title" c={dark} />
        <Dot d={TOP_BAND} />
      </Region>
      <div style={{ height: HEAD_GAP }} />
      <Region on name="Header" color={COLORS.header} ink={INK.header} label={false}>
        <Line w={260} type="note" />
      </Region>
      <DialogGap h={SECTION} on />
      <Region on name="Body" color={COLORS.body} ink={INK.body} label={false}>
        <FieldMock />
      </Region>
      <DialogGap h={SECTION} on />
      <Region on name="Actions" color={COLORS.toolbar} ink={INK.toolbar} label={false} style={{ display: "flex", justifyContent: "flex-end", gap: ITEM }}>
        <Bar w={76} h={FOOT_BAND} c={light} />
        <Bar w={76} h={FOOT_BAND} c={dark} />
      </Region>
    </div>
  );
}

export function SheetAnatomy() {
  return (
    <WindowBehind place="end">
      <MockSheet />
    </WindowBehind>
  );
}

// POPOVER: a small panel under its trigger, on the card's corner. Title in the toolbar, the
// description, a field, and the action row. The page stays usable, so there is no scrim.
const POPOVER_W = 375;
function MockPopover() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: ITEM }}>
      <Trigger w={96} />
      <div style={panel(POPOVER_W, CARD_SHAPE)}>
        <Padding />
        <Guides />
        <Region on name="Toolbar" color={COLORS.toolbar} ink={INK.toolbar} label={false} style={{ height: TOP_BAND, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Line w={130} type="title" c={dark} />
          <Dot d={TOP_BAND} />
        </Region>
        <div style={{ height: HEAD_GAP }} />
        <Region on name="Header" color={COLORS.header} ink={INK.header} label={false}>
          <Line w={240} type="note" />
        </Region>
        <div style={{ height: 12 }} />
        <Region on name="Body" color={COLORS.body} ink={INK.body} label={false}>
          <FieldMock />
        </Region>
        <DialogGap h={SECTION} on />
        <Region on name="Actions" color={COLORS.toolbar} ink={INK.toolbar} label={false} style={{ display: "flex", justifyContent: "flex-end" }}>
          <Bar w={70} h={FOOT_BAND} c={dark} />
        </Region>
      </div>
    </div>
  );
}

export function PopoverAnatomy() {
  return (
    <WindowBehind place="anchor">
      <MockPopover />
    </WindowBehind>
  );
}

// MENU: one line. Rows fill the menu's padding edge to edge, their words sit inside the row's
// own inset, and a separator is inset to the words. Measured: 172 wide, 13px padding, 30px
// rows, 12px around a separator.
const MENU_W = 172;
const MENU_P = 13;
const ROW_H = 30;
const ROW_PX = 14;
function MenuRow({ w, icon, muted, end }: { w: number; icon?: boolean; muted?: boolean; end?: boolean }) {
  return (
    <div style={{ height: ROW_H, display: "flex", alignItems: "center", gap: 8, padding: `0 ${ROW_PX}px`, borderRadius: 10, border: "1px dashed rgba(0,0,0,.18)", boxSizing: "border-box" }}>
      {icon ? <Dot d={12} /> : null}
      <Bar w={w} h={8} c={muted ? "#ececec" : light} />
      {end ? <div style={{ marginLeft: "auto" }}><Bar w={22} h={8} /></div> : null}
    </div>
  );
}
const MenuSeparator = () => (
  <div style={{ padding: `12px ${ROW_PX}px` }}>
    <div style={{ height: 1, background: "rgba(0,0,0,.25)" }} />
  </div>
);
function MockMenu() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: ITEM }}>
      <Trigger w={84} />
      <div style={panel(MENU_W, squircle(60.75), { padding: MENU_P })}>
        <Padding inset={MENU_P} />
        <Region on name="Rows" color={COLORS.body} ink={INK.body} label={false}>
          <MenuRow w={28} muted />
          <MenuRow w={60} icon end />
          <MenuRow w={50} icon />
          <MenuSeparator />
          <MenuRow w={74} icon />
          <MenuRow w={80} icon />
          <MenuRow w={76} icon />
          <MenuSeparator />
          <MenuRow w={62} icon />
          <MenuRow w={52} icon />
        </Region>
      </div>
    </div>
  );
}

export function MenuAnatomy() {
  return (
    <WindowBehind place="anchor">
      <MockMenu />
    </WindowBehind>
  );
}

// CONTROLS (2026-12-01). Small parts, drawn one and a half times their real size so the
// insets read, with labels to the right. Measured off the live size-2 components.
const ZOOM = 1.5;

function Labelled({ children, width }: { children: React.ReactNode; width: number }) {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} style={{ position: "relative", width: width * ZOOM + 190, maxWidth: "100%", padding: "8px 0" }}>
      <div style={{ zoom: ZOOM, width }}>{children}</div>
      <Callouts frame={frame} show />
    </div>
  );
}

// The inset a text control keeps inside its box: its padding plus its hairline, 15px. Words and
// glyphs start there; this is the same inset that makes the pane's inner line.
const InsetHatch = ({ side }: { side: "left" | "right" }) => (
  <div style={{ position: "absolute", top: 0, bottom: 0, [side]: 0, width: PAD, background: hatch("105,140,175"), pointerEvents: "none" }} />
);

// TOOLBAR: one row 40px tall. A leading cluster, the title, and the trailing tools: a group is
// one pill whose buttons sit 2px in, and the toolbar's own gap (8px) sits between its items.
function MockToolbar() {
  const round = (d: number, c = light) => <Dot d={d} c={c} />;
  const gap = <div style={{ width: ITEM, alignSelf: "stretch", background: gapHatch(OWNER.dialog) }} />;
  return (
    <div style={{ display: "flex", alignItems: "center", height: TOP_BAND, width: 420 }}>
      <Region on name="Leading" color={COLORS.toolbar} ink={INK.toolbar} side="left" ay={0.3} style={{ display: "flex" }}>
        {round(TOP_BAND)}
      </Region>
      {gap}
      <Region on name="Title" color={COLORS.header} ink={INK.header} side="left" ax={20} ay={0.8} style={{ display: "flex", alignItems: "center", height: TOP_BAND }}>
        <Line w={110} type="title" c={dark} />
      </Region>
      <div style={{ flex: 1 }} />
      <Region on name="Group" color={COLORS.toolbar} ink={INK.toolbar} ay={0.2} style={{ display: "flex", gap: 0, padding: 2, borderRadius: TOP_BAND / 2, border: edge, background: "#fafafa", boxSizing: "border-box", height: TOP_BAND }}>
        {round(36)}
        {round(36)}
        {round(36)}
      </Region>
      {gap}
      <Region on name="Trailing" color={COLORS.toolbar} ink={INK.toolbar} ay={0.8} style={{ display: "flex" }}>
        {round(TOP_BAND)}
      </Region>
    </div>
  );
}

export function ToolbarAnatomy() {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} style={{ position: "relative", width: 420 + 190, maxWidth: "100%", padding: "8px 0 8px 90px" }}>
      <MockToolbar />
      <Callouts frame={frame} show />
    </div>
  );
}

// FIELD: label, box, note. The box sits on the outer line; the label, the note and the words in
// the box sit on the inner one, 15px in. The field sets both of its gaps (8px).
function MockField() {
  return (
    <div style={{ width: 300 }}>
      <Region on name="Label" color={COLORS.header} ink={INK.header}>
        <Line w={60} type="note" c={dark} ml={PAD} />
      </Region>
      <Gap h={ITEM} on label="Field gap" />
      <Region on name="Box" color={COLORS.body} ink={INK.body} style={{ height: CONTROL, borderRadius: FIELD_RADIUS, background: box, border: edge, boxSizing: "border-box", display: "flex", alignItems: "center", paddingLeft: PAD - 1, overflow: "hidden" }}>
        <InsetHatch side="left" />
        <Bar w={110} />
      </Region>
      <Gap h={ITEM} on />
      <Region on name="Note" color={COLORS.header} ink={INK.header}>
        <Line w={150} type="note" ml={PAD} />
      </Region>
    </div>
  );
}

export function FieldAnatomy() {
  return (
    <Labelled width={300}>
      <MockField />
    </Labelled>
  );
}

// TEXT FIELD: one box, 32px tall, a pill. Its words and its leading and trailing slots sit 15px
// in from each end (padding and hairline), and the slots sit 8px from the words.
function MockTextField() {
  return (
    <Region on name="Box" color={COLORS.body} ink={INK.body} ay={0.2} style={{ width: 260, height: CONTROL, borderRadius: FIELD_RADIUS, background: box, border: edge, boxSizing: "border-box", display: "flex", alignItems: "center", gap: ITEM, padding: `0 ${PAD - 1}px`, overflow: "hidden" }}>
      <InsetHatch side="left" />
      <InsetHatch side="right" />
      <Region on name="Leading" color={COLORS.toolbar} ink={INK.toolbar} side="left" style={{ display: "flex" }}>
        <Dot d={16} />
      </Region>
      <Region on name="Input" color={COLORS.header} ink={INK.header} ay={0.6} style={{ flex: 1, display: "flex", alignItems: "center", height: 20 }}>
        <Bar w={110} />
      </Region>
      <Region on name="Trailing" color={COLORS.toolbar} ink={INK.toolbar} ay={0.9} style={{ display: "flex" }}>
        <Dot d={16} />
      </Region>
    </Region>
  );
}

export function TextFieldAnatomy() {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} style={{ position: "relative", width: 260 * ZOOM + 190, maxWidth: "100%", padding: "8px 0 8px 90px" }}>
      <div style={{ zoom: ZOOM, width: 260 }}>
        <MockTextField />
      </div>
      <Callouts frame={frame} show />
    </div>
  );
}

// SEGMENTED CONTROL: a track 32px tall with 2px of padding, segments 28px tall inside it, and
// the chosen one raised on a thumb.
function MockSegmented() {
  return (
    <Region on name="Track" color={COLORS.padding} ink={INK.padding} ay={0.15} style={{ width: 240, height: CONTROL, borderRadius: FIELD_RADIUS, background: box, border: edge, boxSizing: "border-box", display: "flex", padding: 2, gap: 0 }}>
      <Region on name="Segment" color={COLORS.body} ink={INK.body} side="left" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 14 }}>
        <Bar w={44} h={8} />
      </Region>
      <Region on name="Thumb (chosen)" color={COLORS.toolbar} ink={INK.toolbar} ay={0.8} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 14, background: "#fff", border: edge, boxSizing: "border-box" }}>
        <Bar w={44} h={8} c={dark} />
      </Region>
    </Region>
  );
}

export function SegmentedControlAnatomy() {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} style={{ position: "relative", width: 240 * ZOOM + 190, maxWidth: "100%", padding: "8px 0 8px 90px" }}>
      <div style={{ zoom: ZOOM, width: 240 }}>
        <MockSegmented />
      </div>
      <Callouts frame={frame} show />
    </div>
  );
}
