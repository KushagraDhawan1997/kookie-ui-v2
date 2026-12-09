# Settled decisions

Every call Kushagra has made that is not a composition rule. Composition rules are in
`RULES.md`. One line each. Both files ship to every consumer's agent inside `AGENTS.md`
(`apps/docs/scripts/generate-agents.ts` reads them), so an agent sees them before it writes or
answers anything.

Treat each line as decided. Don't argue against it, don't add a caveat to it, and don't apply a
general rule of thumb that it already overrules. If a line looks wrong, say so once and ask;
don't work around it. The reasoning for each is in `docs/DECISIONS.md` (section in brackets).

When Kushagra settles something new, add its line here in the same change.

## Size and touch

- A component given no `size` is size 2, in every family. Text rests at 3 and Heading at 6,
  on their own scale. (§4)
- Size 2 on a touch screen is 44px tall, which is the touch target by default. (§16)
- Size 1, and a denser theme, are deliberate choices. Don't apply touch-target or size rules to
  them, and don't flag them. (§16)
- No invisible hit area added around controls as a system mechanism. The mark family, controls
  that are their own mark such as Checkbox, is the one exception. (§5, §16)

## Type

- One face with optical sizes covers body text and headings. The docs use Inter. Don't pair a
  display face for titles with a text face for body, such as Inter Tight with Inter.
- No size 1 text on a composed screen. Less important means muted ink, not smaller text. (§15)

## Motion and state

- Nothing animates. Every state change is instant. Only Spinner, Progress and Attachment move,
  because the movement is the information. (§8)
- Disabled is a colour change, never opacity. (§8)
- A loading button keeps its label. (§8)
- One focus ring, one design. (§8)

## Surfaces and shape

- There is no elevation and no shadow prop. The Theme's `depth` sets shadows for the whole app.
  (§10)
- Glass has one anatomy, locked. The app decides where glass goes; the default is solid. (§10)
- Every surface pads at its own size: a card, a shell pane and a dialog of size 2 all use
  padding step 2. A dialog does not pad one size up. The steps are 16, 24, 32 and 40px for
  sizes 1 to 4 (24, 32, 40, 48 from 2026-11-26 to 2026-11-29).
- ONE LINE (2026-12-05, Kushagra: "We need to start simplifying the rules", then "make it stick
  to inner safe area", and "Keep the inner safe area, for use later"). Nothing sticks out:
  toolbar buttons, a title in a toolbar, a panel's title and description, every box (text
  field, select, text area, number field, grouped list, segmented control), labels, notes, row
  text, body text and buttons all sit on the pane's inner line. The top and bottom of the pane
  keep the padding step. The outer line's value is kept (`--kui-sf-inner-safe` holds the
  difference) and nothing reads it. This replaces the two lines of 2026-11-29 to 2026-12-05,
  where boxes and bands reached out to an outer line.
