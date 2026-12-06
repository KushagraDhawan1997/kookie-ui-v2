"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import type { Size, SlotName } from "../../system/axes.ts";
import * as React from "react";
import { useSize } from "../../system/size.ts";
import { glyphStroke } from "../../tokens/config.ts";
import { CHEVRON_BACK_PATH, CHEVRON_DOWN_PATH, CHEVRON_FORWARD_PATH, GLYPH_VIEWBOX } from "../../system/glyphs.ts";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover.tsx";
import { Button } from "../button/button.tsx";
import { Text } from "../text/text.tsx";

export type DatePickerProps = ComponentRefusals & {
  /** The chosen day as `YYYY-MM-DD`, when you control it. Use it with `onValueChange`. */
  value?: string | null;
  /** The day at the start, as `YYYY-MM-DD`, when the picker controls its own value. */
  defaultValue?: string;
  /** Called with the picked day as `YYYY-MM-DD`. */
  onValueChange?: (value: string) => void;
  /** The text the field shows, in a muted colour, while no day is chosen. */
  placeholder?: string;
  /** The earliest day that can be picked, as `YYYY-MM-DD`. Earlier days show but can't be pressed. */
  min?: string;
  /** The latest day that can be picked, as `YYYY-MM-DD`. */
  max?: string;
  /** The name the form sends the day under, as `YYYY-MM-DD`. */
  name?: string;
  /** The field's and the calendar's size. Inside a `Field`, the field's size applies when you don't set this. */
  size?: Size;
  /** Turns off the field. */
  disabled?: boolean;
  /** The language for the month and day names, such as `en-GB`. Defaults to the browser's. */
  locale?: string;
  /** What the day is for, such as "Due date", when no `FieldLabel` names it. */
  "aria-label"?: string;
  /** The id of the field, so a label's `htmlFor` can point at it. */
  id?: string;
};

type Day = { y: number; m: number; d: number };

const pad = (n: number) => String(n).padStart(2, "0");
const iso = ({ y, m, d }: Day) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = (s: string | null | undefined): Day | null => {
  const hit = s ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(s) : null;
  return hit ? { y: Number(hit[1]), m: Number(hit[2]) - 1, d: Number(hit[3]) } : null;
};
const asDate = ({ y, m, d }: Day) => new Date(y, m, d);
const fromDate = (t: Date): Day => ({ y: t.getFullYear(), m: t.getMonth(), d: t.getDate() });
const shift = (day: Day, days: number) => fromDate(new Date(day.y, day.m, day.d + days));
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const clampDay = (y: number, m: number, d: number): Day => ({ y, m, d: Math.min(d, daysIn(y, m)) });

/** Monday unless the locale says otherwise, where the browser can tell. */
function firstWeekday(locale: string | undefined): number {
  try {
    const l = new Intl.Locale(locale ?? navigator.language) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay;
    return first === undefined ? 1 : first % 7;
  } catch {
    return 1;
  }
}

