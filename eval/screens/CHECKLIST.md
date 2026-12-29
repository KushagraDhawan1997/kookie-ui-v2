# The screen checklist

One list the reviewer judges every screen against. Each line says how it is checked:
**look** (screenshot), **measure** (playwright numbers), **press** (use the control and compare).
Sources: RULES.md (his locked rules, numbered here as R#), SETTLED.md, and his 2026-12-05 feedback (K#).
A visible break in this screen's own composition fails it. A flaw every screen inherits from a library default is flagged as a library gap. Glass (see-through, blur, blend) is out of scope here: the glass thread judges it.

## Every step is on the page (Kushagra, 2026-12-06)
- An example can't pass while any step's output is missing from its research page on :1403: person and job, references, research, IA, wires (iPhone then iPad), build, checks, blind review. Checked by `node eval/screens/steps-check.mjs`.
- The blind eye judge runs on each screen as it passes, not only at the end.

## First check: the pages load (his call 2026-12-06, after "This page couldn't load")
- [ ] The index, the rules page, and every example and its research page load without error (`eval/screens/load-check.sh`, run by `rebuild.sh` after every swap).
- [ ] :1403 never serves a broken build: build into the folder the server is not using, swap only on success, swap back if the load check fails.

## Judging order (his standing call 2026-12-06)
- [ ] Right Kookie pattern first. Then research (Apple HIG, NN/g, best real apps, WCAG). His taste on top.
- [ ] Taste only picks between screens that already pass the first two. It never overrules them.

## Loop design gates (his "go", 2026-12-06; LOOP-DESIGN.md)
- [ ] An agent can do the main job in about the real app's number of steps.
- [ ] Every flaw is fixed at the deepest point (component, types, linter, dev warning, law, judge) and has a try-to-break snippet that fails.
- [ ] Shots come from the frozen setup: pinned browser, fixed sizes, fonts and images loaded, no animation or scrollbars, frozen clock, fixed data.
- [ ] Stress screens pass: long text, empty, largest text, narrow, dark.
- [ ] Wins or ties the real-app reference, blind, order swapped, majority of 3.

## The design process (hard gates, in order; his call 2026-12-06, wires-first since 2026-11-11)
Each step is saved in `refs/<id>/` and shown on the example's research page (linked from its index row). No step starts before the one before it is done.
- Step 0, person and job: who uses this screen, what they come to do, and the one main task it must make easy. Every later step is judged against it. Gates: a real person in a real moment; ONE main task, saying what reads first; the other tasks ranked; what must read with no tapping. **read** RESEARCH.md
- Step 1, references: the real app on iPhone and iPad, saved. Gates: this exact screen on both; the source named; the states the screen has (at rest, scrolled detail, night or dark) or the gap recorded. **look**
- Step 2, research: the pattern, how iOS does it, how it grows to iPad, which rules apply. Gates: the pattern makes step 0's main task read first and at a glance; every difference from the real app has a reason; library gaps named. **read**
- Step 3, IA: the screens, what lives where, the main action, what to cut. Gates: every element serves step 0's job; nothing said twice; the iPhone flow and the iPad layout both stated; the cut list named. **read**
- Step 4, wires: iPhone, then iPad, gray boxes plus the real words, marking what is stock Kookie and what is custom. Gates: every IA element drawn on both; the rules already hold in the wire (one edge, bleed, readable width); stock vs custom vs built-at-source named. **look** wire images
- Step 5, build from the wires. **look** build vs wires
- Step 6, loop check against every gate here and every check script, iterating until clean. **measure**
- Step 7, two blind reviewers, once all 25 are clean. **look**
- Every phase runs in the loop: produce, judge against that phase's gates, record the failure in `refs/<id>/LOOP.md`, fix, judge again until it passes. Only passed output is shown. Each failure adds a line to "Learned" below so it can't recur.

## Learned (each line is a failure the loop caught, now a gate)
- Step 2: read his calls for this kind of app (sections 11 and 12) before deciding what to keep from the reference. His call beats the reference; a clash with research goes to him in one line. (Messages, 2026-12-06: pins and previews kept against his one-line call.)
- Step 5: judge the frozen iPad and iPhone shots beside the reference (compare.mjs), not only the 1280 check. (Mail, Messages, Weather: every miss tonight showed only at iPad or phone size.)
- Step 0: the main task is one thing and says what reads first (Weather, 2026-12-06).
- Step 1: if official shots lack a state the screen has, search Apple's own pages, then record the gap; never fill it from memory (Weather, 2026-12-06).
- Step 1 is a reference LADDER (his call 2026-12-06, "IT NEEDS TO BE ABLE TO FIND SECOND OR THIRD BEST REFERENCES"): 1 the exact screen (public, or captured live read-only in his signed-in Chrome), 2 the same screen on another device or an older version, 3 the same pattern in a best-in-class app (Apple first, then Linear, Figma, Notion, Stripe-quality consumer apps), 4 Apple HIG or NN/g guidance. Take the best level reachable, record the level and why; the judge checks the ladder was followed. No judge ever hands a decision to him.
- Step 5: read every note and description aloud: one fact, said once, never a live total glued to the limits, and no line that wraps to one lone word. The total goes where the choice is shown; a disabled control shows the limit. (Airbnb guests, 2026-12-06: "3 guests. Up to 16 guests, 5 infants and 5 pets." wrapped to a lone "pets.")
- Step 5: in every row that shows a colour and turns something on or off, the colour and the check are one mark: the swatch is the check (filled with a tick when on, an outline in its colour when off), never a dot beside a plain black checkbox. Look at the row's end, on and off (Google Calendar's Calendars list, 2026-12-06).
- Step 5: on the phone, walk the main job's moves (next week, another date, change view, search) and count presses against the real app. Each move the real app keeps in its top bar stays a visible button there, never only under More or behind a Back named after something else (Google Calendar, 2026-12-06).
- Step 5: look at the first frame of every scroller, desktop and phone: it opens where the job is (a day grid at the working day or now, never on empty night hours with the day below the fold), and a marker (a now-line, a selection, a guide) is quieter than the content it marks, never the loudest thing on the screen (Google Calendar, 2026-12-06: opened at 01, black now-line louder than today's events).
- Step 7: before judging the side by side, read which real shot sits beside the build and find it in the Step 1 record. It must be one the record says shows this screen; a home page, a search or another tab beside the build judges nothing, and the review fails Step 1 (Airbnb listing, 2026-12-06: ipad-01 and iphone-01, the home and search shots, stood beside a listing page). `reference-shots` catches the record saying so; the judge catches a shot the record misnames.
- Step 5: press every figure that stands for others (a total, a count, a score) on every device and read what opens: it leads with what the figure is made of, in the first view, before any control that changes it. On wider screens the press reads as one at a glance. Then read the step 0 rank 1 job against each device: the move it needs is never deeper than the real app keeps it (Airbnb listing, 2026-12-06: the iPhone total opened on a calendar and guest steppers, Price details below the fold; `breakdown-first` catches the order, the judge catches the rest).
- Step 5: on every device, read the money screen without pressing: the nights × the price, each fee and the per-night price show on screen or one press away, and the press is named, not a bare underline on the total. Then press it and confirm the breakdown adds up to the total (Airbnb listing, 2026-12-06: the iPhone breakdown was hidden behind an underlined total and never confirmed; iPad and desktop showed the total and a night with no nights × price or fees).
- Step 7: each REAL shot in the side by side is this screen on the same device class at the same scale. Another listing from years ago, or a desktop web page shrunk to an iPad's size, is a lower rung of the ladder: say so in the verdict and never call the build better than the real app on it (Airbnb listing, 2026-12-06: the iPhone REAL was another listing from 2023 and the iPad REAL the desktop page at thumbnail scale).
- Step 5: the judge walks the phone itself before passing: press the total, the dates, the guests, Reserve, Back, Share and Save at 390 wide, and confirm each opens what it says and each panel can be left. A review that skipped the walk fails (Airbnb listing, 2026-12-06: no phone press walk, so reachability and the bar's breakdown went unchecked).

## 0. Real references first (hard gate; his rule since 2026-11-11, restated 2026-12-06)
- No screen is built, fixed or passed without real screenshots of the real app saved beside it in `refs/<example-id>/` (iPhone and iPad first, from the App Store listing via `refs/fetch.sh`, or Apple's own pages). Build from them, and judge the render side by side with them. A screen with no saved references FAILS, whatever else it gets right. **look**

## 0b. First look
- What would a strict design lead hate on sight? List it before reading anything else. **look**

## 1. Kind and job
- iOS first (his call 2026-12-06): decide how iOS would build this screen (grouped lists, navigation stack, sheets, toolbar actions), then scale it to desktop the way iOS apps become iPadOS apps: sidebar plus detail, split view, wider grouped lists, extra space used for more context, never stretched or emptied. **look**
- FIRST: the right Kookie pattern for the job (his call 2026-12-06, "why is this not using a row list pattern... we have all the foundations"): settings and short forms are grouped rows (GroupedList, RowGroup, Row) with the value or control trailing; page actions in the top toolbar; titles via Page or ToolbarTitle; overlays via Dialog/Popover/Sheet. Never a hand-built loose stack where a pattern exists. **look, read source**
- Right kind for the job: page, card, dialog, sheet, popover. **look**
- No device frame, no forced pointer, laid out for the desktop window. **look**
- Copies a real app's structure only where it is good; no copied quirks (side-placed pictures, floating "?"). Prefer Linear, Stripe, Vercel, Apple, Notion, Figma; never Dribbble. (K1) **look**

## 2. Titles and bands
- Every titled panel has Close; a card has none. (R1) **look**
- The band is a real Toolbar holding only buttons; title and facts sit under it as one heading. (R2) **look**
- One title per view: no band title plus a second big title saying the same thing or repeating the current nav item. (K2) **look, measure** text of band title, largest heading, current nav item
- Help, settings and secondary page actions sit in the page band, never loose at the bottom. (K4) **look**

## 3. Lines and alignment
- ONE edge (his call 2026-12-06, replaces the two lines): text, labels, boxes, toolbars and buttons all align to the pane's INNER safe area. Nothing sticks out past it. **measure** left/right edges of every word and box in the pane
- Every control in a form shares the same edges (segmented, select, text field, checkbox). (R40, K8) **measure** left/right edges of every control in the form
- Nothing floats: every icon, arrow, badge belongs to a row or control. (R16) **look**
- A pane's seams run wall to wall. (R35) **measure**
- One line per edge: never two separators stacked or running parallel close together (tab strip line plus header border, divider plus card edge). **measure** horizontal rules within 24px of each other

## 3b. Spacing and gestalt (his call 2026-12-05: "good spacing is key to good design, gestalt principles must be checked. More spacing, more breathing room.")
Walk every rule of .claude/skills/composition/SKILL.md on every screen. Measured:
- Proximity: inside a group the gap is at least two steps smaller than between groups; between sections larger again (label to field 3, group to group 5, section to section 6, header to body 6, title to description 2). **measure** every gap, list them per level; a flat rhythm (same gap everywhere) fails
- Breathing room: sections are never stacked tight; a heading has clearly more space above than below; a progress bar, table or tab strip under a block gets a section gap, not a row gap. **measure**
- Similarity: same role, same treatment (size, weight, ink) everywhere on the screen. **measure**
- Common region: a container or a line groups, never both; no line where distance already groups. **look**
- Alignment: one left edge per column; values aligned on the baseline. **measure**
- Figure and ground: one clear focus per pane; nothing competes with the main content. **look**
- A tab strip's panel content starts a clear gap below the strip; nothing touches the strip's line. **measure** strip bottom to first content top
- Rhythm: repeated items (rows, cards, list items) have identical internal spacing. **measure**

## 4. Size and proportion
- Rank text by at least two steps; same job, same size. (R17, R19) **measure** font sizes per role
- Glyphs at the end of a row are no bigger and no darker than the row's text. (K3) **measure** glyph box vs text size, ink
- Widths scale with size: a larger Theme size widens sidebars, inspectors, dialogs in proportion; nothing crowds or wraps. (K5) **look, measure** wrapped labels, cut words
- Nothing is cut off. (R31 and cases) **measure** scrollWidth vs clientWidth on every text box
- Icons are crisp vectors from one set, one stroke weight and one optical size per group; no raster or blurry icons, no mixed weights side by side. **measure** svg vs img, stroke-width and rendered size per sibling group

## 5. Stability
- Nothing shifts: lists, panels and bands keep their size whatever opens in them. (R36) **press, measure**
- Overlays keep one width and one position across their own state changes (segmented, tabs, steps). (K9) **press** each switch, **measure** the overlay box before and after
- Flows sit at a fixed top space, never centred vertically. **press** steps and errors, **measure** title y

## 6. Controls
- One loud control per pane; one main action in words, one other at most. (R8, R30) **look**
- The smallest control that fits: 2–5 short options in a form is a SegmentedControl, more is a Select. (R25)
- A value repeated on every row of a table or list is a Select or menu button showing only its value, never a SegmentedControl per row. (K7) **look**
- A page form's main action sits in the page's top toolbar (his call 2026-12-06, "why is submit not in top toolbar"; replaces "ends in the flow"), never at the foot of the form and never a sticky bottom toolbar. One save per page. Long free text is a TextArea. Related options are one named group. (K8) **look**
- Toolbar buttons are glass; everything in glass reads the glass. (R4, R5, R34) **look**
- Every control has a name. (R29) **measure** accessible names
- Every control that acts on this screen does something. **press** every one

## 7. Words and data
- Say less; no eyebrows; no dot between facts; real words. (R21, R22, R24, R27) **look**
- Data reads as real: no rotations, totals equal their parts, inputs change results. **press, measure**

## 8. Code
- The component that owns each job; tokens only; no hand offsets. (R14) **read source**

## 9. From sources (round 2)
Full rules, checks, sources and evidence: CHECKLIST-research.md (numbers match). Rules that clash with RULES/SETTLED are listed there and left out here.

Titles and bands
- R2-1 Band title is a short phrase, under ~15 characters, never the app name. **measure** [Apple HIG]
- R2-2 Back and Close are symbols, never the words. **look** [Apple HIG]
- R2-3 A band holds at most three groups. **measure** [Apple HIG]
- R2-4 A text button and an icon button side by side are a group gap apart. **measure** [Apple HIG]
- R2-5 Band order: Back/sidebar then title leading; tools middle; main action, inspectors, search, More trailing. **look** [Apple HIG]
- R2-6 A band fits its width: no hand-made overflow, nothing wraps or clips. **measure** [Apple HIG]
- R2-7 Sidebar and tab ink is quieter than the content's text. **measure** [Linear]
- R2-8 Page actions sit in the same place on every screen. **press, measure** [Linear] [NN/g]
- R2-9 A sidebar shows at most two levels. **measure** [Apple HIG]
- R2-10 A settings window's title names the current pane; the active pane always shows. **press** [Apple HIG]

Alignment and lines
- R2-11 Indent only what is subordinate to the row above. **look** [Apple HIG]
- R2-12 A dependent checkbox sits one indent step under its parent's checkbox. **measure** [Apple HIG]
- R2-13 Choices one per line; across, equal gaps sized to the longest label. **measure** [NN/g] [Apple HIG]
- R2-14 Icons optically centred; every element on an edge, baseline or optical centre. **look, measure** [Apple HIG] [Vercel]
- R2-15 Nested corners are concentric: inner = outer − padding. **measure** [Apple HIG] [Vercel]

Size and proportion
- R2-16 No text under 11px; body 13px or more. **measure** [Apple HIG]
- R2-17 No light or thin weights; UI text 400 or more. **measure** [Apple HIG]
- R2-18 An icon beside text is no taller than the text's line. **measure** [Apple HIG] [Vercel]
- R2-19 An icon takes the ink of its text unless it carries a status. **measure** [Stripe] [Apple HIG]
- R2-20 Buttons offered as a set are one height; preference shows by style, not size. **measure** [Apple HIG]
- R2-21 Segments of a segmented control are equal width. **measure** [Apple HIG]
- R2-22 A popover or sheet is only as big as its content. **measure** [Apple HIG]

Icons
- R2-23 Standard actions use the standard glyph. **look** [Apple HIG] [NN/g]
- R2-24 No outline circle or border around band icons. **look** [Apple HIG]
- R2-25 In a menu group, every item has an icon or none does. **measure** [Apple HIG]
- R2-26 Icons only where they speed recognition, not on every row by default. **look** [Apple HIG] [Linear]
- R2-27 Every icon-only button shows its name in a tooltip. **press** [Apple HIG] [NN/g]

Stability
- R2-28 Unavailable options stay in place, dimmed, never removed. **press, measure** [NN/g] [Apple HIG]
- R2-29 One choice never changes another menu's options. **press** [NN/g]
- R2-30 Nothing the task needs is hover-only; panels never appear or vanish on their own. **look** [Figma] [NN/g]
- R2-31 Buttons keep position and order on every screen of a flow, secondary ones too. **press, measure** [NN/g]
- R2-32 Loading placeholders and images reserve the final size. **measure** [Vercel]
- R2-33 A settings window reopens on the last pane. **press** [Apple HIG]

Controls
- R2-34 No Switch in a form that ends in Save or Submit; use a checkbox. **measure** [NN/g]
- R2-35 Switch and checkbox labels name what is on, positively; no questions, no negations. **look** [NN/g]
- R2-36 A radio group always has one option selected. **measure** [NN/g]
- R2-37 Pressing a checkbox or radio label toggles it. **press** [NN/g] [Vercel]
- R2-38 The default button is never an unchosen destructive action; Enter never deletes by accident. **press** [Apple HIG] [NN/g]
- R2-39 No OK, Yes, No, Submit or Continue; the label names the result. **measure** [Apple HIG] [NN/g] [Vercel]
- R2-40 A button or item that opens another view before acting ends with "…". **measure** [Apple HIG] [Vercel]
- R2-41 A Select holds exclusive values only; actions go in a menu button. **look** [Apple HIG]
- R2-42 A Select starts on the most likely value when one exists. **look** [Apple HIG] [NN/g]
- R2-43 No Select where typing is faster (quantities, known dates, codes). **look** [NN/g]
- R2-44 A Select long enough to scroll gets search or type-ahead. **press** [NN/g]
- R2-45 No switch, checkbox or radio in a band. **look** [Apple HIG]
- R2-46 At most one help button and one disclosure button per view. **measure** [Apple HIG]
- R2-47 A disclosure control says what it reveals. **look** [Apple HIG]

Forms
- R2-48 An error sits under its field, in words, colour and icon; not only in a summary or tooltip. **press** [NN/g] [Vercel]
- R2-49 No error before the field is finished: check on leaving, not on focus or keystroke. **press** [NN/g]
- R2-50 A wrong entry stays in the field. **press** [NN/g]
- R2-51 Submit stays pressable; pressing it with errors focuses the first one. **press** [Vercel]
- R2-52 Format rules show before typing, not only in the error. **look** [NN/g]
- R2-53 Optional fields say so; no single "all required" note at the top. **look** [NN/g]
- R2-54 No Reset or Clear button on a form. **look** [NN/g]
- R2-55 Tab order follows reading order. **press** [Apple HIG]
- R2-56 Each field has the right input type. **measure** [Apple HIG] [Vercel]

Overlays
- R2-57 A popover points at its trigger and doesn't cover it. **measure** [Apple HIG]
- R2-58 One popover or sheet at a time; none opens from another. **press** [Apple HIG]
- R2-59 No warning in a popover. **look** [Apple HIG]
- R2-60 A press outside a popover keeps what was typed. **press** [Apple HIG]
- R2-61 No alert for common undoable actions; alerts only for rare irreversible ones. **press** [Apple HIG] [NN/g]
- R2-62 An alert title says what happened in two lines or fewer, never "Error"; no text explaining the buttons. **measure** [Apple HIG] [NN/g]
- R2-63 Editing one table record opens beside the table, not in a modal over it. **look** [NN/g] [Stripe]
- R2-64 Escape closes an overlay and focus returns to its trigger. **press** [Apple HIG] [Vercel]

Tables and lists
- R2-65 The first column is a readable name, not an ID. **look** [NN/g]
- R2-66 Columns run by importance; related ones adjacent. **look** [NN/g]
- R2-67 Column headings are nouns, no ending punctuation. **measure** [Apple HIG]
- R2-68 A sortable column sorts, reverses on second press, shows direction. **press** [Apple HIG]
- R2-69 A scrolling table keeps its header row in view. **press, measure** [NN/g]
- R2-70 Active filters show. **look** [NN/g]
- R2-71 A navigating list keeps the chosen row lit; an option list checks the chosen one. **press** [Apple HIG]
- R2-72 At most two inline row actions; more go in a row menu. **measure** [NN/g]
- R2-73 Compared numbers use tabular figures. **measure** [Vercel]

Words and data
- R2-74 Menu items drop articles; a toggled item changes its label or shows a check. **look** [Apple HIG]
- R2-75 No "invalid", "illegal" or "an error occurred". **measure** [NN/g]
- R2-76 One-character "…"; non-breaking space between number and unit; one decimal count per view. **measure** [Vercel]
- R2-77 Empty, sparse, dense, error and very long content each hold the layout. **press** [Vercel] [Apple HIG]
- R2-78 Errors, IDs and addresses are selectable. **press** [Apple HIG]

Accessibility
- R2-79 Targets at least 24×24px or spaced to match, at size 2 and up. **measure** [WCAG]
- R2-80 At 320px wide, no two-way scrolling except tables and toolbars; nothing lost at 200%. **measure** [WCAG]
- R2-81 Forced WCAG text spacing clips nothing. **measure** [WCAG]
- R2-82 Every focusable control shows the ring; no sticky band hides the focused one. **press, measure** [WCAG] [Vercel]
- R2-83 Text contrast 4.5:1, large 3:1, muted ink included, light and dark. **measure** [WCAG]
- R2-84 On/off and selected states differ at 3:1 and not by colour alone. **measure** [WCAG] [Apple HIG]
- R2-85 Same function, same name and icon on every screen. **measure** [WCAG] [NN/g]

## 10. His past calls (SETTLED.md, shipped commits), checked on every screen
- A dialog has no Cancel; Close does it. Its one main action sits alone in a bottom toolbar, trailing. **look**
- A dialog title: simple dialog in the band beside Close; a dialog that holds more or scrolls writes it under the band. A description only when it adds something. **look**
- A card's title goes in a toolbar written first, actions in a toolbar written last; no Close on a card. **look**
- Grouped rows live in a GroupedList; a screen is grouped rows or loose fields, never both. **look**
- In a grouped row a text field, select and stepper share the stepper's width at the row end; slider, segmented and text area take the whole row. **measure**
- Fields side by side are a FieldRow, never a Grid or Flex. **read source**
- A RowGroup's label is a field label (full ink, medium); its note sits as far as a field's description. **measure**
- A row's fill on hover runs edge to edge of the group box; the trailing control ends as far from the box as the words start. **measure**
- A pressable destructive row (Sign out) takes the destructive tone. **look**
- A titled pane over a scroller: Toolbar then ScrollArea; the band floats, fades, and shows the scrolled-away title. Never hand-wired. **press** scroll
- A large title under a row of tools follows Page; the row shows it on scroll. **press** scroll
- Text rests at medium weight at most; no bold; headings have no full stop. **measure**
- Disabled is a colour, never opacity; nothing animates except Spinner, Progress, Attachment. **measure**
- Icon-only buttons are wrapped in a Tooltip with their name. **press** hover
- Gray accent is the default; colour tones carry meaning only; at most three tones on a surface. **look**
- Hierarchy (his call 2026-12-06, "the big title isn't the issue, hierarchy is"): title, description, section heading, label, helper text and buttons read as distinct levels, each set apart from the next by size (two steps or more), weight or ink; no two neighbouring levels look alike; a section heading clearly owns the fields under it (closer to them than to what's above); buttons in one form are one family. **measure** size, weight and ink per role, and the gaps around each heading
- No wrapping filter or chip rows: filters are one row that scrolls sideways, or a Filters button that opens a sheet. (his flag 2026-12-06, flights) **measure** chip rows on one line
- No loose paragraph, loose buttons or loose switch between sections: each sits in a row of a group or in the toolbar. **look**
- Results and records are list rows (RowGroup/Row, or a Table that owns its columns), never a hand-built grid of text. **read source, look**
- Every page has a top toolbar holding its title on scroll and its page actions (sort, filters, track, save). **look**
- A sideways scroller (table, tab bar, chip row) bleeds: it runs to the pane edge, its content starts on the inner line, its scrollbar spans edge to edge. Nothing clipped at its start. (his flag 2026-12-06, date grid) **measure** scroller box vs pane edge, first cell x vs inner line
- No text clipped or overflowing its pane or box (values, labels, row values): a row's value trails at the row's end and truncates inside the row. (his flags 2026-12-06, flights Language row, inspector "12%") **measure** scrollWidth > clientWidth on every text box
- Pane content stops at a readable width and stays centred; trailing controls never sit a screen away from their text. (his call 2026-12-06) **measure** row width in a wide pane
- No lone control owning a whole bar: a search field alone in a header moves into the sidebar as an item or field; empty bands go. (his flag 2026-12-06, Slack) **look**
- Titles sized for the pane: in a dense pro panel, section titles are one quiet step above field labels, never page-heading size. (his flag 2026-12-06, inspector) **measure** title size vs label size
- Add buttons (+) are toolbar-sized icon buttons, never oversized discs; every lone icon has a tooltip or a label that says what it does. **look, press** hover
- A toolbar never crowds the title or content: the title's size sets the room above it, a top or bottom toolbar keeps its own space from what it sits against. (his flag 2026-12-06, Maps place card) **measure** gap between band and first/last content
- Columns of facts (ratings, cost) are evenly spaced; a row's chevron sits at the row end next to its value, not floating. **measure**
- A pane you drilled into uses Navigator: Back in the band, the title in its own row under it; never Back and a title hand-built in one row. (his flag 2026-12-06, Vercel sidebar) History back/forward in a macOS window toolbar is not a drill-down. **read source**
- A card with a toolbar keeps a gap between its toolbar and its content. (his flag 2026-12-06, Vercel deployment card) **measure**
- A stack of small same-kind cards becomes one grouped list: each item a row with icon, title, status line, and its value or action trailing on the row. (his flag 2026-12-06, Vercel side column) **look**
- An icon and its text are centred on one line. **measure** icon centre vs text line centre
- A row's action trails on the row's end, never floating above the title. **measure**

## Principles the rules already carry (his calls 2026-12-06; Kookie's own rules come first: THESIS, DECISIONS, SETTLED, RULES, tonight's laws)
- Gestalt: proximity (related things closer than unrelated, same-axis gaps compared), similarity, common region, alignment/continuity, figure-ground. If grouping reads wrong at a glance, the screen fails. More breathing room, less information. **look, measure** gaps
- Good spacing: generous room, token steps only, parents set gaps. **measure**
- Less is more: cut every element, line, label, icon and description that doesn't earn its place. When unsure, remove it. **look**

## 11. Gates from his calls on 2026-12-05/06 (a screen is not done until every line passes)
- People, not engineers: every example is an everyday app a person uses (would Apple ship this?). No developer tooling, dashboards for engineers, or settings only a developer needs. **look**
- The set is 25 well-built screens, not more; each passes every rule and every check before the blind reviewers see it. **measure** check output
- A pane's toggle (sidebar, inspector) sits in the toolbar of the content beside the pane, never inside the pane it toggles. (R54) **measure** screen check
- A toolbar shows one or two actions as icons; the rest go under More. Never a row of six icon buttons. **measure** buttons per band
- At rest nothing is faded: the scroll fade ends at the toolbar's edge and only shows once content scrolls under it; a pinned toolbar has no top fade. **look** at rest and scrolled
- Messages read like iMessage: my messages on the right in the accent, theirs on the left in quiet grey; a time only where a new run starts, never on every bubble; the chat list is one line per chat (name and when), no pins, mute icons or badges; the conversation runs the pane's width; the composer is Apps, the field and Send. **look**
- A photo grid is edge-to-edge square tiles with the same thin gap both ways, like Photos; no cards or captions on tiles. **look**
- Every state is designed and checked: empty, loading, error, selected, hover, focus. Open each one the screen can reach. **press**
- Touch: on a touch screen every target is at least 44px (size 2 default); nothing that matters is hover-only. **measure** at pointer coarse
- Contrast: text and icons meet WCAG 2.2 AA (4.5:1 body, 3:1 large text and UI parts) in light and dark. **measure**
- Motion: nothing moves except Spinner, Progress and Attachment. **look**
- Density matches the size: size 2 is the default; a denser pane is a deliberate choice, never an accident of padding. **measure**
- Dark mode is judged as carefully as light: same hierarchy, no lost lines, no glare. **look** both
- Narrow to wide: at phone width it behaves like iOS (sidebar becomes a sheet, dialogs become sheets, one column), and it grows to iPad and desktop by using the space, never by stretching. **look** at 390, 820 and 1280 wide

## 12. Gates from his past calls (relayed 2026-12-06)
- One text axis: secondary text beside or under primary text changes colour only, never size too. **measure** font sizes of paired lines
- A heading has one weight; never mixed weights inside it. No "•" separators. **look**
- No card inside a card. **look**
- One loud control per pane. **measure**
- Glass only on toolbars and controls over photos or content; never a glass box around card content; fields stay solid. **look**
- A photo runs edge to edge behind a floating glass toolbar, never under a solid band. **look**
- A floating bar's shadow is never clipped by its pane. **look**
- No grey toolbar-group well beside a segmented control; use plain buttons. **look**
- Use the real Kookie part, never a look-alike built by hand. **read source**
- Phone content gets only the pane's own inset, never extra side padding. **measure** at 390 wide
- Content is real, warm and visually rich (his photos from Studio, then Photography, then Unsplash where it fits); never generic jargon or walls of identical rows. **look**
- No device frames; a screen fits its window. **look**
- A popover keeps its width across its own states. **measure**
- Icons are as quiet as their text. **look**
- Sizes scale with the size setting; nothing hard-coded. **measure** at sizes 2 and 3
- Where motion exists (Spinner, Progress, Attachment; nothing else moves, per SETTLED) it is sharp and fast. **look**
- Pin the examples to size 2, and check every screen in light and dark. **look**
- Step 2: never trade an at-a-glance layout of the real app (a strip, a grid) for a list just because a list is simpler; the main figure (here the temperature) is the title, not a description (Weather, 2026-12-06).
- Step 3: one fact lives in one place; when two sections could both hold it, keep it where the job looks first (Weather, 2026-12-06).
- Step 2: never cut what the real app does because it's simpler. A photo behind a floating glass toolbar is wanted (only glass boxes around content are banned); a missing part is built at source by the library inside the loop, never dropped (Weather, 2026-12-06).
- Step 4: draw every IA section on every device, and apply the layout rules in the wire itself, not only in the build (Weather, 2026-12-06).
