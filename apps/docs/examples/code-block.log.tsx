"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { CodeBlock, Stack, TextField, iconStroke } from "@kushagradhawan/kookie-ui-react";

const LOG = `Run pnpm test
> vitest run
 ✓ src/price.test.ts (12 tests)
 ✓ src/tax.test.ts (8 tests)
 FAIL src/cart.test.ts > applies the discount once
AssertionError: expected 90 to be 81
 ❯ src/cart.test.ts:42:18
Test Files  1 failed | 2 passed (3)
Error: Process completed with exit code 1.`;

// A job log: numbered lines, and the searched word marked where it appears.
export default function Example() {
  const [query, setQuery] = React.useState("fail");
  return (
    <Stack gap="3">
      <TextField
        aria-label="Search logs"
        placeholder="Search logs"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        leading={<HugeiconsIcon icon={Search01Icon} strokeWidth={iconStroke} aria-hidden />}
      />
      <CodeBlock lineNumbers mark={query}>
        {LOG}
      </CodeBlock>
    </Stack>
  );
}
