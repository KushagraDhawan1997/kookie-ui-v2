/* DRAFT (2026-11-23): the ground-up docs rewrite, shown beside the live chapters at /draft/<page>.
   Nothing links here and nothing in the chapter registry knows about it. */
import { notFound } from "next/navigation";
import { Box, Page } from "@kushagradhawan/kookie-ui-react";

import { ProseFlow } from "../../../../mdx-components";
import { PageFrame } from "../../page-frame";
import Install from "../../../../content/draft/install.mdx";
import ButtonPage from "../../../../content/draft/button.mdx";
import Search from "../../../../content/draft/search.mdx";

const PAGES = {
  install: {
    title: "Install",
    blurb: "Paste one sentence into your coding agent, and it sets up Kookie UI in your project.",
    Content: Install,
  },
  button: {
    title: "Button",
    blurb: "A button starts an action, such as saving a form or deleting a file.",
    Content: ButtonPage,
  },
  search: {
    title: "Search",
    blurb: "Help people find what they are looking for, whatever your product searches over.",
    Content: Search,
  },
} as const;

export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }));
}

export default async function DraftPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const entry = PAGES[page as keyof typeof PAGES];
  if (!entry) notFound();
  const { Content } = entry;
  return (
    <Box className="kd-chapter">
      <PageFrame width="var(--kd-measure)">
        <Page title={entry.title} description={entry.blurb} style={{ minWidth: 0 }}>
          <ProseFlow>
            <Content />
          </ProseFlow>
        </Page>
      </PageFrame>
    </Box>
  );
}
