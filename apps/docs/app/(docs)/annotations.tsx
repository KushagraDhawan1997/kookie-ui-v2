"use client";

import * as React from "react";

/**
 * A figure's annotations (2026-11-07, Kushagra: "hero for composition must have some annotation
 * for groups to highlight those principles"). Every element in the band marked `data-annotate`
 * gets a dashed outline and the principle's name in a chip on its top edge, read from the
 * rendered element, so a note follows the layout. Dashed, in the measures' purple, so a note never
 * reads as a measure. Only what the band shows is marked.
 */
type Note = { x: number; y: number; w: number; h: number; label: string; end: boolean; below: boolean };

function read(band: HTMLElement): Note[] {
  const origin = band.getBoundingClientRect();
  return Array.from(band.querySelectorAll<HTMLElement>("[data-annotate]"))
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.height > 0 && r.top >= origin.top && r.bottom <= origin.bottom)
    .map(({ el, r }) => {
      // A group at its screen's end takes its chip at its own end, so the name stays on the screen.
      const screen = el.closest<HTMLElement>(".kd-band-phone-screen, .kd-band-window")?.getBoundingClientRect() ?? origin;
      return {
        x: r.left - origin.left - band.clientLeft,
        y: r.top - origin.top - band.clientTop,
        w: r.width,
        h: r.height,
        label: el.dataset.annotate ?? "",
        end: r.left + r.width / 2 > screen.left + screen.width * 0.6,
        // `data-annotate-chip="below"` puts the name under the group, for one whose top edge has
        // something else right above it (a list under a floating band).
        below: el.dataset.annotateChip === "below",
      };
    });
}

export function Annotations() {
  const anchor = React.useRef<HTMLSpanElement>(null);
  const [notes, setNotes] = React.useState<Note[]>([]);

  React.useLayoutEffect(() => {
    const band = anchor.current?.closest<HTMLElement>(".kd-band");
    if (!band) return;
    let done = false;
    let frames = 0;
    let frame = 0;
    // The apps settle over their first frames (fonts, scroll positions), so read for a while.
    const tick = () => {
      if (done) return;
      setNotes(read(band));
      if (++frames < 120) frame = requestAnimationFrame(tick);
    };
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frames = 0;
      tick();
    });
    observer.observe(band);
    tick();
    return () => {
      done = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <span ref={anchor} aria-hidden>
      {notes.map((n, i) => (
        <React.Fragment key={i}>
          <span className="kd-measure kd-note" style={{ left: n.x, top: n.y, width: n.w, height: n.h }} />
          <span
            className="kd-measure-chip"
            style={{
              left: n.end ? n.x + n.w : n.x,
              top: n.below ? n.y + n.h + 6 : n.y - 6,
              translate: `${n.end ? "-100%" : "0"} ${n.below ? "0" : "-100%"}`,
            }}
          >
            {n.label}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}
