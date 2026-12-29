# Checklist research, round 2 (2026-12-05)

Rules from the allowed sources (SOURCES.md) that are not already in CHECKLIST.md.
Every source below was read for this pass. RULES.md and SETTLED.md win: a rule that clashes
with them is listed under "Left out" at the end and is not in CHECKLIST.md.

Evidence strength:
- **tested**: tested research (NN/g studies, eyetracking, the CHI form study it cites).
- **platform**: platform guideline (Apple HIG) or standard (WCAG 2.2).
- **shipped**: proven in a shipped app, from the team's own writing (Linear, Figma, Vercel, Stripe).

Check: **look** (screenshot), **measure** (playwright numbers), **press** (use it and compare).

Source keys used below:
- HIG-tb https://developer.apple.com/design/human-interface-guidelines/toolbars
- HIG-lay https://developer.apple.com/design/human-interface-guidelines/layout
- HIG-sb https://developer.apple.com/design/human-interface-guidelines/sidebars
- HIG-set https://developer.apple.com/design/human-interface-guidelines/settings
- HIG-typ https://developer.apple.com/design/human-interface-guidelines/typography
- HIG-ico https://developer.apple.com/design/human-interface-guidelines/icons
- HIG-sym https://developer.apple.com/design/human-interface-guidelines/sf-symbols
- HIG-btn https://developer.apple.com/design/human-interface-guidelines/buttons
- HIG-seg https://developer.apple.com/design/human-interface-guidelines/segmented-controls
- HIG-pop https://developer.apple.com/design/human-interface-guidelines/pop-up-buttons
- HIG-tog https://developer.apple.com/design/human-interface-guidelines/toggles
- HIG-dis https://developer.apple.com/design/human-interface-guidelines/disclosure-controls
- HIG-menu https://developer.apple.com/design/human-interface-guidelines/menus
- HIG-tf https://developer.apple.com/design/human-interface-guidelines/text-fields
- HIG-lab https://developer.apple.com/design/human-interface-guidelines/labels
- HIG-pov https://developer.apple.com/design/human-interface-guidelines/popovers
- HIG-sh https://developer.apple.com/design/human-interface-guidelines/sheets
- HIG-al https://developer.apple.com/design/human-interface-guidelines/alerts
- HIG-lt https://developer.apple.com/design/human-interface-guidelines/lists-and-tables
- NNG-tog https://www.nngroup.com/articles/toggle-switch-guidelines/
- NNG-cb https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/
- NNG-ph https://www.nngroup.com/articles/form-design-placeholders/
- NNG-ferr https://www.nngroup.com/articles/errors-forms-design-guidelines/
- NNG-err https://www.nngroup.com/articles/error-message-guidelines/
- NNG-form https://www.nngroup.com/articles/web-form-design/
- NNG-req https://www.nngroup.com/articles/required-fields/
- NNG-dd https://www.nngroup.com/articles/drop-down-menus/
- NNG-tbl https://www.nngroup.com/articles/data-tables/
- NNG-mod https://www.nngroup.com/articles/modal-nonmodal-dialog/
- NNG-vh https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- NNG-ico https://www.nngroup.com/articles/icon-usability/
- NNG-con https://www.nngroup.com/articles/consistency-and-standards/
- NNG-ok https://www.nngroup.com/articles/ok-cancel-or-cancel-ok/
- WCAG-ts https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- WCAG-rf https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
- WCAG-sp https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html
- WCAG-rs https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
- WCAG-fo https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
- WCAG-fv https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
- WCAG-ci https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html
- WCAG-cm https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- WCAG-ntc https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- VER https://vercel.com/design/guidelines
- LIN1 https://linear.app/now/how-we-redesigned-the-linear-ui
- LIN2 https://linear.app/now/behind-the-latest-design-refresh
- FIG https://www.figma.com/blog/behind-our-redesign-ui3/
- STR1 https://docs.stripe.com/stripe-apps/design
- STR2 https://docs.stripe.com/stripe-apps/style

