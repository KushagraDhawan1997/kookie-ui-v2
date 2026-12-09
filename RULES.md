# Composition rules

Read this before you build or change any screen, example, figure or preview made of Kookie
components. These are the rules Kushagra has settled. A screen that breaks one is not done,
however good its parts are.

Each rule says what to do, how to test it, and what enforces it today:

- **default**: the component does it for you. Don't rebuild it by hand.
- **check**: a check reports it. `screen` is the screen check, which reads any rendered page
  (`node scripts/review-ui/run.mjs <url>`). `builder` is the builder reviewer
  (`apps/docs/app/builder/review.ts`), which reads builder documents only. `lint` is the linter
  that ships in the package (`packages/ui/src/lint`), which reads code in any project, in the
  editor and for an agent. It reports only what one file shows.
- **review**: only an eye catches it. You must look at the screenshot.

The composition skill (`.claude/skills/composition`) is the longer version with reasons. The
docs page `/start/composition` is the public version. Where they disagree, this file wins, and
the disagreement is a bug to report.

## How to work

1. Use the component that owns the job. If a component draws a band, a footer, a close button
   or a title, use it. Never hand-build a band, toolbar, header or close button from a `Row`,
   `Flex` or positioned `div`. If no component owns the job, stop and say so. That's a gap in
   the system, not a call-site decision.
2. Never change a check, a test or a law to make your work pass, and never swap one component
   for another to get past a check (a `Card` to a `Surface`, a `Button` to a `div`). If a check
   is wrong, stop, say which check and why, and leave it as it is.
3. Before you show anything, run the screen check on every page you changed, opening dialogs
   and walking flows (`--press`, `--next`), with `--shots <dir>`. Fix every finding. Then look
   at the screenshots, light and dark, against this file, and hand them to the `ui-reviewer`
   agent. Passing the check is necessary, not sufficient: it catches broken rules, not a dull or
   crowded screen.

## Panels: dialog, sheet, popover

1. **Every titled panel has a Close button, always.** It's an X at the trailing edge of the
   panel's band, a glass toolbar button. Other ways out (Cancel, Escape, a press outside) don't
   replace it. Test: every Dialog, Sheet and titled Popover shows an X in its top band.
   Enforced by: default (Navigator screens; panels themselves: coming), check (screen
   `panel-close`; lint `require-dialog-title` for a dialog or sheet with no title).
2. **A panel's band is a real `Toolbar`.** Back at the leading edge, the title, Close at the
   trailing edge, all on one row. A title in the band is the band's own title size, the same in
   every band; under the band it is the panel's title size. In a `Navigator` the title is not
   in the band: each screen's title sits under it, and the band shows it in its centre once it
   scrolls away, so Back appearing never moves it. A panel whose content scrolls is a
   `Toolbar` and then a `ScrollArea`: the row floats and shows a title that has scrolled away,
   and none of it is placed by hand. Test: no
   button in the panel's top row is placed by hand, and any title in the band is a
   `ToolbarTitle`, which brings the title's air. Grouping band items in a `Flex` cluster is
   fine; that's how a band is written. Enforced by: default (Navigator), check (screen
   `hand-built-band`, `band-wrapper`; lint `prefer-toolbar`, `prefer-toolbar-title`).
3. **Everything sits on one line, the pane's inner one.** Since 2026-12-05 (Kushagra: "We
   need to start simplifying the rules", then "make it stick to inner safe area") nothing reaches
   out past the content: the band's buttons, a title in the band, every box, labels, words and
   buttons all stand on the pane's inner line, so the toolbar's edge buttons line up with the
   boxes and the words below them. The outer line is kept as a value for later and nothing reads
   it. (From 2026-11-29 to 2026-12-05 boxes and bands sat on an outer line.) Applies to every band: dialogs, sheets, popovers, cards (a
   toolbar written first or last), and Shell pane headers and footers, pinned or floating. A
   panel places its first toolbar and its last one, the action row, the same way, and over a
   scroll area both float. Enforced by: default (panels, cards, Navigator, pane bands), check
   (screen `band-inset`).
4. **Toolbar buttons are glass.** Controls in a band use the band's material, not an opaque
   fill. In a glass dialog, sheet or popover they are real glass, not the flatter on-glass
   look the panel's content gets. Every `Toolbar` takes `backdrop`, and its buttons stay at the
   default emphasis; a quiet button in a band has no face to be glass with. Kushagra: "We always
   use glass buttons in toolbar as a rule". Enforced by: default inside `Toolbar`, check (screen
   `toolbar-glass`), review.
