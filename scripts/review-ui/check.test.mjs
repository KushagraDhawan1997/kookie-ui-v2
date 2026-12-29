/* The check's own laws: each rule must catch the mistake it exists for.

     node --test scripts/review-ui/check.test.mjs   (needs the docs site on :1403)

   Each case opens the Navigator's upgrade dialog, breaks one rule by hand the way an agent did
   on 2 Nov 2026, and asserts that rule's count rises. Comparing against the page's own baseline
   keeps the laws about the CHECK, not about whatever the page currently gets right or wrong. */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { probeBreakdown, probeCommit, probeFocusReturn, probeHover } from "./probe.mjs";
import { referenceShots } from "./refs.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(here, "../../packages/ui/package.json"))("playwright");
// The rules' words come from the list the builder reads too; the check holds only detection.
const ruleList = readFileSync(join(here, "../../apps/docs/app/builder/rules.json"), "utf8");
const check = `window.__kuiRuleList = ${ruleList};\n${readFileSync(join(here, "check.js"), "utf8")}`;
const URL = process.env.KUI_REVIEW_URL ?? "http://localhost:1403/components/navigator?tab=examples";

let browser;
let baseline;
before(async () => {
  browser = await chromium.launch();
  baseline = await counts();
});
after(async () => browser?.close());

// The dialog open, marked, and broken by `sabotage`. A probe that presses things gets a fresh
// copy in the same state (probeCommit), so the screen under review is left as it was.
async function opened(sabotage) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Upgrade" }).first().click();
  await page.locator('[role="dialog"]').waitFor();
  // Other examples on the page hold closed dialogs too, so mark the open one.
  await page.evaluate(() =>
    [...document.querySelectorAll('[role="dialog"]')]
      .filter((d) => d.checkVisibility())
      .at(-1)
      .setAttribute("data-under-test", ""),
  );
  if (sabotage) await page.evaluate(sabotage);
  return page;
}

async function counts(sabotage) {
  const page = await opened(sabotage);
  try {
    await page.addScriptTag({ content: check });
    await probeHover(page);
    await probeCommit(page, { open: () => opened(sabotage), script: check });
    await probeFocusReturn(page, { open: () => opened(sabotage), script: check });
    await probeBreakdown(page, { open: () => opened(sabotage), script: check });
    const { findings } = await page.evaluate(() => window.__kuiReview());
    return findings.reduce((n, f) => ({ ...n, [f.rule]: (n[f.rule] ?? 0) + 1 }), {});
  } finally {
    await page.close();
  }
}


// A Shell pane with a band and one line of content, the band pulled out by `pull` px. Built
// as a string, since a page.evaluate function can't close over `pull`.
const pane = (pull) => {
  const pane = document.createElement("div");
  pane.className = "kui-surface kui-shell-pane";
  pane.style.cssText = "padding: 24px; inline-size: 400px";
  const header = document.createElement("div");
  header.className = "kui-pane-header";
  header.style.cssText = `display: flex; justify-content: space-between; margin-inline: ${-pull}px`;
  for (const name of ["Toggle navigation", "Share"]) {
    const b = document.createElement("button");
    b.className = "kui-control kui-button";
    b.textContent = name;
    header.append(b);
  }
  const text = document.createElement("p");
  text.className = "kui-type kui-text";
  text.textContent = "The slow way to Porto";
  pane.append(header, text);
  document.querySelector("[data-under-test]").append(pane);
};
const paneWith = (pull) => `(${pane.toString()})(${pull})`;

// A Shell pane whose band stands on its padding, over a card in a centred column `column` px
// wide ("" fills the pane). Built as a string, since a page.evaluate function can't close over
// `column` (RULES.md 90).
const paneColumn = (column, paneWidth = 400) => `(() => {
  const pane = document.createElement("div");
  pane.className = "kui-surface kui-shell-pane";
  pane.style.cssText = "padding: 24px; inline-size: ${paneWidth}px";
  const header = document.createElement("div");
  header.className = "kui-pane-header";
  header.style.cssText = "display: flex; justify-content: space-between";
  for (const name of ["Back", "Share"]) {
    const b = document.createElement("button");
    b.className = "kui-control kui-button";
    b.textContent = name;
    header.append(b);
  }
  const card = document.createElement("div");
  card.className = "kui-surface kui-card";
  card.style.cssText = "${column ? `inline-size: ${column}px; margin-inline: auto` : ""}; padding: 16px";
  card.textContent = "Expeditions by Homestead Modern";
  pane.append(header, card);
  document.querySelector("[data-under-test]").append(pane);
})()`;

// A dark photo 400px wide with a glass pill on its corner holding "1 / 14" in `ink`. Built as a
// string, since a page.evaluate function can't close over `ink`.
const glassPill = (ink) => `(async () => {
  const c = document.createElement("canvas");
  c.width = 400; c.height = 300;
  const g = c.getContext("2d");
  g.fillStyle = "rgb(30 50 25)"; g.fillRect(0, 0, 400, 300);
  const box = document.createElement("div");
  box.style.cssText = "position: relative; inline-size: 400px";
  const img = document.createElement("img");
  img.src = c.toDataURL();
  img.alt = "A house at dusk";
  img.style.cssText = "display: block; inline-size: 400px; block-size: 300px; object-fit: cover";
  const pill = document.createElement("button");
  pill.className = "kui-control kui-button";
  pill.style.cssText = "position: absolute; right: 16px; bottom: 16px; padding: 6px 12px; font-size: 14px; color: ${ink}; background: rgb(241 241 241 / 0.13); backdrop-filter: blur(8px) contrast(0.8) brightness(1.08)";
  pill.textContent = "1 / 14";
  box.append(img, pill);
  document.querySelector("[data-under-test]").append(box);
  await img.decode();
})()`;

// A 180px photo tile with an unblurred glass pill across its foot, an icon beside the words
// "Show all photos" in dark ink (RULES.md 86). `busy` stripes the photo black and pale, so its
// average suits dark words while the black stripes run straight behind them; otherwise the tile
// is evenly pale. Built as a string, since a page.evaluate function can't close over `busy`.
const glassTile = (busy) => `(async () => {
  const c = document.createElement("canvas");
  c.width = 180; c.height = 180;
  const g = c.getContext("2d");
  g.fillStyle = "rgb(235 232 226)"; g.fillRect(0, 0, 180, 180);
  if (${busy}) { g.fillStyle = "rgb(10 10 12)"; for (let x = 0; x < 180; x += 12) g.fillRect(x, 0, 6, 180); }
  const box = document.createElement("div");
  box.style.cssText = "position: relative; inline-size: 180px";
  const img = document.createElement("img");
  img.src = c.toDataURL();
  img.alt = "The stairs to the pool";
  img.style.cssText = "display: block; inline-size: 180px; block-size: 180px; object-fit: cover";
  const pill = document.createElement("button");
  pill.className = "kui-control kui-button";
  pill.style.cssText = "position: absolute; right: 12px; bottom: 12px; display: flex; gap: 6px; align-items: center; padding: 6px 12px; font-size: 14px; color: rgb(30 31 32); background: rgb(241 241 241 / 0.13); backdrop-filter: contrast(0.8) brightness(1.08)";
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("width", "16"); icon.setAttribute("height", "16");
  pill.append(icon, "Show all photos");
  box.append(img, pill);
  document.querySelector("[data-under-test]").append(box);
  await img.decode();
})()`;

// Two saved reference folders, as compare.mjs and refs.mjs read them (RULES.md 84). In "listing"
// the record calls the shots the side by side shows another screen (Airbnb, 6 Dec 2026); in
// "mailbox" it says they are this screen, named as a range. Only Step 1 counts.
const refsRoot = mkdtempSync(join(tmpdir(), "kui-refs-"));
const saveRefs = (id, files, record) => {
  mkdirSync(join(refsRoot, id));
  for (const f of files) writeFileSync(join(refsRoot, id, f), "");
  writeFileSync(join(refsRoot, id, "RESEARCH.md"), record);
};
saveRefs("listing", ["ipad-01.jpg", "iphone-01.jpg", "live-desktop-01.jpg"], [
  "## Step 1: references",
  "- live-desktop-01.jpg: this exact screen at rest, desktop web. Level 1.",
  "- ipad-01, iphone-01: home, All tab, search bar, Recently viewed. Not this screen.",
  "## Step 2: research",
  "- ipad-01: this exact screen. Level 1.",
].join("\n"));
saveRefs("mailbox", ["ipad-01.jpg", "iphone-01.jpg", "iphone-02.jpg"], [
  "## Step 1: references",
  "- iphone-01 to 02, ipad-01: the mailbox list beside the messages. Level 1.",
].join("\n"));
const handRefs = (id) =>
  `window.__kuiReferenceShots = ${JSON.stringify(referenceShots(`http://localhost:1403/scratch-examples/${id}`, refsRoot))}`;