## Titles and bands

1. A band title is a word or short phrase, under about 15 characters, and never the app's name.
   Check: measure band title length; look for the app name. Source: HIG-tb. platform.
2. Back and Close are the standard symbols, never the words "Back" or "Close".
   Check: look; measure text of the band's edge buttons. Source: HIG-tb. platform.
3. A band holds at most three groups of controls.
   Check: measure clusters in the band. Source: HIG-tb. platform.
4. A text button and an icon button side by side are separated by a group gap, so they never read as one control.
   Check: measure gap between a worded and an icon item ≥ the band's group gap. Source: HIG-tb. platform.
5. Band order is fixed: Back or sidebar toggle, then title, at the leading edge; tools in the middle; the main action, inspector toggles, search and More at the trailing edge.
   Check: look; measure x order. Source: HIG-tb. platform.
6. A band fits at the screen's own width: no hand-made overflow menu, nothing wraps or clips by default.
   Check: measure band scrollWidth vs clientWidth at the example's width. Source: HIG-tb. platform.
7. Navigation recedes: sidebar and tab ink is quieter than the content's text, so content leads once you arrive.
   Check: measure sidebar label colour contrast < content body contrast; look. Source: LIN2. shipped.
8. Page actions (share, copy link, open) sit in the same place on every screen of the app.
   Check: press through screens; measure each action's x/y. Source: LIN2, NNG-con. shipped, tested.
9. A sidebar shows at most two levels; deeper data moves to a list column between sidebar and detail.
   Check: measure nesting depth. Source: HIG-sb. platform.
10. A settings window's title names the current pane, and its pane switcher always shows which pane is active.
    Check: press each pane; measure title text and selected state. Source: HIG-set. platform.

## Alignment and lines

11. Indent means "belongs to the item above"; nothing is indented without being subordinate.
    Check: look; measure every indented row has a parent row above it. Source: HIG-lay. platform.
12. A checkbox that depends on another sits under it, indented one step from the parent's checkbox edge.
    Check: measure child checkbox x = parent x + one indent step. Source: HIG-tog. platform.
13. Choices run one per line; if they must run across, gaps are equal and sized to the longest label.
    Check: measure gaps between horizontal options are equal. Source: NNG-cb, HIG-tog. tested, platform.
14. Icons are optically centred in their box (asymmetric glyphs nudged about 1px), and every element lands on an edge, baseline or optical centre.
    Check: zoom on icon buttons; measure glyph ink centre vs box centre. Source: HIG-ico, VER. platform, shipped.
15. A nested box's corner is concentric with its parent's: inner = outer − padding, never larger than the parent's.
    Check: measure border-radius of child vs parent minus inset. Source: HIG-tb, VER. platform, shipped.

## Size and proportion

16. No rendered text is under 11px, and body text sits at 13px or more.
    Check: measure computed font-size of every text node. Source: HIG-typ. platform.
17. No light or thin weights: UI text is weight 400 or more.
    Check: measure font-weight. Source: HIG-typ. platform.
18. An icon beside text is sized to that text (about its cap height to line height), never taller than the line.
    Check: measure icon box height vs adjacent text line-height. Source: HIG-sym, HIG-ico, VER. platform, shipped.
19. An icon takes the ink of the text beside it unless it carries a status.
    Check: measure icon colour = adjacent text colour. Source: STR2, HIG-ico. shipped, platform.
20. Buttons offered as a set are the same height; the preferred one differs by style, not size.
    Check: measure heights of sibling buttons. Source: HIG-btn. platform.
21. A segmented control's segments are equal width, holding content of similar length.
    Check: measure segment widths within 1px. Source: HIG-seg. platform.
22. A popover or sheet is only as big as its content: no large empty area inside.
    Check: measure content height vs panel height. Source: HIG-pov, HIG-sh. platform.

## Icons

23. Standard actions use the standard glyph (share, search, more, close, add, delete).
    Check: look; compare against the icon set's standard names. Source: HIG-ico, NNG-ico. platform, tested.
