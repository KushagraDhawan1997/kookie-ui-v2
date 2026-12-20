# What's new in Kookie UI

Each day groups its changes as Major, Minor or Quiet. Major is a new product or a change to what it is. Minor is a change you notice when you use it. Quiet is a small touch, or how the work is made.

## December 9

### Major

- **Search.** A new Search part gives you a search page and a search dropdown, with an empty state. On a narrow window it opens a full page and keeps what you typed. A new Search chapter in Patterns shows how to use it.
- **The Kookie UI linter.** The linter checks your code against Kookie's rules, and its messages say what is wrong, what to use instead, and link to the docs. `init` can add it to your ESLint setup and offer a Claude Code hook that runs it. A new Linter chapter covers every rule.

### Minor

- **Search button in the docs.** The docs search is a labelled button in the top bar.
- **Wider page, same band.** The top and bottom bands keep the pane's line on a wide page.

## December 5

### Minor

- **Tinted glass.** Inside a glass layer, cards, wells, controls and chips take a light or dark tint, and lines and rails take the glass line. Every toolbar in a glass theme has raised glass buttons.
- **Grouped rows.** A text field, a select and a stepper in a grouped list read as one box.

### Quiet

- **Even space in a one-line composer.** The send button has the same room on every side of a glass bar.

## December 2

### Minor

- **Dark ground.** In dark mode the ground is the lowest layer: ground, then page, then card. The ground is no longer lighter than the card.
- **Clearer dark fields.** Fields, segmented controls, medium buttons and chips are one step lighter in dark mode, so they stand out from the page.

## December 1

### Minor

- **Tinted fills.** A control's fill is a tint of the surface it sits on, so controls look right on a page, a card, a ground or a notice.
- **Grouped list.** A new GroupedList holds grouped rows and scrolls them. Each group sits in its own box.
- **Sidebar groups.** The components sidebar has ten groups, such as Surfaces, Buttons and Fields, with names in A to Z order inside each.

## November 30

### Minor

- **Column.** A new Column is a centred region with one set width, so a page's title, text and boxes share the same edge.
- **Two lines in every pane.** A pane has an outer line for its top, bottom and bands, and an inner line for its words. Titles, boxes and toolbars written first or last now stand on the outer line. This is a breaking change to spacing.
- **Dialog pages.** The Dialog and Alert Dialog pages open with a drawing of their parts.

## November 27

### Minor

- **Grouped lists in a box.** A grouped list sits in its own box with a card's fill and a thin line. Its rows light up edge to edge on hover and press. This is a breaking change to how it looks.
- **Softer scroll fade.** A scroll area's bottom fade is always there when the content scrolls, and it draws no hard line.
- **Page titles by width.** A page under 40rem wide uses the narrow title sizes.

## November 26

### Minor

- **Fields line up with their words.** A text field's box now reaches past its words, so the label, value and description start on one line. A new FieldRow puts fields side by side, and a warning in development tells you to use it. This is a breaking change to spacing.

## November 25

### Minor

- **Titles under the toolbar.** In a panel or Navigator, the title sits under the toolbar and shows in it once you scroll.
- **Glass toolbars in panels.** A toolbar in a glass dialog, sheet or popover is glass again.
- **Notice buttons.** A notice's own buttons are glass on a solid notice and follow its size.
- **Scroll fade curve.** The fade at a scroll area's edge follows a gentler curve.

### Quiet

- **Panel spacing.** Dialogs, sheets and popovers space their title and description the same way, and the title's size sets the room above it.
- **Dialog has no Cancel.** The docs examples use Close, with the action alone in a bottom toolbar.

## November 16

### Minor

- **Pink docs.** The docs site opens in Kookie's pink, and the K logo is pink. The K's long stroke now runs the full height of the letter. You can still pick another accent in the theme panel.

## November 8

### Minor

- **Multi-row bands.** A pane's header or footer can hold more rows under its toolbar, all in one floating glass band, and the content fades out under every row.

## November 7

### Minor

- **One-line composer.** A Composer with no ComposerRow is a single line with its controls beside the text, like a chat on a phone. It grows upward as you type.

### Quiet

- **Glass blurs less.** Only glass that sits over content blurs it. Glass controls and panes over a scrim no longer blur.

## November 5

### Minor

- **Slimmer app header.** The Shell's header takes half as much space above and below as a pane.

### Quiet

- **Principles rewritten.** The six principles open with patterns, and each says what to do in your product and how Kookie helps.
- **Photographed figures.** Docs figures and the front-page hero are now pictures of live figures, in light and dark, so pages load faster. The hero is a video editor.

## November 4

### Minor

- **AI in the product.** A new Patterns page shows two layouts for AI in an app: the chat app and the assistant.
- **Panel top rows.** A Dialog, Sheet or Popover places a toolbar at its top, with Close, in the right spot for you.

### Quiet

- **Composition figure.** The Composition chapter shows a full 3D editor in place of a lone dialog.

## November 3

### Minor