function Glyph({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox={GLYPH_VIEWBOX} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth={glyphStroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * A DATE PICKER (2026-12-06, the loop's `no-date-picker` gap: Asana's due date, Google Flights'
 * dates and Booking's stay fell back to Selects and plain fields). A field you press, worn the
 * way Select's trigger wears it, that opens a month in a popover. The month is a grid of quiet
 * buttons, one per day; the chosen day is the loud one and today is medium, so the eye finds the
 * pick first and today second. Arrow keys move a day or a week, Page Up and Page Down a month,
 * and picking a day closes the panel. One day, no range, no time: the smallest thing the three
 * screens share.
 */
export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder,
  min,
  max,
  name,
  size: sizeProp,
  disabled,
  locale,
  id,
  ...props
}: DatePickerProps) {
  const size = useSize(sizeProp);
  const controlled = value !== undefined;
  const [own, setOwn] = React.useState<Day | null>(() => parse(defaultValue));
  const chosen = controlled ? parse(value) : own;
  const [open, setOpen] = React.useState(false);
  const today = React.useMemo(() => fromDate(new Date()), [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const [focus, setFocus] = React.useState<Day>(() => chosen ?? fromDate(new Date()));
  const low = parse(min);
  const high = parse(max);
  const outside = (day: Day) => (low !== null && iso(day) < iso(low)) || (high !== null && iso(day) > iso(high));

  const label = chosen
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(asDate(chosen))
    : (placeholder ?? "");

  const pick = (day: Day) => {
    if (outside(day)) return;
    if (!controlled) setOwn(day);
    onValueChange?.(iso(day));
    setOpen(false);
  };

  return (
    <>
      <Popover
        size={size}
        open={open}
        onOpenChange={(next) => {
          if (next) setFocus(chosen ?? fromDate(new Date()));
          setOpen(next);
        }}
      >
        <PopoverTrigger
          render={
            <button
              type="button"
              className="kui-control kui-field kui-select-trigger kui-date-trigger"
              data-size={size}
              data-tone="neutral"
            />
          }
          {...(id !== undefined ? { id } : {})}
          {...(disabled !== undefined ? { disabled } : {})}
          {...(props["aria-label"] !== undefined ? { "aria-label": props["aria-label"] } : {})}
        >
          <span className="kui-select-value" {...(chosen ? {} : { "data-placeholder": "" })} suppressHydrationWarning>
            {label}
          </span>
          <span className="kui-field-slot" data-slot={"trailing" satisfies SlotName}>
            <Glyph d={CHEVRON_DOWN_PATH} />
          </span>
        </PopoverTrigger>
        <PopoverContent align="start" aria-label={props["aria-label"] ?? "Choose a day"}>
          {open ? (
            <Month
              focus={focus}
              setFocus={setFocus}
              chosen={chosen}
              today={today}
              outside={outside}
              pick={pick}
              locale={locale}
              size={size}
            />
          ) : null}
        </PopoverContent>
      </Popover>
      {name !== undefined ? (
        <input type="hidden" name={name} value={chosen ? iso(chosen) : ""} {...(disabled !== undefined ? { disabled } : {})} />
      ) : null}
    </>
  );
}

function Month({
  focus,
  setFocus,
  chosen,
  today,
  outside,
  pick,
  locale,
  size,
}: {
  focus: Day;
  setFocus: (d: Day) => void;
  chosen: Day | null;
  today: Day;
  outside: (d: Day) => boolean;
  pick: (d: Day) => void;
  locale: string | undefined;
  size: Size;
}) {
  const grid = React.useRef<HTMLDivElement>(null);
  const moved = React.useRef(false);
  const first = firstWeekday(locale);
  const lead = (new Date(focus.y, focus.m, 1).getDay() - first + 7) % 7;
  const count = daysIn(focus.y, focus.m);
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(new Date(focus.y, focus.m, 1));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const fullDay = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const names = Array.from({ length: 7 }, (_, i) => weekday.format(new Date(2024, 0, 7 + ((first + i) % 7))));

  // Focus follows the keyboard's day, including across a month; never on first paint, so the
  // popover's own focus handling (the chosen day, below) stays in charge when it opens.
  React.useEffect(() => {
    if (!moved.current) return;
    grid.current?.querySelector<HTMLElement>(`[data-day="${iso(focus)}"]`)?.focus();
  }, [focus]);

  const go = (day: Day) => {
    moved.current = true;
    setFocus(day);
  };
  const month = (by: number) => {
    const m = focus.m + by;
    return clampDay(focus.y + Math.floor(m / 12), ((m % 12) + 12) % 12, focus.d);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = getDirection(e.currentTarget) === "rtl";
    const step: Record<string, Day> = {
      ArrowLeft: shift(focus, rtl ? 1 : -1),
      ArrowRight: shift(focus, rtl ? -1 : 1),
      ArrowUp: shift(focus, -7),
      ArrowDown: shift(focus, 7),
      PageUp: month(-1),
      PageDown: month(1),
      Home: shift(focus, -((asDate(focus).getDay() - first + 7) % 7)),
      End: shift(focus, 6 - ((asDate(focus).getDay() - first + 7) % 7)),
    };
    const next = step[e.key];
    if (!next) return;
    e.preventDefault();
    go(next);
  };

  return (
    <div className="kui-calendar" data-size={size}>
      <div className="kui-calendar-head">
        <Text size={size} weight="medium" aria-live="polite">
          {title}
        </Text>
        <div className="kui-calendar-steps">
          <Button iconOnly aria-label="Previous month" emphasis="quiet" tone="neutral" size={size} onClick={() => setFocus(month(-1))}>
            <Glyph d={CHEVRON_BACK_PATH} className="kui-calendar-step" />
          </Button>
          <Button iconOnly aria-label="Next month" emphasis="quiet" tone="neutral" size={size} onClick={() => setFocus(month(1))}>
            <Glyph d={CHEVRON_FORWARD_PATH} className="kui-calendar-step" />
          </Button>
        </div>
      </div>
      <div className="kui-calendar-grid" role="grid" aria-label={title} ref={grid} onKeyDown={onKeyDown}>
        <div role="row" className="kui-calendar-row">
          {names.map((n) => (
            <Text key={n} size={size} emphasis="medium" role="columnheader" className="kui-calendar-weekday">
              {n}
            </Text>
          ))}
        </div>
        {Array.from({ length: Math.ceil((lead + count) / 7) }, (_, week) => (
          <div role="row" className="kui-calendar-row" key={week}>
            {Array.from({ length: 7 }, (_, col) => {
              const d = week * 7 + col - lead + 1;
              if (d < 1 || d > count) return <span key={col} role="gridcell" className="kui-calendar-blank" />;
              const day = { y: focus.y, m: focus.m, d };
              const isChosen = chosen !== null && iso(chosen) === iso(day);
              const isToday = iso(today) === iso(day);
              const isFocus = focus.d === d;
              return (
                <span key={col} role="gridcell" aria-selected={isChosen}>
                  <Button
                    iconOnly
                    aria-label={fullDay.format(asDate(day))}
                    {...(isToday ? { "aria-current": "date" as const } : {})}
                    emphasis={isChosen ? "loud" : isToday ? "medium" : "quiet"}
                    tone={isChosen ? "accent" : "neutral"}
                    size={size}
                    disabled={outside(day)}
                    tabIndex={isFocus ? 0 : -1}
                    autoFocus={isFocus}
                    data-day={iso(day)}
                    onClick={() => pick(day)}
                  >
                    {d}
                  </Button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function getDirection(el: Element): string {
  return el.closest("[dir]")?.getAttribute("dir") ?? "ltr";
}
