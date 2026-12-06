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