// A scroller holding photos and words, with a card pinned in a column beside them by a sticky
// top of `push` px (RULES.md 85). Built as a string, since a page.evaluate function can't close
// over `push`.
const pinnedBeside = (push) => `(() => {
  const scroller = document.createElement("div");
  scroller.style.cssText = "overflow-y: auto; block-size: 240px; inline-size: 480px";
  const row = document.createElement("div");
  row.style.cssText = "display: grid; grid-template-columns: minmax(0, 1fr) 160px; gap: 24px";
  const main = document.createElement("div");
  const photo = document.createElement("div");
  photo.setAttribute("role", "img");
  photo.setAttribute("aria-label", "A house at dusk");
  photo.style.cssText = "block-size: 200px; background: rgb(60 80 50)";
  main.append(photo);
  for (let i = 0; i < 12; i++) {
    const p = document.createElement("p");
    p.style.cssText = "margin: 16px 0 0; font-size: 14px; line-height: 20px";
    p.textContent = "Entire home in Yucca Valley, California";
    main.append(p);
  }
  const track = document.createElement("div");
  const pin = document.createElement("div");
  pin.style.cssText = "position: sticky; top: ${push}px";
  const card = document.createElement("aside");
  card.setAttribute("aria-label", "Reserve");
  card.style.cssText = "padding: 16px; background: rgb(240 240 240); border-radius: 12px; font-size: 14px";
  card.textContent = "€1,389 total";
  pin.append(card);
  track.append(pin);
  row.append(main, track);
  scroller.append(row);
  document.querySelector("[data-under-test]").append(scroller);
})()`;

// A date field holding "Dec 18, 2026". `pinned` fixes its width to what the words need with a
// mouse, so on touch, where fields grow, the value is cut; otherwise it grows with its words.
const dateField = (pinned) => `(() => {
  const field = document.createElement("button");
  field.type = "button";
  field.className = "kui-control kui-field kui-select-trigger kui-date-trigger";
  field.dataset.size = "2";
  field.dataset.tone = "neutral";
  const value = document.createElement("span");
  value.className = "kui-select-value";
  value.textContent = "Dec 18, 2026";
  field.append(value);
  field.style.inlineSize = "max-content";
  document.querySelector("[data-under-test]").append(field);
  if (${pinned}) field.style.inlineSize = Math.ceil(field.getBoundingClientRect().width) + 1 + "px";
})()`;

const totalPanel = (calendarFirst) => `(() => {
  const total = document.createElement("button");
  total.type = "button";
  total.className = "kui-type kui-link";
  total.setAttribute("aria-haspopup", "dialog");
  total.setAttribute("aria-expanded", "false");
  total.textContent = "€1,389 total";
  total.addEventListener("click", () => {
    total.setAttribute("aria-expanded", "true");
    const panel = document.createElement("div");
    panel.setAttribute("role", "dialog");
    panel.style.cssText = "position: fixed; inset-block-start: 0; inset-inline-start: 0; inline-size: 320px; block-size: 600px; overflow: auto; background: white";
    const grid = document.createElement("div");
    grid.setAttribute("role", "grid");
    grid.style.cssText = "display: grid; grid-template-columns: repeat(7, 1fr); block-size: 360px";
    for (let d = 1; d <= 28; d++) {
      const b = document.createElement("button");
      b.textContent = String(d);
      grid.append(b);
    }
    const parts = document.createElement("div");
    for (const line of ["3 nights × €372: €1,116", "Cleaning fee: €75", "Service fee: €50", "Taxes: €148", "Total: €1,389"]) {
      const p = document.createElement("p");
      p.textContent = line;
      parts.append(p);
    }
    panel.append(...(${calendarFirst} ? [grid, parts] : [parts, grid]));
    document.querySelector("[data-under-test]").append(panel);
  });
  // Inside the dialog's scroller, where a press lands; on the dialog itself the scroller covers it.
  const dialog = document.querySelector("[data-under-test]");
  (dialog.querySelector(".kui-scroll-viewport > *") ?? dialog).prepend(total);
})()`;

// Words in a box 35 characters wide (RULES.md 89). "Free cancellation before December 13"
// leaves "13" alone on the last line. Built as a string, since a page.evaluate function can't
// close over the words.
const loneNote = (words) => `(() => {
  const note = document.createElement("span");
  note.className = "kui-type kui-text";
  note.style.cssText = "display: block; font: 16px/24px monospace; inline-size: 35ch";
  note.textContent = ${JSON.stringify(words)};
  document.querySelector("[data-under-test]").append(note);
})()`;

// A page of words with a footer band floating over its foot (RULES.md 91 to 93). `ground` is the
// band's own fill, `pill` the fill of the box its summary sits on ("" for none), `lines` the
// summary's lines; Reserve sits beside them on its own dark fill.
const barOver = ({ ground = "transparent", pill = "", lines = ["€1,389 total"] }) => `(() => {
  const page = document.createElement("div");
  page.style.cssText = "position: relative; flex: none; inline-size: 400px; block-size: 200px; overflow: hidden; font: 14px/20px sans-serif";
  for (let i = 0; i < 10; i++) {
    const p = document.createElement("p");
    p.style.margin = "0";
    p.textContent = "What this place offers: Wifi, Kitchen, Hot tub";
    page.append(p);
  }
  const footer = document.createElement("div");
  footer.className = "kui-pane-footer";
  footer.style.cssText = "position: absolute; inset: auto 0 0 0; display: flex; justify-content: space-between; align-items: center; background: ${ground}";
  const summary = document.createElement("div");
  summary.style.cssText = "display: flex; flex-direction: column; padding: 4px 8px; ${pill ? `background: ${pill}` : ""}";
  for (const line of ${JSON.stringify(lines)}) {
    const s = document.createElement("span");
    s.textContent = line;
    summary.append(s);
  }
  const reserve = document.createElement("button");
  reserve.className = "kui-control kui-button";
  reserve.dataset.emphasis = "loud";
  reserve.style.cssText = "background: rgb(30 30 30); color: white; padding: 8px 16px; border: 0";
  reserve.textContent = "Reserve";
  footer.append(summary, reserve);
  page.append(footer);
  document.querySelector("[data-under-test]").append(page);
})()`;

// Short words in a box `cap` px wide inside 400px of room; `beside` puts a box in the rest of the
// row, so the room is taken (RULES.md 94).
const wrapIn = ({ cap, beside = false, words = "Entire home in Yucca Valley, California" }) => `(() => {
  const room = document.createElement("div");
  room.style.cssText = "flex: none; inline-size: 400px; font: 14px/20px sans-serif; ${beside ? "display: flex" : ""}";
  const p = document.createElement("p");
  p.style.cssText = "margin: 0; max-inline-size: ${cap}px; ${beside ? `flex: 0 0 ${cap}px` : ""}";
  p.textContent = ${JSON.stringify(words)};
  room.append(p);
  if (${beside}) {
    const side = document.createElement("div");
    side.style.cssText = "flex: 1; background: rgb(240 240 240)";
    side.textContent = "4.92";
    room.append(side);
  }
  document.querySelector("[data-under-test]").append(room);
})()`;

// Two filled boxes stacked in one 400px column, the second `second` px wide (RULES.md 95).
const stackedBoxes = (second) => `(() => {
  const col = document.createElement("div");
  col.style.cssText = "flex: none; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; inline-size: 400px";
  for (const w of [400, ${second}]) {
    const b = document.createElement("div");
    b.style.cssText = "inline-size: " + w + "px; block-size: 40px; background: rgb(240 240 240)";
    col.append(b);
  }
  document.querySelector("[data-under-test]").append(col);
})()`;

// Four facts, label over value, across 400px: spread by their own widths, or in equal columns
// (RULES.md 96).
const factsRow = (even) => `(() => {
  const dl = document.createElement("dl");
  dl.style.cssText = "flex: none; margin: 0; inline-size: 400px; font: 14px/20px sans-serif; " + (${even} ? "display: grid; grid-template-columns: repeat(4, 1fr)" : "display: flex; justify-content: space-between");
  for (const [k, v] of [["Guests", "6"], ["Bedrooms", "3"], ["Beds", "5"], ["Baths", "3"]]) {
    const f = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = k;
    const dd = document.createElement("dd");
    dd.style.margin = "0";
    dd.textContent = v;
    f.append(dt, dd);
    dl.append(f);
  }
  document.querySelector("[data-under-test]").append(dl);
})()`;

// A 200px scroller whose heading sits `at` px down, its list under it (RULES.md 97).
const headingAt = (at) => `(() => {
  const scroller = document.createElement("div");
  scroller.style.cssText = "flex: none; overflow-y: auto; block-size: 200px; inline-size: 400px; font: 14px/20px sans-serif";
  const spacer = document.createElement("div");
  spacer.style.blockSize = "${at}px";
  const h = document.createElement("h3");
  h.style.cssText = "margin: 0; font-size: 14px; line-height: 20px";
  h.textContent = "What this place offers";
  const list = document.createElement("ul");
  list.style.cssText = "margin: 8px 0 0; padding: 0; list-style: none";
  for (const item of ["Wifi", "Kitchen", "Free parking", "Hot tub", "Air conditioning", "Self check-in", "Washer", "Dryer", "TV", "Fire pit"]) {
    const li = document.createElement("li");
    li.textContent = item;
    list.append(li);
  }
  scroller.append(spacer, h, list);
  document.querySelector("[data-under-test]").append(scroller);
})()`;

// A card with a 24px inset: a total, a note, and Reserve `before` px under the note (RULES.md 98).
const cardWith = (before) => `(() => {
  const card = document.createElement("aside");
  card.className = "kui-surface kui-card";
  card.style.cssText = "flex: none; display: flex; flex-direction: column; gap: 16px; padding: 24px; inline-size: 300px; background: rgb(250 250 250); font: 14px/20px sans-serif";
  const total = document.createElement("p");
  total.style.margin = "0";
  total.textContent = "€1,389 total";
  const note = document.createElement("p");
  note.style.margin = "0";
  note.textContent = "Free cancellation before December 13";
  const reserve = document.createElement("button");
  reserve.className = "kui-control kui-button";
  reserve.style.cssText = "margin-block-start: ${before - 16}px; block-size: 40px";
  reserve.textContent = "Reserve";
  card.append(total, note, reserve);
  document.querySelector("[data-under-test]").append(card);
})()`;

