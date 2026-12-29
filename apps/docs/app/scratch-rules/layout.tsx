/* The rule set renders at size 2, like the examples, whatever the configurator stored. */
import type { ReactNode } from "react";
import { Theme } from "@kushagradhawan/kookie-ui-react";

export default function RulesLayout({ children }: { children: ReactNode }) {
  return <Theme size="2">{children}</Theme>;
}