24. Band icons have no outline circle or border around the glyph.
    Check: look. Source: HIG-tb. platform.
25. In a menu group, every item has an icon or none does.
    Check: measure icon count per menu group ∈ {0, all}. Source: HIG-menu. platform.
26. Icons only where they speed recognition; not one on every row or item by default.
    Check: look; count icons per list vs items. Source: HIG-menu, LIN2. platform, shipped.
27. Every icon-only button shows its name in a tooltip on hover.
    Check: press hover on each; measure tooltip present. Source: HIG-btn, NNG-ico. platform, tested.

## Stability

28. Unavailable options stay in place, dimmed; they are never removed.
    Check: press the state that disables them; measure item count and positions unchanged. Source: NNG-dd, HIG-menu. tested, platform.
29. One choice never changes the options of another menu on the same screen.
    Check: press each select; compare other menus' option lists. Source: NNG-dd. tested.
30. Nothing the task needs is hover-only; panels don't appear and disappear on their own.
    Check: screenshot with no hover; every action is visible or in a visible menu. Source: FIG, NNG-tbl, NNG-ico. shipped, tested.
31. Buttons keep their position and order on every screen of a flow, secondary ones too.
    Check: press through steps; measure each button's x/y. Source: NNG-con. tested.
32. Loading placeholders match the final content's size, and images reserve their space.
    Check: measure boxes before and after load. Source: VER. shipped.
33. A settings window reopens on the last pane used.
    Check: press close, reopen. Source: HIG-set. platform.

## Controls

34. A Switch acts at once; a form that ends in Save or Submit uses checkboxes, not switches.
    Check: measure a Switch and a submit button in one form. Source: NNG-tog. tested.
35. A switch or checkbox label names what is on, in positive words, and reads right with "on/off" after it; no questions, no negations.
    Check: look at every label. Source: NNG-tog, NNG-cb. tested.
36. A radio group always has one option selected.
    Check: measure checked count = 1 on load. Source: NNG-cb. tested.
37. Pressing a checkbox's or radio's label toggles it.
    Check: press the label text. Source: NNG-cb, VER. tested, shipped.
38. The default button is never a destructive action the person didn't choose; Enter never deletes by accident.
    Check: press Enter in each dialog; look at the loud button. Source: HIG-btn, HIG-al, NNG-ok. platform, tested.
39. No generic button words: no OK, Yes, No, Submit or Continue; the label names the result.
    Check: measure button texts against that list. Source: HIG-al, NNG-ok, VER. platform, tested, shipped.
40. A button or menu item that opens another view before acting ends with "…".
    Check: press; measure the label's last character. Source: HIG-btn, VER. platform, shipped.
41. A Select holds one flat list of exclusive values; actions go in a menu button, never a Select.
    Check: look at every Select's options. Source: HIG-pop. platform.
42. A Select starts on the value most people want, not an empty "Choose…", when such a default exists.
    Check: look. Source: HIG-pop, NNG-cb. platform, tested.
43. No Select where typing is faster: quantities, dates people know, codes.
    Check: look. Source: NNG-dd. tested.
44. A list long enough to scroll inside a Select gets search or type-ahead.
    Check: press open; measure option count vs visible count. Source: NNG-dd. tested.
45. Switches, checkboxes and radios never sit in a band.
    Check: look. Source: HIG-tog. platform.
46. At most one help button and one disclosure button per window or view.
    Check: measure count. Source: HIG-btn, HIG-dis. platform.
47. A disclosure control has a label saying what it reveals ("Advanced options").
    Check: look. Source: HIG-dis. platform.

## Forms

48. An error shows right under its field, in words plus colour plus icon, not only in a summary or a tooltip.
    Check: press submit empty; measure error node sits under its field. Source: NNG-ferr, NNG-err, VER. tested, shipped.
49. No error before the person finishes the field: check on leaving it, never on focus or each keystroke.
    Check: press focus, type one character, leave; look when the error appears. Source: NNG-ferr, NNG-err. tested.