5. **Everything in a glass panel reads the glass.** Cards and controls inside a glass panel
   take the panel's material. An opaque `Surface` inside glass is a break. Enforced by: check
   (screen `opaque-in-glass`).

## Flows: several screens in one panel

6. **The primary action is full width, on every screen of a flow, including the first.** Same
   place on every screen, at the bottom. Notes sit above it, never beside it. Enforced by:
   check (screen `flow-cta-width`).
7. **Back keeps what was entered, and a finished flow has no Back.** Enforced by: default
   (Navigator), review.

## Focus and emphasis

8. **One loud control per pane.** Each pane or region, such as a Shell pane, a dialog or a
   sheet, gets at most one `emphasis="loud"` action: the one that pane exists for. A dialog
   counts as its own pane. A switch's on state doesn't count (2026-11-03, Kushagra: "The rule
   should be per pane or per region"). Enforced by: check (screen and builder `one-figure`).
9. **The way back is quieter than the way forward.** Enforced by: check (builder
   `way-back-as-loud`).
10. **Tone means something.** `destructive`, `success`, `warning`, `info` carry meaning; the
    colour tones are for data. At most three tones on one surface. Colour never carries a
    message alone; write the words. Enforced by: check (screen `tone-budget`, builder
    `tone-as-decoration`).

## Grouping and space

11. **Distance is relationship.** The gap inside a group is at least two steps smaller than the
    gap around it, compared along the same direction. A screen with one gap top to bottom has
    no structure. Usual steps: label to field 3, group to group 5, section to section 6.
    Enforced by: check (builder `flat-rhythm`).
12. **Space around a heading is asymmetric.** A heading sits closer to what follows it than to
    what comes before. Enforced by: check (builder `heading-space`).
13. **Space groups first; a border only when space can't.** Never both a container and a rule
    around the same group. No card inside a card. (Lines and hover on one list: rule 28.) Enforced by: check (builder
    `nested-card`), review.
14. **Every gap is a step on the scale.** No invented lengths (`13px`, `1.35rem`). Enforced by:
    check (`checkUsage`; lint `no-escape-abuse`, which moves a length that equals a step to its
    prop).

## Alignment

15. **One axis.** Everything aligns to the container's edge unless it has a reason. Values in
    label/value rows align on the baseline. In a list, sidebar or group, the group's label (or
    the band's title above it), every row's text or icon, and the separators start on one left
    edge. A selection or hover fill hangs outside that edge on both sides, out to the outer
    line; it never pushes the text in. Selection is the fill alone: the text stays ink. In a
    pane that edge is the inner line, where boxes and bands sit too (rule 3).
    Enforced by: default (Row, RowGroup, Sidebar: coming), check (screen `text-axis`).
16. **Nothing floats.** Every icon, arrow and badge belongs to a row or a control. An arrow next
    to a title with no job is a break. Enforced by: review.

## Type and size

17. **Rank text by at least two steps.** Page 8, section 7, card title 6, body 3, label and meta
    2. Enforced by: check (builder `heading-ladder`).
18. **No size 1 text on a composed screen.** Less important means muted ink at size 2 or 3,
    not smaller text. Enforced by: check (screen and builder `size-1-retired`).
19. **Same job, same size.** Controls doing one job on a surface are one size. Controls match
    the surface they sit on: a size 3 dialog holds size 3 fields and buttons. Enforced by:
    check (screen and builder `mixed-control-sizes`, builder `control-scale`).

## Words

20. **Every element has a one-word job** (label, value, action, meta). Cut anything without
    one. Enforced by: review.
21. **Say less.** Helper text carries a consequence, a scope or a limit, never a definition of
    the control. Option cards hold a name, a price or value, and one short line, no more.
    (Dots between facts: rule 27.) Enforced by: check (builder `filler-text`), review.
22. **No eyebrows.** A title carries its own subject. Enforced by: check (builder `eyebrow`).
23. **An action says what it does**, as a verb and its object, and keeps its name through the
    flow (Publish, then Published). Enforced by: check (builder `vague-action`,
    `long-action`).
24. **Real words.** No placeholder copy. A placeholder is not a label and holds no
    instructions. Errors say how to fix it. Enforced by: check (builder `placeholder-as-label`,
    `instructions-in-placeholder`, `generic-error`; lint `require-field-label`).


## Choices

25. **Pick the smallest control that fits.** Two to five short options: SegmentedControl. More:
    Select. On or off at once: Switch, which never waits for Save. A radio needs at least two
    siblings. Enforced by: check (builder `single-radio`, `switch-in-a-form`,
    `too-many-choices`).

## Figures and examples

26. **Real screens from real products, built from real components.** No abstract glyphs. Any
    annotation lives in the caption, outside the composed surface. The figure itself passes
    every rule above. Enforced by: review.
    A window may bleed off a figure's band, but words are never cut off. The wrong half of a
    do/don't figure carries the Wrong verdict glyph, and only that half may break a rule.
    Enforced by: check (screen `clipped-text`), review.
    Anything public (docs, component pages, the site, figures) shows only Kookie UI, never
    another app's screen or scene (2026-12-08, SETTLED.md).

## Added 2 and 3 November

27. **No dot between facts.** Never join two facts with `·` or `•` ("Friday · Flights at
    9:40"). Give each fact its own place, or cut one. Kushagra: "less is more". Enforced by:
    check (screen `dot-separator`).
28. **Lines or hover, never both.** A list divided by separators doesn't light its rows on
    hover, and a list that lights its rows draws no lines between them. The exception is a
    `RowGroup`: its rows have both, because there the fill is the whole row from edge to edge
    of the group's box, with no corner of its own (2026-11-27). Enforced by: default
    (RowGroup), check (screen `hover-with-separators`).
29. **Every control has a name.** An icon-only button carries an `aria-label`, so a screen
    reader says what it does. Enforced by: check (screen `accessible-name`; lint
    `require-accessible-name`).

## Added 5 December

Gathered from every correction Kushagra has made, in the threads, the log and memory, plus the
ones he made today. Most of these he said more than once.

30. **One main action in words, one other at most.** An action row says what the pane is for:
    the main action (loud) and at most one secondary (medium) carry words. Cancel, Delete,
    Share, Copy and the like are quiet icon buttons, and Delete stands apart from the rest. A
    dialog has no Cancel, because Close already does it. Medium is the default emphasis; loud
    and quiet are the exceptions. Kushagra: "4 full size buttons? My main action is Save here
    and secondary is Save draft. Why is cancel and delete not icon buttons?" Enforced by: check
    (screen `action-row`), rule 8.
31. **A tall pane scrolls inside.** A pane taller than its space keeps its title and Close at the
    top and its actions at the bottom in view, and only the middle scrolls: a band, a
    `ScrollArea`, an action row. Nobody scrolls to find how to finish or leave. Enforced by:
    check (screen `contained-pane`).
32. **A shortcut hint sits on its action**: inside its button, its menu item or its tooltip,
    never in a header away from it. Enforced by: check (screen `shortcut-near-action`).
33. **Scroll bleeds.** A scroller reaches the pane's edges, its scrollbar sits at the edge, and
    the padding moves inside it. No native `overflow: auto` inside padding; tables scroll in a
    `ScrollArea`; a carousel shows no scrollbar; code wraps rather than scrolling sideways.
    Kushagra: "SCROLL BLEEDS. WHY IS EVERY AGENT MAKING THE SAME MISTAKE". Enforced by: review.
34. **Glass goes where content passes behind.** Floating bands, toolbars and controls over a
    picture are glass. The work area of an app never is; a flush pane never is, but its toolbar
    buttons always are. No glass on glass, except toolbars in a dialog, sheet or popover. In a
    solid theme nothing is see-through. Inside glass, layers tint what is under them rather
    than paint their own colour. Enforced by: default, check (screen `opaque-in-glass`), review.
35. **A pane's seams run wall to wall.** A tab strip or a section rule across a pane reaches
    the pane's line, the one every box sits on (rule 3); it never floats in the middle. (A divider inside a list starts on the
    text edge instead: rule 15.) Kushagra: "tabs are floating in the middle". Enforced by:
    review.
36. **Nothing shifts.** A list, an accordion or a panel keeps its width whatever is open in it,
    and a state change (Back appearing, a selection, a load) never moves what is already there.
    Enforced by: review.
37. **Text rests at medium, never bold.** Three weights; headings and page titles are medium.
    A heading is a name, not a sentence, and has no full stop. Reading text keeps a measure of
    about 80 characters. Icons are Hugeicons at stroke 1.5 (`iconStroke`). Enforced by: review.
38. **Accent is pure.** The accent never paints a faded fill: medium buttons and quiet hovers
    are neutral, and resting icons are neutral. A row is one colour; its icon matches its label.
    A control on a tinted surface takes that surface's tint, never a grey patch. Chips keep a
    grey tint; their colour is in the words. Enforced by: default, review.
39. **Rows choose, buttons do.** Picking one thing from a list is rows in one column, never a
    grid of buttons. A known set of icons with room to show them (AI models, GitHub, light and
    dark, copy link) is icon buttons in a toolbar group, not a dropdown. Settings are standard
    controls, such as a menu with radio and checkbox items, not a floating panel of switches.
    Enforced by: review.
40. **A form has one grid.** Each field reads label, control, description, error. Fields side by
    side go in a `FieldRow`. Every box stands on the field's edge with its label (no box sticks
    out, 2026-12-05) and stacked boxes share one width.
    A word value (a pick, a toggle) sits in a label and value row; a sentence gets a label above
    a full-width field. A screen is grouped rows or loose fields, never both. Kushagra: "Every
    row is standard, every label standard". Enforced by: default, review.
