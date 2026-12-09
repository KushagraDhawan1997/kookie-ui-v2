# Range Bar

RangeBar shows a low-to-high range on a scale shared by a list, such as each day's temperatures in a forecast.

Job: Know. Learn the state of something. A leaf: it does one thing.

```tsx
<RangeBar min={9} max={17} low={6} high={22} current={13} aria-label="Low 9°, high 17°" />
```

## Overview

Use a RangeBar at the end of a row when every row has a low and a high on one shared scale, such as a ten-day forecast. Give each bar its own `min` and `max`, and every bar the same `low` and `high`, so the bars line up as a column you can compare at a glance. Set `current` to mark a value on the range with a dot, such as the temperature now.

Name it for screen readers with `aria-label`, such as "Low 9°, high 17°"; it defaults to the range.

## Not supported

- `size` — A range bar has the progress bar's one thickness and one length, so every row's bar is the same and the column reads as a chart.
- `tone` — The fill uses the accent colour, like a progress bar's.

## Example

```tsx
import { RangeBar, Row, RowGroup, GroupedList } from "@kushagradhawan/kookie-ui-react";

/* Apple Weather's ten-day forecast: every bar on one shared scale, so the column reads as a chart,
   and today's bar marks the temperature now. */
const DAYS = [
  { day: "Today", min: 9, max: 17, now: 13 },
  { day: "Tue", min: 7, max: 15 },
  { day: "Wed", min: 11, max: 21 },
  { day: "Thu", min: 8, max: 14 },
];

export default function Example() {
  return (
    <GroupedList fade={false}>
      <RowGroup label="10-day forecast">
        {DAYS.map((d) => (
          <Row
            key={d.day}
            render={<div />}
            trailing={
              <RangeBar
                min={d.min}
                max={d.max}
                low={6}
                high={22}
                {...(d.now === undefined ? {} : { current: d.now })}
                aria-label={`Low ${d.min}°, high ${d.max}°`}
              />
            }
          >
            {d.day}
          </Row>
        ))}
      </RowGroup>
    </GroupedList>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `aria-label?` | `string` | What the bar says, for a screen reader, such as "Low 9°, high 17°". |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `current?` | `number` | A value to mark with a dot on the range, such as the temperature now. |
| `high` | `number` | The high end of the scale every bar in the list shares, such as the week's highest. |
| `low` | `number` | The low end of the scale every bar in the list shares, such as the week's lowest. |
| `max` | `number` | The high end of this item's range, such as a day's highest temperature. |
| `min` | `number` | The low end of this item's range, such as a day's lowest temperature. |
