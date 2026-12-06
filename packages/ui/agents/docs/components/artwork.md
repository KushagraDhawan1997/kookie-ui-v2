# Artwork

Artwork shows a picture at a fixed shape, such as an album cover, a poster or a photo in a grid.

Job: Know. Learn the state of something. A leaf: it does one thing.

```tsx
<Artwork src="/cover.jpg" ratio="1" />
```

## Overview

Use Artwork for a picture that is the thing itself, such as an album cover or a film poster. It is as wide as its container and keeps its `ratio`, square by default, so a grid of covers lines up and never jumps while pictures load. The picture is cropped to fill the shape.

It has the small surface corner and a hairline edge, so a white cover still has an edge on a white page. While the picture loads, or if it fails, the shape stays and shows a soft grey fill.

Set `alt` when the picture is the only thing that names it. Leave it empty when a title beside it already does, as an album's name does under its cover.

## Not supported

- `size` — The width is the container's, so set it on the grid or box that holds the artwork. Small thumbnails in a row are not part of Artwork yet.
- `onClick` — Artwork only shows. To make a cover you can press, put it in a `Card` or a `Button`.

## Example

```tsx
import { Artwork, Grid, Stack, Text } from "@kushagradhawan/kookie-ui-react";

const albums = [
  { title: "Cumulus", artist: "Lisbon Sessions", src: "/weather/sky-cumulus.jpg" },
  { title: "Living Room", artist: "Home Tapes", src: "/living-room.jpg" },
  { title: "Unreleased", artist: "Demo", src: undefined },
];

export default function Example() {
  return (
    <Grid columns="3" gap="5">
      {albums.map((a) => (
        <Stack key={a.title} gap="2">
          <Artwork {...(a.src ? { src: a.src } : {})} />
          <Stack>
            <Text size="2">{a.title}</Text>
            <Text size="2" emphasis="medium">{a.artist}</Text>
          </Stack>
        </Stack>
      ))}
    </Grid>
  );
}
```

## Props

Generated from the types. It lists what this component DECLARES: a prop that arrives from a shared type or from the platform is real and is not repeated here.

| Prop | Type | What it does |
| --- | --- | --- |
| `alt?` | `string` | What the picture shows, for a screen reader. |
| `className?` | `string` | Your classes, appended to the ones this component resolves rather than replacing them. |
| `ratio?` | `"1" \| "4/3" \| "3/2" \| "16/9" \| "3/4" \| "2/3"` | The shape, width to height. |
| `src?` | `string` | The picture, such as an album cover, a poster or a photo. |