41. **Function before looks.** Never drop a control a real user needs to make a screen look
    calmer. A pro app stays dense; calm comes from hierarchy. Kushagra: "we must never
    compromise on the user experience for pure looks". Enforced by: review.
42. **Name the real screen before you build.** Every screen, example, figure and test page
    starts from a named moment in a real product (the Clock app's alarm list, a booking panel,
    Maps' place sheet): borrow its structure, never its look, and use only the controls that
    screen really has. Show it in the region its pattern lives in, in its device's proportions.
    No invented layouts, no cards of arbitrary controls on a picture. Kushagra: "This is not a
    UI. This is assembly of arbitrary components." Enforced by: review (the `ui-reviewer` agent
    asks for the named screen). This is for screens you build, never for anything public: the
    docs, component pages, the site and figures show only Kookie UI (2026-12-08, SETTLED.md).
43. **Narrow windows behave like phones.** The sidebar becomes a tab bar; controls keep full
    touch height. Enforced by: default, review.

## Added 5 December, evening

Every flaw Kushagra flagged on the example screens tonight, as a rule and, where a screen shows
it, a law the screen check runs on every UI built ("ALL OF THESE COULD BE RULES I NEVER WANT TO
EVER SEE BROKEN AGAIN. LAWS!"). The one-line rule is rule 3.

44. **A sideways scroller bleeds.** A table, a chip row or any box that scrolls sideways reaches
    its pane's edges and pads its content back in, so its scrollbar runs edge to edge. Kushagra:
    "WE LITERALLY HAVE BLEED". Enforced by: default (Table, ScrollArea in a pane), check (screen
    `scroll-bleed`).
45. **No words are cut off by accident.** No text runs past the box that holds it; a row's value
    trails and gives up room before the words do. A cut the author chose, `Text lines` (a list
    row's name or preview, as every platform cuts them), is not a break. Enforced by: check
    (screen `clipped-text`).
46. **Content stops at a readable width.** On a wide pane a list or a form stops at a readable
    width and stays centred, as iPadOS does, so a row's trailing control stays near its words.
    Kushagra: "shouldnt there be a good max width". Enforced by: default (ShellContent), check
    (screen `readable-width`).
47. **No lone control owns a whole bar.** A band is not spent on one field: a lone search goes
    where it belongs, a sidebar item or the top of the list. Kushagra: "WHY IS SEARCH THE LONE
    THING IN HEADER, IT COULD BE AN ITEM IN SIDEBAR". Enforced by: check (screen
    `lone-field-band`).
48. **Titles are sized for their pane, and every level is distinct.** A dense pane of fields or
    rows takes its own title size, never a display title; adjacent levels differ by a real step.
    A + button in a band is the band's size, and an icon standing alone is labelled. Enforced by:
    check (screen `title-size`), review.
49. **A toolbar never crowds the title or the content.** A band keeps its room; the title sets
    the room above it. Enforced by: check (screen `band-crowding`).
50. **Rows of filters and tools stay on one line.** A row that would wrap scrolls sideways or
    sheds the rest into a menu. Enforced by: check (screen `wrapping-row`).
51. **The right pattern first: iOS first, then iPad.** Design every screen as iOS would, then
    scale it up to the desktop by using the extra space well, as iOS apps become iPadOS apps.
    Settings are grouped rows, results are list rows, and there are no loose paragraphs,
    buttons or switches between sections. Enforced by: check (screen `loose-switch`), review.
52. **Every page has a top toolbar, and its main action is in it.** A page in a Shell pane has a
    band holding the way back, the title and the main action, iOS's navigation bar; a form's
    main action is not at the foot of the content. Enforced by: check (screen `page-has-band`,
    `page-action-in-band`).
53. **A row's value sits at its trailing end.** Enforced by: default (Row's trailing slot),
    review.
