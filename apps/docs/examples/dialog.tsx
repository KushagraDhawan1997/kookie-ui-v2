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
  type Size,
} from "@kushagradhawan/kookie-ui-react";

const POLICY = [
  "We collect your name, your email address and the files you upload to your workspace. We don’t collect anything from other apps on your device, and we don’t track you across other websites.",
  "We use this information to run your workspace, to send the emails you ask for, and to keep your account safe. Only the people you share a project with can see it, and we never sell your data to anyone.",
  "We keep your information for as long as your account is open, and for 30 days after you delete it, so that you can change your mind. You can download or delete everything at any time from your account settings.",
  "If we change this policy, we’ll email you 30 days before the change takes effect.",
];

// The parts in the order the anatomy drawing shows them: a toolbar with Close, then a
// ScrollArea that holds the title, the description and the policy as prose, then the action row. Set a
// `maxHeight` on DialogContent: the policy scrolls, Accept stays in view, and the toolbar shows
// the title once it scrolls away.
export default function Example({ size = "2" }: { size?: Size }) {
  return (
    <Dialog size={size}>
      <DialogTrigger render={<Button emphasis="medium">Review privacy policy</Button>} />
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
          <DialogTitle>Updated privacy policy</DialogTitle>
          <DialogDescription>It takes effect on 1 January.</DialogDescription>
          <Stack gap="4">
            {POLICY.map((paragraph) => (
              <Text key={paragraph} size="3" render={<p />}>
                {paragraph}
              </Text>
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
