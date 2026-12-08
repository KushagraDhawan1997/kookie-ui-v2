/**
 * A palette has a visible button (Kushagra, 2026-12-07, search item 1: a palette never opens
 * from a keyboard shortcut alone; SETTLED "The linter").
 *
 * A shortcut is invisible. Someone who does not know Command+K never finds a palette that has
 * no button, so every `Command` holds a `CommandTrigger` beside whatever keys the app listens
 * for. Where the button goes on the screen cannot be known from code, so the rule only
 * reports: no fix and no suggestion.
 *
 * "MISSING" IS ONLY SAID WHEN THE PART THAT CAN HOLD THE BUTTON IS READABLE. The trigger lives
 * inside `Command` and outside `CommandContent`. A `{children}`, a spread, or a component of the
 * caller's own there may carry it, so any of them makes the rule silent. What is inside
 * `CommandContent` (the rows, usually a function) is not read: the button does not go there.
 *
 * Test files are left out. A test opens the palette by setting `open`, and a test of the
 * closed-without-button case is a fair one.
 */
import type { Rule } from "eslint";

import { docs } from "./docs.ts";
import {
  attribute,
  createImports,
  descendants,
  elementValue,
  hasSpread,
  kookieName,
  readImport,
  writtenName,
  type Node,
} from "./jsx.ts";

/** `*.test.tsx`, `*.spec.ts`, `*.browser.test.tsx`, and anything under `__tests__`. */
const TEST_FILE = /(?:^|[\\/])__tests__[\\/]|\.(?:test|spec)\.[cm]?[jt]sx?$/;

/**
 * Can every place outside `CommandContent` be read? Every child is written out, and every
 * component is one of ours or a plain HTML tag.
 */
function outsideIsReadable(imports: ReturnType<typeof createImports>, element: Node): boolean {
  const children = (element.children ?? []) as Node[];
  for (const child of children) {
    if (child.type === "JSXText") continue;
    if (child.type === "JSXExpressionContainer") {
      const inner = child.expression as Node | undefined;
      if (inner?.type === "JSXEmptyExpression" || inner?.type === "Literal") continue;
      return false;
    }
    if (child.type === "JSXFragment") {
      if (!outsideIsReadable(imports, child)) return false;
      continue;
    }
    if (child.type !== "JSXElement") return false;
    const name = kookieName(imports, child);
    if (name === "CommandContent") continue;
    if (name === null && !/^[a-z]/.test(writtenName(child))) return false;
    if (hasSpread(child)) return false;
    const rendered = attribute(child, "render");
    if (rendered) {
      const inner = elementValue(rendered);
      if (!inner || kookieName(imports, inner) === null || !outsideIsReadable(imports, inner)) return false;
    }
    if (!outsideIsReadable(imports, child)) return false;
  }
  return true;
}

export const requireCommandTrigger: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "A command palette has a visible button, a CommandTrigger." },
    schema: [],
    messages: {
      trigger:
        "This `<{{element}}>` has no `CommandTrigger`, so it opens only from a keyboard shortcut and people who don't know the keys cannot find it. Add a `<CommandTrigger render={<Button>Search</Button>} />` inside it, and keep the shortcut as well. Docs: " +
        docs("command"),
    },
  },
  create(context) {
    if (TEST_FILE.test(context.filename)) return {};
    const imports = createImports();
    return {
      ImportDeclaration(node) {
        readImport(imports, node as unknown as Node);
      },
      JSXElement(node: unknown) {
        const command = node as Node;
        if (kookieName(imports, command) !== "Command") return;
        if (hasSpread(command) || attribute(command, "children")) return;
        const inside = [...descendants(command)];
        if (inside.some((element) => kookieName(imports, element) === "CommandTrigger")) return;
        if (!outsideIsReadable(imports, command)) return;
        context.report({
          node: command.openingElement as never,
          messageId: "trigger",
          data: { element: writtenName(command) },
        });
      },
    };
  },
};
