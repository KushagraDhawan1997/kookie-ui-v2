import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `next dev` otherwise writes AGENTS.md and a CLAUDE.md into apps/docs on every run. In
  // this repo CLAUDE.md is the governance document — the file an agent session reads as
  // project instructions — so a framework generating one is not untidy, it is a second
  // uninvited voice in the place the rules live. (Observed doing exactly that during the
  // 2026-08-06 audit: a dev run wrote one and the next session picked it up.) The tree
  // stays authored; the Next docs remain in node_modules for anyone who wants them.
  agentRules: false,
  /* The overnight server builds into a second folder and swaps, so a failed build never breaks the served one (eval/screens/rebuild.sh). */
  distDir: process.env.KUI_DIST_DIR || ".next",
  devIndicators: false,
  /* THE DEV SERVER SERVES A PHONE ON THE LAN (2026-09-08, Kushagra: "unable to use this on
     mobile, js doesn't load"). Since Next 16 the dev server answers `/_next/*` with 403 for any
     browser origin it was not told about — measured from an emulated phone at
     http://192.168.68.100:1403: the HTML arrives, every chunk is refused, nothing hydrates, and
     the page reads as a site whose JavaScript never loaded. Private-network ranges and mDNS
     names cover a phone on the same Wi-Fi whatever address it gets. Dev only; production has no
     such guard. */
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  pageExtensions: ["ts", "tsx", "mdx"],
  /* The chapter renames of 2026-09-06 moved five URLs (essay titles became addresses —
     "why-kookie-exists" is now "principles"). Old links live in Slack threads and search
     indexes, and a moved page that 404s punishes exactly the person who shared it. Permanent,
     because the old names are not coming back. */
  redirects: async () => [
    /* Concepts merged into Getting started 2026-09-09, which moved two live URLs. Everything
       below that used to land in `/concepts` was repointed at the same time rather than left to
       chain through these two — a redirect to a redirect is a round trip nobody needs. */
    { source: "/concepts/principles", destination: "/start/principles", permanent: true },
    { source: "/start/vocabulary", destination: "/components", permanent: true },
    { source: "/patterns/composition", destination: "/start/composition", permanent: true },
    { source: "/start/theming", destination: "/foundations/appearance", permanent: true },
    { source: "/foundations/theming", destination: "/foundations/appearance", permanent: true },
    { source: "/foundations/states", destination: "/foundations/interaction", permanent: true },
    { source: "/foundations/size", destination: "/foundations/scale", permanent: true },
    { source: "/foundations/radius", destination: "/foundations/shape", permanent: true },
    { source: "/foundations/responsiveness", destination: "/patterns/responsiveness", permanent: true },
    { source: "/concepts/vocabulary", destination: "/components", permanent: true },
    { source: "/philosophy", destination: "/start/principles", permanent: true },
    {
      source: "/philosophy/why-kookie-exists",
      destination: "/start/principles",
      permanent: true,
    },
    {
      source: "/philosophy/component-families",
      destination: "/components",
      permanent: true,
    },
    {
      source: "/concepts/component-families",
      destination: "/components",
      permanent: true,
    },
    {
      source: "/philosophy/why-these-rules-hold",
      destination: "/start/principles",
      permanent: true,
    },
    {
      source: "/concepts/guarantees",
      destination: "/start/principles",
      permanent: true,
    },
    {
      source: "/concepts/enforcement",
      destination: "/start/principles",
      permanent: true,
    },
    {
      source: "/start/your-first-screen",
      destination: "/build/quickstart",
      permanent: true,
    },
    /* Installation, Quickstart and AI agents moved from Getting started to Build (2026-11-02). */
    { source: "/start/installation", destination: "/build/installation", permanent: true },
    { source: "/start/quickstart", destination: "/build/quickstart", permanent: true },
    { source: "/start/agents", destination: "/build/agents", permanent: true },
    {
      source: "/foundations/space-and-layout",
      destination: "/foundations/layout",
      permanent: true,
    },
  ],
  /**
   * THE MARKDOWN TWIN'S URL (2026-09-06, §47). Every page is served a second time as plain
   * markdown at its own path with `.md` on the end — the convention Next's own docs, Adobe's
   * React Spectrum and Chakra all follow, and the one llmstxt.org names.
   *
   * A REWRITE RATHER THAN A ROUTE, because a file extension is not something the App Router
   * can express: a path segment either is a dynamic parameter or is not, and `[...slug].md`
   * is neither. The handler underneath is an ordinary catch-all at `/md/*`.
   *
   * The negative lookahead is load-bearing in one direction only — nothing under `_next`
   * ends in `.md` today — but a build artifact routed into a markdown handler would 404 with
   * no explanation, and this is one character of defence against a class of bug that is very
   * hard to see.
   */
  async rewrites() {
    return [{ source: "/:slug((?!_next/).*)\\.md", destination: "/md/:slug" }];
  },

};

/**
 * MDX as a LOADER, not a framework (2026-08-21; LOG).
 *
 * The compiler is the hard, settled, appearance-free thing — the Base UI relationship, one
 * layer over. What a docs framework adds around it (a nav tree from a directory, a table of
 * contents, prev/next, a content watcher) is a bundle of easy things we would be trading a
 * shape for, so the glue is ours and the compiler is theirs.
 *
 * ONE PLUGIN, and it is a syntax plugin rather than an appearance one. GitHub-Flavoured
 * Markdown is what makes `| a | b |` a table; without it a pipe table compiles to literal
 * text, which is how the first colour chapter shipped its ten-family table as a row of pipes
 * (caught 2026-08-21, before publish, by an agent reading the config rather than the page).
 * `mdx-components.tsx` still decides what a table LOOKS like — remark only decides that one
 * exists. Named as a STRING because Turbopack requires plugin options to be JSON-serializable;
 * remark-gfm takes none, so it passes cleanly.
 *
 * HIGHLIGHTING DELIBERATELY DOES NOT RIDE A PLUGIN HERE, and that same serialization rule is
 * why: our Shiki theme is generated from the ten tones, so it can only ever be an OBJECT.
 * `mdx-components.tsx` maps `pre` to the same CodeBlock the component pages use instead, which
 * is the one-home rule arriving by a different road — prose fences and example sources
 * highlight through one function, or they drift.
 */
const withMDX = createMDX({
  // The second plugin is ours (`mdx-plugins/remark-fence-meta.mjs`): MDX drops a fence's
  // meta string, and the fence renderer needs it for `title=` / `lineNumbers` / `{1,3}`.
  // A path STRING for the same serialization reason remark-gfm is one — and an ABSOLUTE
  // path, because Turbopack's loader workers resolve a plugin string as a module specifier
  // from their own context, where a relative one finds nothing (measured: 21 build errors).
  // vitest.config.ts imports the same file — the blocks law holds the two configs to
  // agreement.
  options: {
    remarkPlugins: [
      ["remark-gfm", {}],
      new URL("./mdx-plugins/remark-fence-meta.mjs", import.meta.url).pathname,
    ],
  },
});

export default withMDX(nextConfig);