- A list's hover and selected fill reaches the outer line on both sides; its text stays on the
  inner line. Selection is the fill alone: a picked row's text and icon stay ink, in a sidebar,
  a rail and a tree alike. (2026-12-06, Kushagra on Weather's sidebar.)
- Content under a floating band starts one section step (space 6) under the band's control row.
  (2026-12-06)
- In a sidebar every box reaches the outer line too: the search field, text areas, segmented
  controls, cards, composers, attachments, code wells, notices and the band's controls. The words inside sit on the inner line, and the band's title
  steps in to it. A row of controls (a segmented control with a button beside it) reaches it at
  its two outer ends. (2026-12-06, Kushagra: "but search also, and toolbar too")
- The outer line is for boxes and fills only (row hover and selected fills, search fields,
  toolbars); everything else stays on the inner line. In a content pane, a column or a dialog,
  cards and other boxes keep the one inner line. (2026-12-06, Kushagra, relayed)
- Glass over a picture ground must see the picture: nothing between them may start a backdrop
  layer. On a picture pane the scroller has no fade mask; the floating band hides content with its
  own blur. (2026-12-06)
- A chat bubble pads space 3 above and below and space 4 at the sides, takes the small surface
  corner (not a pill), and is at most 70% of the transcript. (2026-12-06, Kushagra: "it doesnt
  look like a proper message bubble")
- A `Column` is a region inside a pane: it caps at its size's width (560, 704, 896, 1152px),
  centres itself, fills a narrower pane, and is its own safe area: a page's title, text and
  boxes start on its edge. Columns side by side share a row; they don't stack on a narrow
  pane yet. (2026-11-30)
- An alert dialog keeps one line: its title, text and actions sit on the pane's padding. Its
  actions are glass in a glass theme, as a panel's toolbar is. (2026-11-30)
- A code block's Copy and Show all rest on the pane's line, where the code starts, not
  tighter. (2026-11-30, one line 2026-12-05)
- A scroll edge fades on a curve, not evenly: content stays faint for most of the fade and
  comes back near the end. One value sets it for every fade (`--scrollbar-fade-curve`, 0.8).
- The bottom fade of a box that scrolls up and down is static: one length, always there, the
  same length as the top one. It never shrinks, slides or switches off with the scroll
  position. The content ends with room as long as the fade, so the last row rests clear of it.
  It leaves solid gently, so it never draws a hard line across a bright box. A box whose
  content fits has no bottom fade and no extra room. (2026-11-27)
- A grouped list's box is a ground: the ground's fill, no shadow, no sheen and no edge, a text
  field's padding and a corner that matches that padding. It stands on the column's edge with
  its label, as a text field's box does (it stuck out until 2026-12-05). A table that needs a box uses the same one.
  (2026-11-27, ground and no edge 2026-11-30)
- Grouped rows live in a `GroupedList`, the region's scroller: where a dialog, sheet or popover
  puts its `ScrollArea` and a Shell pane its `ShellScroll`. It paints nothing; each group's
  box is the ground. A screen is grouped rows or loose fields, never both. A `RowGroup`
  outside a `GroupedList` warns in development. (2026-11-30)
- A ground is the lowest layer, in both modes: light grey step 3 under a white page, dark grey
  step 1 under a step-2 page. A dark card is step 3, one above the page, because lighter reads
  as higher in dark. A card on a ground is the same card. A ground has no hairline and no
  lighting; its fill is the boundary. (2026-11-30, dark order 2026-12-02)
- Tint over base: a control's fill is a tint painted over the surface it sits on, never a
  fixed step. On the page it lands on the same step as before. On a card, a ground or a notice
  it darkens that surface by the same share, so it never melts into it. The tint is opaque:
  the surface's own colour goes under it first, so nothing behind shows through. Chips keep
  a grey tint; their colour is in the words. (2026-12-01, dark 2026-12-02)
- A solid pane's light is even, top to bottom, in both modes. It never fades, so a box inside
  a box shows no second band. (2026-11-30, light too 2026-12-01)
- Every toolbar inside glass has raised glass buttons, with no prop, when the theme's material
  is glass: in a dialog, sheet or popover, on a glass card or ground, and on a card inside any
  of them, at any depth. This is the one exception to "one glass per stack". Other controls in
  glass keep the tint. (2026-11-25 for panels, every depth 2026-12-05)
- Words: "raised glass" is a control with its own lens and rim, like a toolbar button over a
  picture. "Tint" is the flat look a control or layer takes inside glass. (2026-12-05)
- Inside glass, a layer tints what is under it and never repaints it: a card lifts by a light
  tint, a ground dips by a dark one, wells and medium controls take a well tint, a notice its
  family's colour at a share, and lines and rails the glass line. A well on glass draws no
  line. (2026-12-05)
- A ground straight on content takes the theme's glass, frosted, with no elevation: no cast, no
  rim, no lens. (2026-12-05)
- In dark, a raised medium button is a light tint, so the picture's hue runs through it; it is
  never a grey slab. (2026-12-05)
- An off switch, checkbox or radio straight on content is its own small glass: the well tint
  with frost behind it. (2026-12-05)
- A tab strip runs to the pane's line, like any seam. (2026-12-05)
- A solid notice's own buttons, the action and the X, are real glass with no prop when the
  theme uses glass. A glass notice never holds real glass: its buttons keep the on-glass look.
  Dialogs, sheets and popovers are a different case, because of the scrim behind them.
- A popover's corner is smaller than a dialog's, on purpose: it takes the card's corner, a
  dialog takes the overlay's. The padding and the layout inside are the same. Don't unify them.
- A pane inside a pane has a concentric corner: inner corner = outer corner − outer padding.
  (§6)
- Corners are squircles where the browser can draw them. (§6)

## Colour

- Gray is the default accent. Pink and purple are named families beside blue and green.
  (§7)
- A medium button's fill is neutral gray whatever its tone, on the page. Inside a tinted
  surface such as a Notice it is one tint darker than that surface, in the surface's own
  colour: darker gray on a gray notice, darker amber on a warning one. Never a gray patch on a
  tinted surface, and never a see-through fill.
- Lines are grey step 5 (`--color-border`: separators, tabs, table lines, Shell seams). An edge
  that takes a thing's colour is step 6 (`--tone-border`). Step 4 for lines was tried and
  turned down. (2026-11-27)
- The accent is fixed when the app is built. A section can be tinted with `<Theme accent>`.
  There is no built-in accent picker. (§7)

## Components and patterns

- Anything public shows only Kookie UI: the docs, every component page, the site and every
  figure. No other app's screen, look or scene, not even rebuilt in Kookie. A component page
  shows Kookie's own component, the way Material's pages show only Material. (2026-12-08,
  Kushagra: "Anything public facing shouldn't feature any non kookie ui ui")
- Bands float on top, so content scrolls behind them: a pane's header and footer float by
  default (`float={false}` pins one, for a pane with nothing that scrolls), as do a panel's and a
  Navigator's bands. At rest content starts below the band. The fade under a band is the band's
  own background: it fades only content that has scrolled behind the band and ends at the band's
  edge; nothing below a band is ever greyed. (Kushagra, 2026-12-05: "TOOLBAR NEEDS TO FLOAT ON TOP
  DUDE SO CONTENT SCROLLS AT THE BACK!")
- A Navigator screen puts its title under the Back row everywhere, in a side pane too, never
  beside Back in the band. A screen can carry a description under its title, as a Page does.
  (Kushagra, 2026-12-05: "WE HAVE NAVIGATOR!!! WHY IS TITLE IN SAME ROW"; reverses the
  2026-11-02 side-pane rule.)
- Design every component for iOS first, then scale it up to desktop by using the extra space
  well, the way iOS apps become iPadOS apps. Study how iOS goes to iPadOS. (Kushagra, 2026-12-05)

- A dialog becomes a sheet on a narrow window. There is no prop to stop it. (THESIS §7)
- Defaults are opt-out: the right thing happens when you don't think. Overriding needs a reason
  the library can't know. (THESIS §7)
- There is no Banner. An app-wide message is a `ShellNotice`, one at a time, most severe
  first. (§29)
- A dialog's description sits right under the title band, close enough to read as the title's
  line.
- A dialog's top can be written three ways, and all three stay: the title in the toolbar with
  the description under it, the title in the toolbar with content under it, and a toolbar that
  holds only Close and tools (and Back) with the title under it.
- A simple dialog writes its title in the toolbar beside Close. A dialog that holds more, or
  scrolls, writes it under the toolbar. A description only when it says something the title
  doesn't; most titles need none. (2026-11-30)
- A component page with an anatomy drawing (boxes, the two lines, and who sets each gap) opens
  its Specs tab with it. On a five-tab page (Overview, Guidelines, Specs, Accessibility, Code)
  Overview opens with a live picture instead. (2026-11-30; moved to Specs 2026-12-07, Kushagra:
  "Lets do it" on the five-tab plan, Dialog first)
- A title's size sets the room above it. A title under a row of controls sits `--title-space-N`
  below that row, where N is the title's type step: 16px for a default dialog title, 48px for a
  Page title, less when a short line shrinks the title. Dialog and Page both read it. There is
  no prop for the gap; don't add space by hand, and don't give a dialog and a Page different
  rules for it.
- A description written straight after a dialog's title sits one small step under it.
- A sheet and a popover space their title and description exactly as a dialog does. The same
  layout never gets a different gap because of which panel it is in.
- A large title under a row of navigation and tools follows `Page`: the row stays in place,
  the title sits below it, and when the title scrolls up behind the row a `ToolbarTitle` in the
  row shows the same words. Check `Page` before asking how a title and its row behave.
- A `Navigator` outside a pane puts each screen's title under its row, never in it. The row
  holds Back and Close and floats over the content. When the title scrolls away, the row shows
  it in its centre, so Back appearing never moves it. There is no prop for any of this, and it
  is the same in a dialog, a sheet and a popover.
- A Navigator's row spaces what follows exactly as a toolbar in a dialog does: the title's own
  room above the title, a small step to a description, a section to content.
- Every title in a row is the row's title size (18px by default), wherever the row is: a
  dialog's title written in the row, and the title a row shows after a page or screen title
  scrolls away. A title under the row keeps its own size.
- A dialog, sheet or popover written as a `Toolbar` and then a `ScrollArea` gets a floating
  row: the content scrolls behind it and fades, and a title under the row shows in the row once
  it scrolls away (put a `ToolbarTitle` with no words in the row). Never wire this by hand with
  positioning, a typed fade or an observer.
- A new Navigator screen opens at the top. The title does not slide between screens.
- The scroll fade stays at 0.8 even where text shows faintly behind a row's title.
- In a Field, the label, the box, the description and the error share one left edge, the
  pane's inner line; the value sits inside the box by the box's own padding (2026-12-05; from
  2026-11-26 the box stuck out so the value met the label). Don't add padding to line things up.
- In a dialog with a field, the field's box, the toolbar's buttons and the words end on one
  right edge, the inner line (2026-12-05).
- No box in a Field sticks out: text field, select, text area, number field and segmented
  control stand on the field's edge (2026-12-05). Boxes stacked in a form are the same width. Checkboxes,
  radios, switches and sliders stay on the text edge: a slider's thumb hangs past its track.
- The parent sets every gap; no part carries a margin for its neighbour (§3). A dialog, sheet
  or popover sets toolbar to title (the title's own room), header to body (a section) and body
  to action toolbar (a section). The header sets title to description. A field or group sets
  label, box and note. (2026-11-29)
- A dialog's words have homes: the description covers the dialog, a field's or a group's note
  covers that part. No loose paragraph between them, and a description only when it is needed.
  (2026-11-29)
- A card's title goes in a toolbar written first, and its actions in a toolbar written last.
  The card puts both on its inner line, with everything else (2026-12-05). A Close only when the card can be dismissed.
  (2026-11-29)
- A dialog's title steps stay 4, 5, 6 and 7 for sizes 1 to 4. One step up was tried and turned
  down (2026-11-29).
- Two or more fields side by side go in a `FieldRow`. It sets the space between them. Never lay
  fields out in a `Grid` or `Flex` with a gap of your own: their boxes will collide.
  In development the console warns once when it finds two fields side by side outside one.
- A row in a `RowGroup` lights on hover and press. The fill is the whole row, from edge to edge
  of the group's box, with no corner of its own; the box's corner rounds the first and last
  rows. Lines and hover together are fine here. The trailing control ends as far from the box
  as the words start from it. The divider under a lit row stays. (2026-11-27)
- In a grouped row, a text field, a select and a stepper are one box: each keeps its fill,
  draws no edge, and all share the stepper's width at the row's end. This replaces Apple's
  boxless field ("consistency for now"). A slider, a segmented control and a text area still
  take the whole row. (2026-12-05)
- A card has no Close. Write a card like a dialog: a top toolbar only when it has buttons, the
  title and its description together below it, actions in a toolbar written last. (2026-12-05)
- A pressable row that does something destructive, like Sign out, takes the destructive tone.
  (2026-12-05)
- A `RowGroup`'s label and note sit as far from its box as a field's label and description sit
  from theirs. A group label looks like a field label: full ink, medium weight. (2026-11-27,
  label style 2026-11-30)
- A `Page` inside a dialog, sheet or popover takes the narrow title size, whatever the window's
  width. Don't make a Page or its header a container to size the title: a container gives its
  parent no width, and a page that was one collapsed wherever something sized itself by the
  page. A page in a narrow Shell pane outside a panel keeps the window's title size.
  (2026-11-27, corrected 2026-11-28)
- A dialog, sheet or popover whose content scrolls can end with a toolbar for its action. That
  toolbar floats over the content like the top one. Give the scroll area `fade`.
- A Notice has two distances, never one gap for everything: its icon and words are one group,
  its action and X are another. Inside a group the gap is small (8px by default); between the
  groups it is two steps bigger (16px). Both follow the notice's size.
- Settled for now (Kushagra, 2026-11-25: "this isn't fixed, i might change my mind", then
  "settled for now"). Follow both; if one looks wrong in practice, say so:
  - A dialog needs no Cancel button, because Close already does that, and its one main action
    sits alone in a toolbar at the bottom, at the trailing edge.
  - In a dialog, sheet or popover the region decides glass, not the kind of control: anything
    in a toolbar, top or bottom, is real glass, and anything in the content keeps the on-glass
    look.

## The linter

- Kookie UI ships a linter, inside the package, at `@kushagradhawan/kookie-ui-react/eslint-plugin`.
  It is no longer limited to what the type checker cannot see: it also checks composition,
  hand-written style and missing pieces. (Kushagra, 2026-11-26)
- Two ready-made sets. `recommended` is the default: an error only when the code is always wrong,
  a warning where a fair exception exists. `strict` holds the same rules, all errors, for agents
  and new projects.
- Every lint message has three parts: what is wrong, what to use instead, and a link to the docs
  page. The wording follows `RULES.md` and this file.
- A comment that turns a Kookie rule off must give a reason after ` -- `. With no reason it is
  an error in both sets.
- A rule fixes the code by itself only when there is exactly one right answer. When the answer
  is a judgement it offers a fix to choose. When it cannot know the answer it only reports.
- Each rule belongs to the earliest checker that can see it. The linter owns what one file of
  code shows. A development console warning covers what is only known while the app runs. The
  screen check covers what only the rendered page shows.
- The rules are written once, in ESLint's rule format, and use no type information, so Oxlint
  can run them too.
