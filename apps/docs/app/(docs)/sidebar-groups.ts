/**
 * The components sidebar, grouped by the things you change together (Kushagra, 2026-12-01:
 * "when I work on dialog, I work on alert dialog, card, popover etc together"). This replaces
 * the one flat A to Z list in the sidebar only. The registry's `job` stays as it is: it answers
 * a different reader, an agent arriving with a task.
 *
 * Fields and Marks are split by the field rule in SETTLED.md: a field's box sticks out past its
 * label, a mark stays on the text edge. Names are sorted A to Z inside each group where the
 * sidebar is built, so the order here does not matter. A component missing from every group
 * still shows, under "Other", so nothing drops out of the sidebar unseen.
 */
export const SIDEBAR_GROUPS: readonly { title: string; names: readonly string[] }[] = [
  { title: "Surfaces", names: ["AlertDialog", "Card", "Dialog", "Navigator", "Popover", "Sheet", "Surface"] },
  { title: "Buttons", names: ["Button", "ButtonGroup", "Command", "ContextMenu", "Menu", "SplitButton", "Toggle", "Toolbar"] },
  { title: "Fields", names: ["Combobox", "Field", "NumberField", "SegmentedControl", "Select", "TextArea", "TextField"] },
  { title: "Marks", names: ["Checkbox", "Radio", "RadioGroup", "Slider", "Switch"] },
  { title: "Lists", names: ["Accordion", "Carousel", "GroupedList", "Row", "RowGroup", "Table", "Tree"] },
  { title: "Navigation", names: ["Breadcrumb", "NavTree", "Page", "Shell", "Tabs"] },
  { title: "Status", names: ["Avatar", "AvatarGroup", "Badge", "Chip", "Notice", "Progress", "Spinner", "Tooltip"] },
  { title: "Text", names: ["Blockquote", "Code", "CodeBlock", "Heading", "Kbd", "Link", "List", "Text"] },
  { title: "Chat", names: ["Attachment", "Composer", "MessageScroller"] },
  { title: "Layout", names: ["Box", "Column", "Flex", "Grid", "ScrollArea", "Separator", "Stack", "Theme"] },
];