54. **A pane's toggle sits outside the pane.** The button that shows and hides a sidebar or an
    inspector lives in the toolbar of the content beside it, as on iPad and the Mac, so it stays
    in reach when the pane is closed. Never put it inside the pane it toggles. Kushagra: "Why is
    sidebar trigger inside sidebar?" Enforced by: check (screen `pane-toggle-outside`), review.
55. **Only a strip scrolls sideways.** A page never runs wider than its pane; at a phone width
    every word fits the screen. A Carousel is the one thing that scrolls sideways. Run the screen
    check at a phone width as well as the desktop one. (2026-12-06: Weather ran 156px past an
    iPhone screen while every desktop check passed.) Enforced by: check (screen `no-sideways-page`), review.
56. **A band shows one or two icon actions; the rest go under More.** The pane toggle, Back and
    More don't count. Kushagra: never a row of six icon buttons. (2026-12-06: Mail's message band
    had nine.) Enforced by: check (screen `band-icon-count`), review.

57. **A row's fill is even on both sides.** Hover and selected fills reach the pane's outer line on both sides; the words stay on the inner line. A fill that hangs out on one side only looks broken. Enforced by: screen check `even-fill`.

58. **Selection is the fill alone.** A selected row keeps the same ink as the rows beside it. The fill says selected; coloured words read as a link or a warning. Enforced by: screen check `selection-ink`.

