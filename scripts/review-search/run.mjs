#!/usr/bin/env node
/* Run the search check on rendered pages.

     node scripts/review-search/run.mjs <url> [<url> …] [--width 375] [--width 1280] [--press "Search"] [--json]

   Two rules, both about a narrow window (review.mjs says what each one looks for):
   `search-covers-on-narrow` and `tab-bar-search-circle`. Each page is checked at a narrow
   (375) and a wide (1280) window by default, light and dark; `--width` replaces the defaults.
   The check opens every search it can find on its own (it clicks each Search dropdown's field
   and presses each control that opens a dialog), loading the page fresh before each one.
   `--press` names a button to press as well.
   Exits 1 on any finding, 0 when clean, 2 on a usage error. */
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { narrowMax, reviewPage } from "./review.mjs";

const here = dirname(fileURLToPath(import.meta.url));
// Playwright is a dev dependency of the package (its browser laws), not of the root.
const { chromium } = createRequire(join(here, "../../packages/ui/package.json"))("playwright");

const args = process.argv.slice(2);
const urls = [];
const widths = [];
const presses = [];
let json = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--width") widths.push(Number(args[++i]));
  else if (args[i] === "--press") presses.push(args[++i]);
  else if (args[i] === "--json") json = true;
  else urls.push(args[i]);
}
const usage = "usage: run.mjs <url> [<url> …] [--width <px>] [--press <button name>] [--json]";
if (urls.length === 0 || widths.some((w) => !Number.isFinite(w) || w <= 0) || presses.some((p) => !p)) {
  console.error(usage);
  process.exit(2);
}
if (widths.length === 0) widths.push(375, 1280);

const max = narrowMax();
const browser = await chromium.launch();
const results = [];
try {
  for (const url of urls)
    for (const width of widths)
      for (const scheme of ["light", "dark"]) {
        const page = await browser.newPage({ viewport: { width, height: width <= 480 ? 812 : 900 }, colorScheme: scheme });
        try {
          const load = () => page.goto(url, { waitUntil: "networkidle" });
          const r = await reviewPage(page, load, { max, presses });
          results.push({ url, width, scheme, ...r });
        } finally {
          await page.close();
        }
      }
} finally {
  await browser.close();
}

const findings = results.flatMap((r) => r.findings);
if (json) console.log(JSON.stringify(results, null, 2));
else {
  console.log(`Narrow window: (max-width: ${max}), from packages/ui/src/tokens/config.ts (DECISIONS §18).`);
  for (const r of results) {
    const head = `${r.url} (${r.width}px, ${r.scheme})`;
    const verdict = !r.narrow
      ? "not a narrow window, neither rule applies"
      : r.scopes === 0
        ? "no search or tab bar found, nothing was checked here"
        : `${r.scopes} search${r.scopes === 1 ? "" : "es"} or tab bar checked, clean`;
    console.log(r.findings.length ? `\n${head}` : `${head}: ${verdict}`);
    for (const f of r.findings) console.log(`  ✗ [${f.rule}] ${f.message}\n    element: ${f.element}`);
  }
  console.log(`\n${findings.length} finding${findings.length === 1 ? "" : "s"}.`);
}
process.exit(findings.length ? 1 : 0);
