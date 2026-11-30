import { Column, Flex, Heading, Stack, Text } from "@kushagradhawan/kookie-ui-react";

// Two columns in a row share it evenly, and each is its own region with its own edge.
export default function Example() {
  return (
    <Flex gap="6">
      <Column size="1">
        <Stack gap="3">
          <Heading size="5">Shipping</Heading>
          <Text emphasis="medium">Asha Rao, 12 Park Street, Kolkata 700016</Text>
        </Stack>
      </Column>
      <Column size="1">
        <Stack gap="3">
          <Heading size="5">Payment</Heading>
          <Text emphasis="medium">Visa ending 4242, billed on the 1st</Text>
        </Stack>
      </Column>
    </Flex>
  );
}