59. **Content starts one step under the band.** Under a sidebar's band the first content starts one token step below, and no further than the pane's side air. A big gap breaks the band from what it heads. Enforced by: screen check `band-gap`.

60. **A mark sits in its slot.** An unread dot, a badge or a count sits in a row's leading or trailing slot, never floating mid-row. Enforced by: screen check `mark-in-slot`.

61. **Rows share one start edge.** Rows in one list start on one edge, the selected row included. A row pushed in reads as indented, a child of the one above. Enforced by: screen check `row-edge`.

62. **Words on a photo stay readable.** Words straight on a photo are measured against the pixels behind them. Pick a photo or crop that keeps that spot dark (or light) enough, or put the words on a plate. Enforced by: screen check `photo-contrast`.

63. **Words can be seen against their ground.** Words are measured against the solid ground they sit on, up to the page. A dark app paints a dark page; a ground that ignores the appearance leaves words invisible. Enforced by: screen check `text-contrast`.

64. **A sidebar has one outer line.** Every box in a sidebar (the search field, text boxes, segmented controls, cards, composers, attachments, code wells, notices and every row's fill, whatever sits at the row's start) starts and ends on the outer line; the words inside sit on the inner line. Controls that share a row answer for its outer ends only. Enforced by: default (Shell), check (screen `sidebar-line`).

65. **A panel's main action shows what it did.** Search, Apply or Save in a popover or a sheet changes the page behind it when it closes the panel: the button that opened the panel shows the choice, or the results appear. A panel that closes on a page that looks the same reads as a button that did nothing. (2026-12-06: Airbnb's Search closed the guests panel and the button still said "Start your search".) Enforced by: screen check `silent-commit`.

