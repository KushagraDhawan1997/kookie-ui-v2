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
