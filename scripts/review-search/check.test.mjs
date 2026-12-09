/* The search check's own laws: each rule passes its clean page and catches its broken one.

     node --test scripts/review-search/

   Small HTML pages set straight into the browser, so no server is needed. They copy only the
   marks the check reads: the data attributes Search and Command stamp, the tab bar's
   `.kui-shell-rail[data-presentation="bar"]`, and `.kui-shell-rail-action` (shell.tsx). */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { RULES, narrowMax, reviewPage } from "./review.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(here, "../../packages/ui/package.json"))("playwright");

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => browser?.close());

// Pressing a control with `data-opens="<id>"` shows that hidden element, as a dialog would.
const page = (body) => `<!doctype html><html><head><style>
  body { margin: 0; font: 16px sans-serif; }
  .cover { position: fixed; inset: 0; background: white; }
  .float { position: fixed; top: 80px; left: 20px; width: 300px; height: 200px; background: white; }
  .kui-shell-rail[data-presentation="bar"] { position: fixed; bottom: 0; left: 0; right: 0; display: flex; gap: 8px; }
  [hidden] { display: none !important; }
</style></head><body>${body}<script>
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-opens]");
    if (t) document.getElementById(t.dataset.opens).hidden = false;
  });
  document.addEventListener("focusin", (e) => {
    const t = e.target.closest("[data-opens-on-focus]");
    if (t) document.getElementById(t.dataset.opensOnFocus).hidden = false;
  });
</script></body></html>`;

const palette = (cls, cover) =>
  `<div id="p" hidden role="dialog" aria-label="Search" class="${cls}" data-search-results="palette"${cover ? " data-search-cover" : ""}><input></div>`;
const dropdown = (results) =>
  `<div data-search-results="dropdown"><input aria-label="Search stocks" data-opens-on-focus="r"></div>${results}`;
const tabBar = (action) =>
  `<nav class="kui-shell-rail" data-presentation="bar"><div class="kui-shell-rail-list"><button>Home</button><button>Library</button></div>${action}</nav>`;

async function run(html, width = 375) {
  const p = await browser.newPage({ viewport: { width, height: 812 } });
  try {
    return await reviewPage(p, () => p.setContent(page(html)), { settle: 50 });
  } finally {
    await p.close();
  }
}
const rules = (r) => r.findings.map((f) => f.rule);

test("narrow boundary is read from Kookie's config", () => {
  assert.equal(narrowMax(), "48rem");
});

test(`${RULES.cover}: a palette that opens as a full covering page passes`, async () => {
  const r = await run(`<button aria-haspopup="dialog" data-opens="p">Search</button>${palette("cover", true)}`);
  assert.equal(r.narrow, true);
  assert.ok(r.scopes > 0, "the palette was looked at");
  assert.deepEqual(rules(r), []);
});

test(`${RULES.cover}: a palette that floats as a panel is caught`, async () => {
  const r = await run(`<button aria-haspopup="dialog" data-opens="p">Search</button>${palette("float", false)}`);
  assert.deepEqual(rules(r), [RULES.cover]);
  assert.match(r.findings[0].element, /data-search-results="palette"/);
});

test(`${RULES.cover}: a palette marked as a cover that does not cover the window is caught`, async () => {
  const r = await run(`<button aria-haspopup="dialog" data-opens="p">Search</button>${palette("float", true)}`);
  assert.deepEqual(rules(r), [RULES.cover]);
});

test(`${RULES.cover}: a dropdown whose results open as a full page passes`, async () => {
  const r = await run(
    dropdown(`<div id="r" hidden role="dialog" class="cover" data-search-results="dropdown" data-search-cover>rows</div>`),
  );
  assert.ok(r.scopes > 0);
  assert.deepEqual(rules(r), []);
});

test(`${RULES.cover}: a dropdown whose results drop down under the field is caught`, async () => {
  const r = await run(dropdown(`<div id="r" hidden class="float" data-search-panel>rows</div>`));
  assert.deepEqual(rules(r), [RULES.cover]);
  assert.match(r.findings[0].element, /data-search-panel/);
});

test(`${RULES.cover}: a wide window is not judged`, async () => {
  const r = await run(dropdown(`<div id="r" hidden class="float" data-search-panel>rows</div>`), 1280);
  assert.equal(r.narrow, false);
  assert.deepEqual(rules(r), []);
});

test(`${RULES.circle}: a tab bar whose search circle opens the search passes`, async () => {
  const r = await run(
    tabBar(`<button class="kui-shell-rail-action" aria-label="Search" aria-haspopup="dialog" data-opens="p">S</button>`) +
      palette("cover", true),
  );
  assert.deepEqual(rules(r), []);
});

test(`${RULES.circle}: a tab bar with a search circle that is a link named search passes`, async () => {
  const r = await run(
    tabBar(`<a class="kui-shell-rail-action" aria-label="Search" href="#search">S</a>`) + `<div data-search-results="page"><input aria-label="Filter"></div>`,
  );
  assert.deepEqual(rules(r), []);
});

test(`${RULES.circle}: a tab bar beside a dropdown search with no search circle is caught`, async () => {
  const r = await run(tabBar("") + dropdown(`<div id="r" hidden class="cover" data-search-results="dropdown" data-search-cover></div>`));
  assert.deepEqual(rules(r), [RULES.circle]);
  assert.match(r.findings[0].element, /kui-shell-rail/);
});

test(`${RULES.circle}: a tab bar beside only a page search, with no search circle, passes`, async () => {
  // Rules card, read top-down: by rule 1 a "page" search narrows a list already on screen, so it
  // is not the app's main search and the tab bar owes it no circle (2026-12-08 check, finding 3).
  const r = await run(tabBar("") + `<div data-search-results="page"><input aria-label="Search chats"></div>`);
  assert.deepEqual(rules(r), []);
});

test(`${RULES.circle}: a palette opened from outside the tab bar, with no circle in it, is caught`, async () => {
  const r = await run(
    tabBar(`<button class="kui-shell-rail-action" aria-label="New">+</button>`) +
      `<button aria-haspopup="dialog" data-opens="p">Search</button>${palette("cover", true)}`,
  );
  assert.deepEqual(rules(r), [RULES.circle]);
});

test(`${RULES.circle}: a wide window is not judged`, async () => {
  const r = await run(tabBar("") + dropdown(`<div id="r" hidden class="float" data-search-panel></div>`), 1280);
  assert.deepEqual(rules(r), []);
});

test("run.mjs exits 2 with no urls", async () => {
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, [join(here, "run.mjs")], { encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage/);
});
