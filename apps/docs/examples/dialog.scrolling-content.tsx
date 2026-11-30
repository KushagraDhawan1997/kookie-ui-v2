import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Flex,
  ScrollArea,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

const SECTIONS = [
  {
    title: "Your content",
    body: "You own what you upload. We store it to run the service and never use it to train models.",
  },
  {
    title: "Billing",
    body: "Plans renew each month. Cancel at any time; you keep access until the end of the paid period.",
  },
  {
    title: "Data retention",
    body: "Deleted projects stay in the trash for 30 days, then they are removed for good.",
  },
  {
    title: "Acceptable use",
    body: "Don’t use the service to send spam, break the law or get around usage limits.",
  },
  {
    title: "Termination",
    body: "We can suspend an account that breaks these terms. We tell you why and give you time to export your data.",
  },
  {
    title: "Changes",
    body: "We email you 30 days before any change to these terms takes effect.",
  },
];

// Updated terms that a person reads before going on. Set a `maxHeight` on DialogContent and
// put a ScrollArea under the toolbar, with the title inside it: the terms scroll, the action
// stays in view, and the band shows the title once it scrolls away.
export default function Example() {
  return (
    <Dialog>
      <DialogTrigger render={<Button emphasis="medium">Review terms</Button>} />
      <DialogContent style={{ maxHeight: "28rem" }}>
        <Toolbar>
          <ToolbarTitle />
          <DialogClose
            render={
              <ToolbarButton iconOnly aria-label="Close">
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={iconStroke} aria-hidden />
              </ToolbarButton>
            }
          />
        </Toolbar>
        <ScrollArea fade>
          <DialogTitle>Updated terms of service</DialogTitle>
          <DialogDescription>These take effect on 1 January.</DialogDescription>
          <Stack gap="5">
            {SECTIONS.map((section) => (
              <Stack key={section.title} gap="2">
                <Text size="3" weight="medium">
                  {section.title}
                </Text>
                <Text size="3" emphasis="medium">
                  {section.body}
                </Text>
              </Stack>
            ))}
          </Stack>
        </ScrollArea>
        <Toolbar aria-label="Actions">
          <Flex flexGrow="1" justify="flex-end">
            <DialogClose render={<ToolbarButton emphasis="loud">Accept</ToolbarButton>} />
          </Flex>
        </Toolbar>
      </DialogContent>
    </Dialog>
  );
}
