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