- **RowGroup and Navigator.** RowGroup joins rows into one list, and Navigator moves between screens inside a pane.
- **Stacked sidebar.** On a narrow screen, the Shell's sidebar collapses into a sheet or a stack.
- **Scrub and NumberFieldGroup.** Dragging a NumberField's label changes its value, and NumberFieldGroup joins fields into one control.
- **Toolbar overflow by rank.** A toolbar cluster moves its lowest-ranked items into the menu first.
- **Agents build screens.** An agent can build a screen in the builder through WebMCP.
- **Device figures and new chapters.** Figures sit in laptop and phone frames on a grey gradient, at full width. The new Build and Inputs chapters replace the old /start/ pages, which redirect.

### Quiet

- **Composition rules.** RULES.md lists the rules, and a screen check tests a screen against them.
- **Icons on chapter rows only.** The docs sidebar shows icons on chapter rows and nowhere else.

## October 25

### Quiet

- **Lighter hero grid.** The line grid behind the docs hero is much fainter.

## October 23

### Quiet

- **Performance budget.** Six heavy screens (a 500-row table, a long form, a 300-item menu, dialogs opened and closed 100 times, an app frame, and a glass frame) are measured in Chromium on every change, and CI fails when a count grows.
- **Line grid.** The front-page hero sits on a fine line grid in place of the dot grid.

## October 22

### Minor

- **Front-page hero.** The docs front page shows a real builder on a dot grid, under the title.

## October 21

### Minor

- **ShellNotice.** A notice about the whole app sits in its own row above the Shell's header. The docs site's work-in-progress notice now uses it on every page, and stays dismissed after a reload.

## October 17

### Minor

- **Docs ship in the package.** Every docs page is included as Markdown at the version you install, and the agent rules point your coding agent to the page to read before it builds a form, a dialog or an app frame.

### Quiet

- **Agent tests.** Eight product tasks run with no docs, the full docs, and an index only. With the docs, agents took half the turns (13 against 27) and about half the time (59 s against 107 s).

## October 16

### Minor

- **Reorganized docs.** Principles say why Kookie exists and what it takes from Apple. Start gains a Composition chapter, and Vocabulary is gone. Foundations are renamed Appearance, Interaction, Scale and Shape, and Responsiveness moves to Patterns.

## October 15

### Minor

- **Components filed by job.** The component index groups components by what a person is doing (Act, Choose, Enter, Read and more), and each page names the component to use instead.
- **Material scale 1 to 9.** Glass comes in nine stacked steps, and dark mode glass is quieter.

### Quiet

- **Flush work area.** The docs work area sits flush, like every other pane.
- **Work-in-progress notice.** The docs site says it is a work in progress.
- **K mark.** The K mark is the logo, favicon and Apple touch icon.

## September 25

### Quiet

- **New package name.** The React package is `@kushagradhawan/kookie-ui-react`.

## September 20

### Minor

- **No motion.** Overlays, menus, tabs and controls appear at once. Nothing fades or travels.

## September 19

### Minor

- **Grey accent.** The default accent is grey.
- **Carousel, MessageScroller and Confirmation.** Three new components, plus the Conversation block.
- **Examples tab.** Every component page has an Examples tab.
- **Plain-English docs.** Every chapter is rewritten in Simplified Technical English.

### Quiet

- **Every block in the sidebar.** Blocks are listed in the docs sidebar, like components.
- **Nested panes.** A pane inside a pane has matching, concentric corners.
- **Lighter headings.** Headings and page titles use medium weight. Size sets rank.
- **Bigger display sizes.** Display steps 7 to 9 are 32, 44 and 64.

## September 15

### Minor

- **Builder sidebar.** The builder adds components from a sidebar tab and groups the inspector into sections.
- **New type.** The docs read in Inter, headings use Inter Tight, and the wordmark is PP Acma.

## September 9

### Minor

- **Tab bar on phones.** On a phone, the Shell's rail becomes a tab bar.

## September 8

### Minor

- **Collapsing toolbar.** A toolbar folds its extra controls into a menu when the row runs out of room.
- **Theme panel.** The docs have a Theme panel beside the appearance toggle.

## September 5

### Quiet

- **Resizable sidebar.** The docs sidebar can be resized, and its chrome floats.

## September 1

### Minor

- **Live specimens.** Component pages have knobs that drive the example and rewrite its code.
- **Toggle, Avatar, Badge, Table and Accordion.** Five more components ship.

## August 26

### Minor

- **Tree and NavTree.** Two tree components ship, and the docs sidebar uses NavTree.

## August 23

### Minor

- **Composer.** The input half of a conversation ships.

## August 20

### Minor

- **Docs in Shell, with search.** The docs site runs on its own Shell, renders every page with Kookie components, and has search.
- **API tables from the types.** Prop tables are generated from the component types.

## August 19

### Minor

- **ScrollArea, SegmentedControl and Tabs.** Three more components ship.
- **Builder.** A composition editor at /builder lets you lay out blocks, edit them and export real components.

## August 16

### Minor

- **Shell.** The app frame ships: panes that float or sit flush, a rail, a sidebar, and pane edges you can drag.
- **Glass material.** Surfaces are built from one glass material with squircle corners, refraction and lit edges.

## August 10

### Quiet

- **Hugeicons.** The docs use Hugeicons.

## July 31

### Major

- **Kookie UI begins.** The repo starts on July 31, with color previews for any brand hue in light and dark.
