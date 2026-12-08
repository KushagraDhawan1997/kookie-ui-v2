/* The search screen check's detection: two rules, both about a narrow window.

   search-covers-on-narrow  On a narrow window nothing floats or drops down. An open Command
                            palette (`data-search-results="palette"`) or a Search dropdown's
                            results must be a full covering page (`data-search-cover`) that covers
                            the window, and no anchored panel (`data-search-panel`) shows.
   tab-bar-search-circle    Core rule 3: on a narrow window with a tab bar, the app's main search is
                            the tab bar's search circle (a ShellRailAction that opens the search).
                            Only a dropdown or palette search counts (`data-search-results` of
                            "dropdown" or "palette", or a dropdown's `data-search-panel`): the rules
                            card is read top-down, and by rule 1 a "page" search that narrows a list
                            already on screen is not the app's main search (2026-12-08 check,
                            finding 3; the coordinator's reading, not yet the owner's words).

   "Narrow" is Kookie's own boundary, read from its source rather than restated here:
   `windowClass.narrowMax` in packages/ui/src/tokens/config.ts, the number DECISIONS §18 names
   (narrow = width ≤ 48rem, boundaries land downward) and that useWindowClass
   (packages/ui/src/system/window.ts) asks the browser with `(max-width: <narrowMax>)`. The check
   asks the page the same media query, so it agrees with the components by construction.

   Which search is the "main one": the DOM gives no mark for it, so the check does not guess.
   It reports only what it can see: a visible tab bar, a search on the page (a Search root, or a
   palette some control outside the bar opens), and no search circle in the bar. A search
   circle is a `.kui-shell-rail-action` that is a direct child of the visible tab bar
   (`.kui-shell-rail[data-presentation="bar"]`, shell.tsx ShellRail/ShellTabBar and
   ShellRailAction) and that opens a search when pressed. A rail action rendered as a link
   cannot be pressed without leaving the page, so a link counts when its name says "search"
   (ShellRailAction's own doc: "such as opening search"). */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

/** Kookie's narrow boundary, from config.ts (DECISIONS §18). */
export function narrowMax() {
  const config = readFileSync(join(here, "../../packages/ui/src/tokens/config.ts"), "utf8");
  const match = config.match(/narrowMax:\s*"([^"]+)"/);
  if (!match) throw new Error("Could not read windowClass.narrowMax from packages/ui/src/tokens/config.ts.");
  return match[1];
}

export const RULES = {
  cover: "search-covers-on-narrow",
  circle: "tab-bar-search-circle",
};

