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