const cases = {
  // The dialog shipped with no close button.
  "panel-close": () =>
    document
      .querySelectorAll('[data-under-test] button[aria-label="Close"]')
      .forEach((b) => b.remove()),
  // A band built by hand: the same buttons, no Toolbar.
  "hand-built-band": () => {
    const bar = document.querySelector('[data-under-test] .kui-toolbar');
    const style = getComputedStyle(bar);
    const row = { display: style.display, gap: style.gap, alignItems: style.alignItems, justifyContent: style.justifyContent, padding: style.padding };
    bar.classList.remove("kui-toolbar");
    bar.removeAttribute("role");
    Object.assign(bar.style, row);
  },
  // A pane band pulled IN to its words, off the pane's outer line (two lines per pane since
  // 29 Nov 2026; it was "level with its content" until then, which is now the inner line).
  "band-inset ": paneWith(-15),
  // The X too close to the content: the band pushed in past the content's padding.
  "band-inset": () => {
    document.querySelector('[data-under-test] .kui-toolbar').style.paddingInline = "64px";
  },
  // A flow's main action not full width.
  "flow-cta-width": () => {
    const loud = [...document.querySelectorAll('[data-under-test] .kui-button')].find(
      (b) => !b.closest(".kui-toolbar") && b.checkVisibility(),
    );
    loud.dataset.emphasis = "loud";
    loud.style.inlineSize = "120px";
  },
  // A solid Surface inside the glass dialog.
  "opaque-in-glass": () => {
    const s = document.createElement("div");
    s.className = "kui-surface";
    s.textContent = "Pro";
    s.style.cssText = "background: rgb(255 255 255); block-size: 40px; backdrop-filter: none";
    const host =
      document.querySelector('[data-under-test] .kui-navigator-screen:not([hidden])') ??
      document.querySelector('[data-under-test]');
    host.append(s);
  },
  // Two loud actions on one screen.
  "one-figure": () => {
    const b = document.querySelector('[data-under-test] .kui-button');
    for (let i = 0; i < 2; i++) {
      const c = b.cloneNode(true);
      c.dataset.emphasis = "loud";
      c.setAttribute("aria-label", `Extra ${i}`);
      b.parentElement.append(c);
    }
  },
  "size-1-retired": () => {
    // The dialog's own title, not the first text in it: since 25 Nov 2026 that is the top row's
    // hidden title, which shows only after a scroll, and the checker rightly skips hidden text.
    document.querySelector('[data-under-test] .kui-dialog-title').dataset.size = "1";
  },
  // Buttons side by side at two sizes.
  "mixed-control-sizes": () => {
    const row = document.createElement("div");
    row.style.display = "flex";
    for (const h of ["32px", "44px"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.textContent = "Act";
      b.style.blockSize = h;
      row.append(b);
    }
    document.querySelector('[data-under-test]').append(row);
  },
  // Back and a plain heading, not a ToolbarTitle, clustered in the band.
  "band-wrapper": () => {
    const bar = document.querySelector('[data-under-test] .kui-toolbar');
    const wrap = document.createElement("div");
    wrap.className = "kui-box";
    wrap.style.cssText = "--kui-d: flex; --kui-g: var(--layout-space-2); display: flex; gap: 8px";
    const b = document.createElement("button");
    b.className = "kui-control kui-button";
    b.textContent = "Back";
    const h = document.createElement("h2");
    h.className = "kui-type kui-heading";
    h.textContent = "Payment";
    wrap.append(b, h);
    bar.prepend(wrap);
  },
  // Facts glued with a middle dot.
  "dot-separator": () => {
    document.querySelector("[data-under-test] .kui-dialog-title").textContent = "Friday · Flights land at 9:40";
  },
  // A list of pressable rows divided by lines.
  "hover-with-separators": () => {
    const style = document.createElement("style");
    style.textContent = ".probe-row { background: transparent; border: 0 } .probe-row:hover { background: rgb(200 200 200) }";
    document.head.append(style);
    const list = document.createElement("div");
    for (const [i, name] of ["Travel", "Work"].entries()) {
      if (i) list.append(Object.assign(document.createElement("div"), { className: "kui-separator", role: "separator" }));
      const b = document.createElement("button");
      b.className = "probe-row";
      b.textContent = name;
      list.append(b);
    }
    list.querySelector(".kui-separator").setAttribute("role", "separator");
    list.querySelector(".kui-separator").style.cssText = "block-size: 1px; background: gray";
    document.querySelector("[data-under-test]").append(list);
  },
  // A pane's toggle placed inside the pane it shows and hides.
  "pane-toggle-outside": () => {
    const pane = document.createElement("aside");
    pane.id = "under-test-pane";
    const b = document.createElement("button");
    b.setAttribute("aria-controls", "under-test-pane");
    b.setAttribute("aria-label", "Hide sidebar");
    b.textContent = "Hide";
    pane.append(b);
    // On the page, not in the open dialog: a drawer's own Close inside a dialog is allowed.
    const screen = document.createElement("div");
    screen.setAttribute("data-review-scope", "");
    screen.append(pane);
    document.body.append(screen);
  },
  // A band with a row of icon buttons.
  "band-icon-count": () => {
    const band = document.querySelector("[data-under-test] .kui-toolbar") ?? document.querySelector(".kui-toolbar");
    for (const name of ["Archive", "Delete", "Junk"]) {
      const b = document.createElement("button");
      b.setAttribute("aria-label", name);
      b.className = "kui-control kui-button";
      b.style.cssText = "inline-size: 32px; block-size: 32px";
      band.append(b);
    }
  },
  // A page wider than its pane, scrolling sideways.
  "no-sideways-page": () => {
    const pane = document.createElement("div");
    pane.style.cssText = "inline-size: 200px; overflow-x: auto";
    const wide = document.createElement("p");
    wide.style.cssText = "inline-size: 400px";
    wide.textContent = "Sunny in Lisbon. Feels like 17°, high 19°, low 11°.";
    pane.append(wide);
    document.querySelector("[data-under-test]").append(pane);
  },
  // A week squeezed onto a phone: an event title in a 34px column, broken a syllable a line
  // (Google Calendar, 6 Dec 2026).
  "broken-word": () => {
    const t = document.createElement("span");
    t.className = "kui-type kui-text";
    t.style.cssText = "display: block; inline-size: 34px; overflow-wrap: anywhere";
    t.textContent = "Flight to Barcelona";
    document.querySelector("[data-under-test]").append(t);
  },
  // Row text pushed in past the separators by a fill's padding.
  "text-axis": () => {
    const list = document.createElement("div");
    for (const [i, name] of ["Lisbon trip", "Packing list"].entries()) {
      if (i) {
        const sep = document.createElement("div");
        sep.className = "kui-separator";
        sep.style.cssText = "block-size: 1px; background: gray";
        list.append(sep);
      }
      const row = document.createElement("div");
      row.className = "kui-row";
      row.style.paddingInlineStart = "16px";
      row.textContent = name;
      list.append(row);
    }
    document.querySelector("[data-under-test]").append(list);
  },
  // Four full buttons in one action row (2026-12-05).
  "action-row": () => {
    const row = document.createElement("div");
    row.style.display = "flex";
    for (const name of ["Delete", "Cancel", "Save draft", "Save"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.textContent = name;
      row.append(b);
    }
    document.querySelector("[data-under-test]").append(row);
  },
  // A pane taller than the window with nothing scrolling inside it.
  "contained-pane": () => {
    const card = document.createElement("div");
    card.className = "kui-surface kui-card";
    card.style.cssText = "block-size: 3000px; flex: none; overflow: visible";
    card.textContent = "New event";
    document.querySelector("[data-under-test]").append(card);
  },
  // A shortcut hint in a header, away from its button.
  "shortcut-near-action": () => {
    const k = document.createElement("kbd");
    k.className = "kui-type kui-atom kui-kbd";
    k.textContent = "⌘S";
    k.style.cssText = "display: block; margin-block-start: 400px";
    document.querySelector("[data-under-test]").append(k);
  },
  // A quiet button standing in a band.
  "toolbar-glass": () => {
    const b = document.querySelector("[data-under-test] .kui-toolbar .kui-button");
    b.dataset.emphasis = "quiet";
  },
  // A sideways scroller inset from its pane's edges (2026-12-05).
  "scroll-bleed": () => {
    const box = document.createElement("div");
    box.style.cssText = "overflow-x: auto; margin-inline: 24px";
    box.innerHTML = '<div style="inline-size: 3000px">Flights</div>';
    document.querySelector("[data-under-test]").append(box);
  },
  // Words cut off at a box's edge.
  "clipped-text": () => {
    const p = document.createElement("p");
    p.className = "kui-type";
    p.style.cssText = "inline-size: 60px; overflow: hidden; white-space: nowrap";
    p.textContent = "Portuguese (Portugal)";
    document.querySelector("[data-under-test]").append(p);
  },
  // A row's trailing control a screen away from its words.
  "readable-width": () => {
    const row = document.createElement("div");
    row.className = "kui-row";
    row.style.cssText = "display: flex; inline-size: 1400px";
    row.innerHTML = 'Lemons<span data-slot="trailing" style="margin-inline-start: auto">i</span>';
    document.querySelector("[data-under-test]").append(row);
  },
  // A band holding one search field and nothing else.
  "lone-field-band": () => {
    const bar = document.createElement("div");
    bar.className = "kui-toolbar";
    bar.innerHTML = '<div class="kui-control kui-field" style="inline-size: 200px; block-size: 32px"></div>';
    document.querySelector("[data-under-test]").append(bar);
  },
  // A display title over a dense pane.
  "title-size": () => {
    const root = document.querySelector("[data-under-test]");
    root.style.inlineSize = "400px";
    const h = document.createElement("h1");
    h.className = "kui-type";
    h.style.fontSize = "56px";
    h.textContent = "Settings";
    root.append(h);
    for (let i = 0; i < 4; i++) {
      const f = document.createElement("div");
      f.className = "kui-field-group";
      f.textContent = "Field";
      root.append(f);
    }
  },
  // A band stuck on the content under it.
  "band-crowding": () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = '<div class="kui-toolbar" style="block-size: 32px">Band</div><p style="margin: 0">Stuck</p>';
    document.querySelector("[data-under-test]").append(wrap);
  },
  // A row of filters wrapping onto a second line.
  "wrapping-row": () => {
    const row = document.createElement("div");
    row.style.cssText = "display: flex; flex-wrap: wrap; inline-size: 120px";
    for (const name of ["Date", "Status", "Amount", "Currency"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.textContent = name;
      row.append(b);
    }
    document.querySelector("[data-under-test]").append(row);
  },
  // A switch standing loose between sections.
  "loose-switch": () => {
    const sw = document.createElement("button");
    sw.className = "kui-switch";
    sw.style.cssText = "inline-size: 40px; block-size: 24px";
    sw.setAttribute("aria-label", "Show past events");
    document.querySelector("[data-under-test]").append(sw);
  },
  // A page with no top toolbar, and its main action at the foot of its content.
  "page-has-band": () => {
    const pane = document.createElement("div");
    pane.className = "kui-shell-content";
    pane.style.cssText = "block-size: 100px";
    pane.innerHTML = "<p>Public profile</p>";
    document.querySelector("[data-under-test]").append(pane);
  },
  "page-action-in-band": () => {
    const pane = document.createElement("div");
    pane.className = "kui-shell-content";
    pane.innerHTML = '<button class="kui-control kui-button" data-emphasis="loud">Update profile</button>';
    document.querySelector("[data-under-test]").append(pane);
  },
  // A bare <button> with the browser's own look.
  "bare-button": () => {
    const b = document.createElement("button");
    b.textContent = "Mia";
    document.querySelector("[data-under-test]").append(b);
  },
  // A dark app on a white page: white words on white (Weather, 2026-12-06).
  "text-contrast": () => {
    const box = document.createElement("div");
    box.style.cssText = "background: white";
    const p = document.createElement("p");
    p.style.cssText = "color: rgb(240, 240, 240)";
    p.textContent = "Tokyo";
    box.append(p);
    document.querySelector("[data-under-test]").append(box);
  },
  // A selected fill that hangs out on the left only.
  "even-fill": () => {
    const pane = document.createElement("div");
    pane.className = "kui-shell-pane";
    pane.style.cssText = "inline-size: 288px";
    const row = document.createElement("button");
    row.className = "kui-row";
    row.setAttribute("aria-current", "page");
    row.style.cssText = "display: block; background: rgb(200, 200, 200); margin-inline: 24px 40px; inline-size: calc(100% - 64px)";
    row.textContent = "Lisbon";
    pane.append(row);
    document.querySelector("[data-under-test]").append(pane);
  },
  // The selected row's words in accent.
  "selection-ink": () => {
    const list = document.createElement("div");
    for (const [i, name] of ["Lisbon", "Tokyo"].entries()) {
      const row = document.createElement("button");
      row.className = "kui-row";
      if (!i) { row.setAttribute("aria-current", "page"); row.style.color = "rgb(150, 60, 120)"; }
      row.textContent = name;
      list.append(row);
    }
    document.querySelector("[data-under-test]").append(list);
  },
  // A sidebar whose search starts far under its band.
  "band-gap": () => {
    const pane = document.createElement("nav");
    pane.className = "kui-shell-pane kui-shell-sidebar";
    pane.style.cssText = "inline-size: 288px; padding-inline: 16px";
    const head = document.createElement("div");
    head.className = "kui-pane-header";
    const bar = document.createElement("div");
    bar.className = "kui-toolbar";
    bar.style.cssText = "block-size: 40px";
    bar.textContent = "Weather";
    head.append(bar);
    const body = document.createElement("div");
    body.className = "kui-scroll-content";
    body.style.cssText = "padding-block-start: 64px";
    const field = document.createElement("div");
    field.className = "kui-field";
    field.style.cssText = "block-size: 32px";
    field.textContent = "Search";
    body.append(field);
    pane.append(head, body);
    document.querySelector("[data-under-test]").append(pane);
  },
  // An unread dot floating mid-row, between the name and the time (Messages wire).
  "mark-in-slot": () => {
    const row = document.createElement("div");
    row.className = "kui-row";
    row.style.cssText = "display: flex; gap: 8px";
    const dot = document.createElement("span");
    dot.className = "kui-badge";
    dot.style.cssText = "display: inline-block; inline-size: 8px; block-size: 8px";
    row.append("Dad", dot, "8:15 AM");
    document.querySelector("[data-under-test]").append(row);
  },
  // The selected row pushed in past the others.
  "row-edge": () => {
    const list = document.createElement("div");
    list.className = "kui-row-group";
    for (const [i, name] of ["Mia Chen", "Dad", "Leo"].entries()) {
      const row = document.createElement("div");
      row.className = "kui-row";
      if (!i) row.style.paddingInlineStart = "8px";
      row.textContent = name;
      list.append(row);
    }
    document.querySelector("[data-under-test]").append(list);
  },
  // Light words on a white cloud.
  "photo-contrast": async () => {
    const pane = document.createElement("div");
    pane.className = "kui-shell-pane";
    pane.style.cssText = "position: relative; inline-size: 400px; block-size: 200px";
    const c = document.createElement("canvas");
    c.width = 40; c.height = 20;
    const g = c.getContext("2d");
    g.fillStyle = "rgb(250, 250, 250)";
    g.fillRect(0, 0, 40, 20);
    const img = document.createElement("img");
    img.style.cssText = "position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover";
    const p = document.createElement("p");
    p.style.cssText = "position: relative; color: rgb(235, 235, 235)";
    p.textContent = "10-day forecast";
    pane.append(img, p);
    document.querySelector("[data-under-test]").append(pane);
    await new Promise((done) => { img.onload = done; img.src = c.toDataURL(); });
  },
  // A sidebar whose avatar row stops short of the search box (Messages, 6 Dec 2026).
  "sidebar-line": () => {
    const pane = document.createElement("div");
    pane.className = "kui-surface kui-shell-pane kui-shell-sidebar";
    pane.style.cssText = "position: relative; inline-size: 288px; padding: 24px";
    const field = document.createElement("div");
    field.className = "kui-control kui-field";
    field.style.cssText = "display: block; block-size: 32px";
    pane.append(field);
    for (const [i, name] of ["Leo", "Mum", "Dad"].entries()) {
      const row = document.createElement("div");
      row.className = "kui-row";
      row.style.cssText = `display: block; block-size: 32px; margin-inline-start: ${i ? 0 : 4}px`;
      row.textContent = name;
      pane.append(row);
    }
    document.querySelector("[data-under-test]").append(pane);
  },
  // A Search that only closes its panel: the page behind looks the same (Airbnb, 6 Dec 2026).
  "silent-commit": () => {
    const dialog = document.querySelector("[data-under-test]");
    const b = document.createElement("button");
    b.className = "kui-control kui-button";
    b.dataset.emphasis = "loud";
    b.textContent = "Search";
    b.onclick = () => (dialog.style.display = "none");
    dialog.append(b);
  },
  // A panel opened by a plain Button: Escape closes it and focus falls to the page body
  // (Airbnb's phone sheet, 6 Dec 2026).
  "focus-return": () => {
    const dialog = document.querySelector("[data-under-test]");
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        event.stopImmediatePropagation();
        dialog.style.display = "none";
      },
      true,
    );
  },
  // A live total glued to the limits in one note (Airbnb guests, 6 Dec 2026).
  "counted-twice": () => {
    const note = document.createElement("span");
    note.className = "kui-type kui-text kui-row-group-note";
    note.textContent = "3 guests. Up to 16 guests, 5 infants and 5 pets.";
    document.querySelector("[data-under-test]").append(note);
  },
  // Check in and check out as two closed date dropdowns in a panel (Airbnb's When, 6 Dec 2026).
  "calendar-in-panel": () => {
    for (const day of ["May 15, 2027", "May 19, 2027"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-field kui-select-trigger kui-date-trigger";
      b.style.cssText = "inline-size: 200px; block-size: 32px";
      b.textContent = day;
      document.querySelector("[data-under-test]").append(b);
    }
  },
  // A band with Today and no way to step the week (Google Calendar, 6 Dec 2026).
  "time-step": () => {
    const b = document.createElement("button");
    b.className = "kui-control kui-button";
    b.textContent = "Today";
    document.querySelector("[data-under-test]").append(b);
  },
  // A band wider than its pane, cut by the pane's clip (Google Calendar at iPad width, 6 Dec 2026:
  // "+" and Search halved, More off the edge).
  "cut-off": () => {
    const pane = document.createElement("div");
    pane.className = "kui-surface kui-shell-pane";
    pane.style.cssText = "overflow: clip; inline-size: 240px";
    const band = document.createElement("div");
    band.className = "kui-toolbar";
    band.style.cssText = "display: flex; gap: 4px; inline-size: max-content";
    for (const name of ["Show or hide the month", "Today", "Search", "New", "More"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.style.cssText = "inline-size: 72px; block-size: 32px";
      b.setAttribute("aria-label", name);
      band.append(b);
    }
    pane.append(band);
    document.querySelector("[data-under-test]").append(pane);
  },
  // An event title cut to five letters in a 40px column (Google Calendar at iPad width, 6 Dec
  // 2026: "Out of ...", "Summariz...").
  "stub-label": () => {
    const t = document.createElement("span");
    t.className = "kui-type kui-text";
    t.dataset.lines = "1";
    t.style.cssText = "display: block; inline-size: 40px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis";
    t.textContent = "Summarize findings";
    document.querySelector("[data-under-test]").append(t);
  },
  // A month title floating over the hour grid with no ground under it (Google Calendar, 6 Dec
  // 2026: hour lines through "January" and the dates).
  "band-ground": () => {
    const pane = document.createElement("div");
    pane.className = "kui-surface kui-shell-pane";
    pane.style.cssText = "position: relative; inline-size: 400px; block-size: 200px; padding: 0";
    const header = document.createElement("div");
    header.className = "kui-pane-header";
    header.style.cssText = "position: absolute; inset-inline: 0; inset-block-start: 0; padding: 16px";
    header.innerHTML = '<h2 class="kui-type kui-heading" style="margin: 0; font-size: 24px">January</h2>';
    const scroller = document.createElement("div");
    scroller.style.cssText = "overflow: auto; block-size: 200px";
    for (let i = 0; i < 40; i++) {
      const hour = document.createElement("div");
      hour.style.cssText = "block-size: 8px; border-block-start: 1px solid gray";
      scroller.append(hour);
    }
    pane.append(scroller, header);
    document.querySelector("[data-under-test]").append(pane);
  },
  // A month whose busy dates stack a disc under the number, in the today badge's fill (Google
  // Calendar's mini month, 6 Dec 2026: dotted numbers rode 7px above their neighbours).
  "mark-rhythm": () => {
    const grid = document.createElement("div");
    grid.setAttribute("role", "grid");
    const row = document.createElement("div");
    row.setAttribute("role", "row");
    row.style.cssText = "display: grid; grid-template-columns: repeat(4, 40px)";
    for (const [day, busy] of [["20", false], ["21", true], ["22", false], ["23", true]]) {
      const cell = document.createElement("div");
      cell.setAttribute("role", "gridcell");
      cell.style.cssText = "display: flex; flex-direction: column; align-items: center; justify-content: center; block-size: 32px";
      const n = document.createElement("span");
      n.className = day === "20" ? "kui-badge" : "kui-type kui-text";
      n.style.cssText = day === "20" ? "background: rgb(220 80 150); line-height: 20px" : "line-height: 20px";
      n.textContent = day;
      cell.append(n);
      if (busy) {
        const dot = document.createElement("span");
        dot.className = "kui-badge";
        dot.style.cssText = "display: block; inline-size: 14px; block-size: 14px; border-radius: 50%; background: rgb(220 80 150)";
        cell.append(dot);
      }
      row.append(cell);
    }
    grid.append(row);
    document.querySelector("[data-under-test]").append(grid);
  },
  // A week header whose today date is a badge that sets its own smaller type (Google Calendar,
  // 6 Dec 2026: "20" at 9.6px among 14px dates, smaller and higher than 21-26).
  "marked-baseline": () => {
    const row = document.createElement("div");
    row.style.cssText = "display: grid; grid-template-columns: repeat(4, 48px); align-items: start";
    for (const [day, date] of [["Sun", "20"], ["Mon", "21"], ["Tue", "22"], ["Wed", "23"]]) {
      const col = document.createElement("div");
      col.style.cssText = "display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 14px";
      const name = document.createElement("span");
      name.textContent = day;
      const n = document.createElement("span");
      n.className = date === "20" ? "kui-badge" : "kui-type kui-text";
      if (date === "20") n.style.cssText = "background: rgb(220 80 150); font-size: 9.6px; padding: 2px 6px";
      n.textContent = date;
      col.append(name, n);
      row.append(col);
    }
    document.querySelector("[data-under-test]").append(row);
  },
  // A calendar row that toggles: a green dot beside a plain black check glyph (Google
  // Calendar's Calendars list, 6 Dec 2026: the check carried no colour).
  "colour-check": () => {
    const row = document.createElement("button");
    row.className = "kui-control kui-row";
    row.setAttribute("aria-pressed", "true");
    row.style.cssText = "display: flex; align-items: center; gap: 8px; inline-size: 200px; color: rgb(20 20 20)";
    const name = document.createElement("span");
    name.textContent = "Personal";
    const dot = document.createElement("span");
    dot.style.cssText = "display: block; inline-size: 12px; block-size: 12px; border-radius: 3px; background: rgb(40 160 80)";
    const check = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    check.setAttribute("width", "16");
    check.setAttribute("height", "16");
    check.innerHTML = '<rect x="2" y="2" width="12" height="12" fill="none" stroke="currentColor"/>';
    row.append(name, dot, check);
    document.querySelector("[data-under-test]").append(row);
  },
  // A day column whose now-line is lifted above the events and runs through one's title
  // (Google Calendar, 6 Dec 2026: the black line struck out "Finalize presentation").
  "line-over-words": () => {
    const day = document.createElement("div");
    day.style.cssText = "position: relative; inline-size: 160px; block-size: 60px";
    const ev = document.createElement("div");
    ev.style.cssText = "position: absolute; inset: 10px 0 auto 0; block-size: 24px; background: rgb(230 225 250); font-size: 14px; line-height: 24px; padding-inline: 8px";
    ev.textContent = "Finalize presentation";
    const now = document.createElement("div");
    now.setAttribute("role", "img");
    now.setAttribute("aria-label", "Now");
    now.style.cssText = "position: absolute; inset: 21px 0 auto 0; block-size: 2px; border-top: 2px solid rgb(20 20 20); z-index: 1; pointer-events: none";
    day.append(ev, now);
    document.querySelector("[data-under-test]").append(day);
  },
  // A two-line total squeezed to 0px by Reserve beside it (Airbnb's iPhone bar, 6 Dec 2026: the
  // button showed as a blank blob).
  "squeezed-words": () => {
    const bar = document.createElement("div");
    bar.style.cssText = "display: flex; inline-size: 160px; gap: 8px";
    const total = document.createElement("button");
    total.className = "kui-control kui-button";
    total.style.cssText = "display: flex; min-inline-size: 0; flex: 0 1 auto; block-size: 44px; padding-inline: 16px";
    total.innerHTML =
      '<span style="display: flex; flex-direction: column; min-inline-size: 0"><span class="kui-type kui-text" style="overflow: hidden; white-space: nowrap; text-overflow: ellipsis; min-inline-size: 0; inline-size: 0">€1,389 total</span></span>';
    const reserve = document.createElement("button");
    reserve.className = "kui-control kui-button";
    reserve.style.cssText = "flex: none; inline-size: 120px";
    reserve.textContent = "Reserve";
    bar.append(total, reserve);
    document.querySelector("[data-under-test]").append(bar);
  },
  // Reserve beside the only total, clipped to nothing (Airbnb's iPhone bar, 6 Dec 2026: the
  // 42px button was the one press to the breakdown, so no amount showed anywhere).
  "total-shown": () => {
    const bar = document.createElement("div");
    bar.style.cssText = "display: flex; inline-size: 200px; gap: 8px";
    const total = document.createElement("button");
    total.className = "kui-control kui-button";
    total.style.cssText = "display: flex; overflow: hidden; inline-size: 42px; flex: none; block-size: 44px; padding: 0";
    total.innerHTML = '<span class="kui-type kui-text" style="white-space: nowrap; overflow: hidden; inline-size: 0">€1,389 total</span>';
    const reserve = document.createElement("button");
    reserve.className = "kui-control kui-button";
    reserve.style.cssText = "flex: none; inline-size: 120px";
    reserve.textContent = "Reserve";
    bar.append(total, reserve);
    document.querySelector("[data-under-test]").append(bar);
  },
  // Light-mode glass over a dark photo, its words dark (Airbnb's iPhone photo count "1 / 14",
  // 6 Dec 2026: dark words on a 13% pill over dark grass).
  "glass-contrast": glassPill("rgb(30 31 32)"),
  // A stretched Button under a field label, its value centred (Airbnb's reserve panel at iPad
  // width, 6 Dec 2026: "2 guests" centred under two date fields that started at their edge).
  "field-value-edge": () => {
    const group = document.createElement("div");
    group.className = "kui-field-group";
    group.style.cssText = "display: flex; flex-direction: column; inline-size: 300px";
    const label = document.createElement("label");
    label.textContent = "Guests";
    const box = document.createElement("button");
    box.className = "kui-control kui-button";
    box.style.cssText = "display: flex; justify-content: center; align-items: center; gap: 8px; padding-inline: 16px; block-size: 36px";
    box.innerHTML = '2 guests<span data-slot="trailing">▾</span>';
    group.append(label, box);
    document.querySelector("[data-under-test]").append(group);
  },
  // A display title over a small total beside Reserve (Airbnb's listing, 6 Dec 2026: a 64px
  // name on two to four lines over a 24px total).
  "title-outweighs-figure": () => {
    const root = document.querySelector("[data-under-test]");
    const h = document.createElement("h1");
    h.className = "kui-type kui-heading";
    h.style.cssText = "font-size: 64px; line-height: 70px; inline-size: 300px; margin: 0";
    h.textContent = "Expeditions by Homestead Modern";
    const total = document.createElement("p");
    total.className = "kui-type kui-text";
    total.style.fontSize = "24px";
    total.textContent = "€1,389 total";
    const reserve = document.createElement("button");
    reserve.className = "kui-control kui-button";
    reserve.textContent = "Reserve";
    root.append(h, total, reserve);
  },
  // The total drawn as an accent Link beside Reserve (Airbnb's reserve card, 6 Dec 2026:
  // "€1,389 total" magenta and underlined like a link).
  "amount-ink": () => {
    const root = document.querySelector("[data-under-test]");
    const total = document.createElement("button");
    total.type = "button";
    total.className = "kui-type kui-link";
    total.dataset.tone = "accent";
    total.style.cssText = "font-size: 24px; color: oklch(0.55 0.18 340); text-decoration: underline";
    total.textContent = "€1,389 total";
    root.append(total);
  },
  "accessible-name": () => {
    const b = document.createElement("button");
    b.className = "kui-control kui-button";
    b.style.cssText = "inline-size: 32px; block-size: 32px";
    document.querySelector('[data-under-test]').append(b);
  },
  // The side by side shows the home and search shots beside a listing page.
  "reference-shots": handRefs("listing"),
  // A card pinned beside photos, pushed 40px below them by its sticky top (Airbnb's reserve
  // panel, 6 Dec 2026: 136px beside photos at 112px, on no line of the page beside it).
  "pinned-column": pinnedBeside(40),
  // Unblurred glass over a striped tile, dark words over the black stripes (Airbnb's "Show all
  // photos", 6 Dec 2026: a black stair rail behind "photos" on a 183px tile; its average passed).
  "glass-detail": glassTile(true),
  // A total that opens on a calendar, its price lines under it (Airbnb's iPhone total, 6 Dec
  // 2026: Your trip opened on a calendar and guest steppers, Price details below the fold).
  "breakdown-first": totalPanel(true),
  // A date field just wide enough for its value with a mouse (Airbnb's iPad reserve panel,
  // 6 Dec 2026: "Dec 18, 2026" whole on desktop, "Dec 18, ..." on touch).
  "touch-fit": dateField(true),
  // A note wrapped to a lone last word (Airbnb's reserve card at iPad width, 6 Dec 2026:
  // "Free cancellation before December" over a lone "13").
  "lone-word": loneNote("Free cancellation before December 13"),
  // A band on the pane's padding over content in a narrower column (Airbnb's listing, 6 Dec
  // 2026: Back and Share 176px outside the content column on desktop). The column is wider than
  // a reading width, which is what keeps it a finding (8 Dec 2026, "The pane's edge").
  "band-content-edge": paneColumn(1120, 1400),
  // A footer's total on a 13% pill with no blur, over a page of words (Airbnb's iPhone bar, 6 Dec
  // 2026: "€1,389 total" over "What this place offers" and "Wifi", both read at once).
  "bar-show-through": barOver({ pill: "rgb(240 240 240 / 0.13)" }),
  // The total on one pill and Reserve on another, the page between them (Airbnb's iPhone bar,
  // 6 Dec 2026: two floating pills, not one bar).
  "pinned-bar": barOver({ pill: "rgb(240 240 240)" }),
  // The total, the dates and the guests on three lines beside Reserve (Airbnb's iPhone bar,
  // 6 Dec 2026).
  "bar-lines": barOver({ ground: "rgb(250 250 250)", lines: ["€1,389 total", "Dec 18 – 21", "2 guests"] }),
  // A subtitle capped at 160px with 400px of room (Airbnb's listing, 6 Dec 2026: "Entire home in
  // Yucca Valley, California" wrapped at 435px with 200px more beside it).
  "needless-wrap": wrapIn({ cap: 160 }),
  // A box 300px wide under one 400px wide in one column (Airbnb's listing, 6 Dec 2026: the facts
  // and host card ended 82px short of the photos).
  "column-edge": stackedBoxes(300),
  // Four facts spread by their own widths (Airbnb's listing, 6 Dec 2026: starts 219, 241, 207px apart).
  "even-columns": factsRow(false),
  // A heading at the foot of a scroller, its list below the edge (Airbnb's listing, 6 Dec 2026:
  // "What this place offers" alone at the fold).
  "stranded-label": headingAt(176),
  // Reserve 64px under the note in a card with a 24px inset (Airbnb's reserve panel, 6 Dec 2026).
  "card-gap": cardWith(64),
};

for (const [key, sabotage] of Object.entries(cases)) {
  const rule = key.trim();
  test(`${rule} catches its mistake${key === rule ? "" : " in a pane band"}`, async () => {
    const broken = await counts(sabotage);
    assert.ok(
      (broken[rule] ?? 0) > (baseline[rule] ?? 0),
      `${rule}: ${baseline[rule] ?? 0} before, ${broken[rule] ?? 0} after`,
    );
  });
}

// What a rule must NOT flag. Each was a false alarm a thread reported; the page's own count must
// not rise when the good shape is added.
const allowed = {
  // A visually hidden label is clipped to a hairline on purpose; a closed disclosure is clipped
  // to no height. Neither is words squeezed out of a visible line.
  "squeezed-words: a visually hidden label and a closed disclosure": () => {
    const hidden = document.createElement("span");
    hidden.style.cssText =
      "position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap";
    hidden.textContent = "Opens the trip details";
    const closed = document.createElement("div");
    closed.style.cssText = "overflow: hidden; block-size: 0";
    closed.textContent = "Free cancellation before Dec 17";
    document.querySelector("[data-under-test]").append(hidden, closed);
  },
  // A calendar band done right: Previous, Today, Next (6 Dec 2026).
  "time-step: Today between Previous and Next": () => {
    for (const name of ["Previous week", "Today", "Next week"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.textContent = name;
      document.querySelector("[data-under-test]").append(b);
    }
  },
  // A sidebar row holding two controls (Figma's layers panel: a segmented control and a search
  // button). Only the row's outer ends answer to the sidebar's line (6 Dec 2026).
  "sidebar-line: a row of two controls": () => {
    const pane = document.createElement("div");
    pane.className = "kui-surface kui-shell-pane kui-shell-sidebar";
    pane.style.cssText = "position: relative; inline-size: 288px; padding: 24px";
    const field = document.createElement("div");
    field.className = "kui-control kui-field";
    field.style.cssText = "display: block; block-size: 32px";
    const row = document.createElement("div");
    row.style.cssText = "display: flex; gap: 12px";
    const seg = document.createElement("div");
    seg.className = "kui-control kui-segmented";
    seg.style.cssText = "flex: 1; block-size: 32px";
    const btn = document.createElement("button");
    btn.className = "kui-control kui-button";
    btn.style.cssText = "inline-size: 32px; block-size: 32px";
    btn.setAttribute("aria-label", "Search");
    row.append(seg, btn);
    pane.append(field, row);
    document.querySelector("[data-under-test]").append(pane);
  },
  // A grouped list's box: lines between rows AND a hover fill, which runs edge to edge
  // (27 Nov 2026).
  "hover-with-separators: rows in a grouped list's box": () => {
    const style = document.createElement("style");
    style.textContent = ".probe-plate-row { background: transparent; border: 0 } .probe-plate-row:hover { background: rgb(200 200 200) }";
    document.head.append(style);
    const plate = document.createElement("div");
    plate.className = "kui-plate";
    for (const [i, name] of ["Password", "Export data"].entries()) {
      if (i) plate.append(Object.assign(document.createElement("div"), { className: "kui-separator", role: "separator" }));
      const b = document.createElement("button");
      b.className = "probe-plate-row";
      b.textContent = name;
      plate.append(b);
    }
    document.querySelector("[data-under-test]").append(plate);
  },
  // A pane whose text field's box sticks out past the words, closer to the edge than the band's
  // button. The words still start inside the band (26 and 27 Nov 2026).
  "band-inset: a field's box sticking out past the words": `(${(() => {
    const pane = document.createElement("div");
    pane.className = "kui-surface kui-shell-pane";
    pane.style.cssText = "padding: 32px; inline-size: 400px";
    const header = document.createElement("div");
    header.className = "kui-pane-header";
    header.style.cssText = "display: flex; justify-content: flex-end";
    const close = document.createElement("button");
    close.className = "kui-control kui-button";
    close.textContent = "Close";
    header.append(close);
    const group = document.createElement("div");
    group.className = "kui-field-group";
    const label = document.createElement("label");
    label.className = "kui-type kui-text";
    label.textContent = "Workspace name";
    const box = document.createElement("div");
    box.className = "kui-control kui-field";
    box.style.cssText = "margin-inline: -15px; block-size: 32px; border: 1px solid gray";
    group.append(label, box);
    pane.append(header, group);
    document.querySelector("[data-under-test]").append(pane);
  }).toString()})()`,
  // A field: a label and a Select. Bordered and pressable, but not a list (2 Nov 2026).
  "hover-with-separators: a field": () => {
    const group = document.createElement("div");
    group.className = "kui-field-group";
    const label = document.createElement("label");
    label.className = "kui-type kui-text";
    label.textContent = "Country";
    const trigger = document.createElement("button");
    trigger.className = "kui-control kui-field";
    trigger.textContent = "United States";
    trigger.style.cssText = "border: 1px solid gray";
    group.append(label, trigger);
    document.querySelector("[data-under-test]").append(group);
  },
  // A cluster in a band, `<Flex gap>{back}{title}</Flex>`, with a real ToolbarTitle: the way
  // toolbar.css says a band is written.
  "band-wrapper: a cluster with a ToolbarTitle": () => {
    const bar = document.querySelector("[data-under-test] .kui-toolbar");
    const wrap = document.createElement("div");
    wrap.className = "kui-box";
    wrap.style.cssText = "--kui-d: flex; --kui-g: var(--layout-space-2); display: flex; gap: 8px";
    const back = document.createElement("button");
    back.className = "kui-control kui-button";
    back.textContent = "Back";
    const title = document.createElement("span");
    title.className = "kui-toolbar-title";
    title.innerHTML = '<h2 class="kui-type kui-heading">Payment</h2>';
    wrap.append(back, title);
    bar.prepend(wrap);
  },
  // A toolbar's vertical rule between groups of buttons is not a list of rows.
  "hover-with-separators: a toolbar's vertical rule": () => {
    const bar = document.createElement("div");
    bar.className = "kui-toolbar";
    bar.setAttribute("role", "toolbar");
    bar.style.display = "flex";
    for (const [i, name] of ["Bold", "Insert"].entries()) {
      if (i) {
        const sep = document.createElement("div");
        sep.className = "kui-separator";
        sep.setAttribute("role", "separator");
        sep.setAttribute("aria-orientation", "vertical");
        sep.style.cssText = "inline-size: 1px; block-size: 20px; background: gray";
        bar.append(sep);
      }
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.textContent = name;
      bar.append(b);
    }
    document.querySelector("[data-under-test]").append(bar);
  },
  // A pane band on the pane's outer line (29 Nov 2026: the band sits with the boxes).
  "band-inset: a pane band on the outer line": paneWith(0),
  // The same band over a card that fills the pane: band and content share one edge.
  "band-content-edge: a band over content that fills the pane": paneColumn(""),
  // Text at a reading width in a wide pane: the band stays on the pane's inner line (RULES.md
  // 90; 8 Dec 2026, Kushagra: "The pane's edge"), as on the docs site.
  "band-content-edge: a band over text at a reading width": paneColumn(640, 1400),
  // Pressable rows between dividers that don't light up on hover (RowGroup, 2 Nov 2026).
  "hover-with-separators: pressable rows with no hover fill": () => {
    const list = document.createElement("div");
    for (const [i, name] of ["Change password", "Sign out"].entries()) {
      if (i) {
        const sep = document.createElement("div");
        sep.className = "kui-separator";
        sep.setAttribute("role", "separator");
        sep.style.cssText = "block-size: 1px; background: gray";
        list.append(sep);
      }
      const b = document.createElement("button");
      b.style.cssText = "background: transparent; border: 0; display: block";
      b.textContent = name;
      list.append(b);
    }
    document.querySelector("[data-under-test]").append(list);
  },
  // A ToolbarGroup at the band's end: its own edge stands a step out, though its first button
  // sits well inside (Search, in the Icons figure).
  "band-inset: a group whose outer edge is a step out": `(${((pull) => {
    const pane = document.createElement("div");
    pane.className = "kui-surface kui-shell-pane";
    pane.style.cssText = "padding: 24px; inline-size: 400px";
    const header = document.createElement("div");
    header.className = "kui-pane-header";
    header.style.cssText = `display: flex; justify-content: flex-end; margin-inline: -${pull}px`;
    const group = document.createElement("div");
    group.className = "kui-control kui-toolbar-group";
    group.style.display = "flex";
    for (const name of ["Search", "New note"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.textContent = name;
      group.append(b);
    }
    header.append(group);
    const text = document.createElement("p");
    text.className = "kui-type kui-text";
    text.textContent = "Lisbon trip";
    pane.append(header, text);
    document.querySelector("[data-under-test]").append(pane);
  }).toString()})(0)`,
  // Two bordered buttons side by side are a pair of controls, not a list with lines.
  "hover-with-separators: two bordered buttons side by side": () => {
    const row = document.createElement("div");
    row.style.cssText = "display: flex; gap: 8px";
    for (const name of ["Cancel", "Keep"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.style.cssText = "border: 1px solid gray; background: transparent";
      b.textContent = name;
      row.append(b);
    }
    document.querySelector("[data-under-test]").append(row);
  },
  // Text past the edge of a scroller is there when you scroll; it isn't cut.
  "silent-commit: a Search that shows what it used": () => {
    const dialog = document.querySelector("[data-under-test]");
    const b = document.createElement("button");
    b.className = "kui-control kui-button";
    b.dataset.emphasis = "loud";
    b.textContent = "Search";
    b.onclick = () => {
      dialog.style.display = "none";
      const p = document.createElement("p");
      p.textContent = "Los Angeles · May 15 – 19 · 3 guests";
      document.body.prepend(p);
    };
    dialog.append(b);
  },
  // Two sentences, each its own fact, with numbers but nothing counted twice.
  "counted-twice: a note of two separate facts": () => {
    const note = document.createElement("span");
    note.className = "kui-type kui-text kui-row-group-note";
    note.textContent = "Arrow keys move by 5. Hold Alt to move by 1, or Shift to move by 60.";
    document.querySelector("[data-under-test]").append(note);
  },
  // A title wrapping between words in a narrow box: every word whole.
  "broken-word: words wrapping between words": () => {
    const t = document.createElement("span");
    t.className = "kui-type kui-text";
    t.style.cssText = "display: block; inline-size: 120px; overflow-wrap: anywhere";
    t.textContent = "Flight to Barcelona, then the Marketing workshop";
    document.querySelector("[data-under-test]").append(t);
  },
  // The calendar shown in the panel itself: what the rule asks for.
  "calendar-in-panel: a calendar shown inline": () => {
    const cal = document.createElement("div");
    cal.className = "kui-calendar";
    cal.style.cssText = "inline-size: 240px; block-size: 200px";
    const grid = document.createElement("div");
    grid.className = "kui-calendar-grid";
    grid.setAttribute("role", "grid");
    grid.setAttribute("aria-label", "May 2027");
    cal.append(grid);
    document.querySelector("[data-under-test]").append(cal);
  },
  // A row of buttons wider than its pane inside a scroller: past the edge, but reachable.
  "cut-off: controls you can scroll to": () => {
    const box = document.createElement("div");
    box.style.cssText = "overflow-x: auto; inline-size: 240px";
    const row = document.createElement("div");
    row.style.cssText = "display: flex; gap: 4px; inline-size: max-content";
    for (const name of ["All", "Unread", "Flagged", "Archived", "Drafts"]) {
      const b = document.createElement("button");
      b.className = "kui-control kui-button";
      b.style.cssText = "inline-size: 72px; block-size: 32px";
      b.textContent = name;
      row.append(b);
    }
    box.append(row);
    document.querySelector("[data-under-test]").append(box);
  },
  "clipped-text: text you can scroll to": () => {
    const box = document.createElement("div");
    box.style.cssText = "overflow: auto; block-size: 40px; inline-size: 200px";
    const t = document.createElement("p");
    t.className = "kui-type kui-text";
    t.style.cssText = "margin: 0; padding-block-start: 60px";
    t.textContent = "Two deploys finished this morning";
    box.append(t);
    document.querySelector("[data-under-test]").append(box);
  },
  // A mail preview cut after two full lines: a limit trimming a long sentence.
  "stub-label: a long preview cut after two lines": () => {
    const t = document.createElement("span");
    t.className = "kui-type kui-text";
    t.dataset.lines = "2";
    t.style.cssText = "display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; inline-size: 225px";
    t.textContent = "Checkout v2 moves to February. Can you check the dates again before Thursday's review, and tell Aiko?";
    document.querySelector("[data-under-test]").append(t);
  },
  // The same band over a scroller that fades to nothing under it: content passes behind the
  // band, never through its words (SETTLED, bands float).
  "band-ground: a band over a scroller that fades under it": () => {
    const pane = document.createElement("div");
    pane.className = "kui-surface kui-shell-pane";
    pane.style.cssText = "position: relative; inline-size: 400px; block-size: 200px; padding: 0";
    const header = document.createElement("div");
    header.className = "kui-pane-header";
    header.style.cssText = "position: absolute; inset-inline: 0; inset-block-start: 0; padding: 16px";
    header.innerHTML = '<h2 class="kui-type kui-heading" style="margin: 0; font-size: 24px">January</h2>';
    const scroller = document.createElement("div");
    scroller.style.cssText =
      "overflow: auto; block-size: 200px; mask-image: linear-gradient(to bottom, transparent 0px, transparent 64px, rgb(0 0 0 / 0.08) 64px, black 96px)";
    for (let i = 0; i < 40; i++) {
      const hour = document.createElement("div");
      hour.style.cssText = "block-size: 8px; border-block-start: 1px solid gray";
      scroller.append(hour);
    }
    pane.append(scroller, header);
    document.querySelector("[data-under-test]").append(pane);
  },
  // The same month with a small slot under every date, empty on quiet days, so every number
  // sits on one line; the dot is its own quiet fill, not the today badge's.
  "mark-rhythm: a dot in a slot every cell reserves": () => {
    const grid = document.createElement("div");
    grid.setAttribute("role", "grid");
    const row = document.createElement("div");
    row.setAttribute("role", "row");
    row.style.cssText = "display: grid; grid-template-columns: repeat(4, 40px)";
    for (const [day, busy] of [["20", false], ["21", true], ["22", false], ["23", true]]) {
      const cell = document.createElement("div");
      cell.setAttribute("role", "gridcell");
      cell.style.cssText = "display: flex; flex-direction: column; align-items: center; justify-content: center; block-size: 32px";
      const n = document.createElement("span");
      n.className = day === "20" ? "kui-badge" : "kui-type kui-text";
      n.style.cssText = day === "20" ? "background: rgb(220 80 150); line-height: 20px" : "line-height: 20px";
      n.textContent = day;
      const slot = document.createElement("span");
      slot.style.cssText = `display: block; inline-size: 4px; block-size: 4px; border-radius: 50%; background: ${busy ? "rgb(120 120 120)" : "transparent"}`;
      cell.append(n, slot);
      row.append(cell);
    }
    grid.append(row);
    document.querySelector("[data-under-test]").append(grid);
  },
  // The same header with today's badge at its neighbours' size: the fill marks it, the
  // words stay on the line.
  "marked-baseline: a today badge at the dates' own size": () => {
    const row = document.createElement("div");
    row.style.cssText = "display: grid; grid-template-columns: repeat(4, 48px); align-items: start";
    for (const [day, date] of [["Sun", "20"], ["Mon", "21"], ["Tue", "22"], ["Wed", "23"]]) {
      const col = document.createElement("div");
      col.style.cssText = "display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 14px";
      const name = document.createElement("span");
      name.textContent = day;
      const n = document.createElement("span");
      n.className = date === "20" ? "kui-badge" : "kui-type kui-text";
      if (date === "20") n.style.cssText = "background: rgb(220 80 150); font-size: 14px; line-height: normal; block-size: auto; min-block-size: 0; padding-block: 0";
      n.textContent = date;
      col.append(name, n);
      row.append(col);
    }
    document.querySelector("[data-under-test]").append(row);
  },
  // The same row with one mark: the swatch is the check, a tick on its own colour.
  "colour-check: a swatch that is the check": () => {
    const row = document.createElement("button");
    row.className = "kui-control kui-row";
    row.setAttribute("aria-pressed", "true");
    row.style.cssText = "display: flex; align-items: center; gap: 8px; inline-size: 200px; color: rgb(20 20 20)";
    const name = document.createElement("span");
    name.textContent = "Personal";
    const check = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    check.setAttribute("width", "16");
    check.setAttribute("height", "16");
    check.innerHTML = '<rect x="2" y="2" width="12" height="12" rx="3" fill="rgb(40 160 80)"/><path d="M5 8l2 2 4-4" stroke="white" fill="none"/>';
    row.append(name, check);
    document.querySelector("[data-under-test]").append(row);
  },
  // The same now-line drawn under the event: the block's fill and its words sit on top.
  "line-over-words: a now-line under the event": () => {
    const day = document.createElement("div");
    day.style.cssText = "position: relative; inline-size: 160px; block-size: 60px";
    const now = document.createElement("div");
    now.setAttribute("role", "img");
    now.setAttribute("aria-label", "Now");
    now.style.cssText = "position: absolute; inset: 21px 0 auto 0; block-size: 2px; border-top: 2px solid rgb(20 20 20); pointer-events: none";
    const ev = document.createElement("div");
    ev.style.cssText = "position: absolute; inset: 10px 0 auto 0; block-size: 24px; background: rgb(230 225 250); font-size: 14px; line-height: 24px; padding-inline: 8px";
    ev.textContent = "Finalize presentation";
    day.append(now, ev);
    document.querySelector("[data-under-test]").append(day);
  },
  // The same pill with light words: what the glass shows over dark grass suits them.
  "glass-contrast: light words on glass over a dark photo": glassPill("rgb(235 235 236)"),
  // A field-shaped trigger whose value starts at its padding, and a segmented control in a
  // field, whose segments centre their words by design.
  "field-value-edge: a value at its edge and a segmented control": () => {
    const make = (inner) => {
      const group = document.createElement("div");
      group.className = "kui-field-group";
      group.style.cssText = "display: flex; flex-direction: column; inline-size: 300px";
      const label = document.createElement("label");
      label.textContent = "Field";
      group.append(label);
      group.insertAdjacentHTML("beforeend", inner);
      document.querySelector("[data-under-test]").append(group);
    };
    make('<button class="kui-control kui-field kui-select-trigger" style="display: flex; justify-content: flex-start; padding-inline: 16px; block-size: 36px"><span class="kui-select-value">Dec 18, 2026</span><span data-slot="trailing" style="margin-inline-start: auto">▾</span></button>');
    make('<div class="kui-control kui-segmented" role="radiogroup" style="display: flex; inline-size: 300px"><button role="radio" style="flex: 1; text-align: center">Day</button><button role="radio" style="flex: 1; text-align: center">Week</button></div>');
  },
  // The same screen with the name sized as a name: one step over the total, the amount leads.
  "title-outweighs-figure: a name sized under twice the total": () => {
    const root = document.querySelector("[data-under-test]");
    const h = document.createElement("h1");
    h.className = "kui-type kui-heading";
    h.style.cssText = "font-size: 32px; line-height: 40px; inline-size: 300px; margin: 0";
    h.textContent = "Expeditions by Homestead Modern";
    const total = document.createElement("p");
    total.className = "kui-type kui-text";
    total.style.fontSize = "24px";
    total.textContent = "€1,389 total";
    const reserve = document.createElement("button");
    reserve.className = "kui-control kui-button";
    reserve.textContent = "Reserve";
    root.append(h, total, reserve);
  },
  // The same total in the page's ink, a press underlined in ink; a refund in success, which means
  // something; a price inside a button, whose words take the button's colour.
  "amount-ink: an amount in ink, a refund in success, a price on a button": () => {
    const root = document.querySelector("[data-under-test]");
    const total = document.createElement("button");
    total.type = "button";
    total.className = "kui-type kui-link";
    total.dataset.tone = "neutral";
    total.style.cssText = "font-size: 24px; color: oklch(0.25 0 0); text-decoration: underline";
    total.textContent = "€1,389 total";
    const refund = document.createElement("p");
    refund.className = "kui-type kui-text";
    refund.dataset.tone = "success";
    refund.style.color = "oklch(0.55 0.15 150)";
    refund.textContent = "€120 refunded";
    const pay = document.createElement("button");
    pay.className = "kui-control kui-button";
    pay.style.color = "oklch(0.55 0.18 340)";
    pay.textContent = "Pay €1,389";
    root.append(total, refund, pay);
  },
  // A tree's rows step in by level.
  "text-axis: a tree's levels": () => {
    const tree = document.createElement("div");
    tree.className = "kui-tree";
    tree.setAttribute("role", "tree");
    for (const [i, name] of ["Page", "Card", "Button"].entries()) {
      const row = document.createElement("div");
      row.className = "kui-row";
      row.style.paddingInlineStart = `${i * 16}px`;
      row.textContent = name;
      tree.append(row);
    }
    document.querySelector("[data-under-test]").append(tree);
  },
  // The record says the shots on show are this screen; a page that isn't an example gets none.
  "reference-shots: shots the record says are this screen": handRefs("mailbox"),
  // The same card pinned on the photos' top line, holding there as the page scrolls.
  "pinned-column: a card pinned on the photos' line": pinnedBeside(0),
  // The same pill over an evenly pale tile: every pixel behind the words suits them.
  "glass-detail: dark words on glass over an even pale tile": glassTile(false),
  // The same total opening on its price lines, the calendar under them.
  "breakdown-first: a total that opens on its breakdown": totalPanel(false),
  // The same field sized by its words, so it grows with them on touch.
  "touch-fit: a date field that grows with its value": dateField(false),
  // The same note with "December 13" kept together by a no-break space.
  "lone-word: a note kept together": loneNote("Free cancellation before December\u00a013"),
  // Two sentences are a paragraph, where a short last line ("18th.") is ordinary.
  "lone-word: two sentences of prose": loneNote("Free cancellation before December 13. The deposit is held until the 18th."),
  // The same total on a solid pill: nothing under it reads through.
  "bar-show-through: a total on a solid ground": barOver({ pill: "rgb(240 240 240)" }),
  // The bar's own ground under the total and Reserve: one bar.
  "pinned-bar: one ground under the total and Reserve": barOver({ ground: "rgb(250 250 250)" }),
  // The total over one line of facts.
  "bar-lines: the total over one line": barOver({ ground: "rgb(250 250 250)", lines: ["€1,389 total", "Dec 18 – 21, 2 guests"] }),
  // The same words in a 160px column beside a box that takes the rest of the row.
  "needless-wrap: words beside a box that takes the room": wrapIn({ cap: 160, beside: true }),
  // Two sentences are prose, which a measure caps on purpose (RULES.md, readable-width).
  "needless-wrap: two sentences of prose": wrapIn({ cap: 160, words: "Built from steel and glass. It sits in the desert." }),
  // Two boxes filling the column.
  "column-edge: boxes filling the column": stackedBoxes(400),
  // The same facts in four equal columns.
  "even-columns: facts in equal columns": factsRow(true),
  // The heading with its first rows in view.
  "stranded-label: a heading with its rows in view": headingAt(100),
  // The card's gaps no wider than its inset.
  "card-gap: a card that holds together": cardWith(16),
};

for (const [key, good] of Object.entries(allowed)) {
  const [rule, shape] = key.split(": ");
  test(`${rule} leaves ${shape} alone`, async () => {
    const after = await counts(good);
    assert.equal(after[rule] ?? 0, baseline[rule] ?? 0, `${rule}: ${baseline[rule] ?? 0} before, ${after[rule] ?? 0} after`);
  });
}
