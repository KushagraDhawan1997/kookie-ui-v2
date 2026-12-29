/**
 * Reads every rule source at request time, so the page can't drift from them: RULES.md, SETTLED.md,
 * DECISIONS.md, the screen checklist, the researched rules and the screen check script.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export type Rule = { text: string; source: string };
export type Group = { heading: string; rules: Rule[] };
export type Source = { name: string; groups: Group[] };

const ROOT = resolve(process.cwd(), "../..");
const read = (p: string) => readFileSync(resolve(ROOT, p), "utf8");

/** Markdown to plain words: no bold, code ticks, links, rule numbers, dates or check tags. */
function plain(s: string): string {
  return s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s*\*\*(look|measure|press|read source)\b.*$/, "")
    .replace(/\*\*|`/g, "")
    .replace(/\((?:R|K)\d+[^)]*\)/g, "")
    .replace(/\(§[^)]*\)/g, "")
    .replace(/\([^()]*20\d\d-\d\d-\d\d[^()]*(\([^()]*\)[^()]*)*\)/g, "")
    .replace(/\[[^\]]*\]\s*$/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,:;])/g, "$1")
    .trim();
}

/** The first sentence, which is the rule; the rest is reasons and tests. */
function firstSentence(s: string): string {
  const parts = s.split(/(?<=[.!?])\s+(?=[A-Z"(])/);
  let out = parts[0] ?? s;
  // A two-word lead ("ONE LINE.") is a name, not the rule: keep the sentence after it too.
  if (out.split(" ").length < 4 && parts[1]) out += " " + parts[1];
  return out.trim();
}

/** Items of a markdown list under ## (and optionally ###) headings. Continuation lines join their item. */
function items(md: string, opts: { skip?: RegExp; until?: RegExp } = {}): { heading: string; raw: string }[] {
  const out: { heading: string; raw: string }[] = [];
  let heading = "";
  let cur: { heading: string; raw: string } | null = null;
  let skipping = false;
  for (const line of md.split("\n")) {
    if (opts.until && opts.until.test(line)) break;
    const h = line.match(/^##\s+(.*)/);
    if (h) {
      cur = null;
      if (/^###/.test(line)) continue;
      heading = plain(h[1]!.replace(/^\d+[a-z]?\.\s*/, "").replace(/\(.*$/, ""));
      skipping = opts.skip ? opts.skip.test(line) : false;
      continue;
    }
    if (skipping || !heading) continue;
    const item = line.match(/^\s*(?:\d+\.|-)\s+(.*)/);
    if (item) {
      cur = { heading, raw: item[1]! };
      out.push(cur);
    } else if (cur && /^\s+\S/.test(line)) cur.raw += " " + line.trim();
    else if (!line.trim()) cur = null;
  }
  // An intro to the sub-list under it ("Follow both:") is not a rule.
  return out.filter((i) => !/:\s*$/.test(i.raw));
}

function group(list: { heading: string; text: string; source: string }[]): Group[] {
  const groups: Group[] = [];
  for (const r of list) {
    let g = groups.find((x) => x.heading === r.heading);
    if (!g) groups.push((g = { heading: r.heading, rules: [] }));
    if (r.text && !g.rules.some((x) => x.text === r.text)) g.rules.push({ text: r.text, source: r.source });
  }
  return groups.filter((g) => g.rules.length);
}

function composition(): Source {
  const list = items(read("RULES.md"), { skip: /How to work/ }).map((i) => {
    const bold = i.raw.match(/^\*\*(.+?)\*\*/);
    return { heading: i.heading, text: plain(bold ? bold[1]! : firstSentence(i.raw)), source: "Composition rules" };
  });
  return { name: "Composition rules", groups: group(list) };
}

function settled(): Source {
  const list = items(read("SETTLED.md")).map((i) => ({ heading: i.heading, text: firstSentence(plain(i.raw)), source: "Settled call" }));
  return { name: "Settled calls", groups: group(list) };
}

/** Each decision is a ### heading that states a call ("Disabled: a role remap, never opacity"). */
function decisions(): Source {
  const list: { heading: string; text: string; source: string }[] = [];
  let section = "";
  for (const line of read("docs/DECISIONS.md").split("\n")) {
    const h2 = line.match(/^##\s+\d+\.\s+(.*)/);
    if (h2) section = plain(h2[1]!);
    const h3 = line.match(/^###\s+(.*)/);
    if (!h3 || !section) continue;
    const text = plain(h3[1]!.replace(/\((?:decided|rewritten|shipped|amended)[^)]*\)/gi, "").replace(/\(\d{4}-[^)]*\)/g, "").replace(/\(LOG\)/g, ""));
    if (/^(why|what|how|rule one|the internal)/i.test(text)) continue;
    if (/[:—]| is | are | never | no | not | one /i.test(` ${text} `)) list.push({ heading: section, text, source: "Design decisions" });
  }
  return { name: "Design decisions", groups: group(list) };
}

function checklist(): Source {
  // Section 9 lists the researched rules; they come from their own file below.
  const list = items(read("eval/screens/CHECKLIST.md"), { skip: /From sources/ }).map((i) => ({
    heading: i.heading,
    text: firstSentence(plain(i.raw.replace(/^R2-\d+\s+/, ""))),
    source: "Screen checklist",
  }));
  return { name: "Screen checklist", groups: group(list) };
}

const HOSTS: Record<string, string> = {
  "developer.apple.com": "Apple HIG",
  "www.nngroup.com": "Nielsen Norman Group",
  "www.w3.org": "WCAG 2.2",
  "linear.app": "Linear",
  "www.figma.com": "Figma",
  "vercel.com": "Vercel",
  "docs.stripe.com": "Stripe",
  "stripe.com": "Stripe",
};

function researched(): Source {
  const md = read("eval/screens/CHECKLIST-research.md");
  const keys: Record<string, string> = {};
  for (const m of md.matchAll(/^- ([A-Za-z0-9-]+) (https?:\/\/\S+)/gm)) {
    const url = new URL(m[2]!);
    const page = url.pathname.split("/").filter(Boolean).pop()?.replace(/-/g, " ").replace(/#.*/, "") ?? "";
    keys[m[1]!] = `${HOSTS[url.host] ?? url.host}${page ? `, ${page}` : ""}`;
  }
  const list = items(md, { skip: /Left out/ })
    .filter((i) => /Source:/.test(i.raw))
    .map((i) => {
      const src = i.raw.match(/Source:\s*([^.]+)\./)?.[1] ?? "";
      const names = src.split(/[,;]\s*/).map((k) => keys[k.trim()] ?? k.trim()).filter(Boolean);
      return { heading: i.heading, text: firstSentence(plain(i.raw.replace(/\s*Check:.*$/, ""))), source: names.join("; ") || "Research" };
    });
  return { name: "Researched rules", groups: group(list) };
}

/** Each check in the screen check script, by the first thing it reports. */
function checks(): Source {
  const js = read("scripts/review-ui/check.js");
  // RULES.md names the check that enforces each rule ("screen `panel-close`"): that rule is the check's words.
  const named: Record<string, string> = {};
  for (const i of items(read("RULES.md"), { skip: /How to work/ })) {
    const bold = i.raw.match(/^\*\*(.+?)\*\*/);
    for (const m of i.raw.matchAll(/screen(?:\s+and\s+builder)?\s+((?:`[a-z0-9-]+`[,\s]*(?:and\s+)?)+)/g))
      for (const id of m[1]!.matchAll(/`([a-z0-9-]+)`/g)) named[id[1]!] = plain(bold ? bold[1]! : firstSentence(i.raw));
  }
  const list: { heading: string; text: string; source: string }[] = [];
  const parts = js.split(/\bid: "/).slice(1);
  for (const part of parts) {
    const id = part.slice(0, part.indexOf('"'));
    if (named[id]) {
      list.push({ heading: "Checked on every page", text: named[id]!, source: "Screen check" });
      continue;
    }
    const msg = part.match(/out\([^,]+,\s*(?:`([^`]*)`|"([^"]*)")/);
    const raw = (msg?.[1] ?? msg?.[2] ?? "").replace(/\$\{[^}]*\}/g, "…");
    const sentences = raw.split(/(?<=\.)\s+/);
    const rule = sentences.length > 1 ? sentences.slice(1).join(" ") : raw;
    if (rule) list.push({ heading: "Checked on every page", text: plain(rule), source: "Screen check" });
  }
  return { name: "Automatic checks", groups: group(list) };
}

export function loadRules(): Source[] {
  return [composition(), settled(), decisions(), checklist(), researched(), checks()];
}
