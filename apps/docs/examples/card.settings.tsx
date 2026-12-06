import {
  Card,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
} from "@kushagradhawan/kookie-ui-react";

// A card that mostly shows something, with its one action beside the title: the action goes in
// the same toolbar as the title, so it sits on the card's outer line.
export default function Example() {
  return (
    <Card size="2" style={{ width: "100%", maxWidth: "36rem" }}>
      <Stack gap="5">
        <Toolbar>
          <ToolbarTitle>Billing</ToolbarTitle>
          <ToolbarButton emphasis="medium">Manage</ToolbarButton>
        </Toolbar>
        <Stack gap="1">
          <Text size="3" weight="medium">
            Pro plan
          </Text>
          <Text size="3" emphasis="medium">
            $20 a month, renews on 1 January.
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}
