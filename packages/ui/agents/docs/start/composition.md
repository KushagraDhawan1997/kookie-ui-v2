# Composition

Use this recipe for any screen with more than one component. You read the reasons at the end,
after the steps, so the steps stay short.

## What you need first

Have these before you place a component:

- **The job.** One sentence that says what the screen is for.
- **The main action.** The one thing a person comes to this screen to do.
- **The content.** Everything on the screen, with the most important item first.
- **A screen people know.** A product that people already use for the same job. Follow its
  layout, and change it only where your job needs something that it does not have.

## Step 1: Use the component that owns each job

When a component draws a band, a title, a close button, a field or a footer, use it. Do not
build these from smaller parts.

**Done when** nothing on the screen is built by hand that a component already draws.

**What goes wrong:**

- A toolbar built from a row of buttons. It does not get the inset, the glass or the spacing
  of the real `Toolbar`.
- A scrolling panel wired by hand. A tall dialog is a `Toolbar`, a `ScrollArea` and an action
  toolbar, so the title and the action stay in view and only the middle scrolls.
- A dialog, sheet or titled popover with no Close at the end of its band.
- A main action that is not full width on every screen of a flow.

## Step 2: Group with space

Put related things closer together than unrelated things. Make the gap inside a group at least
two steps smaller than the gap around it. Compare only gaps that run the same way: the gap in a
row does not compete with the gap of the column around it. Two levels that both separate groups
can sit one step apart, so a section at gap 6 can hold groups at gap 5.

A title and the sentence that describes it are one group. Keep them close.

**Done when** you can see the groups before you read the words, with no lines or boxes.

**What goes wrong:**

- The same gap from the top of the screen to the bottom, so nothing groups.
- A title as far from its description as the description is from the buttons.
- A `Card` or a `Separator` where space already shows the group.

## Step 3: Keep the pane's one line

