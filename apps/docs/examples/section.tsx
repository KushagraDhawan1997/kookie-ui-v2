import { Button, ColorField, Section, Stack, TextField } from "@kushagradhawan/kookie-ui-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";

export default function Example() {
  return (
    <Stack gap="6">
      <Section title="Layer">
        <TextField aria-label="Name" defaultValue="Rectangle 1" />
      </Section>
      <Section
        title="Fill"
        actions={
          <Button iconOnly emphasis="quiet" tone="neutral" aria-label="Add fill">
            <HugeiconsIcon icon={PlusSignIcon} />
          </Button>
        }
      >
        <ColorField aria-label="Fill colour" defaultValue="#d9d9d9" />
      </Section>
    </Stack>
  );
}
