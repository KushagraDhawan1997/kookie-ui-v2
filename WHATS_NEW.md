# What's new in Kookie UI

Each day groups its changes as Major, Minor or Quiet. Major is a new product or a change to what it is. Minor is a change you notice when you use it. Quiet is a small touch, or how the work is made.

## December 5

### Minor

- **Glass tints what is inside it.** Cards, wells, chips and notices on glass take a light or dark tint of the glass. A well on glass has no line.
- **Toolbars in glass are raised glass.** Every toolbar button is raised glass when the theme is glass, not only those in panels.

### Quiet

- **Composer button spacing.** The send button in a one-line Composer has the same space on every side.

## December 2

### Minor

- **Dark ground is the lowest layer.** In dark mode the ground now sits below the page and the card, as it does in light.
- **Dark fields and chips are easier to see.** Fields, segmented controls, medium buttons, chips and off switches sit one step further from the page in dark.

## December 1

### Minor

- **Fills follow the surface.** A control's fill is a tint over the surface it sits on, so controls read the same on a page, a card or a ground.
- **GroupedList.** Grouped rows now live in a GroupedList, which holds each group in its own ground.
- **Components sidebar grouped.** The docs sidebar groups components under ten headings, such as Surfaces, Buttons and Fields, in place of one A to Z list.

## November 30

### Major

- **Every pane has two lines.** A pane pads its top and bottom to an outer line and its sides to an inner line. Words sit on the inner line, and boxes, titles and toolbars reach the outer one.

### Minor

- **Column.** A new capped, centred region with one edge, so a page's title, text and boxes line up.
- **Dialogs and alerts follow the lines.** AlertDialog keeps one line, and Copy and Show all in a code block rest on the pane's outer line.
- **Dialog anatomy.** The Dialog and AlertDialog pages open with a drawing of their parts.

## November 27

### Minor

- **Grouped lists sit in their own box.** A RowGroup is a plate that lines up with the text fields around it, and its rows light edge to edge.
- **Softer scroll fade.** The fade at the bottom of a scroll area is one length, always on, with room after the content.
- **Page titles shrink on narrow panes.** A Page title takes smaller sizes inside a dialog, sheet or popover.

## November 26

### Major

- **Fields overflow their words.** A text field's box now reaches past its label, so the label, value and description share one line. Surfaces also pad one step more.

### Minor

- **FieldRow.** Lays fields side by side, owns the gap and stacks on a narrow window.
- **A last toolbar floats.** A toolbar written last after a scroll area floats over it, as the first one does.

## November 25

### Minor

- **Panels float their toolbar.** A toolbar over a scroller floats, and the title under it folds into it as you scroll.
- **Glass toolbars in panels.** A toolbar in a glass dialog, sheet or popover is glass again, and the action sits in a toolbar at the bottom.
- **Close replaces Cancel.** Dialog, sheet and popover examples no longer carry a Cancel beside the action.
- **Navigator title.** The title sits under the row, and the row shows it as you scroll.
- **Tinted controls.** A control on a tinted surface takes that surface's next solid step.
- **Notice buttons.** A notice's buttons are glass on a solid notice and take the notice's size.
- **Better title spacing.** Dialog, sheet, popover and Page space their titles and descriptions by the title's size.

### Quiet

- **Scroll fade curve.** The edge fade of a scroll area follows a smoother curve.

## November 16

### Minor

- **Pink docs.** The docs site opens in Kookie's pink, and the K logo is pink. The K's long stroke now runs the full height of the letter. You can still pick another accent in the theme panel.
- **Twelve colour families.** Pink and purple join the accents, an accent can be any hex colour, and one section can take its own accent.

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
