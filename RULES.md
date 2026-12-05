# Composition rules

Read this before you build or change any screen, example, figure or preview made of Kookie
components. These are the rules Kushagra has settled. A screen that breaks one is not done,
however good its parts are.

Each rule says what to do, how to test it, and what enforces it today:

- **default**: the component does it for you. Don't rebuild it by hand.
- **check**: a check reports it. `screen` is the screen check, which reads any rendered page
  (`node scripts/review-ui/run.mjs <url>`). `builder` is the builder reviewer
  (`apps/docs/app/builder/review.ts`), which reads builder documents only.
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
   `panel-close`).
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
   `hand-built-band`, `band-wrapper`).
3. **A band sits on the pane's outer line.** A pane has two lines (2026-11-29): the outer one,
   its padding, where the band's buttons, a title in the band and every box sit, and an inner
   one, where words sit. The toolbar's edge buttons stand on the outer line, so they line up
   with the boxes below them. Applies to every band: dialogs, sheets, popovers, cards (a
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
    check (`checkUsage`, ESLint plugin).

## Alignment

15. **One axis.** Everything aligns to the container's edge unless it has a reason. Values in
    label/value rows align on the baseline. In a list, sidebar or group, the group's label (or
    the band's title above it), every row's text or icon, and the separators start on one left
    edge. A selection or hover fill hangs outside that edge; it never pushes the text in. In a
    pane that edge is the inner line, and boxes and bands sit on the outer one (rule 3).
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
    `instructions-in-placeholder`, `generic-error`).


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
    reader says what it does. Enforced by: check (screen `accessible-name`).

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
    the pane's outer line; it never floats in the middle. (A divider inside a list starts on the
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
    side go in a `FieldRow`. Every box sticks out the same way and stacked boxes share one width.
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
    asks for the named screen).
43. **Narrow windows behave like phones.** The sidebar becomes a tab bar; controls keep full
    touch height. Enforced by: default, review.
