# Chart

Chart draws one series of numbers as bars or a line, such as errors per minute or a price over a week.

Job: Know. Learn the state of something. A leaf: it does one thing.

```tsx
<Chart values={[12, 18, 9, 22]} labels={["10:00", "10:05", "10:10", "10:15"]} aria-label="Errors every five minutes" />
```

## Overview

Use a Chart when the shape of a series matters more than any one number in it, such as a spike in errors or a price going up. Bars, the default, suit counts in each period. Set `kind="line"` for a value that moves over time.

Bars start at zero, so their lengths compare honestly. A line runs from the series' lowest value at the bottom to its highest at the top, so a small move in a price still shows. The chart is as wide as its container. Put the number that matters above it in a Text, as a dashboard card does.

`labels` names each value, such as its time. The first and last names show under the chart, and a screen reader hears every value with its name after your `aria-label`.

The chart uses your app's accent colour. Set `tone` to a colour such as `blue` when the colour stands for something, such as one service.

## Not supported

- `series` — A chart draws one series, so it reads at a glance. To compare two, put two charts side by side.
- Axes and tooltips — The chart is a picture of a series. Show exact numbers in a Table.
- `size` — The width is the container's and the height is set, so charts on one page line up.

## Example

```tsx
import { Card, Chart, Stack, Text } from "@kushagradhawan/kookie-ui-react";

const counts = [12, 18, 9, 22, 30, 26, 41, 38, 24, 19, 27, 33];
const times = counts.map((_, i) => `10:${String(i * 5).padStart(2, "0")}`);

export default function Example() {
  return (
    <Card>
      <Stack gap="5">
        <Stack gap="1">
          <Text size="2" emphasis="medium">Errors, last hour</Text>
          <Text size="6" weight="medium">299</Text>
        </Stack>
        <Chart aria-label="Errors every five minutes, last hour" values={counts} labels={times} />
      </Stack>
    </Card>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `aria-label` | `string` | What the chart shows, for a screen reader, such as "Requests per minute, last hour". |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `kind?` | `"bar" \| "line"` | `bar` draws one bar per value, for counts such as requests per minute. |
| `labels?` | `readonly string[]` | A name for each value, such as its time. |
| `tone?` | `"neutral" \| "accent" \| "destructive" \| "blue" \| "green" \| "orange" \| "amber" \| "pink" \| "purple" \| "success" \| "warning" \| "info"` | The colour family, for a chart that stands for one series, such as `blue`. |
| `values` | `readonly number[]` | The numbers to draw, in order, such as a count for each minute or a price for each day. |
