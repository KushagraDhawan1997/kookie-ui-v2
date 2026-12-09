import { HugeiconsIcon } from "@hugeicons/react";
import { Download04Icon, Link01Icon, Mail01Icon, Message01Icon } from "@hugeicons/core-free-icons";
import { Button, Stack, iconStroke } from "@kushagradhawan/kookie-ui-react";

const icon = (glyph: typeof Mail01Icon) => <HugeiconsIcon icon={glyph} strokeWidth={iconStroke} aria-hidden />;

/** The ways it goes out, one under the other at the end of the panel. None is louder than the others: the person picks
 *  one. A copy is a file, so it can be saved instead of linked. */
export default function Send({ copy = false }: { copy?: boolean }) {
  return (
    <Stack gap="2" style={{ inlineSize: "100%", maxInlineSize: "24rem" }}>
      <Button emphasis="medium" leading={icon(Message01Icon)}>
        Message
      </Button>
      <Button emphasis="medium" leading={icon(Mail01Icon)}>
        Email
      </Button>
      {copy ? (
        <Button emphasis="medium" leading={icon(Download04Icon)}>
          Save
        </Button>
      ) : (
        <Button emphasis="medium" leading={icon(Link01Icon)}>
          Copy link
        </Button>
      )}
    </Stack>
  );
}
