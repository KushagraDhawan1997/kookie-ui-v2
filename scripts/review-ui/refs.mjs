/* What the side by side shows as the real app, for a scratch example (RULES.md 84).

   compare.mjs puts one saved shot per device beside the build. The example's Step 1 record
   (`eval/screens/refs/<id>/RESEARCH.md`) says what each saved shot shows. When the shot on show
   is one the record calls "not this screen", the eye judge compares the build with another
   screen and judges nothing (2026-12-06: Airbnb's listing page was set beside the App Store's
   home and search shots). run.mjs hands this to the page; `reference-shots` in check.js
   reports it. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { DEFAULT_REFS, pickRef } from "../../eval/screens/compare-refs.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "../../eval/screens/refs");
const NOT = /\bnot this screen\b|\bnone shows?\b/i;
const IS = /\blevel [1-3]\b|\bthis exact screen\b/i;
const stem = (f) => f.replace(/\.(jpe?g|png|webp)$/i, "");

/** The Step 1 record's lines, "- name[, name][ to NN]: what it shows", by file name. */
export function stepOneRecord(text) {
  const start = text.search(/^## Step 1\b/m);
  if (start < 0) return new Map();
  const rest = text.slice(start + 1);
  const end = rest.search(/^## /m);
  const section = end < 0 ? rest : rest.slice(0, end);
  // A shot can have several lines ("live-desktop-01, top: …"); they join, so one doesn't hide another.
  const record = new Map();
  const add = (name, says) => record.set(name, record.has(name) ? `${record.get(name)} | ${says}` : says);
  for (const [, head, says] of section.matchAll(/^- ([^:\n]+): (.+)$/gm))
    for (const raw of head.split(/,|\band\b/)) {
      const part = stem(raw.trim());
      const range = part.match(/^(.*-)(\d+)\s*(?:to|\.\.|–)\s*(\d+)$/);
      if (range) {
        const [, base, a, b] = range;
        for (let n = Number(a); n <= Number(b); n++) add(base + String(n).padStart(a.length, "0"), says);
      } else if (/^[\w-]+$/.test(part)) add(part, says);
    }
  return record;
}

/** Whether the record says a shot shows this screen: false, true, or null when it doesn't say. */
export const showsThisScreen = (says) => (says === undefined ? null : !(NOT.test(says) && !IS.test(says)));

/** The real-app shots the side by side shows for this URL, or null when it isn't an example. */
export function referenceShots(url, root = ROOT) {
  const id = new URL(url).pathname.match(/\/scratch-examples\/([^/]+)/)?.[1];
  const dir = id && join(root, id);
  if (!dir || !existsSync(dir)) return null;
  const files = readdirSync(dir);
  const research = join(dir, "RESEARCH.md");
  const record = existsSync(research) ? stepOneRecord(readFileSync(research, "utf8")) : new Map();
  const better = files.filter((f) => showsThisScreen(record.get(stem(f))) && IS.test(record.get(stem(f))));
  const shots = Object.entries(DEFAULT_REFS).map(([device, prefix]) => {
    const file = pickRef(files, prefix) ?? null;
    const says = file ? record.get(stem(file)) : undefined;
    return { device, prefix, file, says: says ?? null, shows: file ? showsThisScreen(says) : false };
  });
  return { id, shots, better };
}
