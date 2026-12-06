# Map View

MapView places pins and a callout on a map picture your app supplies, such as stays on a search map.

Job: Know. Learn the state of something. A leaf: it does one thing.

```tsx
<MapView src="/map.png" alt="Map of Lisbon">
  <MapPin x={0.68} y={0.46} selected>€95</MapPin>
  <MapCallout x={0.68} y={0.46}>Alfama loft</MapCallout>
</MapView>
```

## Overview

Use a MapView to show places on a map, such as stays beside a list of results. Your app supplies the map as a picture through `src`, such as a static map image, and places each `MapPin` with `x` and `y`: fractions of the map's width and height from its top-left corner.

A pin with words, such as a price, is a glass button, so it reads on any map. A pin with no words is a dot; name it with `aria-label`. Set `selected` on the pin the person picked: it takes the accent and sits above the others. A `MapCallout` is a glass card that stands above its point, for the picked place's name and facts.

The map fills its parent, so set the size on the pane or box that holds it. It is a picture: it doesn't pan or zoom.

## Not supported

- Panning, zooming and tiles — That needs a map engine and a tile provider, which the library doesn't ship. Draw the map with your provider and pass the picture.
- Latitude and longitude — Your app knows its map's projection, so it converts places to `x` and `y`.

## Example

```tsx
"use client";

import * as React from "react";
import { Box, MapCallout, MapPin, MapView, Stack, Text } from "@kushagradhawan/kookie-ui-react";

const stays = [
  { id: "alfama", name: "Alfama loft", price: "€95", x: 0.68, y: 0.46 },
  { id: "chiado", name: "Chiado flat", price: "€120", x: 0.3, y: 0.38 },
  { id: "belem", name: "Belém house", price: "€140", x: 0.18, y: 0.7 },
];

export default function Example() {
  const [picked, setPicked] = React.useState("alfama");
  const stay = stays.find((s) => s.id === picked)!;
  return (
    <Box height="360px">
      <MapView src="/map-sample.svg" alt="Map of stays in Lisbon">
        {stays.map((s) => (
          <MapPin key={s.id} x={s.x} y={s.y} selected={s.id === picked} onClick={() => setPicked(s.id)}>
            {s.price}
          </MapPin>
        ))}
        <MapCallout x={stay.x} y={stay.y}>
          <Stack gap="1">
            <Text weight="medium">{stay.name}</Text>
            <Text size="2" emphasis="medium">{stay.price} a night</Text>
          </Stack>
        </MapCallout>
      </MapView>
    </Box>
  );
}
```

## Topics

Every symbol this component exports, grouped by the job it does. Each one carries the props it declares.

### The map

#### MapView

MapView places pins and a callout on a map picture your app supplies, such as stays on a search map.

| Prop | Type | What it does |
| --- | --- | --- |
| `alt` | `string` | What the map shows, for a screen reader, such as "Map of central Lisbon". |
| `children?` | `React.ReactNode` | `MapPin` and `MapCallout` elements, placed on the picture. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `src?` | `string` | The map picture your app supplies, such as a rendered tile or a static map image. |

### Places on it

#### MapPin

A place on the map: a glass button with a price or name, or a dot

| Prop | Type | What it does |
| --- | --- | --- |
| `aria-label?` | `string` | The pin's name for a screen reader, needed for a dot, such as "Time Out Market". |
| `children?` | `React.ReactNode` | The pin's words, such as a price or a place's name. |
| `onClick?` | `(event: React.MouseEvent<HTMLButtonElement>) => void` | Called when the pin is pressed. |
| `selected?` | `boolean` | Marks the pin the person picked. |
| `x` | `number` | How far across the map the point is, from 0 at the left edge to 1 at the right. |
| `y` | `number` | How far down the map the point is, from 0 at the top edge to 1 at the bottom. |

#### MapCallout

A glass card standing above a point, for the picked place

| Prop | Type | What it does |
| --- | --- | --- |
| `children?` | `React.ReactNode` | What the callout says about the place: a title, a line of facts, an action. |
| `x` | `number` | How far across the map the point is, from 0 at the left edge to 1 at the right. |
| `y` | `number` | How far down the map the point is, from 0 at the top edge to 1 at the bottom. |
