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
  return <div style={{ height: h, background: on ? `repeating-linear-gradient(45deg, rgba(${OWNER.dialog},.3) 0 1px, transparent 1px 6px), rgba(255,255,255,.55)` : undefined, position: "relative", zIndex: 6 }} />;
}

const dark = "#bbb";
const light = "#e2e2e2";
const box = "#f1f1f1";
const edge = "1px solid rgba(0,0,0,.45)";

const Bar = ({ w, h = 10, c = light, ml = 0 }: { w: number | string; h?: number; c?: string; ml?: number }) => (
  <div style={{ width: w, height: h, borderRadius: h / 2, background: c, marginLeft: ml, border: edge, boxSizing: "border-box" }} />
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

const INK = {
  padding: "#8a5254",
  toolbar: "#85613f",
  header: "#665a7c",
  body: "#4c6b5b",
};

const INK_GUTTER = "#4d6a88";

const COLORS = {
  padding: "rgba(185,125,128,.12)",
  toolbar: "rgba(190,150,115,.20)",
  header: "rgba(140,122,165,.16)",
  body: "rgba(115,150,132,.11)",
  gutter: "rgba(105,140,175,.18)",
};

// Spacing areas (padding, gutters) are hatched; content areas (toolbar, header, body) are flat.
const hatch = (rgb: string) =>
  `repeating-linear-gradient(45deg, rgba(${rgb},.2) 0 1px, transparent 1px 6px), rgba(${rgb},.06)`;

function Gap({ h, label, on }: { h: number; label?: string; on: boolean }) {
  return (
    <div
      data-label={label}
      data-ink={INK.body}
      data-ax={label ? 120 : undefined}
      style={{ height: h, marginInline: PAD, background: on ? hatch(OWNER.field) : undefined, position: "relative", zIndex: 5 }}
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
    const drawing = (root.firstElementChild as HTMLElement).getBoundingClientRect();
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
        const x0 = c.left ? edges.left - 16 : edges.right + 16;
        const x1 = c.left ? edges.left - 36 : edges.right + 36;
        const tip = c.left ? x1 - 6 : x1 + 6;
        return (
          <g key={c.name}>
            <circle cx={c.ax} cy={c.ay} r={2.5} fill={c.ink} />
            <polyline points={`${c.ax},${c.ay} ${x0},${c.ay} ${x1},${c.ly} ${tip},${c.ly}`} fill="none" stroke={c.ink} strokeWidth={1} />
            <text x={c.left ? x1 - 10 : x1 + 10} y={c.ly} textAnchor={c.left ? "end" : "start"} dominantBaseline="middle" fontSize={11} fontFamily="var(--font-mono)" fill={c.ink}>
              {c.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Mock({ labels, ...props }: { looseOn: "outer" | "inner"; lines: boolean; regions: boolean; labels: boolean }) {
  // looseOn now says which line the header (title + description) sits on.
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} style={{ position: "relative", width: WIDTH + 190, maxWidth: "100%" }}>
      <MockDialog {...props} />
      <Callouts frame={frame} show={labels} />
    </div>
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
        borderRadius: 28,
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
        <Region on={regions} name="Header" color={COLORS.header} ink={INK.header}>
          <Bar w={190} h={20} c={dark} ml={loose} />
          <div style={{ height: HEAD_GAP, background: regions ? hatch(OWNER.header) : undefined, position: "relative", zIndex: 5 }} />
          <Bar w={240} ml={loose} />
        </Region>
        <DialogGap h={SECTION} on={regions} />

        <div data-label="Body (scrolls)" data-ink={INK.body} data-ax={PAD + 12} data-ay={0.42} style={{ position: "relative" }}>
        {gutter("left")}
        {gutter("right")}
        <div style={{ position: "relative" }}>
          <Bar w={50} c={dark} ml={PAD} />
          <Gap h={ITEM} on={regions} />
          <div style={{ height: CONTROL, borderRadius: 14, background: box, border: edge, boxSizing: "border-box", display: "flex", alignItems: "center", paddingLeft: PAD - 1, position: "relative" }}>
            <Bar w={80} />
          </div>
          <Gap h={ITEM} on={regions} />
          <Bar w={130} h={8} ml={PAD} />
        </div>

        <Gap h={SECTION} on={false} />
        <div style={{ position: "relative" }}>
          <Bar w={80} h={8} ml={PAD} />
          <Gap h={ITEM} on={regions} />
          {/* A segmented control: one box, two segments. */}
          <div style={{ height: CONTROL, borderRadius: 14, background: box, border: edge, boxSizing: "border-box", display: "flex", gap: 2, padding: 2, position: "relative" }}>
            <div style={{ flex: 1, borderRadius: 12, background: "#fff", border: edge, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bar w={50} />
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bar w={50} />
            </div>
          </div>
        </div>
        </div>
        <DialogGap h={SECTION} on={regions} />
        <DialogGap h={FOOT_BAND} on={regions} />
      </Region>

      <Region on={regions} name="Action toolbar (floats)" color={COLORS.toolbar} ink={INK.toolbar} style={{ position: "absolute", bottom: OUTER, left: OUTER, right: OUTER, zIndex: 7, display: "flex", justifyContent: "flex-end" }}>
        <Bar w={84} h={FOOT_BAND} c={dark} />
      </Region>
    </div>
  );
}

export function DialogAnatomy() {
  // On the column's left edge, with the prose; the labels hang to the right.
  return <Mock looseOn="outer" lines regions labels />;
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
        background: on ? `repeating-linear-gradient(45deg, rgba(${OWNER.dialog},.3) 0 1px, transparent 1px 6px), rgba(255,255,255,.55)` : undefined,
        position: "relative",
        zIndex: 6,
      }}
    />
  );
}

function MockAlert() {
  return (
    <div
      style={{
        position: "relative",
        width: ALERT_WIDTH,
        boxSizing: "border-box",
        background: "#fff",
        borderRadius: 28,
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

      <Region on name="Header" color={COLORS.header} ink={INK.header}>
        <Bar w={190} h={20} c={dark} />
        <AlertGap h={HEAD_GAP} on />
        <Bar w={250} />
        <div style={{ height: 6 }} />
        <Bar w={140} />
      </Region>
      <AlertGap h={ALERT_TEXT_GAP} on />
      <Region on name="Actions" color={COLORS.toolbar} ink={INK.toolbar} style={{ display: "flex" }}>
        <div style={{ flex: 1, height: CONTROL, borderRadius: CONTROL / 2, background: light, border: edge, boxSizing: "border-box" }} />
        <AlertGap w={ALERT_ACTION_GAP} on />
        <div style={{ flex: 1, height: CONTROL, borderRadius: CONTROL / 2, background: dark, border: edge, boxSizing: "border-box" }} />
      </Region>
    </div>
  );
}

export function AlertDialogAnatomy() {
  const frame = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={frame} style={{ position: "relative", width: ALERT_WIDTH + 190, maxWidth: "100%" }}>
      <MockAlert />
      <Callouts frame={frame} show />
    </div>
  );
}