66. **A note says one fact once.** A footnote or a description never glues a live count to the limits: "3 guests. Up to 16 guests, 5 infants and 5 pets." names guests twice. The total goes where the choice is shown, the limit shows as the disabled plus. (2026-12-06: Airbnb's guest note, which wrapped to a lone "pets.") Enforced by: screen check `counted-twice`.

67. **A panel shows its calendar.** Inside a popover or a sheet, dates are picked on a calendar shown in the panel, one calendar for a range. A closed date field there opens a second popover on top of the first and costs extra presses for every date. (2026-12-06: Airbnb's When screen was two date dropdowns; the real app shows one calendar inline.) Enforced by: screen check `calendar-in-panel`.

68. **Closing a panel puts focus back on its opener.** Escape or the panel's main action returns focus to the control that opened it, never the page body. Open every popover, dialog and sheet from its trigger (`DialogTrigger`, `PopoverTrigger`, or a trigger that renders your Button), not from a plain Button's `onClick`. (2026-12-06: Airbnb's phone sheet was opened by a plain Button, so Escape and Search dropped focus to the top of the page.) Enforced by: screen check `focus-return`.

69. **A word stays whole.** No word breaks across lines ("Flig/ht"). A box too narrow for its words is a desktop layout squeezed onto a phone: on a phone, change the layout as the real app does (a day or a list for a week, one column for two) instead of shrinking the desktop one. (2026-12-06: Google Calendar's week at iPhone width was seven 34px columns, titles broken a syllable a line.) Enforced by: screen check `broken-word`.

70. **A view paged by time steps from its band.** A band with Today also holds Previous and Next beside it, at every width, so the next week or day is one press. Arrows in the sidebar's mini month page the mini month, not the view; a gesture alone is not a path. (2026-12-06: Google Calendar had Today and no way to step a week; on a phone the only arrows were a press away behind "Month".) Enforced by: screen check `time-step`.

71. **Nothing is cut off at an edge.** A band, a button or a column ends inside its pane and the window, at every width, iPad's 820 included. A band too wide for its pane sheds actions into More; a grid too wide changes shape. A clip that halves a button or hides More is a desktop layout that never met a narrow window. (2026-12-06: Google Calendar at 820 cut "+" and Search in half and hid More and Sunday past the pane's edge.) Enforced by: screen check `cut-off`.

72. **A cut label still names its thing.** A title cut to fit (one line, or a set number of lines) keeps enough of itself to read: a line holds an ordinary word and the cut shows a couple of words, never "Out of ..." or "Summariz...". Too little room means the box changes shape at that width (fewer columns, a list, a day for a week), not that the words get cut shorter. (2026-12-06: Google Calendar at iPad width cut every event in its 40px columns to five letters.) Enforced by: screen check `stub-label`.

73. **Words in a band sit on its ground.** A floating band's words (its title, a month, a row of days and dates) sit on the band's ground: the scroller's fade under the band, or glass. Content scrolls behind a band, never through its words. A row that heads the content goes where that ground reaches, or scrolls with the content. (2026-12-06: Google Calendar's "January" and its day row floated over the hour grid, hour lines and "02", "03", "04" running through the title and the dates.) Enforced by: screen check `band-ground`.

74. **A mark never moves the words beside it.** In a row of cells (a month, a table), every cell's words sit on one line. A dot for "has events" goes in a slot every cell reserves, or small beside the words, never stacked so the dotted numbers ride higher than their neighbours. A wordless mark never wears the fill of a badge with words (the today date): one colour, one meaning. (2026-12-06: Google Calendar's mini month hung a 14px accent disc under busy dates, lifting them 8px and matching the today badge.) Enforced by: screen check `mark-rhythm`.

75. **The marked one stays in line.** In a row of dates, days or numbers, the one marked as current (today's badge) keeps its neighbours' type size and sits on their baseline. The fill is the mark; the words don't shrink or ride higher. A Badge that sets its own smaller type turns the item meant to be read first into the weakest in the row. (2026-12-06: Google Calendar's today "20" was a 9.6px badge among 14px dates, in the week header and the mini month, smaller and higher than 21-26.) Enforced by: screen check `marked-baseline`.

76. **The colour is the check.** In a row that turns something on or off (a calendar, a label, a layer), its colour and its check are one mark: the swatch is the check, filled in its colour with a tick when on, an outline in its colour when off. A dot beside a plain black checkbox reads as two things, and the check says nothing about which one it is. (2026-12-06: Google Calendar's Calendars list put a blue, green or purple dot beside a black checkbox at each row's end.) Enforced by: screen check `colour-check`.

77. **A line runs under the words.** A drawn line (the now-line, a drop line, a guide, a seam) that meets words passes under them, below the block's fill, or stops at the block's edge. Drawn on top, it strikes the words through and they read as done or deleted. (2026-12-06: Google Calendar's black now-line at 10:40 ran through "Finalize presentation".) Enforced by: screen check `line-over-words`.

78. **Words never shrink to nothing.** A box with words keeps room for them at every width. When a neighbour takes the room (Reserve beside the total, an action beside a title), the words drop a word or wrap, or the layout changes; the box never squeezes them to a blank blob. (2026-12-06: Airbnb's iPhone bar squeezed the total and "Dec 18 – 21, 2 guests" to 0px wide, so Reserve sat beside an empty button.) Enforced by: screen check `squeezed-words`.

79. **The price is shown before you pay.** A screen with a button that spends money (Reserve, Pay, Buy, Checkout) shows the amount it will spend, whole, in words that fit. A total shows how it is made: the nights × the price and each fee sit on screen, or the total itself is a visible press that opens them. (2026-12-06: Airbnb's iPhone bar put Reserve beside a 42px button whose total was clipped to nothing; it was the only way to the breakdown, so no fee and no nights × price showed anywhere.) Enforced by: screen check `total-shown`.

80. **Words on glass over a photo stay readable.** Glass lets the photo through, so its words are measured against what the glass shows: the photo under it, blurred and tinted. Glass follows the appearance, not the photo, so a light-mode pill over a dark spot carries dark words on dark. Use a solid plate there, or a spot of the photo that suits the words. (2026-12-06: Airbnb's iPhone photo count, "1 / 14", was dark words on a clear pill over dark grass.) Enforced by: screen check `glass-contrast`.

81. **A field shows its value from its edge.** Every box under a field label starts its words at the box's own padding, as a select, a date field and a text field do. A stretched Button in a Field centres its words, so one field in a stack reads as an action while its neighbours read as values. Use a field-shaped trigger. (2026-12-06: Airbnb's reserve panel at iPad width centred "2 guests" under two date fields that started at their edge.) Enforced by: screen check `field-value-edge`.

82. **The amount outweighs the name.** On a screen that spends money, the total is the figure. The title is a name: no more than twice the total's size once it wraps. A display title over a 24px total takes the eye first and pushes the facts below the fold; size it as a section or card title. (2026-12-06: Airbnb's listing name was a 64px title on two to four lines, three 44px lines on a phone, over a 24px total.) Enforced by: screen check `title-outweighs-figure`.

83. **An amount is ink, not a link.** A price or a total is a figure, written in the page's ink; size and weight make it lead. Accent or a colour tone on an amount reads as a link and spends a tone on decoration (rule 10). When the total opens its breakdown, keep the ink and mark the press another way: an underline in ink, a chevron, a quiet button. An amount takes a tone only when the tone means something: a refund in success, an overdue sum in destructive. (2026-12-06: Airbnb's reserve card drew "€1,389 total" as an accent Link, magenta and underlined like a link.) Enforced by: screen check `amount-ink`.

84. **The side by side shows this screen.** The eye judge sets the build beside the real app's shot, one per device. That shot is this screen: one the Step 1 record says shows it, at the best level of the ladder reachable. A shot the record calls another screen (the home page, a search, a different tab) makes the side by side judge nothing, however well the build measures. Pass the shots that show this screen to the side by side, or record why none can be had. (2026-12-06: Airbnb's listing page was judged beside the App Store's home and search shots, ipad-01 and iphone-01, which its own record called "not this screen", while live-desktop-01 and listing-iphone-2023 sat unused in the folder.) Enforced by: screen check `reference-shots`.

85. **A pinned column starts on its neighbour's line.** A panel pinned beside content that scrolls (a reserve card beside the photos) starts on a top line of that content, the first box's top or another edge in it, and stays in view as the page scrolls. Its sticky top is that same line, so the pin never pushes it lower at rest; its track runs the row's full height, so the pin holds. (2026-12-06: Airbnb's reserve panel, at iPad and desktop width, sat at 136px beside photos at 112px, pushed down by its sticky offset, its top on no line of the page beside it.) Enforced by: screen check `pinned-column`.

86. **Words on glass are read where the photo is worst.** Glass that barely blurs shows the photo's detail behind its words, so the words are measured pixel by pixel against what shows through, not against the pill's average, and a small tile counts as much as a hero. A dark rail behind dark words or a pale floor behind light ones breaks them. Over a busy photo, put the words on a solid plate or move the control off the photo. (2026-12-06: Airbnb's "Show all photos" was a glass pill across most of the 183px corner tile, dark words with a black stair rail behind "photos"; in dark, light words over a pale floor.) Enforced by: screen check `glass-detail`.

87. **A total opens on how it is made.** Pressing a total opens a panel that leads with its breakdown: the nights × the price, each fee and the total sit first, in the panel's first view, before any calendar, stepper or field that changes them. Changing the trip is a second job; it goes below the breakdown or behind its own press. (2026-12-06: Airbnb's iPhone total opened Your trip, a calendar and guest steppers with Price details below the fold; the real app opens on the breakdown.) Enforced by: screen check `breakdown-first`.

88. **A field's words fit on touch too.** A Theme left on `auto` follows the device's pointer, so a screen that fits with a mouse ships to an iPad, where fields grow. Every field's value shows whole in the touch layout as well. Two fields side by side that only fit with a mouse change shape on touch: stack them, or write a shorter value (Dec 18, not Dec 18, 2026). (2026-12-06: Airbnb's reserve panel on an iPad read "Dec 18, ..." and "Dec 21, ..." in its two date fields, whole on desktop.) Enforced by: screen check `touch-fit`.