A pane has one edge for its content, and the components put every part on it: toolbar buttons,
boxes, labels, notes, rows and the lines between them. A text field's box starts where its label
starts. The fill of a row or a quiet button hangs outside that line, so the text in it still
starts on it. [Layout](/foundations/layout#a-pane-has-one-line) shows the line.

Don't add padding or margins to line things up. The parent sets every gap.

**Done when** your eye can run straight down each line, and every box and every word starts on
one of them.

**What goes wrong:**

- A box inside the pane, which adds a second pair of edges. Use one only when its content needs
  a surface of its own.
- A card inside a card.
- A tab strip or a rule that stops short of the pane's line. Seams run wall to wall.
- A scroller inside the padding. A scroll area reaches the pane's edges, and the padding moves
  inside it.

## Step 4: Rank the actions and the text

Give each pane one loud control, and make it the main action. Set it with `tone="accent"` and
`emphasis="loud"`. Leave every other control at medium or quiet. `Button` is medium when you do
not set `emphasis`. The sidebar, the work area and the inspector each count as a pane, and so
does a dialog.

To rank one piece of text above another, move at least two steps on the type scale.
[Typography](/foundations/typography#the-five-steps-for-a-screen) gives the five steps a screen
uses. For text that matters less, keep size 2 or 3 and set `emphasis="medium"`. Keep
`emphasis="quiet"` for things a person can't use, such as a disabled option.

An action row says what the pane is for. Only the main action and at most one other carry words.
Cancel, Delete, Share and Copy are quiet icon buttons, and Delete stands apart from the rest. A
dialog has no Cancel, because Close already does that.

Text rests at medium weight, never bold. A heading is a name, not a sentence, and has no full
stop.

**Done when** one thing on the screen clearly leads, and each pane has one loud control.

**What goes wrong:**

- Two loud buttons in one pane.
- Four buttons with words in one row, where two of them could be icons.
- A title one step above the body text. It looks like an accident.
- Smaller text where the muted colour would do.

## Step 5: Match the sizes

Controls that do the same job on one surface are the same size. Let the surface set it: a
`Field`, a `Toolbar` or a `Dialog` passes its size to the controls inside it.
[Scale](/foundations/scale) explains which components do this.

**Done when** controls that do the same job have the same height.

**What goes wrong:** a `size` set on one button inside a toolbar, so it is taller than its row.

## Step 6: Use colour for meaning

Choose a tone for what it means. `success`, `warning`, `info` and `destructive` carry meanings.
`blue`, `green`, `orange` and `amber` are for colour as data, such as a chart series or a
category. Use three tones or fewer on one surface. Write the words too, so colour never carries
the whole message.

**Done when** you can name the meaning of every colour on the screen.

**What goes wrong:** a tone added because the screen looks too grey.

## Step 7: Cut what repeats, and write the real words

Each part asks for attention, so keep only the parts that do work. One action needs one control.
A sentence that only says what comes next repeats what the next part already shows. Build with
real content, because placeholder text hides the problems you most need to see.

**Done when** every part does a job that no other part does, and every word is real.

Don't join two facts with a dot ("Friday · 9:40"). Give each fact its own place, or cut one.
But never cut a control a person needs to make the screen look calmer. A pro app stays dense,
and the calm comes from the ranking.

**What goes wrong:** two Undo buttons in one view, a line such as "one more question", or a
heading that wraps onto three lines only when the real name is in it.

## Step 8: Pick the right control

Use the smallest control that fits. Two to five short options are a `SegmentedControl`, and more
are a `Select`. Something that turns on or off at once is a `Switch`. Picking one thing from a
list is rows in one column, never a grid of buttons.

In a form, each field reads label, control, description, error. Put fields that sit side by side
in a `FieldRow`. A screen is grouped rows in a `GroupedList` or loose fields, never both.

**Done when** every choice uses the smallest control that holds it, and every form has one grid.

## The finished screen

A dialog that follows every step. The `Toolbar` owns the title and Close. The description sits
right under the title. Save sits alone in the toolbar at the bottom, and it's the only loud
control.

```tsx
<Dialog>
  <DialogTrigger render={<Button>Rename project</Button>} />
  <DialogContent>
    <Toolbar>
      <ToolbarTitle render={<DialogTitle />}>Rename project</ToolbarTitle>
      <DialogClose render={<ToolbarButton iconOnly aria-label="Close"><HugeiconsIcon icon={Cancel01Icon} strokeWidth={iconStroke} aria-hidden /></ToolbarButton>} />
    </Toolbar>
    <DialogDescription>Everyone with access will see the new name.</DialogDescription>
    <Field>
      <FieldLabel>Name</FieldLabel>
      <TextField defaultValue="Spring launch" />
    </Field>
    <Toolbar aria-label="Actions">
      <Flex flexGrow="1" justify="flex-end">
        <DialogClose render={<ToolbarButton tone="accent" emphasis="loud">Save</ToolbarButton>} />
      </Flex>
    </Toolbar>
  </DialogContent>
</Dialog>
```

## The final test

Run the reviewer in the [builder](/builder). It checks most of the steps above and offers a fix
when one is safe. It can tell you when a screen breaks a rule, but not whether the screen is
good. So look at the screen once more and ask two questions. Does one thing lead? Can you name
every group?

## Variations

- **Dialog or sheet.** It is a pane of its own. The band holds the title and Close, the
  description sits under the title, and one action is loud, alone in a toolbar at the bottom.
- **Settings page.** Groups of rows in a `GroupedList`, each group in its own box. Switches
  apply at once, so there is often no Save at all.
- **List and detail.** The list and the detail are two panes, and each gets its own loud
  control.
- **Editor with panels.** The sidebar, the canvas and the inspector are three panes. Count the
  loud controls in each one separately.

## Why these steps work

- **Familiar layouts.** People find the parts of a layout they already know without thinking. A
  new layout makes them learn it first. This is a judgment.
- **Grouping by space.** People see items that sit close together as a group before they read
  them. This is Gestalt proximity, a measured effect. A shared border or fill also groups, but it
  adds lines. "Two steps smaller" is a judgment.
- **One loud control.** A control stands out only when the controls around it are quieter. This
  is the isolation effect, a measured effect. One per pane is a judgment.
- **Text rank, three tones and one edge.** These are judgments.
- **Colour never alone.** WCAG 1.4.1 requires that colour is not the only way to carry a
  message. This is a measured limit.
