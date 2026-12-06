# Rating

Rating shows a score as a row of stars, such as an app's 4.6 out of 5.

Job: Know. Learn the state of something. A leaf: it does one thing.

```tsx
<Rating value={4.6} />
```

## Overview

Use a Rating to show a score that people read as stars, such as an app's or a hotel's rating. Part of a star fills for a fraction, so 4.6 shows four stars and most of the fifth. `max` sets how many stars the scale has; it is 5 by default.

The stars are the size of the text around them, so put the Rating in a Text beside the number and the count. They use the text's colour, and the empty stars use the track colour. Set `tone`, such as `amber`, when your design colours them.

A screen reader hears "4.6 out of 5". Set `aria-label` to say more.

## Not supported

- Rating something — A Rating only shows a score. A control that takes one is a different component.
- `size` — The stars take the size of the text they sit in.

## Example

```tsx
import { Flex, Rating, Text } from "@kushagradhawan/kookie-ui-react";

export default function Example() {
  return (
    <Flex align="center" gap="2">
      <Text size="2" weight="medium">4.6</Text>
      <Text size="2">
        <Rating value={4.6} />
      </Text>
      <Text size="2" emphasis="medium">2,318 ratings</Text>
    </Flex>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `aria-label?` | `string` | What the stars say, for a screen reader. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `max?` | `number` | How many stars the scale has. |
| `tone?` | `"neutral" \| "accent" \| "destructive" \| "blue" \| "green" \| "orange" \| "amber" \| "pink" \| "purple" \| "success" \| "warning" \| "info"` | The stars' colour family, such as `amber`. |
| `value` | `number` | The rating, such as `4.6`. |