89. **No line ends on one lone word.** Words that wrap keep at least two words on their last line. A note, a label or a title that wraps to one word ("December" over a lone "13") reads as a stray fragment and splits a phrase that belongs together. It holds on touch too, where controls grow and the words beside them get less room. A paragraph of two sentences or more is prose, where a short last line is ordinary. Write a shorter phrase, put a no-break space before the last word, or give the line room. (2026-12-06: Airbnb's reserve card at iPad width wrapped "Free cancellation before December 13" to a lone "13".) Enforced by: screen check `lone-word`.

90. **A band stands on its content's edges.** A pane's header and footer bands start and end where the content under them does: Back on the content's left edge, the last button on its right. Content in a narrower Column puts the band in that Column too, except text set to a reading width (48rem or less, like a docs page): there the band stays on the pane's inner line (rule 3). (2026-12-08, Kushagra: "The pane's edge".) A bar whose controls grow on touch still ends on the content's edge: its words shrink or drop, the bar never runs past. (2026-12-06: Airbnb's Back and Share sat 176px outside the content column on desktop, and Reserve in the iPhone bar ended 14px past the content's right edge.) Enforced by: screen check `band-content-edge`.

91. **Words on a bar never sit on words.** A bar floats over content that scrolls under it. Where its words cross the page's words, its ground hides them: solid, or glass that blurs. A clear pill lets both read at once and neither reads. (2026-12-06: Airbnb's iPhone bar set "€1,389 total" on a 13% pill with no blur, over "What this place offers" and "Wifi".) Enforced by: screen check `bar-show-through`.