/* Runs in the page. Reads what is showing now. */
function scan() {
  const visible = (el) => {
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const describe = (el) => {
    const attrs = ["data-search-results", "data-search-cover", "data-search-panel", "data-presentation", "role"]
      .filter((a) => el.hasAttribute(a))
      .map((a) => (el.getAttribute(a) ? `[${a}="${el.getAttribute(a)}"]` : `[${a}]`))
      .join("");
    const cls = [...el.classList].slice(0, 2).map((c) => `.${c}`).join("");
    const name = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `<${el.tagName.toLowerCase()}${cls}${attrs}>${name ? ` "${name}"` : ""}`;
  };
  const popups = [
    ...document.querySelectorAll('[data-search-results="palette"], [data-search-cover], [role="dialog"][data-search-results]'),
  ].filter(visible);
  const cover = [];
  for (const el of popups) {
    if (!el.hasAttribute("data-search-cover")) {
      cover.push({ element: describe(el), message: "This search opens as a panel over the page. On a narrow window it must open as its own full page." });
      continue;
    }
    const r = el.getBoundingClientRect();
    const full = r.left <= 1 && r.top <= 1 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1;
    if (!full)
      cover.push({
        element: describe(el),
        message: `This search says it is a full page, but its box (${Math.round(r.width)}×${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top)}) does not cover the ${innerWidth}×${innerHeight} window.`,
      });
  }
  for (const el of document.querySelectorAll("[data-search-panel]"))
    if (visible(el))
      cover.push({ element: describe(el), message: "This search's results drop down under the field. On a narrow window they must open as a full page." });

  const bar = [...document.querySelectorAll('.kui-shell-rail[data-presentation="bar"]')].find(visible) ?? null;
  const roots = [...document.querySelectorAll("[data-search-results]")].filter(
    (el) => visible(el) && !popups.includes(el) && !el.closest('[role="dialog"]') && !(bar && bar.contains(el)),
  );
  return {
    bar: bar ? describe(bar) : null,
    roots: roots.map(describe),
    popups: popups.map(describe),
    cover,
  };
}

/* Runs in the page. The controls that may open a search, as selector + index pairs, so they can
   be found again after the page is loaded fresh. */
function openers() {
  const visible = (el) => el.checkVisibility() && el.getBoundingClientRect().width > 0;
  const bar = [...document.querySelectorAll('.kui-shell-rail[data-presentation="bar"]')].find(visible) ?? null;
  const out = [];
  const inputs = '[data-search-results="dropdown"] input';
  [...document.querySelectorAll(inputs)].forEach((el, i) => {
    if (visible(el) && !el.closest('[role="dialog"]')) out.push({ selector: inputs, index: i, kind: "field", inBar: false });
  });
  const triggers = '[aria-haspopup="dialog"]';
  [...document.querySelectorAll(triggers)].forEach((el, i) => {
    if (visible(el) && !el.closest('[role="dialog"]'))
      out.push({ selector: triggers, index: i, kind: "trigger", inBar: !!(bar && el.parentElement === bar && el.matches(".kui-shell-rail-action")) });
  });
  // Rail actions in the bar that are not dialog triggers: a link, or another button.
  const actions = '.kui-shell-rail[data-presentation="bar"] > .kui-shell-rail-action';
  [...document.querySelectorAll(actions)].forEach((el, i) => {
    if (!visible(el) || el.matches('[aria-haspopup="dialog"]') || el.parentElement !== bar) return;
    const link = el.matches("a[href]");
    const name = el.getAttribute("aria-label") ?? el.textContent ?? "";
    out.push({ selector: actions, index: i, kind: link ? "link" : "trigger", inBar: true, searchName: /search/i.test(name) });
  });
  return out;
}

const MAX_OPENERS = 25;

/**
 * Checks one page at one window size. `load` brings the page to its fresh state; it is called
 * again before each control is pressed, so one open search never hides another.
 * `presses` are extra button names to press (a palette opened some other way).
 */
export async function reviewPage(page, load, { max = narrowMax(), presses = [], settle = 300 } = {}) {
  await load();
  const narrow = await page.evaluate((q) => matchMedia(q).matches, `(max-width: ${max})`);
  if (!narrow) return { narrow, scopes: 0, findings: [] };

  const first = await page.evaluate(scan);
  const findings = [];
  const seen = new Set();
  const add = (rule, f) => {
    const key = `${rule}|${f.element}|${f.message}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ rule, ...f });
  };
  for (const f of first.cover) add(RULES.cover, f);

  const searches = [...first.roots];
  let circle = false;
  let opened = first.popups.length;

  const list = (await page.evaluate(openers)).slice(0, MAX_OPENERS);
  for (const name of presses) list.push({ name, kind: "press", inBar: false });

  for (const o of list) {
    if (o.kind === "link") {
      if (o.searchName) circle = true;
      continue;
    }
    await load();
    const el = o.name
      ? page.getByRole("button", { name: o.name }).filter({ visible: true }).first()
      : page.locator(o.selector).nth(o.index);
    try {
      await el.click({ timeout: 3000 });
    } catch {
      // Something lies over the control (on the docs dev server, its dev-only Kookify button
      // sits over the tab bar's search circle at 375). The question here is what the control
      // opens, not whether it can be reached, so press it in the DOM instead.
      try {
        await el.evaluate((node) => node.click(), undefined, { timeout: 3000 });
      } catch {
        continue;
      }
    }
    await page.waitForTimeout(settle);
    let now = await page.evaluate(scan);
    if (o.kind === "field" && now.popups.length === 0 && now.cover.length === 0) {
      await el.pressSequentially("a").catch(() => {});
      await page.waitForTimeout(settle);
      now = await page.evaluate(scan);
    }
    for (const f of now.cover) add(RULES.cover, f);
    const found = now.popups.length > 0 || now.cover.length > 0;
    if (found) opened += 1;
    if (found && o.inBar) circle = true;
    if (found && !o.inBar) searches.push(...(now.popups.length ? now.popups : now.cover.map((f) => f.element)));
  }

  const main = searches.filter((s) => /data-search-results="(?:dropdown|palette)"|\[data-search-panel\]/.test(s));
  if (first.bar && main.length && !circle)
    add(RULES.circle, {
      element: first.bar,
      message: `This page has a tab bar and a search (${main[0]}), but the tab bar has no search circle. On a narrow window the app's main search is the tab bar's search circle.`,
    });

  return { narrow, scopes: first.roots.length + opened + (first.bar ? 1 : 0), findings };
}
