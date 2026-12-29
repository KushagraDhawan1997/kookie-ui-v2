/**
 * Scratch: every rule the examples are judged by, read from the sources on each request so it
 * can't drift: RULES.md, SETTLED.md, DECISIONS.md, the screen checklist, the researched rules and
 * the screen check script. Dev only.
 */
import { notFound } from "next/navigation";
import {
  Column,
  GroupedList,
  Page,
  Row,
  RowGroup,
  Shell,
  ShellContent,
  ShellPaneHeader,
  Stack,
  Text,
  Toolbar,
  ToolbarTitle,
} from "@kushagradhawan/kookie-ui-react";
import { loadRules } from "./rules";

export const dynamic = "force-dynamic";

export default function Rules() {
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_KOOKIE_SCRATCH) notFound();
  const sources = loadRules();
  const count = (s: (typeof sources)[number]) => s.groups.reduce((n, g) => n + g.rules.length, 0);
  const total = sources.reduce((n, s) => n + count(s), 0);
  return (
    <div data-review-scope="" style={{ blockSize: "100dvh", background: "var(--color-page)" }}>
      <Shell contained>
        <ShellContent>
          <ShellPaneHeader float>
            <Toolbar backdrop>
              <ToolbarTitle />
            </Toolbar>
          </ShellPaneHeader>
          <GroupedList aria-label="Rules">
            <Column size="2">
              <Page title={`${total} rules`} description="Every screen is judged by all of them, read straight from their sources.">
                <Stack gap="6">
                  <RowGroup label="Sources">
                    {sources.map((s) => (
                      <Row key={s.name} render={<div />} trailing={<Text size="2" emphasis="medium">{count(s)}</Text>}>
                        {s.name}
                      </Row>
                    ))}
                  </RowGroup>
                  {sources.flatMap((s) =>
                    s.groups.map((g) => (
                      <RowGroup key={`${s.name}/${g.heading}`} label={g.heading}>
                        {g.rules.map((r) => (
                          <Row key={r.text} render={<div />}>
                            <Stack render={<span />}>
                              <span>{r.text}</span>
                              <Text size="2" emphasis="medium">
                                {r.source}
                              </Text>
                            </Stack>
                          </Row>
                        ))}
                      </RowGroup>
                    )),
                  )}
                </Stack>
              </Page>
            </Column>
          </GroupedList>
        </ShellContent>
      </Shell>
    </div>
  );
}