50. A wrong entry stays in the field so it can be fixed.
    Check: press submit with bad input; measure value kept. Source: NNG-err, NNG-form. tested.
51. Submit stays pressable until it starts; pressing it with errors moves focus to the first error.
    Check: press submit; measure disabled state and document.activeElement. Source: VER. shipped.
52. Format rules (password, code length) show before typing, not only in the error.
    Check: look. Source: NNG-form. tested.
53. Optional fields say "optional" (or every required field is marked); never one note at the top for all.
    Check: look. Source: NNG-req. tested.
54. No Reset or Clear button on a form.
    Check: look. Source: NNG-form. tested.
55. Tab moves through fields in reading order.
    Check: press Tab; compare order with visual order. Source: HIG-tf. platform.
56. Each field uses the right input type (email, number, url, tel).
    Check: measure input type and inputmode. Source: HIG-tf, VER. platform, shipped.

## Overlays

57. A popover points at what opened it and doesn't cover it.
    Check: measure popover box vs trigger box: no overlap, anchor aligned. Source: HIG-pov. platform.
58. One popover or sheet at a time: none opens from another; nothing but an alert sits over a popover.
    Check: press every control inside an open popover or sheet. Source: HIG-pov, HIG-sh. platform.
59. A warning is never in a popover; it goes in an alert or inline.
    Check: look. Source: HIG-pov. platform.
60. A press outside a popover keeps what was entered; only an explicit cancel discards it.
    Check: press: type, click outside, reopen. Source: HIG-pov. platform.
61. No alert for common actions that can be undone; an alert only for rare, irreversible ones.
    Check: press delete in lists; expect undo, not an alert. Source: HIG-al, NNG-mod. platform, tested.
62. An alert's title says what happened in two lines or fewer, never "Error"; body text only if it adds something, and it doesn't explain the buttons.
    Check: look; measure title line count. Source: HIG-al, NNG-err. platform, tested.
63. Editing one record of a table opens beside the table (panel), not in a modal that hides the other rows.
    Check: look. Source: NNG-tbl, NNG-mod, STR1. tested, shipped.
64. Escape closes a dialog, sheet or popover and focus returns to the control that opened it.
    Check: press Escape; measure activeElement. Source: HIG-al, VER. platform, shipped.

## Tables and lists

65. The first column is a readable name, not a generated ID.
    Check: look. Source: NNG-tbl. tested.
66. Columns run by importance, related columns side by side.
    Check: look. Source: NNG-tbl. tested.
67. Column headings are nouns or short noun phrases with no ending punctuation.
    Check: measure header text. Source: HIG-lt. platform.
68. A sortable column sorts on press, reverses on a second press, and shows its direction.
    Check: press header twice. Source: HIG-lt. platform.
69. A table taller than its pane keeps its header row in view while scrolling.
    Check: press scroll; measure header y unchanged. Source: NNG-tbl. tested.
70. Active filters are visibly shown.
    Check: press a filter; look. Source: NNG-tbl. tested.
71. A list that navigates keeps the chosen row lit; a list of options marks the chosen one with a check.
    Check: press a row. Source: HIG-lt. platform.
72. One or two row actions may sit inline; more go in a row menu.
    Check: measure inline action count per row ≤ 2. Source: NNG-tbl. tested.
73. Numbers that are compared use tabular figures.
    Check: measure font-variant-numeric: tabular-nums on numeric cells. Source: VER. shipped.

## Words and data

74. Menu items drop articles ("View Settings", not "View the Settings"); a toggled item changes its label (Show Map, Hide Map) or shows a check.
    Check: look. Source: HIG-menu. platform.
75. Error copy blames no one and names no code alone: no "invalid", "illegal", "an error occurred".
    Check: measure text against those words. Source: NNG-err. tested.
76. The ellipsis is one character (…), never three dots; a number and its unit are held together by a non-breaking space; currency keeps one decimal count in a view.
    Check: measure text. Source: VER. shipped.
