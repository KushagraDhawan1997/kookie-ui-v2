"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

import { Text } from "../text/text.tsx";

export type SectionProps = ComponentRefusals & {
  /** The section's name, such as "Fill" or "Export". It names the section for screen readers too. */
  title: string;
  /** Controls at the end of the title line, such as a quiet icon Button that adds a row. */
  actions?: React.ReactNode;
  /** The section's content: fields, rows, a list. */
  children?: React.ReactNode;
  className?: string;
};

/**
 * A SECTION (2026-12-06, the loop's `no-inspector-section-header`: seven design-tool and editor
 * screens hand-built it from a Toolbar). A titled part of a panel: the title on one line with its
 * actions at the end, then the content one label step under it, the label-to-field gap, so the
 * title reads as the content's label. The title is RowGroup's label, so a panel mixing the two has
 * one kind of heading. A section sets no space around itself: the column that holds the sections
 * sets the gap between them.
 */
export function Section({ title, actions, children, className }: SectionProps) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className={className ? `kui-section ${className}` : "kui-section"}>
      <div className="kui-section-head">
        <Text size="2" weight="medium" id={id} render={<h3 />}>
          {title}
        </Text>
        {actions ? <div className="kui-section-actions">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}
