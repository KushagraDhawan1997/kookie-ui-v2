import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Share08Icon } from "@hugeicons/core-free-icons";
import { Button, Field, FieldLabel, Flex, Stack, TextField, iconStroke } from "@kushagradhawan/kookie-ui-react";

// A project's name and its actions. Point at and press each button to see hover and press at
// three levels of loudness; Delete stands apart and is disabled. Press Tab to move the focus
// ring, and click in the field to see its ring while you type.
export default function Example() {
  return (
    <Stack gap="5" style={{ minWidth: "20rem" }}>
      <Field>
        <FieldLabel>Project name</FieldLabel>
        <TextField defaultValue="Spring launch" />
      </Field>
      <Flex align="center" justify="space-between" gap="3">
        <Button emphasis="quiet" iconOnly aria-label="Delete project" disabled>
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={iconStroke} aria-hidden />
        </Button>
        <Flex align="center" gap="3">
          <Button emphasis="quiet" iconOnly aria-label="Share">
            <HugeiconsIcon icon={Share08Icon} strokeWidth={iconStroke} aria-hidden />
          </Button>
          <Button emphasis="medium">Preview</Button>
          <Button emphasis="loud">Save</Button>
        </Flex>
      </Flex>
    </Stack>
  );
}