77. Empty, sparse, dense, error and very long content are each designed and none breaks the layout.
    Check: press: render each state, inject a long name. Source: VER, HIG-lay. shipped, platform.
78. Text people may copy (errors, IDs, addresses) is selectable.
    Check: press select. Source: HIG-lab. platform.

## Accessibility

79. Pointer targets are at least 24×24 CSS px, or spaced so a 24px circle on each doesn't touch another. Size 1 and dense themes are exempt (SETTLED).
    Check: measure every control's box at size 2 and up. Source: WCAG-ts. platform.
80. At 320px wide (400% zoom) nothing needs two-way scrolling, except tables and toolbars; at 200% zoom nothing is lost.
    Check: measure at 320px viewport. Source: WCAG-rf, WCAG-rs. platform.
81. With line-height 1.5, paragraph space 2em, letter 0.12em and word 0.16em forced on, no text is clipped or overlapped.
    Check: measure after injecting the spacing CSS. Source: WCAG-sp. platform.
82. Every focusable control shows the focus ring, and a sticky band or footer never fully hides the focused one.
    Check: press Tab through; measure ring present and focused rect vs sticky rects. Source: WCAG-fv, WCAG-fo, VER. platform, shipped.
83. Text contrast is at least 4.5:1, 3:1 for large text; muted ink included.
    Check: measure contrast per text node, light and dark. Source: WCAG-cm. platform.
84. On/off and selected states (switch, checkbox, radio, segment) differ at 3:1 and not by colour alone.
    Check: measure state colours; look in greyscale. Source: WCAG-ntc, HIG-tog. platform.
85. The same function has the same name and icon on every screen.
    Check: measure label and icon per action across screens. Source: WCAG-ci, NNG-con. platform, tested.

## Left out: clash with RULES or SETTLED

- Avoid controls or key actions at the bottom of a window (HIG-lay). Conflicts with RULES 6 and SETTLED (a dialog's main action sits in a toolbar at the bottom).
- Don't put a settings button in a window toolbar (HIG-set). Conflicts with K4 (help and settings go in the page band).
- Help button in the lower corner, never in a toolbar (HIG-btn). Conflicts with K4.
- A popover needs no Close unless it confirms (HIG-pov). Conflicts with RULES 1.
- Animate a popover's size change (HIG-pov) and animate error icons (NNG-ferr). Conflicts with SETTLED (nothing animates) and K9.
- Pair Done with Cancel in a sheet; always offer Cancel in an alert (HIG-sh, HIG-al). Conflicts with RULES 30 and SETTLED (no Cancel; Close does it).
- Every icon needs a visible text label (NNG-ico). Conflicts with RULES 30 (Cancel, Delete, Share, Copy are icon buttons).
- Single-column forms only (NNG-form). Conflicts with SETTLED FieldRow (fields side by side).
- Field width matches the expected input (HIG-tf, NNG-form). Conflicts with SETTLED (stacked boxes share one width) and RULES 40.
- No more than three type sizes on a screen (NNG-vh). Conflicts with RULES 17 (five-step ladder).
- Middle-truncate long names in narrow tables (HIG-lt). Conflicts with RULES 26 and CHECKLIST 4 (nothing is cut off).
- Borders plus zebra striping plus hover on a table (NNG-tbl). Conflicts with RULES 28 (lines or hover, never both).
- UI component edges at 3:1 contrast (WCAG-ntc). Conflicts with SETTLED (lines are grey step 5; a ground and a grouped row's box draw no edge).
- Checkbox group label beside the first checkbox on its baseline (HIG-tog). Conflicts with RULES 40 and SETTLED (group label above, like a field label).
- Radio buttons over a dropdown for 2–5 options (NNG-cb, NNG-form). Conflicts with RULES 25 (that range is a SegmentedControl).
- Title-style capitalisation for buttons, menus and headings (HIG-btn, HIG-menu, VER). Conflicts with the sentence case in RULES 30's own examples ("Save draft").