92. **A pinned bar is one bar.** A bar that carries a figure or a summary and its action paints one ground under both, edge to edge on the content. Two floating pieces with the page between them read as two loose things. (2026-12-06: Airbnb's iPhone bar was the total on one pill and Reserve on another.) Enforced by: screen check `pinned-bar`.

93. **A bar holds two lines.** A bar's words beside its action take two lines at most: the figure, and one line of facts under it ("Dec 18 – 21, 2 guests"). More makes the bar tall and runs it into the page. (2026-12-06: Airbnb's iPhone bar wrote the total, the dates and the guests on three lines.) Enforced by: screen check `bar-lines`.

94. **Words wrap only when they must.** A label, a name or a subtitle wraps only when the room around it runs out. Set on one line, it must not fit the box it sits in. A cap on its width, or a box narrower than its room, breaks short words for nothing and pushes everything below them down. Prose of two sentences or more keeps its measure. (2026-12-06: Airbnb's "Entire home in Yucca Valley, California" wrapped at 435px with 200px more beside it, and "Hosted by Homestead Modern" broke in two inside a row with room to spare.) Enforced by: screen check `needless-wrap`.

95. **A column has one right edge.** Boxes stacked in one column end on one right edge: photos, cards, fields and rows spread across the column. Ragged words and buttons end where their words do; boxes don't. Let both fill the column, or put both in the same narrower one. (2026-12-06: Airbnb's facts row and host card ended at 743px under photos that ended at 825px.) Enforced by: screen check `column-edge`.

96. **Facts side by side are even columns.** Facts laid across a row, label over value, start at equal distances: a grid of equal columns. Spread by their own widths, the row reads as stretched. A row packed at its start is a list and is left alone. (2026-12-06: Airbnb's Guests, Bedrooms, Beds and Baths started 219, 241 and 207px apart.) Enforced by: screen check `even-columns`.

97. **A heading brings its content into view.** A heading seen in the first view shows at least the first line of what it heads above the scroll edge's fade and any bar. Alone at the fold it reads as a stray, and faded it reads as a rendering bug. (2026-12-06: Airbnb's "What this place offers" sat at the foot of the first view, faded on desktop and over the bar on the iPhone, with none of its list in sight.) Enforced by: screen check `stranded-label`.

98. **A card holds together.** Inside a card, no gap between its pieces is wider than the card's own inset; otherwise what follows belongs to the card's edge more than to what is above it. A card is as tall as its content, unless it matches a neighbour's height in a row. (2026-12-06: Airbnb's reserve panel left 48 to 100px between "Free cancellation" and Reserve, inside a 25px inset.) Enforced by: screen check `card-gap`.
