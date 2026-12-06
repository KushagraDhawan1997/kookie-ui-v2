import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { BookmarkAdd01Icon, Cancel01Icon, Redo02Icon, Undo02Icon, Sofa01Icon, Camera01Icon, Sun03Icon, CubeIcon, Move01Icon, Rotate01Icon, ArrowExpand01Icon, FavouriteIcon, InformationCircleIcon, NoteEditIcon, Share08Icon, TextFontIcon, Tick02Icon, Folder01Icon, SquaresUniteIcon, SquaresSubtractIcon, SquaresIntersectIcon, Globe02Icon, SparklesIcon, PieChartIcon, DropletIcon, CircleDashedIcon, GridViewIcon, ShuffleIcon, MirrorIcon, Unlink02Icon, PlusSignIcon, Download01Icon, PlayIcon, PauseIcon, Calendar03Icon, Location01Icon, Money03Icon, Tag01Icon, Clock01Icon, StarIcon, GiftIcon, DeliveryBox01Icon, ArrowDown01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import {
  Badge,
  Avatar,
  AvatarGroup,
  TableRow,
  TableHeader,
  TableHead,
  TableCell,
  TableBody,
  Table,
  Chip,
  AccordionTrigger,
  AccordionPanel,
  AccordionItem,
  Accordion,
  Box,
  Button,
  Card,
  Composer,
  ComposerInput,
  ComposerRow,
  ComposerSend,
  Field,
  FieldLabel,
  Flex,
  Grid,
  GroupedList,
  Heading,
  iconStroke,
  Link,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  NumberField,
  NumberFieldGroup,
  Progress,
  Row,
  RowGroup,
  SegmentedControl,
  SegmentedItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Separator,
  Shell,
  ShellBottom,
  ShellContent,
  ShellInspector,
  ShellNavGroup,
  ShellNavItem,
  ShellPaneFooter,
  ShellPaneHeader,
  ShellScroll,
  ShellSidebar,
  Spinner,
  Stack,
  Switch,
  Tabs,
  TabsList,
  TabsTab,
  Text,
  TextField,
  Theme,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarOverflow,
  ToolbarOverflowItem,
  ToolbarTitle,
  Tree,
  type TreeNode,
  useSurface,
} from "@kushagradhawan/kookie-ui-react";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BellIcon,
  ChartIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FolderIcon,
  MoreIcon,
  PanelLeftIcon,
  PlusIcon,
  TrashIcon,
  SearchIcon,
  SettingsIcon,
  FileIcon,
  ArrowUpIcon,
  StopSquareIcon,
  UsersIcon,
} from "../icons";
import { Measures } from "./measures";
import { Annotations } from "./annotations";
import { ChatPhones } from "./chat-phones";
import * as WF from "./wireframe";
import { ScrolledTo } from "./scrolled-to";
import { ScrolledToEnd } from "./scrolled-to-end";
import { ScaleToBand } from "./scale-to-band";
import { BrowserBar, PhoneAddressBar } from "./browser-chrome";
import { BandBody } from "./figure-shot";
import { Conversation, Reply, Step, Steps, Turn, UserMessage } from "../../blocks/conversation";

/**
 * THE PRINCIPLES CHAPTER'S FIGURES (2026-11-02, draft). Each one is a real screen built from the
 * package, set on the docs' grey ground by the same band the front page's hero stands on
 * (`FIGURES.md` in the site repo is the art direction). No figure carries a caption: what a
 * reader with no pixels gets is the sentence below, which the figure also wears as its label and
 * the chapter's markdown twin prints in its place.
 */
export const PRINCIPLE_FIGURES = {
  GroupingFigure:
    "An event on two phones. Wrong: every line sits the same distance apart, so nothing groups. Right: the title and date sit close, and the place and the notes sit apart as their own groups.",
  RankFigure:
    "An event on two phones. Wrong: the title is one step above the text, so the rank looks like an accident. Right: the title is several steps above it.",
  ToneFigure:
    "An event's actions on two phones. Wrong: blue, green and orange buttons chosen for colour. Right: neutral actions, and red only for Cancel event, which removes something.",
  SameSizeFigure:
    "An invitation on two phones. Wrong: Decline is smaller than Accept. Right: both answers are the same size.",
  OwnsTheJobFigure:
    "An event on two phones. Wrong: a header built by hand from a row of buttons, with no Close. Right: the pane's own toolbar, with Back, the title and Close.",
  RealWordsFigure:
    "An event on two phones. Wrong: placeholder words and a Submit button. Right: the real title, details and an action that says what it does.",
  OneActionFigure:
    "A post editor on two phones. Wrong: Save and Publish are both loud, so neither stands out. Right: Save draft is medium and Publish is the one loud action.",
  MaterialsFigure:
    "A museum app showing a painting. The toolbar floats over the painting in glass, so the picture stays visible behind it.",
  TypographyFigure:
    "An article in a reader app: a large title, a muted line of meta, body text, and a section heading two steps above the body.",
  ColourFigure:
    "A calendar week. Blue events are the work calendar and green ones the personal calendar, so the colour is the information. Today and New event are the accent.",
  DepthFigure:
    "A task board. The task cards and the loud New task button cast shadows, while the board and its column labels stay flat on the page.",
  IconsFigure:
    "A notes app. Folders have an icon beside their name, search and a new note are icon-only buttons, and the notes themselves are words.",
  InteractionFigure:
    "A sign-in form with the email field focused. The ring shows where the typing goes.",
  AppearanceFigure:
    "A notes app's appearance settings on two phones, one in light mode and one in dark. One screen, two modes, nothing written twice.",
  CompositionFigure:
    "A team chat on two phones. The inbox lists the conversations, the three unread ones alike in weight and in their counts, under a glass header whose two buttons share one region. The open conversation shows each person's message held together by its avatar, name and time, the reader's own on a tint at the end, and one loud Send in the composer.",
  FitFigure:
    "The same settings screen on a desktop with a mouse and on a phone. Under touch, every row grows to 44 pixels.",
  FitPersonFigure:
    "A shop's bag on a laptop with a mouse and on a phone with touch. The same controls and text are larger under touch: the quantity field grows from 32 to 44 pixels, Check Out from 40 to 52, and the subtotal's text from 16 to 18.",
  OneFormFigure:
    "A billing screen with tabs that switch the view below them, and a segmented control that sets the date range in place.",
  ServeFigure:
    "A photo app exporting a picture of Valencia, on a laptop and on a phone. On the laptop the albums and the export settings sit beside the photo, with one loud Export at the foot of the settings. On the phone they step aside, the photo keeps the screen, and Export is the one loud button in the toolbar.",
  ControlFigure:
    "A coding agent's desktop app with two sessions open side by side. In one, the agent has turned every docs figure into an image, lists the steps it took, and says it will not push until it is told to. In the other, it is still at work on a second task.",
  ControlPhotoFigure:
    "The same photo app with an AI assistant where the export panel was. Asked for a late summer evening with the people taken out, it has warmed the photo and lists each setting it changed. Before it removes anyone, it asks who to remove, with numbered answers that each say what they leave, and a last one for your own words. An Undo sits under its reply.",
  PortfolioFigure:
    "A photographer's portfolio on a laptop and a phone. A photograph of Valencia's city hall runs behind a glass header. Below it, a very large title, the number of photographs and one loud Buy a print button, then tabs for All, Streets, Coast and Details over the photographs, one large beside two small.",
  BoardBoxesFigure:
    "A board of seven cards in gray boxes, in two columns: a lead card, a meetings card, a roadmap card, a date, a dark chart card, a total and an assistant card. Layout only, with no words or pictures.",
  BoardFigure:
    "A board of seven cards from a project app. A project card with its manager, a progress bar and a report to send. A meetings card with the days of the week and Thursday's three calls. A roadmap with three tasks, who is on each and how far along it is. Today's date, a photograph of the beach in Valencia with the team offsite named on glass over it, the total project time, and efficiency up 40% since April.",
  CalendarBoardFigure:
    "A calendar as a board of five cards. The week of 11 May 2026, with events on an hour grid in blue for work and green for personal, and today, Thursday the 14th, marked. Today and tomorrow side by side, hour by hour. One event open, Lunch at La Malvarrosa, with a photograph of the beach behind a glass toolbar and an open menu. A new event that an assistant is filling in from one sentence, with the fields half written and the send button busy. The month of May, with a bar for each event.",
  CalendarAppFigure:
    "A calendar app on a laptop and a phone. On the laptop, the week of 11 May 2026 on an hour grid, events in blue for work and green for personal, today Thursday the 14th marked, with the month and the calendars in the sidebar and one loud New event button. On the phone, Thursday 14 May hour by hour under a glass toolbar, with an assistant bar at the foot.",
  CraftFigure:
    "A music app's Spanish summer playlist on two phones, in glass. One is scrolled down, with the tracks passing under the mini player. The other shows the album's top.",
} as const;

type FigureName = keyof typeof PRINCIPLE_FIGURES;

/** The band: the gradient ground, the hairlines, the stage the window hangs from, and the measures
 *  read off whatever inside it carries `data-measure`. The stage is inert, because a figure is a
 *  picture of an app and not an app on the page. */
function Band({
  name,
  measured,
  annotated,
  aspect,
  children,
}: {
  name: FigureName;
  measured?: boolean;
  /** The band marks the elements its figure tags `data-annotate` with the principle each shows. */
  annotated?: boolean;
  /** The band's shape, when 16:10 does not suit the figure, as a CSS ratio such as "2 / 1". */
  aspect?: string;
  children: React.ReactNode;
}) {
  return (
    <Box className="kd-band" role="img" aria-label={PRINCIPLE_FIGURES[name]} style={aspect ? { aspectRatio: aspect } : undefined}>
      {/* On a docs page the band shows its photograph (`pnpm figures`); the live figure below is
          what the shooting page draws and photographs. */}
      <BandBody name={name}>
        <div className="kd-band-stage" inert>
          {children}
        </div>
        {measured ? <Measures /> : null}
        {annotated ? <Annotations /> : null}
      </BandBody>
    </Box>
  );
}

/** The side panes' widths go on the Shell, as in the hero, so the floating toolbars clear the
 *  pane's real width. */
const PANE_WIDTHS = { "--shell-sidebar-w": "232px" } as React.CSSProperties;

/* ── Fit the person: one settings screen, mouse and touch ──────────────────────────────────── */

function Setting({ label, measured, children }: { label: string; measured?: boolean; children: React.ReactNode }) {
  return (
    <Row render={<div />} trailing={children} {...(measured ? { "data-measure": "height" } : {})}>
      {label}
    </Row>
  );
}

/** One settings screen, written once. Nothing in it says which device it is on: the pointer the
 *  Theme around it reports is the only difference, and the rows answer it. */
function SettingsApp() {
  return (
    <Shell contained className="kd-band-shell">
      <ShellContent>
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Settings</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <GroupedList aria-label="Settings">
          <Stack gap="5">
            <RowGroup label="Notifications">
              <Setting label="Email" measured>
                <Switch defaultChecked aria-label="Email" />
              </Setting>
              <Setting label="Push">
                <Switch defaultChecked aria-label="Push" />
              </Setting>
              <Setting label="Weekly summary">
                <Switch aria-label="Weekly summary" />
              </Setting>
            </RowGroup>
            <RowGroup label="Account">
              <Row trailing={<ChevronRightIcon />}>Change password</Row>
              <Row trailing={<ChevronRightIcon />}>Export data</Row>
              <Row tone="destructive">Sign out</Row>
            </RowGroup>
          </Stack>
        </GroupedList>
      </ShellContent>
    </Shell>
  );
}

/** The same app at one scale on a desktop window with a mouse and on a phone, where the pointer
 *  is touch. The measures read each first row's height off the element. */
export function FitFigure() {
  return (
    <Band name="FitFigure" measured>
      <ScaleToBand className="kd-band-devices">
        <div className="kd-device">
          <Theme size="2" pointer="fine" className="kd-band-window kd-band-desktop kd-band-page">
            <BrowserBar kind="desktop" url="kookie.studio/settings" />
            <SettingsApp />
          </Theme>
        </div>
        <div className="kd-band-phone">
          <Theme size="2" pointer="coarse" className="kd-band-phone-screen kd-band-page">
            <SettingsApp />
            <PhoneAddressBar url="kookie.studio/settings" />
            <span className="kd-band-home-indicator" />
          </Theme>
        </div>
      </ScaleToBand>
    </Band>
  );
}

/* ── One job, one form: tabs and a segmented control on one screen ─────────────────────────── */

/** A billing screen holding the two look-alikes, each doing its own job: the tabs switch what is
 *  under them, the segmented control sets the range of the numbers in place. */
export function OneFormFigure() {
  return (
    <Band name="OneFormFigure">
      <div className="kd-device">
        <Theme size="2" className="kd-band-window">
          <BrowserBar kind="desktop" url="kookie.studio/billing" />
          <Shell contained size="2" className="kd-band-shell" style={PANE_WIDTHS}>
            <ShellSidebar aria-label="Settings" defaultOpen presentation="fixed" flush>
              <ShellPaneHeader>
                <Toolbar backdrop>
                  <ToolbarTitle>Settings</ToolbarTitle>
                </Toolbar>
              </ShellPaneHeader>
              <ShellScroll fade>
                <Stack gap="1">
                  <ShellNavItem leading={<SettingsIcon />}>General</ShellNavItem>
                  <ShellNavItem leading={<UsersIcon />}>Members</ShellNavItem>
                  <ShellNavItem leading={<ChartIcon />} current>
                    Billing
                  </ShellNavItem>
                  <ShellNavItem leading={<FolderIcon />}>Projects</ShellNavItem>
                </Stack>
              </ShellScroll>
            </ShellSidebar>
            <ShellContent>
              <ShellPaneHeader>
                <Toolbar backdrop>
                  <ToolbarTitle>Billing</ToolbarTitle>
                </Toolbar>
              </ShellPaneHeader>
              <ShellScroll>
                <Stack gap="5" className="kd-band-column">
                  <Tabs defaultValue="usage">
                    <TabsList>
                      <TabsTab value="usage">Usage</TabsTab>
                      <TabsTab value="invoices">Invoices</TabsTab>
                      <TabsTab value="limits">Limits</TabsTab>
                    </TabsList>
                  </Tabs>
                  <Card size="2">
                    <Stack gap="4">
                      <Flex align="center" justify="space-between" gap="3">
                        <Heading size="4">API requests</Heading>
                        <SegmentedControl defaultValue="week" aria-label="Date range">
                          <SegmentedItem value="day">Day</SegmentedItem>
                          <SegmentedItem value="week">Week</SegmentedItem>
                          <SegmentedItem value="month">Month</SegmentedItem>
                        </SegmentedControl>
                      </Flex>
                      <Stack gap="2">
                        <Heading size="6">62,140</Heading>
                        <Text size="2" emphasis="medium">
                          Of 100,000 included this week
                        </Text>
                      </Stack>
                      <Progress value={62} aria-label="Requests used" />
                    </Stack>
                  </Card>
                  <Card size="2">
                    <Stack gap="2">
                      <Heading size="4">Storage</Heading>
                      <Text size="2" emphasis="medium">
                        18.4 GB of 50 GB
                      </Text>
                      <Progress value={37} aria-label="Storage used" />
                    </Stack>
                  </Card>
                </Stack>
              </ShellScroll>
            </ShellContent>
          </Shell>
        </Theme>
      </div>
    </Band>
  );
}

/* ── Composition: a builder's property panel ──────────────────────────────────────────────── */

/** One group of the panel. Space alone does the grouping, so the group needs no label or rule
 *  of its own: a label sits close to its control, the fields sit two steps further apart, and
 *  the groups one step further again. */
function PanelGroup({ children }: { children: React.ReactNode }) {
  return <Stack gap="5">{children}</Stack>;
}

/* ── Composition: a design tool, built with Kookie ─────────────────────────────────────────── */

/** One section of the 3D editor's inspector: its title and its actions on one line, its controls
 *  under it, and a hairline under the section unless it is the last. */
function InspectorSection({
  title,
  action,
  last,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  last?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <>
      <Stack gap="4">
        <Flex align="center" justify="space-between">
          <Text size="3" weight="medium">
            {title}
          </Text>
          {action ? <Flex align="center">{action}</Flex> : null}
        </Flex>
        {children}
      </Stack>
      {last ? null : <Separator />}
    </>
  );
}

/** A quiet icon button for a section's title line or a caption's end. */
function PanelAction({
  label,
  icon,
  pressed,
}: {
  label: string;
  icon: typeof PlusSignIcon;
  pressed?: boolean;
}) {
  return (
    <Button
      iconOnly
      emphasis={pressed ? "medium" : "quiet"}
      aria-label={label}
      aria-pressed={pressed}
    >
      <HugeiconsIcon icon={icon} strokeWidth={iconStroke} aria-hidden />
    </Button>
  );
}

/** A caption with an action at its end, over the control it names. */
function CaptionedField({
  label,
  action,
  children,
}: {
  label: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Field>
      <Flex align="center" justify="space-between">
        <FieldLabel>{label}</FieldLabel>
        {action}
      </Flex>
      {children}
    </Field>
  );
}

function AddButton({ label }: { label: string }) {
  return (
    <Button iconOnly emphasis="quiet" aria-label={label}>
      <HugeiconsIcon icon={PlusSignIcon} strokeWidth={iconStroke} aria-hidden />
    </Button>
  );
}

const COMPOSITION_SCENE: readonly TreeNode[] = [
  {
    id: "camera",
    label: "Camera",
    leading: (
      <HugeiconsIcon icon={Camera01Icon} strokeWidth={iconStroke} aria-hidden />
    ),
  },
  {
    id: "sun",
    label: "Sun",
    leading: (
      <HugeiconsIcon icon={Sun03Icon} strokeWidth={iconStroke} aria-hidden />
    ),
  },
  {
    id: "room",
    label: "Living room",
    leading: (
      <HugeiconsIcon icon={Folder01Icon} strokeWidth={iconStroke} aria-hidden />
    ),
    children: [
      {
        id: "sofa",
        label: "Sofa",
        leading: (
          <HugeiconsIcon
            icon={Sofa01Icon}
            strokeWidth={iconStroke}
            aria-hidden
          />
        ),
      },
      {
        id: "table",
        label: "Coffee table",
        leading: (
          <HugeiconsIcon icon={CubeIcon} strokeWidth={iconStroke} aria-hidden />
        ),
      },
      {
        id: "rug",
        label: "Rug",
        leading: (
          <HugeiconsIcon icon={CubeIcon} strokeWidth={iconStroke} aria-hidden />
        ),
      },
      {
        id: "wall",
        label: "Media wall",
        leading: (
          <HugeiconsIcon icon={CubeIcon} strokeWidth={iconStroke} aria-hidden />
        ),
      },
    ],
  },
];

const AXIS_TONES = { X: "green", Y: "blue", Z: "destructive" } as const;

/** X, Y and Z in one joined field, each axis letter a scrub handle in its axis colour. */
function AxisFields({
  label,
  values,
}: {
  label: string;
  values: [number, number, number];
}) {
  return (
    <NumberFieldGroup label={label}>
      {(["X", "Y", "Z"] as const).map((axis, i) => (
        <NumberField
          key={axis}
          scrub={
            <Text size="2" tone={AXIS_TONES[axis]}>
              {axis}
            </Text>
          }
          aria-label={axis}
          defaultValue={values[i]}
        />
      ))}
    </NumberFieldGroup>
  );
}

const MATERIALS = [
  { id: "boucle", name: "Bouclé, grey", colour: "#8d8b86" },
  { id: "oak", name: "Oak, smoked", colour: "#4a3a2c" },
  { id: "linen", name: "Linen, sand", colour: "#cbbfa8" },
];

/** A material's name after its colour, a round swatch, as the picker and its list show it. */
function MaterialLabel({ name, colour }: { name: string; colour: string }) {
  return (
    <Flex align="center" gap="2">
      <span
        className="kd-band-swatch"
        style={{ "--kd-swatch": colour } as React.CSSProperties}
      />
      {name}
    </Flex>
  );
}

/** One material on the object: a field-height picker, its swatch inset like a field's icon. */
function MaterialRow({ value }: { value: string }) {
  const items = Object.fromEntries(
    MATERIALS.map((m) => [
      m.id,
      <MaterialLabel key={m.id} name={m.name} colour={m.colour} />,
    ]),
  );
  return (
    <Field>
      <Select defaultValue={value} items={items}>
        <SelectTrigger aria-label="Material" />
        <SelectContent>
          {MATERIALS.map((m) => (
            <SelectItem key={m.id} value={m.id}>
              <MaterialLabel name={m.name} colour={m.colour} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/** The Composition chapter's figure: a 3D editor, laid out like Womp's object panel (2026-11-04,
 *  Kushagra: "We can show a 3D scene, and show womp like controls"). The scene's objects on the
 *  left, the render with the sofa selected in the middle, and the sofa's inspector on the right:
 *  Form, Material and Transform, each section one question, one grid, one size, actions at the end
 *  of a title line. The densest pane in the window, composed. */
/** The Composition chapter's 3D editor, on its own so it can be drawn at any window size. */
export function Composition3DApp() {
  return (
    <Shell
      contained
      className="kd-band-shell kd-laptop-shell"
      style={
        {
          "--shell-sidebar-w": "232px",
          "--shell-inspector-w": "288px",
        } as React.CSSProperties
      }
    >
      <ShellSidebar
        aria-label="Scene"
        defaultOpen
        presentation="fixed"
        flush
      >
        <ShellPaneHeader>
          <Toolbar backdrop>
            <ToolbarTitle>Scene</ToolbarTitle>
            <ToolbarButton iconOnly aria-label="Add object">
              <HugeiconsIcon
                icon={PlusSignIcon}
                strokeWidth={iconStroke}
                aria-hidden
              />
            </ToolbarButton>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Tree
            items={COMPOSITION_SCENE}
            defaultExpandedIds={["room"]}
            defaultSelectedIds={["sofa"]}
            aria-label="Scene"
          />
        </ShellScroll>
      </ShellSidebar>
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarOverflow label="More tools">
              <ToolbarGroup>
                <ToolbarButton iconOnly aria-label="Move">
                  <HugeiconsIcon
                    icon={Move01Icon}
                    strokeWidth={iconStroke}
                    aria-hidden
                  />
                </ToolbarButton>
                <ToolbarButton iconOnly aria-label="Rotate">
                  <HugeiconsIcon
                    icon={Rotate01Icon}
                    strokeWidth={iconStroke}
                    aria-hidden
                  />
                </ToolbarButton>
                <ToolbarButton iconOnly aria-label="Scale">
                  <HugeiconsIcon
                    icon={ArrowExpand01Icon}
                    strokeWidth={iconStroke}
                    aria-hidden
                  />
                </ToolbarButton>
              </ToolbarGroup>
              <ToolbarOverflowItem rank={1}>
                <ToolbarButton emphasis="loud">Render</ToolbarButton>
              </ToolbarOverflowItem>
            </ToolbarOverflow>
          </Toolbar>
        </ShellPaneHeader>
        <div className="kd-band-viewport">
          <img src="/living-room.jpg" alt="" />
          <span className="kd-band-viewport-selection" />
        </div>
        <ShellPaneFooter float>
          <Toolbar backdrop>
            <ToolbarGroup>
              <ToolbarButton iconOnly aria-label="Undo">
                <HugeiconsIcon
                  icon={Undo02Icon}
                  strokeWidth={iconStroke}
                  aria-hidden
                />
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="Redo">
                <HugeiconsIcon
                  icon={Redo02Icon}
                  strokeWidth={iconStroke}
                  aria-hidden
                />
              </ToolbarButton>
            </ToolbarGroup>
            <ToolbarButton>Camera</ToolbarButton>
          </Toolbar>
        </ShellPaneFooter>
      </ShellContent>
      <ShellInspector
        aria-label="Properties"
        defaultOpen
        presentation="fixed"
        flush
      >
        <ShellPaneHeader>
          <Toolbar backdrop>
            <SegmentedControl defaultValue="object" aria-label="Panel">
              <SegmentedItem value="object" aria-label="Object">
                <HugeiconsIcon
                  icon={CubeIcon}
                  strokeWidth={iconStroke}
                  aria-hidden
                />
              </SegmentedItem>
              <SegmentedItem value="camera" aria-label="Camera">
                <HugeiconsIcon
                  icon={Camera01Icon}
                  strokeWidth={iconStroke}
                  aria-hidden
                />
              </SegmentedItem>
              <SegmentedItem value="scene" aria-label="Environment">
                <HugeiconsIcon
                  icon={Globe02Icon}
                  strokeWidth={iconStroke}
                  aria-hidden
                />
              </SegmentedItem>
              <SegmentedItem value="effects" aria-label="Effects">
                <HugeiconsIcon
                  icon={SparklesIcon}
                  strokeWidth={iconStroke}
                  aria-hidden
                />
              </SegmentedItem>
            </SegmentedControl>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="5">
            <InspectorSection title="Form">
              <Field>
                <FieldLabel>Shape</FieldLabel>
                <Select
                  defaultValue="cube"
                  items={{
                    cube: "Cube",
                    sphere: "Sphere",
                    cylinder: "Cylinder",
                  }}
                >
                  <SelectTrigger />
                  <SelectContent>
                    <SelectItem value="cube">Cube</SelectItem>
                    <SelectItem value="sphere">Sphere</SelectItem>
                    <SelectItem value="cylinder">Cylinder</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Combine</FieldLabel>
                <SegmentedControl defaultValue="add" aria-label="Combine">
                  <SegmentedItem value="add" aria-label="Add">
                    <HugeiconsIcon
                      icon={SquaresUniteIcon}
                      strokeWidth={iconStroke}
                      aria-hidden
                    />
                  </SegmentedItem>
                  <SegmentedItem value="subtract" aria-label="Subtract">
                    <HugeiconsIcon
                      icon={SquaresSubtractIcon}
                      strokeWidth={iconStroke}
                      aria-hidden
                    />
                  </SegmentedItem>
                  <SegmentedItem value="split" aria-label="Split">
                    <HugeiconsIcon
                      icon={PieChartIcon}
                      strokeWidth={iconStroke}
                      aria-hidden
                    />
                  </SegmentedItem>
                  <SegmentedItem value="intersect" aria-label="Intersect">
                    <HugeiconsIcon
                      icon={SquaresIntersectIcon}
                      strokeWidth={iconStroke}
                      aria-hidden
                    />
                  </SegmentedItem>
                </SegmentedControl>
              </Field>
              <Grid columns="repeat(2, minmax(0, 1fr))" gap="3">
                <Field>
                  <FieldLabel>Goop</FieldLabel>
                  <NumberField
                    scrub={
                      <HugeiconsIcon
                        icon={DropletIcon}
                        strokeWidth={iconStroke}
                        aria-hidden
                      />
                    }
                    aria-label="Goop"
                    defaultValue={0}
                  />
                </Field>
                <Field>
                  <FieldLabel>Roundness</FieldLabel>
                  <NumberField
                    scrub={
                      <HugeiconsIcon
                        icon={CircleDashedIcon}
                        strokeWidth={iconStroke}
                        aria-hidden
                      />
                    }
                    aria-label="Roundness"
                    defaultValue={8}
                  />
                </Field>
              </Grid>
            </InspectorSection>
            <InspectorSection
              title="Material"
              action={
                <>
                  <PanelAction label="Library" icon={GridViewIcon} />
                  <PanelAction label="Shuffle" icon={ShuffleIcon} />
                  <PanelAction label="Add material" icon={PlusSignIcon} />
                </>
              }
            >
              <MaterialRow value="boucle" />
            </InspectorSection>
            <ScrolledTo />
            <InspectorSection
              title="Transform"
              action={
                <>
                  <PanelAction label="Mirror" icon={MirrorIcon} />
                  <PanelAction
                    label="World space"
                    icon={Globe02Icon}
                    pressed
                  />
                </>
              }
            >
              <CaptionedField
                label="Position (m)"
                action={
                  <PanelAction label="Link axes" icon={Unlink02Icon} />
                }
              >
                <AxisFields
                  label="Position"
                  values={[1.2, 0.3, 0.8]}
                />
              </CaptionedField>
              <CaptionedField
                label="Rotation (°)"
                action={
                  <PanelAction label="Link axes" icon={Unlink02Icon} />
                }
              >
                <AxisFields label="Rotation" values={[0, 35, 0]} />
              </CaptionedField>
              <CaptionedField
                label="Size (m)"
                action={
                  <PanelAction label="Link axes" icon={Unlink02Icon} />
                }
              >
                <AxisFields label="Size" values={[2.8, 0.7, 1.6]} />
              </CaptionedField>
            </InspectorSection>
            <InspectorSection
              title="Mirror"
              action={
                <PanelAction label="Add mirror" icon={PlusSignIcon} />
              }
              last
            />
          </Stack>
        </ShellScroll>
      </ShellInspector>
    </Shell>
  );
}

/** The pages in the sidebar, in two groups. */
const NOTES_GROUPS = [
  {
    label: "Travel",
    pages: [{ title: "Valencia in July", current: true }, { title: "Lisbon weekend" }, { title: "Packing list" }],
  },
  { label: "Shared", pages: [{ title: "Studio offsite" }, { title: "Design reviews" }] },
  { label: "Personal", pages: [{ title: "Journal" }, { title: "Reading list" }, { title: "Recipes" }] },
] as const;

/** The page's properties, as a notes app lists them under the title: an icon, a label, a value. */
const NOTES_PROPS = [
  { icon: Calendar03Icon, label: "Dates", value: "14 to 23 July" },
  { icon: Location01Icon, label: "Stay", value: "Ruzafa, near the market" },
  { icon: Money03Icon, label: "Budget", value: "€1,800 for two" },
] as const;

/** The comments on the page, in the panel beside it. */
const NOTES_COMMENTS = [
  { who: "Shruti", initials: "SB", when: "2h", text: "Can we move the beach to Thursday? Wednesday looks windy." },
  { who: "Kushagra", initials: "KD", when: "1h", text: "Done. I'll book the Albufera boat for Tuesday after lunch." },
] as const;

/** The trip's plan, one row a day. Status words carry their meaning; the tone only adds to it. */
const NOTES_PLAN = [
  { day: "Mon 14", time: "10:00", plan: "Old town and the cathedral", area: "Ciutat Vella", status: "Booked" },
  { day: "Tue 15", time: "13:30", plan: "Paella lunch in El Palmar", area: "Albufera", status: "To book" },
  { day: "Wed 16", time: "All day", plan: "City of Arts and Sciences", area: "Quatre Carreres", status: "Booked" },
  { day: "Thu 17", time: "All day", plan: "Beach day", area: "Malvarrosa", status: "Idea" },
] as const;

const NOTES_TONE = { Booked: "success", "To book": "warning", Idea: undefined } as const;

/** The Composition chapter's main image (2026-11-06). A notes app with classic Notion's structure,
 *  drawn as Kookie ("WE DONT WANT TO COPY THEIR UI AS IS"): a page tree on the left, one page at
 *  reading width with a big title, a line of text, a photo and a table. Kookie's own look: a
 *  floating glass header with the page's one action, Hugeicons, Kookie's type ranks, and the
 *  photo inside the page rather than a banner. The chapter's rules are the picture: one loud
 *  action, groups made by space, ranks by size, and every block on one edge. */
export function CompositionApp() {
  const icon = (glyph: typeof Calendar03Icon) => <HugeiconsIcon icon={glyph} strokeWidth={iconStroke} aria-hidden />;
  return (
    <Shell contained className="kd-band-shell kd-laptop-shell kd-notes-shell">
      <ShellSidebar aria-label="Pages" defaultOpen presentation="fixed" flush>
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Notes</ToolbarTitle>
            <ToolbarButton iconOnly aria-label="New page">
              <PlusIcon />
            </ToolbarButton>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          {/* No gap of its own: the nav groups space themselves, one even step apart. */}
          <Stack gap="0" className="kd-wide">
            <ShellNavGroup>
              <ShellNavItem leading={<SearchIcon />}>Search</ShellNavItem>
              <ShellNavItem leading={icon(Clock01Icon)}>Recent</ShellNavItem>
              <ShellNavItem leading={<SettingsIcon />}>Settings</ShellNavItem>
            </ShellNavGroup>
            {NOTES_GROUPS.map((group) => (
              <ShellNavGroup key={group.label} label={group.label}>
                {group.pages.map((page) => (
                  <ShellNavItem key={page.title} current={"current" in page} leading={<FileIcon />}>
                    {page.title}
                  </ShellNavItem>
                ))}
              </ShellNavGroup>
            ))}
          </Stack>
        </ShellScroll>
      </ShellSidebar>
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarTitle>Travel</ToolbarTitle>
            <Flex align="center" gap="2">
              <ToolbarGroup>
                <ToolbarButton iconOnly aria-label="Add to favourites">
                  {icon(StarIcon)}
                </ToolbarButton>
                <ToolbarButton iconOnly aria-label="More">
                  <MoreIcon />
                </ToolbarButton>
              </ToolbarGroup>
              <ToolbarButton emphasis="loud">Share</ToolbarButton>
            </Flex>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll>
          <Stack gap="7" className="kd-notes-page">
            <Stack gap="5" className="kd-wide">
              <Stack gap="3" className="kd-wide">
                <Text size="2" emphasis="medium">
                  Edited by Kushagra, 1 hour ago
                </Text>
                <Heading size="8">Valencia in July</Heading>
              </Stack>
              {/* The properties: a label column and a value column, on one baseline each. */}
              <div className="kd-notes-props">
                {NOTES_PROPS.map((prop) => (
                  <React.Fragment key={prop.label}>
                    <Flex align="center" gap="2">
                      <Text size="3" emphasis="medium" className="kd-notes-prop-icon">
                        <HugeiconsIcon icon={prop.icon} size={16} strokeWidth={iconStroke} aria-hidden />
                      </Text>
                      <Text size="3" emphasis="medium">
                        {prop.label}
                      </Text>
                    </Flex>
                    <Text size="3">{prop.value}</Text>
                  </React.Fragment>
                ))}
                <Flex align="center" gap="2">
                  <Text size="3" emphasis="medium" className="kd-notes-prop-icon">
                    <HugeiconsIcon icon={Tag01Icon} size={16} strokeWidth={iconStroke} aria-hidden />
                  </Text>
                  <Text size="3" emphasis="medium">
                    Tags
                  </Text>
                </Flex>
                <Flex gap="2">
                  <Chip>Spain</Chip>
                  <Chip>Summer</Chip>
                  <Chip>Food</Chip>
                </Flex>
              </div>
            </Stack>
            <Separator />
            <Text size="3">Ten days in the city: the old town, the beach, and one long lunch by the lake.</Text>
            <img src="/figures/export/old-town.webp" alt="" className="kd-notes-photo" />
            <Stack gap="4" className="kd-wide">
              <Flex align="center" justify="space-between" gap="3" className="kd-wide">
                <Heading size="6">Plan</Heading>
                <Flex align="center" gap="2">
                  <SegmentedControl defaultValue="table" aria-label="View">
                    <SegmentedItem value="table">Table</SegmentedItem>
                    <SegmentedItem value="calendar">Calendar</SegmentedItem>
                  </SegmentedControl>
                  <Button iconOnly aria-label="Add a day">
                    <PlusIcon />
                  </Button>
                </Flex>
              </Flex>
              <Table aria-label="Plan">
                <TableHeader>
                  <TableRow>
                    <TableHead>Day</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {NOTES_PLAN.map((row) => {
                    const tone = NOTES_TONE[row.status];
                    return (
                      <TableRow key={row.day}>
                        <TableCell>{row.day}</TableCell>
                        <TableCell>{row.time}</TableCell>
                        <TableCell>{row.plan}</TableCell>
                        <TableCell>{row.area}</TableCell>
                        <TableCell>
                          <Chip {...(tone ? { tone } : {})}>{row.status}</Chip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Stack>
          </Stack>
        </ShellScroll>
      </ShellContent>
      <ShellInspector aria-label="Comments" defaultOpen presentation="fixed" flush>
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Comments</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="6" className="kd-wide">
            {NOTES_COMMENTS.map((c) => (
              <Stack key={c.who} gap="2" className="kd-wide">
                <Flex align="center" gap="2">
                  <Avatar fallback={c.initials} size="2" />
                  <Text size="2" weight="medium">
                    {c.who}
                  </Text>
                  <Text size="2" emphasis="medium">
                    {c.when}
                  </Text>
                </Flex>
                <Text size="3">{c.text}</Text>
              </Stack>
            ))}
          </Stack>
        </ShellScroll>
        <ShellPaneFooter>
          <TextField aria-label="Comment" placeholder="Add a comment" className="kd-wide" />
        </ShellPaneFooter>
      </ShellInspector>
    </Shell>
  );
}

/** The Composition chapter's main image (2026-11-08, Kushagra: "how is the image you did showing
 *  the points written on the page"). A screen people know, three panes, drawn in shapes, every
 *  rule on the page applied and none labelled: one loud action per pane, groups made by space,
 *  one edge in each pane, a title two ranks above its lines, colour only where it means
 *  something, and controls doing one job at one size. */
export function CompositionFigure() {
  return (
    <Band name="CompositionFigure">
      <WF.Window>
        <WF.Pane width="calc(5 * var(--layout-space-7))">
          <WF.Control icon />
          <WF.Group gap="1">
            <WF.Item current />
            <WF.Item />
            <WF.Item />
          </WF.Group>
          <WF.Group gap="1">
            <WF.Label size="1" />
            <WF.Item />
            <WF.Item />
          </WF.Group>
        </WF.Pane>
        <WF.Pane>
          <WF.Group row between>
            <WF.Label size="4" />
            <WF.Control icon loud />
          </WF.Group>
          <WF.Box ratio="21 / 8" />
          <WF.Group row gap="3" fill>
            <WF.Box ratio="1" />
            <WF.Box ratio="1" />
            <WF.Box ratio="1" />
          </WF.Group>
        </WF.Pane>
        <WF.Pane width="calc(6 * var(--layout-space-7))">
          <WF.Label size="3" />
          <WF.Group gap="3" fill>
            <WF.Label size="1" />
            <WF.Control field wide />
            <WF.Control field wide />
          </WF.Group>
          <WF.Group gap="3" fill>
            <WF.Label size="1" />
            <WF.Group row gap="2" fill>
              <WF.Control />
              <WF.Control />
            </WF.Group>
          </WF.Group>
        </WF.Pane>
      </WF.Window>
    </Band>
  );
}

/* ── Appearance: one settings window in light and dark ───────────────────────────────────── */

/** A notes app's appearance settings, written once. The figure draws it twice, in a light and a
 *  dark Theme, side by side. */
function AppearanceSettings() {
  return (
    <Shell contained className="kd-band-shell">
      <ShellContent>
        <ShellPaneHeader>
          <Toolbar backdrop>
            <ToolbarTitle>Appearance</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <GroupedList aria-label="Settings">
          <Stack gap="5">
            <RowGroup label="Display">
              <Setting label="Mode">
                <Select defaultValue="auto" items={{ light: "Light", dark: "Dark", auto: "Automatic" }}>
                  <SelectTrigger />
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="auto">Automatic</SelectItem>
                  </SelectContent>
                </Select>
              </Setting>
              <Setting label="Increase contrast">
                <Switch aria-label="Increase contrast" />
              </Setting>
              <Setting label="Reduce transparency">
                <Switch aria-label="Reduce transparency" />
              </Setting>
            </RowGroup>
            <RowGroup label="Editor">
              <Setting label="Text size">
                <Select defaultValue="default" items={{ small: "Small", default: "Default", large: "Large" }}>
                  <SelectTrigger />
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              </Setting>
              <Setting label="Show word count">
                <Switch defaultChecked aria-label="Show word count" />
              </Setting>
            </RowGroup>
          </Stack>
        </GroupedList>
      </ShellContent>
    </Shell>
  );
}

/** The Appearance chapter's figure. The same settings screen on two phones, light and dark, at
 *  one scale. Phones and not windows, because two desktop windows at their real shape don't fit
 *  side by side, and a window squeezed into a tall strip is not a window (FIGURES.md). */
export function AppearanceFigure() {
  return (
    <Band name="AppearanceFigure">
      <ScaleToBand className="kd-band-devices">
        {(["light", "dark"] as const).map((mode) => (
          <Theme key={mode} appearance={mode} className="kd-band-phone">
            <Theme size="2" pointer="coarse" className="kd-band-phone-screen kd-band-page">
              <AppearanceSettings />
              <PhoneAddressBar url="kookie.studio/settings" />
              <span className="kd-band-home-indicator" />
            </Theme>
          </Theme>
        ))}
      </ScaleToBand>
    </Band>
  );
}

/* ── Colour: a calendar week ─────────────────────────────────────────────────────────────── */

type Calendar = "blue" | "green";

const WEEK: readonly { day: string; date: string; today?: boolean; events: readonly [string, Calendar][] }[] = [
  { day: "Mon", date: "3", events: [["Standup", "blue"], ["Design review", "blue"], ["Gym", "green"]] },
  { day: "Tue", date: "4", today: true, events: [["Standup", "blue"], ["Lunch", "green"], ["Roadmap", "blue"]] },
  { day: "Wed", date: "5", events: [["Standup", "blue"], ["Dentist", "green"]] },
  { day: "Thu", date: "6", events: [["Standup", "blue"], ["Hiring sync", "blue"], ["Climbing", "green"]] },
  { day: "Fri", date: "7", events: [["Demo day", "blue"], ["Dinner", "green"]] },
];

/** The Colour chapter's figure: a calendar week. The colour is the information: blue is the
 *  work calendar and green the personal one, two families used as data. Today is the accent,
 *  and so is the one action. Three tones on the surface, and every event says its name. */
export function ColourFigure() {
  return (
    <Band name="ColourFigure">
      <div className="kd-device">
        <Theme size="2" className="kd-band-window">
          <BrowserBar kind="desktop" url="kookie.studio/calendar" />
          <Shell contained className="kd-band-shell">
            <ShellContent>
              <ShellPaneHeader>
                <Toolbar>
                  <ToolbarTitle>November</ToolbarTitle>
                  <ToolbarButton emphasis="loud">New event</ToolbarButton>
                </Toolbar>
              </ShellPaneHeader>
              <ShellScroll>
                <Grid columns="repeat(5, minmax(0, 1fr))" gap="2">
                  {WEEK.map(({ day, date, today, events }) => (
                    <Stack key={day} gap="3">
                      <Flex align="center" gap="2">
                        <Text size="2" emphasis="medium">
                          {day}
                        </Text>
                        {today ? <Badge size="2">{date}</Badge> : <Text size="2">{date}</Text>}
                      </Flex>
                      <Stack gap="2">
                        {events.map(([title, calendar]) => (
                          <Button key={title} tone={calendar} className="kd-band-event">
                            {title}
                          </Button>
                        ))}
                      </Stack>
                    </Stack>
                  ))}
                </Grid>
              </ShellScroll>
            </ShellContent>
          </Shell>
        </Theme>
      </div>
    </Band>
  );
}

/* ── Depth: a task board ──────────────────────────────────────────────────────────────────── */

const BOARD: readonly { column: string; tasks: readonly string[] }[] = [
  { column: "To do", tasks: ["Launch post", "Team pricing", "Export dialog", "Demo video"] },
  { column: "Doing", tasks: ["Onboarding", "Invoice emails", "Status page"] },
  { column: "Done", tasks: ["Dark mode", "Shortcuts", "Search"] },
];

/** The Depth chapter's figure: a task board in an elevated app. The cards sit above the board,
 *  so they cast a shadow, and so does the one loud button. The column labels and the board
 *  itself stay flat on the page. */
export function DepthFigure() {
  return (
    <Band name="DepthFigure">
      <div className="kd-device">
        <Theme size="2" depth="elevated" className="kd-band-window">
          <BrowserBar kind="desktop" url="kookie.studio/board" />
          <Shell contained className="kd-band-shell">
            <ShellContent>
              <ShellPaneHeader>
                <Toolbar>
                  <ToolbarTitle>Launch</ToolbarTitle>
                  <ToolbarButton emphasis="loud">New task</ToolbarButton>
                </Toolbar>
              </ShellPaneHeader>
              <ShellScroll>
                <Grid columns="repeat(3, minmax(0, 1fr))" gap="5">
                  {BOARD.map(({ column, tasks }) => (
                    <Stack key={column} gap="3">
                      <Text size="2" emphasis="medium">
                        {column}
                      </Text>
                      <Stack gap="2">
                        {tasks.map((task) => (
                          <Card key={task} size="1">
                            <Text size="2">{task}</Text>
                          </Card>
                        ))}
                      </Stack>
                    </Stack>
                  ))}
                </Grid>
              </ShellScroll>
            </ShellContent>
          </Shell>
        </Theme>
      </div>
    </Band>
  );
}

/* ── Icons: a notes app ───────────────────────────────────────────────────────────────────── */

const ComposeIcon = () => <HugeiconsIcon icon={NoteEditIcon} strokeWidth={iconStroke} aria-hidden />;

function Note({ title, preview }: { title: string; preview: string }) {
  return (
    <Row render={<div />}>
      <Stack gap="1">
        <Text size="2" weight="medium">
          {title}
        </Text>
        <Text size="2" emphasis="medium" className="kd-band-truncate">
          {preview}
        </Text>
      </Stack>
    </Row>
  );
}

/** The Icons chapter's figure: a notes app. An icon earns its place twice. Beside a word in the
 *  folder list, it helps the eye find the row. Alone in the toolbar, it stands for an action
 *  people already know: search and a new note. The notes themselves are words, because there an
 *  icon would do no job. */
export function IconsFigure() {
  return (
    <Band name="IconsFigure">
      <div className="kd-device">
        <Theme size="2" className="kd-band-window">
          <BrowserBar kind="desktop" url="kookie.studio/notes" />
          <Shell contained className="kd-band-shell" style={{ "--shell-sidebar-w": "216px" } as React.CSSProperties}>
            <ShellSidebar aria-label="Folders" defaultOpen presentation="fixed" flush>
              <ShellPaneHeader>
                <Toolbar backdrop>
                  <ToolbarTitle>Folders</ToolbarTitle>
                </Toolbar>
              </ShellPaneHeader>
              <ShellScroll fade>
                <Stack gap="1">
                  <ShellNavItem leading={<FolderIcon />} trailing={<Text size="2" emphasis="medium">48</Text>}>
                    All notes
                  </ShellNavItem>
                  <ShellNavItem leading={<FolderIcon />} trailing={<Text size="2" emphasis="medium">12</Text>} current>
                    Travel
                  </ShellNavItem>
                  <ShellNavItem leading={<FolderIcon />} trailing={<Text size="2" emphasis="medium">21</Text>}>
                    Work
                  </ShellNavItem>
                  <ShellNavItem leading={<UsersIcon />} trailing={<Text size="2" emphasis="medium">6</Text>}>
                    Shared
                  </ShellNavItem>
                  <ShellNavItem leading={<TrashIcon />} trailing={<Text size="2" emphasis="medium">3</Text>}>
                    Deleted
                  </ShellNavItem>
                </Stack>
              </ShellScroll>
            </ShellSidebar>
            <ShellContent>
              <ShellPaneHeader>
                <Toolbar backdrop>
                  <ToolbarTitle>Travel</ToolbarTitle>
                  <ToolbarGroup>
                    <ToolbarButton iconOnly aria-label="Search">
                      <SearchIcon />
                    </ToolbarButton>
                    <ToolbarButton iconOnly aria-label="New note">
                      <ComposeIcon />
                    </ToolbarButton>
                  </ToolbarGroup>
                </Toolbar>
              </ShellPaneHeader>
              <ShellScroll>
                <Stack gap="1">
                  <Note title="Lisbon trip" preview="Flights land at 9:40" />
                  <Separator />
                  <Note title="Packing list" preview="Charger, adapter, rain jacket" />
                  <Separator />
                  <Note title="Porto restaurants" preview="Book Cantinho for Saturday" />
                  <Separator />
                  <Note title="Kyoto, spring" preview="Temples before nine, then the market" />
                  <Separator />
                  <Note title="Visa documents" preview="Photos, bank letter, booking" />
                </Stack>
              </ShellScroll>
            </ShellContent>
          </Shell>
        </Theme>
      </div>
    </Band>
  );
}

/* ── Interaction: a sign-in form, the email field focused ─────────────────────────────────── */

/** The Interaction chapter's figure. The figure is inert, so the email field wears the focus
 *  ring through a figure class that draws the ring's own tokens, not through real focus. */
export function InteractionFigure() {
  return (
    <Band name="InteractionFigure">
      <div className="kd-device">
        <Theme size="2" className="kd-band-window">
          <BrowserBar kind="desktop" url="kookie.studio/sign-in" />
          <Shell contained className="kd-band-shell">
            <ShellContent>
              <ShellPaneHeader>
                <Toolbar>
                  <ToolbarTitle>Northwind</ToolbarTitle>
                  <ToolbarButton>Create account</ToolbarButton>
                </Toolbar>
              </ShellPaneHeader>
              <div className="kd-band-canvas kd-band-canvas-form">
                <Card size="2" className="kd-band-form">
                  <Stack gap="6">
                    <Heading size="5">Sign in</Heading>
                    <Stack gap="4">
                      <Field>
                        <FieldLabel>Email</FieldLabel>
                        <TextField defaultValue="maya@northwind.co" className="kd-band-focused" />
                      </Field>
                      <Field>
                        <Flex align="center" justify="space-between">
                          <FieldLabel>Password</FieldLabel>
                          <Link href="#" size="2">
                            Forgot password?
                          </Link>
                        </Flex>
                        <TextField type="password" aria-label="Password" />
                      </Field>
                    </Stack>
                    <Button emphasis="loud">Sign in</Button>
                  </Stack>
                </Card>
              </div>
            </ShellContent>
          </Shell>
        </Theme>
      </div>
    </Band>
  );
}

/* ── Materials: a photo viewer ────────────────────────────────────────────────────────────── */

const hugeGlyph = (icon: typeof FavouriteIcon) =>
  function Glyph() {
    return <HugeiconsIcon icon={icon} strokeWidth={iconStroke} aria-hidden />;
  };
const ShareGlyph = hugeGlyph(Share08Icon);
const FavouriteGlyph = hugeGlyph(FavouriteIcon);
const InfoGlyph = hugeGlyph(InformationCircleIcon);
const BookmarkGlyph = hugeGlyph(BookmarkAdd01Icon);
const TextSizeGlyph = hugeGlyph(TextFontIcon);

/** The Materials chapter's figure: a museum app showing a painting. Content passes behind the toolbar, which is
 *  the one place glass belongs, so the band floats over the painting with a backdrop. */
export function MaterialsFigure() {
  return (
    <Band name="MaterialsFigure">
      {/* Wireframe (2026-11-08, Kushagra: "The material image is close but use wireframes"): the
          page is grey shapes, and the one real thing is the subject, the glass toolbar floating
          over them, so the shapes bend and show through it. */}
      <Theme size="2" material="6" className="kd-wf-sheet">
        <div className="kd-wf-under">
          <WF.Box ratio="21 / 9" />
          <WF.Group row gap="3" fill>
            <WF.Box ratio="1" />
            <WF.Box ratio="1" />
            <WF.Box ratio="1" />
          </WF.Group>
        </div>
        <Toolbar backdrop className="kd-wf-float">
          <ToolbarButton iconOnly aria-label="Back to collection">
            <ArrowLeftIcon />
          </ToolbarButton>
          <ToolbarGroup>
            <ToolbarButton iconOnly aria-label="Favourite">
              <FavouriteGlyph />
            </ToolbarButton>
            <ToolbarButton iconOnly aria-label="Info">
              <InfoGlyph />
            </ToolbarButton>
            <ToolbarButton iconOnly aria-label="Share">
              <ShareGlyph />
            </ToolbarButton>
          </ToolbarGroup>
        </Toolbar>
      </Theme>
    </Band>
  );
}

/* ── Typography: an article in a reader ───────────────────────────────────────────────────── */

/** The Typography chapter's figure: an article in a reader app. Rank comes from size and
 *  colour, never bold: the page title, a muted meta line, body text, and a section heading two
 *  steps above the body. */
export function TypographyFigure() {
  return (
    <Band name="TypographyFigure">
      <div className="kd-device">
        <Theme size="2" className="kd-band-window">
          <BrowserBar kind="desktop" url="kookie.studio/journal" />
          <Shell contained className="kd-band-shell">
            <ShellContent>
              <ShellPaneHeader>
                <Toolbar backdrop>
                  <ToolbarButton iconOnly aria-label="Back">
                    <ArrowLeftIcon />
                  </ToolbarButton>
                  <ToolbarGroup>
                    <ToolbarButton iconOnly aria-label="Text size">
                      <TextSizeGlyph />
                    </ToolbarButton>
                    <ToolbarButton iconOnly aria-label="Save">
                      <BookmarkGlyph />
                    </ToolbarButton>
                  </ToolbarGroup>
                </Toolbar>
              </ShellPaneHeader>
              <ShellScroll>
                <Stack gap="6">
                  <Stack gap="3">
                    <Heading size="8">The slow way to Porto</Heading>
                    <Text size="2" emphasis="medium">
                      Ana Ribeiro, 6 min read
                    </Text>
                  </Stack>
                  <Text size="3">
                    The train from Lisbon takes three hours and costs less than the taxi to the
                    airport. You trade the queue for a window seat and the Atlantic on your left.
                  </Text>
                  <Stack gap="3">
                    <Heading size="6">Book the Alfa Pendular</Heading>
                    <Text size="3">
                      Seats open sixty days ahead. Take carriage 4 for the sea side, and the
                      early train for the light.
                    </Text>
                  </Stack>
                </Stack>
              </ShellScroll>
            </ShellContent>
          </Shell>
        </Theme>
      </div>
    </Band>
  );
}

/* ── Do and don't: the same real screen twice ─────────────────────────────────────────────── */

/** A pair of phones for a rule a reader judges by eye: the same screen built wrong and right,
 *  side by side at one scale, with a cross over the wrong one and a tick over the right one,
 *  the way Apple's guidelines show it. The words stay in the chapter's prose. */
function Pair({ wrong, right }: { wrong: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="kd-band-pair">
      {([
        [false, wrong],
        [true, right],
      ] as const).map(([ok, screen]) => (
        <Stack key={String(ok)} gap="4" align="center">
          <Text tone={ok ? "success" : "destructive"} render={<Flex />}>
            <HugeiconsIcon icon={ok ? Tick02Icon : Cancel01Icon} size={32} strokeWidth={iconStroke} aria-label={ok ? "Right" : "Wrong"} />
          </Text>
          <div className="kd-band-phone">
            <Theme size="2" pointer="coarse" className="kd-band-phone-screen">
              {screen}
              <PhoneAddressBar url="kookie.studio/events" />
            </Theme>
          </div>
        </Stack>
      ))}
    </div>
  );
}

function PostEditor({ actions }: { actions: React.ReactNode }) {
  return (
    <Shell contained className="kd-band-shell">
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarButton iconOnly aria-label="Close">
              <XGlyph />
            </ToolbarButton>
            <Flex align="center" gap="2">
              {actions}
            </Flex>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll>
          <Stack gap="6">
            <Box mx="bleed" mt="bleed">
              <img src="/beds/birmingham-museums-trust-adudERb6uDM-unsplash.jpg" alt="" className="kd-band-cover-bleed" />
            </Box>
            <Stack gap="3">
              <Heading size="7">A morning at the museum</Heading>
              <Text size="3">
                The prize fight in room 4 is smaller than you expect, and the sheep in the field
                behind the ring are the best part.
              </Text>
              <Text size="3">
                Go early. By eleven the school groups arrive, and the bench in front of it is never
                free again.
              </Text>
              <Text size="3">
                The café on the ground floor does a good flat white. Take it to the balcony over
                the round room.
              </Text>
            </Stack>
          </Stack>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}

const XGlyph = hugeGlyph(Cancel01Icon);

/** Composition, one obvious action. */
export function OneActionFigure() {
  return (
    <Band name="OneActionFigure">
      <Pair
        wrong={
          <PostEditor
            actions={
              <>
                <ToolbarButton emphasis="loud">Save</ToolbarButton>
                <ToolbarButton emphasis="loud">Publish</ToolbarButton>
              </>
            }
          />
        }
        right={
          <PostEditor
            actions={
              <>
                <ToolbarButton>Save draft</ToolbarButton>
                <ToolbarButton emphasis="loud">Publish</ToolbarButton>
              </>
            }
          />
        }
      />
    </Band>
  );
}

/* ── Composition's other rules, each as the same event screen built wrong and right ───────── */

function EventPane({ header, children }: { header?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Shell contained className="kd-band-shell">
      <ShellContent>
        {header === undefined ? (
          <ShellPaneHeader>
            <Toolbar>
              <ToolbarButton iconOnly aria-label="Back">
                <ArrowLeftIcon />
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="Close">
                <XGlyph />
              </ToolbarButton>
            </Toolbar>
          </ShellPaneHeader>
        ) : (
          header
        )}
        <ShellScroll>{children}</ShellScroll>
      </ShellContent>
    </Shell>
  );
}

function EventDetails({ inside, between, title = "6", outlined }: { inside: "1" | "2" | "4"; between: "4" | "6"; title?: "4" | "6" | "7"; outlined?: boolean }) {
  const group = outlined ? "kd-band-group-outline" : undefined;
  return (
    <Stack gap={between}>
      <Stack gap={inside} className={group}>
        <Heading size={title}>Life drawing</Heading>
        <Text size="3" emphasis="medium">
          Thursday 6 November, 7 to 9 pm
        </Text>
      </Stack>
      <Stack gap={inside} className={group}>
        <Text size="2" emphasis="medium">
          Where
        </Text>
        <Text size="3">Ikon Gallery, second floor</Text>
      </Stack>
      <Stack gap={inside} className={group}>
        <Text size="2" emphasis="medium">
          About
        </Text>
        <Text size="3">
          An open session for every level, with a model, an easel each and quiet music.
        </Text>
      </Stack>
      <Stack gap={inside} className={group}>
        <Text size="2" emphasis="medium">
          Notes
        </Text>
        <Text size="3">Bring a pencil and an A3 pad. The model sits for twenty minutes at a time.</Text>
      </Stack>
      <Stack gap={inside} className={group}>
        <Text size="2" emphasis="medium">
          Price
        </Text>
        <Text size="3">£12, paid at the door</Text>
      </Stack>
      <Stack gap={inside} className={group}>
        <Text size="2" emphasis="medium">
          Going
        </Text>
        <Text size="3">Ana, Sam and 9 others</Text>
      </Stack>
    </Stack>
  );
}

/** Composition, let space do the grouping. */
export function GroupingFigure() {
  return (
    <Band name="GroupingFigure">
      <Pair
        wrong={
          <EventPane>
            <Box pt="3">
              <EventDetails inside="4" between="4" outlined />
            </Box>
          </EventPane>
        }
        right={
          <EventPane>
            <Box pt="3">
              <EventDetails inside="1" between="6" outlined />
            </Box>
          </EventPane>
        }
      />
    </Band>
  );
}

/** Composition, rank text by size. */
export function RankFigure() {
  return (
    <Band name="RankFigure">
      <Pair
        wrong={
          <EventPane>
            <EventDetails inside="1" between="6" title="4" />
          </EventPane>
        }
        right={
          <EventPane>
            <EventDetails inside="1" between="6" title="7" />
          </EventPane>
        }
      />
    </Band>
  );
}

function EventActions({ children }: { children: React.ReactNode }) {
  return (
    <EventPane>
      <Stack gap="7">
        <EventDetails inside="1" between="6" />
        <Stack gap="3">{children}</Stack>
      </Stack>
    </EventPane>
  );
}

/** Composition, use a tone for what it means. */
export function ToneFigure() {
  return (
    <Band name="ToneFigure">
      <Pair
        wrong={
          <EventActions>
            <Button tone="blue">Share</Button>
            <Button tone="green">Invite people</Button>
            <Button tone="orange">Cancel event</Button>
          </EventActions>
        }
        right={
          <EventActions>
            <Button>Share</Button>
            <Button>Invite people</Button>
            <Button tone="destructive">Cancel event</Button>
          </EventActions>
        }
      />
    </Band>
  );
}

/** Composition, same job, same size. */
export function SameSizeFigure() {
  return (
    <Band name="SameSizeFigure">
      <Pair
        wrong={
          <EventActions>
            <Flex gap="3" align="center">
              <Button size="2">Decline</Button>
              <Button size="3" emphasis="loud">
                Accept
              </Button>
            </Flex>
          </EventActions>
        }
        right={
          <EventActions>
            <Grid columns="repeat(2, minmax(0, 1fr))" gap="3">
              <Button>Decline</Button>
              <Button emphasis="loud">Accept</Button>
            </Grid>
          </EventActions>
        }
      />
    </Band>
  );
}

/** Composition, use the component that owns the job. The wrong screen's header is built by hand
 *  on purpose, so it misses the band's inset, its glass and Close. */
export function OwnsTheJobFigure() {
  return (
    <Band name="OwnsTheJobFigure">
      <Pair
        wrong={
          <EventPane
            header={
              <Flex align="center" justify="space-between" p="5">
                <Button>Back</Button>
                <Text size="3" weight="medium">
                  Event
                </Text>
                <Button>Edit</Button>
              </Flex>
            }
          >
            <EventDetails inside="1" between="6" />
          </EventPane>
        }
        right={
          <EventPane
            header={
              <ShellPaneHeader>
                <Toolbar>
                  <ToolbarButton iconOnly aria-label="Back">
                    <ArrowLeftIcon />
                  </ToolbarButton>
                  <ToolbarGroup>
                    <ToolbarButton>Edit</ToolbarButton>
                    <ToolbarButton iconOnly aria-label="Close">
                      <XGlyph />
                    </ToolbarButton>
                  </ToolbarGroup>
                </Toolbar>
              </ShellPaneHeader>
            }
          >
            <EventDetails inside="1" between="6" />
          </EventPane>
        }
      />
    </Band>
  );
}

/** Composition, write the real words. */
export function RealWordsFigure() {
  return (
    <Band name="RealWordsFigure">
      <Pair
        wrong={
          <EventPane>
            <Stack gap="7">
              <Stack gap="6">
                <Stack gap="1">
                  <Heading size="6">Title</Heading>
                  <Text size="3" emphasis="medium">
                    Date and time
                  </Text>
                </Stack>
                <Text size="3">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</Text>
              </Stack>
              <Button emphasis="loud">Submit</Button>
            </Stack>
          </EventPane>
        }
        right={
          <EventPane>
            <Stack gap="7">
              <EventDetails inside="1" between="6" />
              <Button emphasis="loud">Add to calendar</Button>
            </Stack>
          </EventPane>
        }
      />
    </Band>
  );
}

/* ── Craft: the glass and the controls, up close ────────────────────────────────────────────── */

/** A Spanish summer playlist, for the Valencia set (2026-11-05, Kushagra: "pick a Spanish
 *  playlist"). The cover is a flamenco dancer (Edgar Serrano, Unsplash). */
const ALBUM_ART = "/figures/playlist/cover.webp";
const ALBUM_ARTIST = "Rosalía";
const ALBUM_TRACKS = [
  { title: "Entre dos aguas", time: "5:56" },
  { title: "Malamente", time: "2:30", playing: true },
  { title: "Mediterráneo", time: "3:51" },
  { title: "Bamboléo", time: "3:26" },
  { title: "La flaca", time: "4:11" },
  { title: "Un año más", time: "4:02" },
  { title: "Me quedo contigo", time: "3:52" },
  { title: "Corazón partío", time: "5:29" },
  { title: "Insurrección", time: "4:38" },
  { title: "Y nos dieron las diez", time: "4:40" },
  { title: "Vivir así es morir de amor", time: "4:18" },
  { title: "Aserejé", time: "3:33" },
];
const DownloadGlyph = hugeGlyph(Download01Icon);
const PlayGlyph = hugeGlyph(PlayIcon);
const PauseGlyph = hugeGlyph(PauseIcon);
const ShuffleGlyph = hugeGlyph(ShuffleIcon);

/** An album in a music app (2026-11-04, Kushagra, from a reference: "Imagine this but recreated
 *  using Kookie"). The header floats in glass and the mini player floats in glass, so the page
 *  passes under both. `end` shows it scrolled down, with the last tracks under the mini player;
 *  otherwise it is at its top, clear of the header (the first phone already shows the header's
 *  glass, 2026-11-05). */
function AlbumApp({ end = false }: { end?: boolean }) {
  return (
    <Shell contained className="kd-band-shell">
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarButton iconOnly aria-label="Back to Library">
              <ArrowLeftIcon />
            </ToolbarButton>
            <ToolbarGroup>
              <ToolbarButton iconOnly aria-label="Add to Library">
                <PlusIcon />
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="Download">
                <DownloadGlyph />
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="More">
                <MoreIcon />
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll>
          <Stack gap="6" className="kd-album">
            {end ? <ScrolledToEnd short={200} /> : null}
            <Flex align="center" gap="5" className="kd-wide">
              <img src={ALBUM_ART} alt="" className="kd-album-cover" />
              <Stack gap="1">
                <Text size="2" emphasis="quiet">
                  Playlist
                </Text>
                <Heading size="7">Verano en Valencia</Heading>
                <Text size="3" emphasis="quiet">
                  12 songs
                </Text>
              </Stack>
            </Flex>
            <Flex gap="3" className="kd-wide">
              <Button emphasis="loud" className="kd-grow">
                <PlayGlyph />
                Play
              </Button>
              <Button className="kd-grow">
                <ShuffleGlyph />
                Shuffle
              </Button>
            </Flex>
            <Stack gap="1" className="kd-wide">
              {ALBUM_TRACKS.map(({ title, time, playing }, i) => (
                <Row
                  key={title}
                  current={playing === true}
                  leading={
                    <Text size="2" emphasis="quiet" className="kd-tabular">
                      {String(i + 1).padStart(2, "0")}
                    </Text>
                  }
                  trailing={
                    <Text size="2" emphasis="quiet">
                      {time}
                    </Text>
                  }
                >
                  {title}
                </Row>
              ))}
            </Stack>
          </Stack>
        </ShellScroll>
        {/* The mini player is a card that floats over the list, not the pane's footer band. */}
        <div className="kd-mini-dock">
          <Card backdrop size="1" className="kd-wide">
            <Flex align="center" gap="3" className="kd-wide">
              <img src={ALBUM_ART} alt="" className="kd-album-mini" />
              <Stack gap="0" className="kd-grow">
                <Text size="2">Malamente</Text>
                <Text size="2" emphasis="quiet">
                  {ALBUM_ARTIST}
                </Text>
              </Stack>
              <Button iconOnly emphasis="quiet" aria-label="Love">
                <FavouriteGlyph />
              </Button>
              <Button iconOnly aria-label="Pause">
                <PauseGlyph />
              </Button>
            </Flex>
          </Card>
        </div>
      </ShellContent>
    </Shell>
  );
}

/** Craft: one album on two phones at one scale, in glass at step 7 (2026-11-06, Kushagra: "use a
 *  higher material, like 7"), so the list reads less through the mini player. The first phone rises so the
 *  band holds its foot, the mini player over the list; the second shows the album's top. */
export function CraftFigure() {
  return (
    <Band name="CraftFigure">
      <ScaleToBand className="kd-band-devices kd-craft">
        {[true, false].map((end) => (
          <div key={String(end)} className="kd-band-phone">
            <Theme size="2" material="7" pointer="coarse" className="kd-band-phone-screen">
              <AlbumApp end={end} />
              <PhoneAddressBar url="kookie.studio/verano-en-valencia" />
              <span className="kd-band-home-indicator" />
            </Theme>
          </div>
        ))}
      </ScaleToBand>
    </Band>
  );
}

/* ── Portfolio: a photographer's series, laptop and phone ─────────────────────────────────── */

const MenuGlyph = hugeGlyph(Menu01Icon);

/** The series' photographs after the cover, each with the columns it takes on a wide window. A
 *  tall one runs two rows, beside two smaller ones. On a phone a tall one takes the full width and
 *  the smaller ones sit two to a row. */
const FOLIO_PHOTOS = [
  { src: "editor/rooftops", wide: "1 / span 4", tall: true },
  { src: "editor/orange-grove", wide: "5 / span 2" },
  { src: "export/white-street", wide: "5 / span 2" },
  { src: "editor/coast", wide: "1 / span 2" },
  { src: "export/cathedral", wide: "3 / span 4", tall: true },
  { src: "export/old-town", wide: "1 / span 2" },
  { src: "export/facades", wide: "1 / span 4", tall: true },
  { src: "editor/street", wide: "5 / span 2" },
  { src: "export/malvarrosa", wide: "5 / span 2" },
];

const cols = (wide: string) => ({ "--kd-col": wide }) as React.CSSProperties;

/** A photographer's portfolio (2026-11-11, Kushagra: "Lets design some beautiful UI", with Stewart
 *  & Partners and Grégory Lallé as references; "the beauty in the UI for me comes from three high
 *  level things - 1. composition, 2. beautiful components, 3. good media and imagery"). The
 *  components are Kookie's as they ship. The character is the composition: one six-column grid
 *  that the title, its one action and every photograph hang from, one large photograph beside
 *  two small ones, and two type sizes far apart. The photographs carry all the colour. The cover runs behind the glass
 *  header, as the playlist's page does. Written once: the window is the only difference. */
function PortfolioApp() {
  return (
    <Shell contained className="kd-band-shell">
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarButton iconOnly aria-label="Menu">
              <MenuGlyph />
            </ToolbarButton>
            <ToolbarGroup>
              <ToolbarButton iconOnly aria-label="Search">
                <SearchIcon />
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="Share">
                <ShareGlyph />
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="More">
                <MoreIcon />
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll>
          <Stack gap="8" className="kd-folio">
            <Box mx="bleed" mt="bleed">
              <img src="/figures/export/city-hall.webp" alt="" className="kd-folio-cover" />
            </Box>
            <Stack gap="7" className="kd-wide">
              <div className="kd-folio-grid kd-folio-head">
                <Heading size="9" className="kd-folio-title">
                  Valencia
                </Heading>
                <Stack gap="4" className="kd-folio-aside">
                  <Text size="3" emphasis="medium">
                    Ten photographs
                  </Text>
                  <Button emphasis="loud">Buy a print</Button>
                </Stack>
              </div>
              <Stack gap="4" className="kd-wide">
                <Tabs defaultValue="all">
                  <TabsList>
                    <TabsTab value="all">All</TabsTab>
                    <TabsTab value="streets">Streets</TabsTab>
                    <TabsTab value="coast">Coast</TabsTab>
                    <TabsTab value="details">Details</TabsTab>
                  </TabsList>
                </Tabs>
                <div className="kd-folio-grid kd-folio-photos">
                  {FOLIO_PHOTOS.map((photo) => (
                    <img
                      key={photo.src}
                      src={`/figures/${photo.src}.webp`}
                      alt=""
                      className="kd-folio-photo"
                      data-tall={photo.tall || undefined}
                      style={cols(photo.wide)}
                    />
                  ))}
                </div>
              </Stack>
            </Stack>
          </Stack>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}

export function PortfolioFigure() {
  return (
    <Band name="PortfolioFigure">
      <ScaleToBand className="kd-band-devices">
        <div className="kd-device">
          <Theme size="2" material="7" pointer="fine" className="kd-band-window kd-band-desktop kd-folio-frame">
            <BrowserBar kind="desktop" url="kookie.studio/valencia" />
            <PortfolioApp />
          </Theme>
        </div>
        <div className="kd-band-phone">
          <Theme size="2" material="7" pointer="coarse" className="kd-band-phone-screen kd-folio-frame">
            <PortfolioApp />
            <PhoneAddressBar url="kookie.studio/valencia" />
            <span className="kd-band-home-indicator" />
          </Theme>
        </div>
      </ScaleToBand>
    </Band>
  );
}

/* ── Component board, gray boxes: layout only ─────────────────────────────────────────────── */

/** One gray box: where it sits on the board and what it stands for. `k` is its shade: a card, the
 *  card that leads, the dark card, a block of content, a control, or a block on the dark card. */
type Gray = { k: "card" | "lead" | "dark" | "block" | "control" | "onDark" | "line"; x: number; y: number; w: number; h: number; r?: number | string };

const pill = 999;

/** The board (2026-11-11, Kushagra: "Build with gray boxes from now, so that we judge layout
 *  first", then, with a board of project-app cards as the reference, "How about a collection of
 *  components like this"). Seven cards in two columns, each a different shape and size, at the
 *  reference's proportions. No words, photos or components yet: only where things sit. */
const BOARD_BOXES: Gray[] = [
  // The lead card: a person, two round actions on the same row, a large title, a progress bar, a select and a send.
  { k: "lead", x: 0, y: 0, w: 696, h: 540, r: 56 },
  { k: "control", x: 18, y: 18, w: 96, h: 96, r: pill },
  { k: "block", x: 132, y: 34, w: 200, h: 28 },
  { k: "block", x: 132, y: 76, w: 170, h: 22 },
  { k: "control", x: 474, y: 18, w: 96, h: 96, r: pill },
  { k: "control", x: 582, y: 18, w: 96, h: 96, r: pill },
  { k: "block", x: 30, y: 186, w: 310, h: 58 },
  { k: "block", x: 30, y: 260, w: 156, h: 22 },
  { k: "line", x: 30, y: 328, w: 638, h: 10, r: pill },
  { k: "block", x: 30, y: 356, w: 168, h: 20 },
  { k: "block", x: 622, y: 356, w: 46, h: 20 },
  { k: "control", x: 18, y: 426, w: 456, h: 96, r: pill },
  { k: "control", x: 582, y: 426, w: 96, h: 96, r: pill },

  // Meetings: a two-line title, a month select, one line of meta, six day pills, a rule of dots.
  { k: "card", x: 754, y: 0, w: 696, h: 540, r: 56 },
  { k: "block", x: 784, y: 34, w: 256, h: 46 },
  { k: "block", x: 784, y: 90, w: 230, h: 46 },
  { k: "control", x: 1216, y: 18, w: 216, h: 96, r: pill },
  { k: "block", x: 784, y: 188, w: 206, h: 24 },
  ...[0, 1, 2, 3, 4, 5].map((i): Gray => ({ k: i === 3 ? "lead" : "control", x: 782 + i * 109.5, y: 296, w: 92, h: 160, r: pill })),
  { k: "line", x: 784, y: 496, w: 638, h: 4, r: pill },

  // Roadmap: a two-line title, one loud action, three bars on a week, the week's days.
  { k: "card", x: 0, y: 597, w: 696, h: 540, r: 56 },
  { k: "block", x: 30, y: 631, w: 176, h: 46 },
  { k: "block", x: 30, y: 687, w: 238, h: 46 },
  { k: "dark", x: 466, y: 615, w: 212, h: 96, r: pill },
  { k: "block", x: 28, y: 789, w: 302, h: 68, r: pill },
  { k: "control", x: 242, y: 874, w: 426, h: 68, r: pill },
  { k: "lead", x: 28, y: 959, w: 640, h: 68, r: pill },
  { k: "line", x: 490, y: 780, w: 4, h: 258, r: pill },
  ...[0, 1, 2, 3, 4].map((i): Gray => ({ k: "block", x: 30 + i * 144, y: 1064, w: 76, h: 22 })),

  // The date: a round number and two short lines.
  { k: "card", x: 754, y: 597, w: 290, h: 130, r: pill },
  { k: "dark", x: 771, y: 614, w: 96, h: 96, r: pill },
  { k: "block", x: 886, y: 632, w: 60, h: 24 },
  { k: "block", x: 886, y: 668, w: 100, h: 24 },

  // Efficiency: the dark card, two lines and a chart.
  { k: "dark", x: 754, y: 762, w: 290, h: 375, r: 56 },
  { k: "onDark", x: 784, y: 796, w: 120, h: 26 },
  { k: "onDark", x: 784, y: 832, w: 96, h: 20 },
  { k: "onDark", x: 754, y: 980, w: 290, h: 157, r: "0 0 56px 56px" },

  // Total time: a round icon, two lines, one large number.
  { k: "block", x: 1104, y: 585, w: 346, h: 253, r: 56 },
  { k: "control", x: 1121, y: 602, w: 96, h: 96, r: pill },
  { k: "card", x: 1236, y: 626, w: 130, h: 20 },
  { k: "card", x: 1236, y: 654, w: 50, h: 20 },
  { k: "card", x: 1136, y: 764, w: 150, h: 46 },

  // The assistant: a round action at its corner, three lines, a portrait.
  { k: "card", x: 1104, y: 884, w: 346, h: 253, r: 56 },
  { k: "control", x: 1121, y: 901, w: 68, h: 68, r: pill },
  { k: "block", x: 1134, y: 1026, w: 28, h: 22 },
  { k: "block", x: 1134, y: 1056, w: 80, h: 22 },
  { k: "block", x: 1134, y: 1086, w: 112, h: 22 },
  { k: "block", x: 1272, y: 884, w: 178, h: 253, r: "0 56px 56px 0" },
];

export function BoardBoxesFigure() {
  return (
    <Band name="BoardBoxesFigure" aspect="5 / 4">
      <ScaleToBand share={0.86} className="kd-band-devices">
        <div className="kd-gb-board">
          {BOARD_BOXES.map((box, i) => (
            <span
              key={i}
              className="kd-gb"
              data-k={box.k}
              style={{ insetInlineStart: box.x, insetBlockStart: box.y, inlineSize: box.w, blockSize: box.h, ...(box.r === undefined ? {} : { borderRadius: box.r }) }}
            />
          ))}
        </div>
      </ScaleToBand>
    </Band>
  );
}

/* ── Component board: seven cards from a project app ─────────────────────────────────────── */

const BOARD_DAYS = [
  { value: "mon", label: "Mon" },
  { value: "tue", label: "Tue" },
  { value: "wed", label: "Wed" },
  { value: "thu", label: "Thu" },
  { value: "fri", label: "Fri" },
];

const BOARD_CALLS = [
  { name: "Design review", time: "10:00" },
  { name: "Roadmap sync", time: "13:30" },
  { name: "Client call", time: "16:00" },
];

const BOARD_TASKS = [
  { name: "Research", done: 100, people: ["M", "J"] },
  { name: "Design", done: 75, people: ["A", "M", "R"] },
  { name: "Build", done: 59, people: ["J", "R"] },
];

const ClockGlyph = hugeGlyph(Clock01Icon);

/** The component board (2026-11-11, Kushagra, with a board of project-app cards as the
 *  reference: "How about a collection of components like this"; the layout was judged in gray
 *  boxes first, BoardBoxesFigure, and approved: "Lets build on it"). Seven cards, each a small
 *  finished piece of a project app and each a different shape. Every part is a Kookie component
 *  as it ships: the layout around them is the only thing written here. The photograph fills its card and
 *  its caption sits over it on a glass Card, in a Theme with its appearance set to dark. */
export function BoardFigure() {
  return (
    <Band name="BoardFigure" aspect="5 / 4">
      <ScaleToBand share={0.86} className="kd-band-devices">
        <Theme size="3" material="7" className="kd-board">
          <div className="kd-board-col">
            <Card size="3" className="kd-board-card">
              <Box backdrop className="kd-board-fill">
                <Flex align="center" justify="space-between" gap="4" className="kd-wide">
                  <Flex align="center" gap="3">
                    <Avatar size="4" fallback="MF" />
                    <Stack gap="0">
                      <Text size="3">Marta Ferrer</Text>
                      <Text size="2" emphasis="medium">
                        Project manager
                      </Text>
                    </Stack>
                  </Flex>
                  <div>
                    <Toolbar backdrop size="3">
                      <ToolbarGroup>
                        <ToolbarButton iconOnly aria-label="Notifications">
                          <BellIcon />
                        </ToolbarButton>
                        <ToolbarButton iconOnly aria-label="About this project">
                          <InfoGlyph />
                        </ToolbarButton>
                      </ToolbarGroup>
                    </Toolbar>
                  </div>
                </Flex>
                <Stack gap="1">
                  <Heading size="8">Harbour</Heading>
                  <Text size="3" emphasis="medium">
                    Mobile app
                  </Text>
                </Stack>
                <Stack gap="2" className="kd-wide">
                  <Progress value={34} aria-label="Project progress" />
                  <Flex justify="space-between" className="kd-wide">
                    <Text size="2" emphasis="medium">
                      Project progress
                    </Text>
                    <Text size="2">34%</Text>
                  </Flex>
                </Stack>
                <Flex align="center" gap="3" className="kd-wide">
                  <div className="kd-grow">
                    <ExportSelect label="Report" value="Weekly report" options={["Weekly report", "Monthly report", "Budget report"]} />
                  </div>
                  <Button iconOnly aria-label="Send report">
                    <ArrowUpIcon />
                  </Button>
                </Flex>
              </Box>
            </Card>
            <Card size="3" className="kd-board-card">
              <Box backdrop className="kd-board-fill">
                <Flex align="center" justify="space-between" gap="4" className="kd-wide">
                  <Heading size="7">Roadmap</Heading>
                  <Button emphasis="loud" leading={<PlusIcon />}>
                    Add task
                  </Button>
                </Flex>
                <Stack gap="6" className="kd-wide">
                  {BOARD_TASKS.map((task) => (
                    <Stack key={task.name} gap="2" className="kd-wide">
                      <Flex align="center" justify="space-between" gap="3" className="kd-wide">
                        <Text size="3">{task.name}</Text>
                        <Flex align="center" gap="3">
                          <AvatarGroup size="2">
                            {task.people.map((initials) => (
                              <Avatar key={initials} fallback={initials} />
                            ))}
                          </AvatarGroup>
                          <Text size="2" emphasis="medium" className="kd-tabular">
                            {task.done}%
                          </Text>
                        </Flex>
                      </Flex>
                      <Progress value={task.done} aria-label={task.name} />
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </Card>
          </div>
          <div className="kd-board-col">
            <Card size="3" className="kd-board-card">
              <Box backdrop className="kd-board-fill">
                <Flex align="center" justify="space-between" gap="4" className="kd-wide">
                  <Heading size="7">Meetings</Heading>
                  <div>
                    <ExportSelect label="Week" value="This week" options={["Last week", "This week", "Next week"]} />
                  </div>
                </Flex>
                <SegmentedControl defaultValue="thu" aria-label="Day" className="kd-wide">
                  {BOARD_DAYS.map((day) => (
                    <SegmentedItem key={day.value} value={day.value}>
                      {day.label}
                    </SegmentedItem>
                  ))}
                </SegmentedControl>
                <Stack gap="1" className="kd-wide">
                  {BOARD_CALLS.map((call) => (
                    <Row
                      key={call.name}
                      trailing={
                        <Text size="2" emphasis="medium" className="kd-tabular">
                          {call.time}
                        </Text>
                      }
                    >
                      {call.name}
                    </Row>
                  ))}
                </Stack>
              </Box>
            </Card>
            <div className="kd-board-split">
              <div className="kd-board-stack">
                <Card size="2">
                  <Flex align="center" gap="3">
                    <Heading size="7">14</Heading>
                    <Stack gap="0">
                      <Text size="2">Thursday</Text>
                      <Text size="2" emphasis="medium">
                        May
                      </Text>
                    </Stack>
                  </Flex>
                </Card>
                <Card size="1" className="kd-board-tall kd-board-photo">
                  <img src="/figures/editor/malvarrosa.webp" alt="" className="kd-board-cover" />
                  <Box backdrop className="kd-board-fill kd-board-over kd-board-end">
                    <Theme appearance="dark" className="kd-wide">
                      <Card size="1" backdrop>
                        <Stack gap="0">
                          <Text size="3">Team offsite</Text>
                          <Text size="2" emphasis="medium">
                            Valencia
                          </Text>
                        </Stack>
                      </Card>
                    </Theme>
                  </Box>
                </Card>
              </div>
              <div className="kd-board-stack kd-board-halves">
                <Card size="2">
                  <Box backdrop className="kd-board-fill">
                    <Flex align="center" gap="2">
                      <ClockGlyph />
                      <Text size="2" emphasis="medium">
                        Total project time
                      </Text>
                    </Flex>
                    <Heading size="7">645 h</Heading>
                  </Box>
                </Card>
                <Card size="2">
                  <Box backdrop className="kd-board-fill">
                    <Flex align="center" justify="space-between" gap="3" className="kd-wide">
                      <Text size="2" emphasis="medium">
                        Efficiency
                      </Text>
                      <Button iconOnly aria-label="Open the efficiency report">
                        <ArrowRightIcon />
                      </Button>
                    </Flex>
                    <Flex align="baseline" gap="2">
                      <Heading size="7">+40%</Heading>
                      <Text size="2" emphasis="medium">
                        since April
                      </Text>
                    </Flex>
                  </Box>
                </Card>
              </div>
            </div>
          </div>
        </Theme>
      </ScaleToBand>
    </Band>
  );
}

/* ── Calendar board (2026-11-11): five cards of one calendar, after the approved wire ──────── */

type CalCalendar = "work" | "personal";
const CAL_TONE = { work: "blue", personal: "green" } as const;

/** A filled shape of the calendar's own: an event. `useSurface` gives it the system's fill, the
 *  text that reads on it and the theme's glass, so nothing here names a colour.
 *
 *  Events stay panels (2026-11-11, tried as controls): a medium control is a neutral wash with
 *  only its label tinted, so the two calendars stopped reading as blue and green, and a control
 *  centres one line with no block padding, so an hour-tall block read as a large button. */
function CalMark({
  tone,
  className,
  style,
  children,
}: {
  tone: "blue" | "green";
  className: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const surface = useSurface({ tone, emphasis: "medium", size: "1", className });
  return (
    <div {...surface.props} style={style}>
      {surface.scope(children)}
    </div>
  );
}

/** Today's mark: control-sized and round like a control (2026-11-11, Kushagra), loud in the
 *  card's glass. The number is the control's own label, at the control's type size. */
function CalToday({ date, size = CAL_DATE_SIZE }: { date: number; size?: "2" | "3" }) {
  const surface = useSurface({ family: "control", iconOnly: true, size, tone: "accent", emphasis: "loud", backdrop: true, className: "kd-cal-date" });
  return (
    <span {...surface.props} aria-current="date">
      {surface.scope(date)}
    </span>
  );
}

const CAL_DATE_SIZE = "3";

/** A day's number. Today wears the mark, in the week and in the month alike; every other day
 *  takes the same box, so the numbers line up. */
function CalDate({ date, today, rank = "loud", size = CAL_DATE_SIZE }: { date: number; today?: boolean; rank?: "loud" | "medium" | "quiet"; size?: "2" | "3" }) {
  if (today) return <CalToday date={date} size={size} />;
  return (
    <span className="kd-cal-date kd-cal-date-plain" data-size={size}>
      <Text size={size} weight="medium" emphasis={rank}>
        {date}
      </Text>
    </span>
  );
}

type CalEventData = { title: string; calendar: CalCalendar; at: number; len: number; time?: string; place?: string };

/** An event on the hour grid. `at` and `len` are hours from the grid's first line. */
function CalEvent({ title, calendar, at, len, time, place, size = "3" }: CalEventData & { size?: "2" | "3" }) {
  return (
    <CalMark tone={CAL_TONE[calendar]} className="kd-cal-event" style={{ "--at": at, "--len": len } as React.CSSProperties}>
      <Stack gap="0">
        <Text size={size}>{title}</Text>
        {time ? (
          <Text size={size} emphasis="medium">
            {time}
          </Text>
        ) : null}
        {place ? (
          <Text size={size} emphasis="medium">
            {place}
          </Text>
        ) : null}
      </Stack>
    </CalMark>
  );
}

/** The hour lines, with whatever lies on them. */
function CalHours({ from, to, children }: { from: number; to: number; children: React.ReactNode }) {
  const hours = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <div className="kd-cal-hours" style={{ "--hours": to - from } as React.CSSProperties}>
      {hours.map((hour, i) => (
        <div key={hour} className="kd-cal-hour" style={{ "--at": i } as React.CSSProperties}>
          <span className="kd-cal-hour-label">
            <Text size="2" emphasis="medium">
              {hour}
            </Text>
          </span>
          <i />
        </div>
      ))}
      {children}
    </div>
  );
}

function CalNow({ at }: { at: number }) {
  return <div className="kd-cal-now" style={{ "--at": at } as React.CSSProperties} />;
}

/** Back, Today and forward, in the card's glass. */
function CalNav({ unit }: { unit: "week" | "month" }) {
  return (
    <div>
      <Toolbar backdrop size="3">
        <ToolbarButton iconOnly aria-label={`Previous ${unit}`}>
          <ChevronLeftIcon />
        </ToolbarButton>
        <ToolbarButton>Today</ToolbarButton>
        <ToolbarButton iconOnly aria-label={`Next ${unit}`}>
          <ChevronRightIcon />
        </ToolbarButton>
      </Toolbar>
    </div>
  );
}

/** "May 2026" in one weight. The year is muted and nothing else about it differs. */
function CalTitle({ size }: { size: "7" }) {
  return (
    <Flex align="baseline" gap="2">
      <Heading size={size}>May</Heading>
      <Heading size={size} emphasis="medium" render={<span />}>
        2026
      </Heading>
    </Flex>
  );
}

const CAL_WEEK: readonly { day: string; date: number; today?: boolean; weekend?: boolean; events: readonly CalEventData[] }[] = [
  { day: "Mon", date: 11, events: [{ title: "Standup", calendar: "work", at: 0, len: 1 }] },
  { day: "Tue", date: 12, events: [{ title: "Design crit", calendar: "work", at: 1, len: 1.5 }] },
  { day: "Wed", date: 13, events: [{ title: "Dentist", calendar: "personal", at: 2, len: 1 }] },
  {
    day: "Thu",
    date: 14,
    today: true,
    events: [
      { title: "Product review", calendar: "work", at: 1, len: 1 },
      { title: "Lunch", calendar: "personal", at: 3.5, len: 1.5 },
    ],
  },
  { day: "Fri", date: 15, events: [{ title: "Train to Madrid", calendar: "personal", at: 0.25, len: 1.84 }] },
  { day: "Sat", date: 16, weekend: true, events: [] },
  { day: "Sun", date: 17, weekend: true, events: [] },
];

/** The month's weeks, and how many events each day holds, by calendar. The week of the 11th
 *  matches the week card. */
const CAL_MONTH: readonly (readonly number[])[] = [
  [27, 28, 29, 30, 1, 2, 3],
  [4, 5, 6, 7, 8, 9, 10],
  [11, 12, 13, 14, 15, 16, 17],
  [18, 19, 20, 21, 22, 23, 24],
  [25, 26, 27, 28, 29, 30, 31],
];
const CAL_MONTH_EVENTS: Record<number, { bars: readonly CalCalendar[] }> = {
  4: { bars: ["work"] },
  6: { bars: ["work", "personal"] },
  8: { bars: ["work"] },
  11: { bars: ["work"] },
  12: { bars: ["work"] },
  13: { bars: ["personal"] },
  14: { bars: ["work", "personal"] },
  15: { bars: ["personal", "personal"] },
  19: { bars: ["work"] },
  21: { bars: ["work", "work", "personal"] },
  22: { bars: ["work", "personal", "personal"] },
  23: { bars: ["personal"] },
  27: { bars: ["work"] },
};

export function CalendarBoardFigure() {
  return (
    <Band name="CalendarBoardFigure" aspect="5 / 4">
      <ScaleToBand share={0.86} className="kd-band-devices">
        <Theme size="3" material="7" className="kd-cal">
          <div className="kd-cal-row">
            {/* The week. */}
            <Card size="3" className="kd-cal-card kd-cal-week">
              <div className="kd-cal-col">
                <Flex align="center" justify="space-between" gap="4" className="kd-wide">
                  <CalTitle size="7" />
                  <CalNav unit="week" />
                </Flex>
                <Theme density="compact" className="kd-cal-col kd-cal-tight kd-grow">
                  <div className="kd-cal-seven kd-cal-inset">
                    {CAL_WEEK.map(({ day, date, today, weekend }) => (
                      <Flex key={day} align="center" justify="center" gap="4">
                        <Text size="2" emphasis="medium">
                          {day}
                        </Text>
                        <CalDate date={date} today={today === true} rank={weekend ? "medium" : "loud"} />
                      </Flex>
                    ))}
                  </div>
                  <div className="kd-cal-seven kd-cal-inset">
                    <CalMark tone="green" className="kd-cal-allday">
                      <Text size="2">Madrid trip</Text>
                    </CalMark>
                  </div>
                  <CalHours from={10} to={15}>
                    <div className="kd-cal-seven kd-cal-lanes">
                      {CAL_WEEK.map(({ day, today, events }) => (
                        <div key={day} className="kd-cal-lane">
                          {events.map((event) => (
                            <CalEvent key={event.title} size="2" {...event} />
                          ))}
                          {today ? <CalNow at={1 / 3} /> : null}
                        </div>
                      ))}
                    </div>
                  </CalHours>
                </Theme>
              </div>
            </Card>

            {/* Today and tomorrow. */}
            <Card size="3" className="kd-cal-card kd-cal-day">
              <div className="kd-cal-two">
                <div className="kd-cal-col">
                  <Stack gap="0" className="kd-cal-dayhead">
                    <Text size="3">Thursday</Text>
                    <Heading size="9">14</Heading>
                  </Stack>
                  <Theme density="compact">
                    <CalHours from={10} to={15}>
                      <div className="kd-cal-lanes kd-cal-lane">
                        <CalEvent title="Product review" calendar="work" at={1} len={1} time="11:00 to 12:00" />
                        <CalEvent title="Lunch at La Malvarrosa" calendar="personal" at={3.5} len={1.5} time="13:30 to 15:00" />
                        <CalNow at={1 / 3} />
                      </div>
                    </CalHours>
                  </Theme>
                </div>
                <div className="kd-cal-col">
                  <Stack gap="0" className="kd-cal-dayhead">
                    <Text size="3" emphasis="medium">
                      Tomorrow
                    </Text>
                  </Stack>
                  <Theme density="compact">
                    <CalHours from={8} to={13}>
                      <div className="kd-cal-lanes kd-cal-lane">
                        <CalEvent title="Walk with Kookie" calendar="personal" at={0} len={0.75} />
                        <CalEvent
                          title="Train to Madrid"
                          calendar="personal"
                          at={2.25}
                          len={1.84}
                          time="10:15 to 12:05"
                          place="Joaquín Sorolla station"
                        />
                      </div>
                    </CalHours>
                  </Theme>
                </div>
              </div>
            </Card>
          </div>

          <div className="kd-cal-row">
            {/* One event, open. */}
            <Card size="3" className="kd-cal-card kd-cal-event-card kd-board-photo">
              <div className="kd-cal-col">
                <div className="kd-cal-photo">
                  <img src="/figures/editor/malvarrosa.webp" alt="" className="kd-cal-cover" />
                  <div className="kd-board-over">
                    <Toolbar backdrop size="3">
                      <ToolbarButton iconOnly aria-label="Back to the calendar">
                        <ChevronLeftIcon />
                      </ToolbarButton>
                      <span className="kd-grow" />
                      <ToolbarButton>Edit</ToolbarButton>
                      {/* The real Menu, held open. It opens in a portal at the page's scale, so
                          this figure is shot with the board unscaled (shoot-figures.mjs). */}
                      <Menu open>
                        <MenuTrigger
                          render={
                            <ToolbarButton iconOnly aria-label="More actions">
                              <MoreIcon />
                            </ToolbarButton>
                          }
                        />
                        <MenuContent align="end">
                          <MenuItem>Duplicate event</MenuItem>
                          <MenuItem>Share event</MenuItem>
                          <MenuItem tone="destructive">Delete event</MenuItem>
                        </MenuContent>
                      </Menu>
                    </Toolbar>
                  </div>
                  <div className="kd-board-over">
                    <Button backdrop>Get directions</Button>
                  </div>
                </div>
                <Stack gap="2">
                  <Heading size="7">Lunch at La Malvarrosa</Heading>
                  <Text size="3" emphasis="medium">
                    Thursday, 14 May, 13:30 to 15:00
                  </Text>
                </Stack>
                <Stack gap="0">
                  <Row render={<div />} trailing={<Text emphasis="medium">Personal</Text>}>
                    Calendar
                  </Row>
                  <Separator />
                  <Row render={<div />} trailing={<Text emphasis="medium">30 minutes before</Text>}>
                    Alert
                  </Row>
                  <Separator />
                  <Row render={<div />} trailing={<Text emphasis="medium">20 minutes</Text>}>
                    Travel time
                  </Row>
                  <Separator />
                  <Row
                    render={<div />}
                    trailing={
                      <AvatarGroup size="2">
                        <Avatar fallback="S" />
                        <Avatar fallback="M" />
                        <Avatar fallback="J" />
                      </AvatarGroup>
                    }
                  >
                    Invitees
                  </Row>
                </Stack>
              </div>
            </Card>

            {/* A new event, while the assistant fills it in. */}
            <Card size="3" className="kd-cal-card kd-cal-new">
              <div className="kd-board-fill">
                <Flex align="center" justify="space-between" gap="4" className="kd-wide">
                  <Heading size="7">New event</Heading>
                  <div>
                    <Toolbar backdrop size="3">
                      <ToolbarButton>Discard</ToolbarButton>
                      <ToolbarButton emphasis="loud" disabled>
                        Add event
                      </ToolbarButton>
                    </Toolbar>
                  </div>
                </Flex>
                <Stack gap="5" className="kd-wide">
                  <Field>
                    <FieldLabel>Title</FieldLabel>
                    <TextField defaultValue="Paella with the t" />
                  </Field>
                  <Field>
                    <FieldLabel>Location</FieldLabel>
                    <TextField defaultValue="La Malvarr" />
                  </Field>
                  <Grid columns="repeat(2, minmax(0, 1fr))" gap="3">
                    <Field>
                      <FieldLabel>Starts</FieldLabel>
                      <TextField defaultValue="Sat 16 May, 1" />
                    </Field>
                    <Field>
                      <FieldLabel>Ends</FieldLabel>
                      <TextField defaultValue="Sat 16 M" />
                    </Field>
                  </Grid>
                  <Grid columns="repeat(2, minmax(0, 1fr))" gap="3">
                    <Field>
                      <FieldLabel>Calendar</FieldLabel>
                      <ExportSelect label="Calendar" value="Personal" options={["Personal", "Work"]} />
                    </Field>
                    <Field>
                      <FieldLabel>Alert</FieldLabel>
                      <ExportSelect label="Alert" value="30 minutes before" options={["None", "30 minutes before", "1 hour before"]} />
                    </Field>
                  </Grid>
                </Stack>
                <Composer className="kd-wide">
                  <ComposerInput aria-label="Ask for a change" defaultValue="Add paella with the team on Saturday at 2, at La Malvarrosa" />
                  <ComposerRow>
                    <span />
                    <ComposerSend status="submitted" icons={{ ready: <ArrowUpIcon />, streaming: <StopSquareIcon /> }} />
                  </ComposerRow>
                </Composer>
              </div>
            </Card>

            {/* The month. */}
            <Card size="3" className="kd-cal-card kd-cal-month">
              <div className="kd-cal-col">
                <Flex align="center" justify="space-between" gap="4" className="kd-wide">
                  <CalTitle size="7" />
                  <CalNav unit="month" />
                </Flex>
                <Theme density="compact" className="kd-cal-col kd-cal-tight kd-grow">
                  <div className="kd-cal-seven">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                      <Flex key={day} justify="center">
                        <Text size="2" emphasis="medium">
                          {day.slice(0, 1)}
                        </Text>
                      </Flex>
                    ))}
                  </div>
                  <div className="kd-cal-weeks">
                    {CAL_MONTH.map((week, row) => (
                      <div key={row} className="kd-cal-seven">
                        {week.map((date, column) => {
                          const outside = row === 0 && date > 7;
                          const events = outside ? undefined : CAL_MONTH_EVENTS[date];
                          return (
                            <div key={date} className="kd-cal-cell">
                              <CalDate date={date} today={!outside && date === 14} rank={outside ? "quiet" : column > 4 ? "medium" : "loud"} />
                              {events ? (
                                <div className="kd-cal-bars">
                                  {events.bars.map((calendar, i) => (
                                    <i key={i} data-calendar={calendar} />
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </Theme>
              </div>
            </Card>
          </div>
        </Theme>
      </ScaleToBand>
    </Band>
  );
}

/* ── Fit the person: one bag, mouse and touch ──────────────────────────────────────────────── */

/* ── Calendar app (2026-11-12): the calendar wires in final UI, a laptop and a phone ──────────── */

/** A calendar's colour, as a small round mark in the sidebar list. */
function CalSwatch({ calendar }: { calendar: CalCalendar }) {
  return <span className="kd-calapp-swatch" data-calendar={calendar} aria-hidden />;
}

/** The sidebar's month: the same today mark as the week, one step smaller. */
function CalMiniMonth() {
  return (
    <Stack gap="2" className="kd-wide">
      <div className="kd-cal-seven kd-calapp-mini">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <Text key={i} size="2" emphasis="medium">
            {d}
          </Text>
        ))}
      </div>
      {CAL_MONTH.map((week, w) => (
        <div key={w} className="kd-cal-seven kd-calapp-mini">
          {week.map((date) => {
            const outside = (w === 0 && date > 7) || (w === 4 && date < 7);
            return <CalDate key={`${w}-${date}`} date={date} today={!outside && date === 14} rank={outside ? "quiet" : "loud"} size="2" />;
          })}
        </div>
      ))}
    </Stack>
  );
}

/** The week of the 11th: the same events as the board's week card. */
function CalWeekGrid({ from, to, now }: { from: number; to: number; now: number }) {
  return (
    <Theme density="compact" className="kd-cal-col kd-cal-tight kd-grow">
      <div className="kd-cal-seven kd-cal-inset">
        {CAL_WEEK.map(({ day, date, today, weekend }) => (
          <Flex key={day} align="center" justify="center" gap="3">
            <Text size="2" emphasis="medium">
              {day}
            </Text>
            <CalDate date={date} today={today === true} rank={weekend ? "medium" : "loud"} />
          </Flex>
        ))}
      </div>
      <div className="kd-cal-seven kd-cal-inset">
        <CalMark tone="green" className="kd-cal-allday">
          <Text size="2">Madrid trip</Text>
        </CalMark>
      </div>
      <CalHours from={from} to={to}>
        <div className="kd-cal-seven kd-cal-lanes">
          {CAL_WEEK.map(({ day, today, events }) => (
            <div key={day} className="kd-cal-lane">
              {events.map((event) => (
                <CalEvent key={event.title} size="2" {...event} />
              ))}
              {today ? <CalNow at={now - from} /> : null}
            </div>
          ))}
        </div>
      </CalHours>
    </Theme>
  );
}

function CalendarDesktop() {
  return (
    <Shell contained className="kd-band-shell kd-calapp-shell">
      <ShellSidebar aria-label="Calendars" defaultOpen presentation="fixed" flush>
        <ShellScroll>
          <Stack gap="5" className="kd-wide">
            <Toolbar>
              <ToolbarTitle>May 2026</ToolbarTitle>
              <ToolbarGroup>
                <ToolbarButton iconOnly aria-label="Previous month">
                  <ChevronLeftIcon />
                </ToolbarButton>
                <ToolbarButton iconOnly aria-label="Next month">
                  <ChevronRightIcon />
                </ToolbarButton>
              </ToolbarGroup>
            </Toolbar>
            <CalMiniMonth />
            <Stack gap="1" className="kd-wide">
              <ShellNavItem leading={<CalSwatch calendar="work" />}>Work</ShellNavItem>
              <ShellNavItem leading={<CalSwatch calendar="personal" />}>Personal</ShellNavItem>
            </Stack>
          </Stack>
        </ShellScroll>
      </ShellSidebar>
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarTitle render={<Heading size="7" />}>
              May{" "}
              <Heading size="7" emphasis="medium" render={<span />}>
                2026
              </Heading>
            </ToolbarTitle>
            <Flex align="center" gap="4">
              <SegmentedControl defaultValue="week" aria-label="View">
                <SegmentedItem value="day">Day</SegmentedItem>
                <SegmentedItem value="week">Week</SegmentedItem>
                <SegmentedItem value="month">Month</SegmentedItem>
              </SegmentedControl>
              <Flex align="center" gap="1">
                <ToolbarButton iconOnly aria-label="Previous week">
                  <ChevronLeftIcon />
                </ToolbarButton>
                <ToolbarButton>Today</ToolbarButton>
                <ToolbarButton iconOnly aria-label="Next week">
                  <ChevronRightIcon />
                </ToolbarButton>
              </Flex>
              <ToolbarButton emphasis="loud">New event</ToolbarButton>
            </Flex>
          </Toolbar>
        </ShellPaneHeader>
        {/* At its top: the week scrolls under the header's glass, and the day names stay
            readable at rest (2026-11-12, scrolled they faded out behind the title). */}
        <ShellScroll fade>
          <div className="kd-calapp-week">
            <CalWeekGrid from={10} to={17} now={10 + 1 / 3} />
          </div>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}

function CalendarPhone() {
  return (
    <Shell contained className="kd-band-shell">
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarButton iconOnly aria-label="Back to the month">
              <ChevronLeftIcon />
            </ToolbarButton>
            <ToolbarGroup>
              <ToolbarButton iconOnly aria-label="Search">
                <SearchIcon />
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="New event">
                <PlusIcon />
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        </ShellPaneHeader>
        {/* The day scrolls in the pane's own inset, as the music phone on Principles does: no extra side gutter. */}
        <ShellScroll>
        <div className="kd-calapp-phone">
          <Flex align="baseline" gap="2">
            <Heading size="7">Thursday</Heading>
            <Heading size="7" emphasis="medium" render={<span />}>
              14 May
            </Heading>
          </Flex>
          <div className="kd-cal-seven">
            {CAL_WEEK.map(({ day, date, today, weekend }) => (
              <Stack key={day} gap="1" align="center">
                <Text size="2" emphasis="medium">
                  {day.slice(0, 1)}
                </Text>
                <CalDate date={date} today={today === true} rank={weekend ? "medium" : "loud"} />
              </Stack>
            ))}
          </div>
          <div className="kd-calapp-day">
            <CalHours from={10} to={15}>
              <div className="kd-cal-lanes kd-cal-lane">
                <CalEvent title="Product review" calendar="work" at={1} len={1} time="11:00 to 12:00" />
                <CalEvent title="Lunch at La Malvarrosa" calendar="personal" at={3.5} len={1.5} time="13:30 to 15:00" place="Playa de la Malvarrosa" />
                <CalNow at={1 / 3} />
              </div>
            </CalHours>
          </div>
        </div>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}

/** The calendar app on a laptop and a phone, from the approved wires (2026-11-12, Kushagra:
 *  "lets do calendar in final UI"). The same week and day as the board. */
export function CalendarAppFigure() {
  return (
    <Band name="CalendarAppFigure">
      <ScaleToBand className="kd-band-devices kd-calapp">
        <div className="kd-device">
          <Theme size="2" material="7" pointer="fine" className="kd-band-window kd-band-desktop kd-calapp-window">
            <BrowserBar kind="desktop" url="kookie.studio/calendar" />
            <CalendarDesktop />
          </Theme>
        </div>
        <div className="kd-band-phone">
          <Theme size="2" material="7" pointer="coarse" className="kd-band-phone-screen">
            <CalendarPhone />
            {/* The assistant bar floats over the day, outside the Shell, so its shadow is not cut. */}
            <div className="kd-calapp-dock">
              <Composer className="kd-wide">
                <ComposerInput aria-label="Ask about your day" placeholder="Ask about your day" />
                <ComposerRow>
                  <span />
                  <ComposerSend icons={{ ready: <ArrowUpIcon />, streaming: <StopSquareIcon /> }} />
                </ComposerRow>
              </Composer>
            </div>
            <PhoneAddressBar url="kookie.studio/calendar" />
            <span className="kd-band-home-indicator" />
          </Theme>
        </div>
      </ScaleToBand>
    </Band>
  );
}


/** What to pack for Valencia (2026-11-05, Kushagra: "items that you need to travel to Valencia,
 *  like a hat"), photographed by him from Unsplash. Prices carry Spain's 21% IVA. */
const BAG_ITEMS = [
  { name: "Straw hat", detail: "Raffia, natural", price: "€45", count: 1, image: "straw-hat" },
  { name: "Linen shirt", detail: "Indigo, size M", price: "€69", count: 1, image: "linen-shirt" },
  { name: "Tote bag", detail: "Organic cotton", price: "€19", count: 1, image: "tote" },
  { name: "Sunscreen", detail: "SPF 50, 100 ml", price: "€14", count: 2, image: "sunscreen" },
];

function BagLine({ label, value, total = false }: { label: string; value: string; total?: boolean }) {
  return (
    <Flex justify="space-between" className="kd-wide">
      <Text size={total ? "5" : "3"}>{label}</Text>
      <Text size={total ? "5" : "3"}>{value}</Text>
    </Flex>
  );
}

/** One line under an item, as Apple's bag lists them: an icon, what it is, and its action at the
 *  end of the line. */
function BagExtra({ icon, children, action }: { icon: React.ReactNode; children: React.ReactNode; action?: string }) {
  return (
    <Flex align="center" justify="space-between" gap="3" className="kd-wide">
      <Flex align="center" gap="2">
        {icon}
        <Text size="3" weight="medium">
          {children}
        </Text>
      </Flex>
      {action ? (
        <Link size="3" href="#">
          {action}
        </Link>
      ) : null}
    </Flex>
  );
}

const GiftGlyph = hugeGlyph(GiftIcon);
const DeliveryGlyph = hugeGlyph(DeliveryBox01Icon);

/** A shop's bag, copied from the structure of Apple's (2026-11-06, Kushagra: "Can we literally copy
 *  structure of a apple cart?", with a screenshot of apple.com's bag): the total as the page's
 *  title with Check Out under it, then one block per item (the picture, the name, a quantity
 *  menu, the price with Remove under it, then a hairline and a gift message and when it arrives),
 *  and the totals at the foot. Its structure, not every line of it ("We dont have to copy it
 *  literally"). Written once; the window and the pointer
 *  around it are the only difference. A wide window centres the title as Apple's does; a phone
 *  sets it at the start. `measure` is the item whose quantity menu is measured. */
function BagApp({ measure }: { measure: number }) {
  return (
    <Shell contained className="kd-band-shell">
      <ShellContent>
        <ShellScroll>
          <Stack gap="8" className="kd-bag">
            <Stack gap="6" className="kd-bag-head">
              <Stack gap="2" className="kd-bag-title">
                <Heading size="8">Your bag total is €194.81.</Heading>
                <Text size="3" emphasis="medium">
                  Free delivery and free returns.
                </Text>
              </Stack>
              <Button emphasis="loud" size="3" className="kd-bag-checkout" data-measure="height" data-measure-chip="below">
                Check Out
              </Button>
            </Stack>
            <Stack gap="0" className="kd-wide">
              {BAG_ITEMS.map((item, i) => (
                <Stack key={item.name} gap="0" className="kd-wide">
                  <Separator />
                  <div className="kd-bag-item">
                    <img src={`/figures/bag/${item.image}.webp`} alt="" className="kd-bag-image" />
                    <div className="kd-bag-line">
                      <Stack gap="1" className="kd-bag-name">
                        <Text size="6" weight="semibold">
                          {item.name}
                        </Text>
                        <Text size="3" emphasis="medium" {...(i === measure ? { "data-measure": "text" } : {})}>
                          {item.detail}
                        </Text>
                      </Stack>
                      <div className="kd-bag-count" {...(i === measure ? { "data-measure": "height", "data-measure-chip": "below" } : {})}>
                        <Select defaultValue={String(item.count)} items={{ "1": "1", "2": "2", "3": "3", "4": "4", "5": "5" }}>
                          <SelectTrigger aria-label={`Quantity of ${item.name}`} className="kd-wide" />
                          <SelectContent>
                            {["1", "2", "3", "4", "5"].map((n) => (
                              <SelectItem key={n} value={n}>
                                {n}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Stack gap="1" align="end" className="kd-bag-price">
                        <Text size="5">{item.price}</Text>
                        <Link size="3" href="#">
                          Remove
                        </Link>
                      </Stack>
                    </div>
                    {/* The item's other lines. On a phone they run the full width, under the picture. */}
                    <Stack gap="6" className="kd-wide kd-bag-extras">
                      <Separator />
                      {/* The gift line and the delivery line are one group: no rule between them
                          (2026-11-06, Kushagra: "the separator after add a gift message isn't needed"). */}
                      <Stack gap="4" className="kd-wide">
                        <BagExtra icon={<GiftGlyph />} action="Add">
                          Add a gift message
                        </BagExtra>
                        <BagExtra icon={<DeliveryGlyph />}>Delivers in 2 to 3 days</BagExtra>
                      </Stack>
                    </Stack>
                  </div>
                </Stack>
              ))}
              <Separator />
            </Stack>
            <Stack gap="3" className="kd-bag-summary">
              <BagLine label="Subtotal" value="€161" />
              <BagLine label="Shipping" value="Free" />
              <BagLine label="Estimated tax" value="€33.81" />
              <Separator />
              <BagLine label="Total" value="€194.81" total />
            </Stack>
          </Stack>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}

/** Fit the person: the same bag at one scale on a laptop with a mouse and on a phone with touch.
 *  Every control and line of text the band shows on both is measured. */
export function FitPersonFigure() {
  return (
    <Band name="FitPersonFigure" measured>
      <ScaleToBand className="kd-band-devices kd-fit-person">
        <div className="kd-device">
          <Theme size="2" material="3" pointer="fine" className="kd-band-window kd-band-desktop kd-bag-frame">
            <BrowserBar kind="desktop" url="kookie.studio/bag" />
            <BagApp measure={0} />
          </Theme>
        </div>
        <div className="kd-band-phone">
          <Theme size="2" material="3" pointer="coarse" className="kd-band-phone-screen kd-bag-frame">
            <BagApp measure={0} />
            <PhoneAddressBar url="kookie.studio/bag" />
            <span className="kd-band-home-indicator" />
          </Theme>
        </div>
      </ScaleToBand>
    </Band>
  );
}

/* ── Serve the job: one step of a professional's job, in front ──────────────────────────────── */


const EXPORT_STRIP = ["city-hall", "old-town", "malvarrosa", "facades", "white-street", "street", "cathedral"];

/** One row of export settings: the label at the controls' size, then its control. */
function ExportRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="kd-export-row">
      <Text size="2">{label}</Text>
      <div className="kd-export-value">{children}</div>
    </div>
  );
}

function ExportGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Stack gap="3" className="kd-wide">
      <Text size="2" emphasis="medium">
        {title}
      </Text>
      {children}
    </Stack>
  );
}

function ExportSelect({ label, value, options, disabled }: { label: string; value: string; options: string[]; disabled?: boolean }) {
  const items = Object.fromEntries(options.map((o) => [o, o]));
  return (
    <Select defaultValue={value} items={items} disabled={disabled === true}>
      <SelectTrigger aria-label={label} />
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Serve the job (2026-11-05, Kushagra: "specific parts of the job"; then "The render panel doesn't
 *  look serious enough. Lets assume render settings of lightroom etc. and use one of our valencia
 *  images"). A photo app at the moment of exporting a picture, with the settings a real one asks
 *  for: where, what name, which file, what size, how sharp, which metadata. Dense, as the job is,
 *  and still one loud action: Export, in the pane's footer, beside a quieter Cancel. */
const EXPORT_PRESETS_SAVED = [
  { name: "Web", detail: "JPEG, 2048 px, sRGB" },
  { name: "Print", detail: "TIFF, full size, Adobe RGB" },
  { name: "Instagram", detail: "JPEG, 1080 px, sRGB" },
  { name: "Full size", detail: "JPEG, original, sRGB" },
];

/** SAVED 2026-11-06 ("Keep this, save it"): the flush version with the filmstrip and the photo
 *  shown whole. `photo` picks the picture being exported; the title and the outlined thumbnail follow it.
 *  One app frame with no top bar (2026-11-06, Kushagra: "do we need header?"): the photo, the export
 *  panel and the filmstrip, flush (floating panels were tried and dropped the same day).
 *  Presets do most of the work; the details fold away. */
export function ExportAppWithStrip({ photo = "malvarrosa" }: { photo?: string }) {
  return (
    <Shell contained className="kd-band-shell kd-export-shell">
      <ShellContent>
        <div className="kd-export-stage">
          <img src={`/figures/export/${photo}.webp`} alt="" className="kd-export-photo" />
        </div>
      </ShellContent>
      <ShellInspector aria-label="Export" defaultOpen presentation="fixed" flush>
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Export 1 photo</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="5" className="kd-wide">
            <ExportGroup title="Preset">
              <Stack gap="1" className="kd-wide">
                {EXPORT_PRESETS_SAVED.map((preset, i) => (
                  <Row
                    key={preset.name}
                    current={i === 0}
                    trailing={
                      <Text size="2" emphasis="quiet">
                        {preset.detail}
                      </Text>
                    }
                  >
                    {preset.name}
                  </Row>
                ))}
              </Stack>
            </ExportGroup>
            <ExportGroup title="Location">
              <ExportRow label="Folder">
                <ExportSelect label="Folder" value="Pictures/Valencia" options={["Pictures/Valencia", "Desktop", "Choose…"]} />
              </ExportRow>
              <ExportRow label="Name">
                <TextField defaultValue="Valencia-001" aria-label="Name" />
              </ExportRow>
            </ExportGroup>
            <Accordion multiple defaultValue={["file", "size", "sharpen", "meta"]} className="kd-wide">
              <AccordionItem value="file">
                <AccordionTrigger>File settings</AccordionTrigger>
                <AccordionPanel>
                  <Stack gap="3" className="kd-wide">
                    <ExportRow label="Format">
                      <SegmentedControl defaultValue="jpeg" aria-label="Format" className="kd-wide">
                        <SegmentedItem value="jpeg">JPEG</SegmentedItem>
                        <SegmentedItem value="tiff">TIFF</SegmentedItem>
                        <SegmentedItem value="png">PNG</SegmentedItem>
                      </SegmentedControl>
                    </ExportRow>
                    <ExportRow label="Quality">
                      <NumberField defaultValue={85} min={0} max={100} aria-label="Quality" />
                    </ExportRow>
                  </Stack>
                </AccordionPanel>
              </AccordionItem>
              <AccordionItem value="size">
                <AccordionTrigger>Image sizing</AccordionTrigger>
                <AccordionPanel>
                  <Stack gap="3" className="kd-wide">
                    <ExportRow label="Resize to">
                      <ExportSelect label="Resize to" value="Long edge" options={["Long edge", "Short edge", "Width and height"]} />
                    </ExportRow>
                    <ExportRow label="Long edge">
                      <NumberField defaultValue={2048} aria-label="Long edge in pixels" />
                    </ExportRow>
                    <ExportRow label="Resolution">
                      <NumberField defaultValue={72} aria-label="Resolution, pixels per inch" />
                    </ExportRow>
                  </Stack>
                </AccordionPanel>
              </AccordionItem>
              <AccordionItem value="sharpen">
                <AccordionTrigger>Output sharpening</AccordionTrigger>
                <AccordionPanel>
                  <Stack gap="3" className="kd-wide">
                    <ExportRow label="Sharpen for">
                      <ExportSelect label="Sharpen for" value="Screen" options={["Screen", "Matte paper", "Glossy paper"]} />
                    </ExportRow>
                    <ExportRow label="Amount">
                      <SegmentedControl defaultValue="standard" aria-label="Amount" className="kd-wide">
                        <SegmentedItem value="low">Low</SegmentedItem>
                        <SegmentedItem value="standard">Standard</SegmentedItem>
                        <SegmentedItem value="high">High</SegmentedItem>
                      </SegmentedControl>
                    </ExportRow>
                  </Stack>
                </AccordionPanel>
              </AccordionItem>
              <AccordionItem value="meta">
                <AccordionTrigger>Metadata</AccordionTrigger>
                <AccordionPanel>
                  <Stack gap="3" className="kd-wide">
                    <ExportRow label="Include">
                      <ExportSelect label="Include" value="Copyright only" options={["Copyright only", "All", "None"]} />
                    </ExportRow>
                    <ExportRow label="Copyright">
                      <TextField defaultValue="© 2026 Kookie Studio" aria-label="Copyright" />
                    </ExportRow>
                    <ExportRow label="Location">
                      <Flex align="center" justify="space-between" className="kd-wide">
                        <Text size="2" emphasis="quiet">
                          Remove
                        </Text>
                        <Switch aria-label="Remove location" defaultChecked />
                      </Flex>
                    </ExportRow>
                  </Stack>
                </AccordionPanel>
              </AccordionItem>
            </Accordion>
            <Text size="2" emphasis="quiet">
              About 2 MB
            </Text>
          </Stack>
        </ShellScroll>
        <ShellPaneFooter>
          {/* The step's two answers share the full width, half each (RULES.md 6: a flow's
              actions are full width; Kushagra, 2026-11-06: "export and cancel should share full
              width 50%"). */}
          <Grid columns="repeat(2, minmax(0, 1fr))" gap="3" className="kd-wide">
            <Button>Cancel</Button>
            <Button emphasis="loud">Export</Button>
          </Grid>
        </ShellPaneFooter>
      </ShellInspector>
      <ShellBottom aria-label="Filmstrip" defaultOpen>
        <Flex gap="2" className="kd-export-strip">
          {EXPORT_STRIP.map((name) => (
            <img
              key={name}
              src={`/figures/editor/${name}.webp`}
              alt=""
              className="kd-export-thumb"
              data-selected={name === photo || undefined}
            />
          ))}
        </Flex>
      </ShellBottom>
    </Shell>
  );
}

const EXPORT_PRESETS = [
  { name: "Web", detail: "JPEG, 2048 px, sRGB" },
  { name: "Print", detail: "TIFF, full size, Adobe RGB" },
  { name: "Instagram", detail: "JPEG, 1080 px, sRGB" },
  { name: "Full size", detail: "JPEG, original, sRGB" },
];

/** `photo` picks the picture being exported; the title and the outlined thumbnail follow it.
 *  One app frame with no top bar and no filmstrip (2026-11-06, Kushagra: "lets simplify"): the photo
 *  edge to edge in the content area, and the export panel beside it, flush.
 *  Presets do most of the work; the details fold away. */
export function ExportApp({ photo = "city-hall" }: { photo?: string }) {
  return (
    <Shell contained className="kd-band-shell kd-export-shell">
      <ShellContent>
        {/* The photo runs edge to edge in the content area. */}
        <Box m="bleed" className="kd-export-bleed">
          <img src={`/figures/export/${photo}.webp`} alt="" className="kd-export-cover" />
        </Box>
      </ShellContent>
      <ShellInspector aria-label="Export" defaultOpen presentation="fixed" flush>
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Export 1 photo</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="5" className="kd-wide">
            <ExportGroup title="Preset">
              <Stack gap="1" className="kd-wide">
                {EXPORT_PRESETS.map((preset, i) => (
                  <Row
                    key={preset.name}
                    current={i === 0}
                    trailing={
                      <Text size="2" emphasis="quiet">
                        {preset.detail}
                      </Text>
                    }
                  >
                    {preset.name}
                  </Row>
                ))}
              </Stack>
            </ExportGroup>
            <ExportGroup title="Location">
              <ExportRow label="Folder">
                <ExportSelect label="Folder" value="Pictures/Valencia" options={["Pictures/Valencia", "Desktop", "Choose…"]} />
              </ExportRow>
              <ExportRow label="Name">
                <TextField defaultValue="Valencia-001" aria-label="Name" />
              </ExportRow>
            </ExportGroup>
            <Accordion multiple defaultValue={["file", "size", "sharpen", "meta"]} className="kd-wide">
              <AccordionItem value="file">
                <AccordionTrigger>File settings</AccordionTrigger>
                <AccordionPanel>
                  <Stack gap="3" className="kd-wide">
                    <ExportRow label="Format">
                      <SegmentedControl defaultValue="jpeg" aria-label="Format" className="kd-wide">
                        <SegmentedItem value="jpeg">JPEG</SegmentedItem>
                        <SegmentedItem value="tiff">TIFF</SegmentedItem>
                        <SegmentedItem value="png">PNG</SegmentedItem>
                      </SegmentedControl>
                    </ExportRow>
                    <ExportRow label="Quality">
                      <NumberField defaultValue={85} min={0} max={100} aria-label="Quality" />
                    </ExportRow>
                  </Stack>
                </AccordionPanel>
              </AccordionItem>
              <AccordionItem value="size">
                <AccordionTrigger>Image sizing</AccordionTrigger>
                <AccordionPanel>
                  <Stack gap="3" className="kd-wide">
                    <ExportRow label="Resize to">
                      <ExportSelect label="Resize to" value="Long edge" options={["Long edge", "Short edge", "Width and height"]} />
                    </ExportRow>
                    <ExportRow label="Long edge">
                      <NumberField defaultValue={2048} aria-label="Long edge in pixels" />
                    </ExportRow>
                    <ExportRow label="Resolution">
                      <NumberField defaultValue={72} aria-label="Resolution, pixels per inch" />
                    </ExportRow>
                  </Stack>
                </AccordionPanel>
              </AccordionItem>
              <AccordionItem value="sharpen">
                <AccordionTrigger>Output sharpening</AccordionTrigger>
                <AccordionPanel>
                  <Stack gap="3" className="kd-wide">
                    <ExportRow label="Sharpen for">
                      <ExportSelect label="Sharpen for" value="Screen" options={["Screen", "Matte paper", "Glossy paper"]} />
                    </ExportRow>
                    <ExportRow label="Amount">
                      <SegmentedControl defaultValue="standard" aria-label="Amount" className="kd-wide">
                        <SegmentedItem value="low">Low</SegmentedItem>
                        <SegmentedItem value="standard">Standard</SegmentedItem>
                        <SegmentedItem value="high">High</SegmentedItem>
                      </SegmentedControl>
                    </ExportRow>
                  </Stack>
                </AccordionPanel>
              </AccordionItem>
              <AccordionItem value="meta">
                <AccordionTrigger>Metadata</AccordionTrigger>
                <AccordionPanel>
                  <Stack gap="3" className="kd-wide">
                    <ExportRow label="Include">
                      <ExportSelect label="Include" value="Copyright only" options={["Copyright only", "All", "None"]} />
                    </ExportRow>
                    <ExportRow label="Copyright">
                      <TextField defaultValue="© 2026 Kookie Studio" aria-label="Copyright" />
                    </ExportRow>
                    <ExportRow label="Location">
                      <Flex align="center" justify="space-between" className="kd-wide">
                        <Text size="2" emphasis="quiet">
                          Remove
                        </Text>
                        <Switch aria-label="Remove location" defaultChecked />
                      </Flex>
                    </ExportRow>
                  </Stack>
                </AccordionPanel>
              </AccordionItem>
            </Accordion>
            <Text size="2" emphasis="quiet">
              About 2 MB
            </Text>
          </Stack>
        </ShellScroll>
        <ShellPaneFooter>
          {/* The step's two answers share the full width, half each (RULES.md 6: a flow's
              actions are full width; Kushagra, 2026-11-06: "export and cancel should share full
              width 50%"). */}
          <Grid columns="repeat(2, minmax(0, 1fr))" gap="3" className="kd-wide">
            <Button>Cancel</Button>
            <Button emphasis="loud">Export</Button>
          </Grid>
        </ShellPaneFooter>
      </ShellInspector>
    </Shell>
  );
}

/** The albums a photographer keeps this trip's pictures in. */
const SERVE_ALBUMS = [
  { name: "Valencia", count: 48 },
  { name: "Malvarrosa", count: 21 },
  { name: "Old town", count: 33 },
  { name: "Favourites", count: 12 },
];

/** Serve the job, redone 2026-11-11 (Kushagra: real UI, two screens like Fit the person). One photo
 *  app, written once, at the moment of exporting a picture. On a laptop the albums and the export
 *  settings sit beside the photo. On a phone the same sidebar and inspector step aside, as Shell's
 *  narrow presentation does, so the photo keeps the screen. Each screen has one loud action:
 *  Export, in the inspector's footer on the laptop and in the toolbar on the phone, where it opens
 *  the settings. */
function ServeApp({ narrow = false }: { narrow?: boolean }) {
  const pane = narrow ? ({ presentation: "overlay", defaultOpen: false } as const) : ({ presentation: "fixed", defaultOpen: true } as const);
  return (
    <Shell contained className="kd-band-shell kd-serve-shell">
      <ShellSidebar aria-label="Albums" flush {...pane}>
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Albums</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="1">
            {SERVE_ALBUMS.map((album, i) => (
              <ShellNavItem
                key={album.name}
                leading={<FolderIcon />}
                trailing={
                  <Text size="2" emphasis="medium">
                    {album.count}
                  </Text>
                }
                current={i === 0}
              >
                {album.name}
              </ShellNavItem>
            ))}
          </Stack>
        </ShellScroll>
      </ShellSidebar>
      <ShellContent>
        <ShellPaneHeader>
          <Toolbar>
            <Flex align="center" gap="2">
              <ToolbarButton iconOnly aria-label="Albums">
                <PanelLeftIcon />
              </ToolbarButton>
              <ToolbarTitle>Valencia-001</ToolbarTitle>
            </Flex>
            {narrow ? <ToolbarButton emphasis="loud">Export</ToolbarButton> : null}
          </Toolbar>
        </ShellPaneHeader>
        <div className="kd-serve-stage">
          <img src="/figures/export/city-hall.webp" alt="" className="kd-export-cover" />
        </div>
      </ShellContent>
      <ShellInspector aria-label="Export" flush {...pane}>
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Export 1 photo</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="5" className="kd-wide">
            <ExportGroup title="Preset">
              <Stack gap="1" className="kd-wide">
                {EXPORT_PRESETS.map((preset, i) => (
                  <Row
                    key={preset.name}
                    current={i === 0}
                  >
                    {preset.name}
                  </Row>
                ))}
              </Stack>
            </ExportGroup>
            <ExportGroup title="Location">
              <ExportRow label="Folder">
                <ExportSelect label="Folder" value="Pictures" options={["Pictures", "Desktop", "Choose…"]} />
              </ExportRow>
              <ExportRow label="Name">
                <TextField defaultValue="Valencia-001" aria-label="Name" />
              </ExportRow>
            </ExportGroup>
            <ExportGroup title="File">
              <ExportRow label="Format">
                <ExportSelect label="Format" value="JPEG" options={["JPEG", "TIFF", "PNG"]} />
              </ExportRow>
              <ExportRow label="Quality">
                <NumberField defaultValue={85} min={0} max={100} aria-label="Quality" />
              </ExportRow>
              <ExportRow label="Long edge">
                <NumberField defaultValue={2048} aria-label="Long edge in pixels" />
              </ExportRow>
            </ExportGroup>
          </Stack>
        </ShellScroll>
        <ShellPaneFooter>
          <Grid columns="repeat(2, minmax(0, 1fr))" gap="3" className="kd-wide">
            <Button>Cancel</Button>
            <Button emphasis="loud">Export</Button>
          </Grid>
        </ShellPaneFooter>
      </ShellInspector>
    </Shell>
  );
}

export function ServeFigure() {
  return (
    <Band name="ServeFigure">
      <ScaleToBand className="kd-band-devices kd-serve">
        <div className="kd-device">
          <Theme size="2" material="3" pointer="fine" className="kd-band-window kd-band-desktop kd-serve-window">
            <BrowserBar kind="desktop" url="kookie.studio/photos" />
            <ServeApp />
          </Theme>
        </div>
        <div className="kd-band-phone">
          <Theme size="2" material="3" pointer="coarse" className="kd-band-phone-screen">
            <ServeApp narrow />
            <PhoneAddressBar url="kookie.studio/photos" />
            <span className="kd-band-home-indicator" />
          </Theme>
        </div>
      </ScaleToBand>
    </Band>
  );
}

/* ── Let people stay in control: the same photo app, edited by an agent ───────────────────────── */

/** The agent's question and its answers, each with what it would leave in the photo. The last is
 *  the person's own words. */
const CONTROL_ANSWERS = [
  { answer: "Only the people walking", detail: "Keeps the people on the benches" },
  { answer: "Everyone", detail: "Leaves an empty square" },
  { answer: "Nobody", detail: "Keeps the square as it is" },
  { answer: "Something else", detail: "" },
];

/** The photo app from Serve the job, with an agent where the export panel was (2026-11-06,
 *  Kushagra: "some human in the loop ... on the same photo editing we used, instead of the sidebar
 *  there's the agentic editing, so it works with same UI chrome, except there's composer and all").
 *  Two invented layouts were turned down the same day ("Where have you EVER seen a UI like this"),
 *  so this one copies a chat agent asking a question (Claude, ChatGPT): the question takes the
 *  composer's place as a card of numbered answers, each with a line on what it does, and a line to
 *  answer in your own words. The photo stays clean. The edits already made are listed (see it),
 *  the question waits for an answer before anything is removed (steer it), and the reply carries
 *  an Undo for its edits (undo it). */
export function ControlApp() {
  const icon = (glyph: typeof ArrowDown01Icon) => <HugeiconsIcon icon={glyph} strokeWidth={iconStroke} aria-hidden />;
  return (
    <Shell contained className="kd-band-shell kd-export-shell">
      <ShellContent>
        {/* The photo runs edge to edge, as the agent left it: warmer, the highlights softer. */}
        <Box m="bleed" className="kd-export-bleed">
          <img src="/figures/export/city-hall.webp" alt="" className="kd-export-cover kd-control-after" />
        </Box>
      </ShellContent>
      <ShellInspector aria-label="Assistant" defaultOpen presentation="fixed" flush className="kd-control-assistant">
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Assistant</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <Conversation pane aria-label="Conversation" jumpLabel="Jump to the latest" jumpIcon={icon(ArrowDown01Icon)}>
          <Turn id="ask" from="person">
            <UserMessage size="2">Make it feel like a late summer evening, and take the people out of the square.</UserMessage>
          </Turn>
          <Turn id="edits" from="agent">
            <Stack gap="3" className="kd-wide">
              <Steps size="2" summary="Changed 3 settings">
                <Step size="2">White balance, 600 K warmer</Step>
                <Step size="2">Highlights, down 20</Step>
                <Step size="2">Shadows, up 15</Step>
              </Steps>
              <Reply size="2">
                I warmed the white balance by 600 K, brought the highlights down and lifted the shadows.
              </Reply>
              {/* Under the reply, as a chat puts its actions under an answer: take these edits back.
                  Its fill hangs outside the reply's edge, so its icon starts where the text does. */}
              <Flex>
                <Button size="2" emphasis="quiet" className="kd-control-undo">
                  {icon(Undo02Icon)}
                  Undo these changes
                </Button>
              </Flex>
            </Stack>
          </Turn>
          {/* The question, where the composer would be: the transcript's last turn, on its edge.
              The question first, then numbered answers with what each does, the last one your own
              words, and nothing picked yet. */}
          <Turn id="question" from="agent">
            <Stack gap="4" className="kd-wide">
              <Text size="4" weight="medium">
                Who should I remove from the square?
              </Text>
              <Stack gap="1" role="listbox" aria-label="Answers" className="kd-wide">
                {CONTROL_ANSWERS.map(({ answer, detail }, i) => (
                  <Row
                    key={answer}
                    className="kd-control-answer"
                    leading={
                      <Text size="2" emphasis="quiet" className="kd-tabular">
                        {i + 1}
                      </Text>
                    }
                  >
                    <Stack gap="0">
                      <Text size="2">{answer}</Text>
                      {detail ? (
                        <Text size="2" emphasis="medium">
                          {detail}
                        </Text>
                      ) : null}
                    </Stack>
                  </Row>
                ))}
              </Stack>
              <Flex justify="end" gap="2" className="kd-wide">
                <Button>Skip</Button>
                <Button emphasis="loud">Submit</Button>
              </Flex>
            </Stack>
          </Turn>
        </Conversation>
      </ShellInspector>
    </Shell>
  );
}

export function ControlPhotoFigure() {
  return (
    <Band name="ControlPhotoFigure">
      <ScaleToBand share={1.4} className="kd-band-devices kd-render">
        <div className="kd-device">
          <Theme
            size="2"
            material="3"
            className="kd-band-window kd-export-window"
          >
            <BrowserBar kind="desktop" url="kookie.studio/photos" />
            <ControlApp />
          </Theme>
        </div>
      </ScaleToBand>
    </Band>
  );
}

/* ── Let people stay in control: a coding agent, two sessions side by side ──────────────────── */

/** The sessions in the agent app's sidebar, by project. `state` is what the session is doing. */
const AGENT_SESSIONS: { project: string; sessions: { title: string; state: "open" | "running" | "done"; when?: string }[] }[] = [
  {
    project: "kookie-ui-v2",
    sessions: [
      { title: "Principles figures", state: "open" },
      { title: "Shell header padding", state: "running" },
      { title: "Switch in dark mode", state: "done", when: "1h" },
      { title: "Glass lens speed", state: "done", when: "1d" },
      { title: "Composer notices", state: "done", when: "2d" },
      { title: "Select in a scaled figure", state: "done", when: "3d" },
    ],
  },
  {
    project: "kushagradhawan-v3",
    sessions: [
      { title: "Site figures", state: "done", when: "2d" },
      { title: "Shell v2 article", state: "done", when: "3d" },
      { title: "On repeat covers", state: "done", when: "1w" },
    ],
  },
  {
    project: "kookie-flow",
    sessions: [
      { title: "Studio canvas zoom", state: "done", when: "1w" },
      { title: "Node search", state: "done", when: "2w" },
    ],
  },
];

/** One side of the split: the session's title band, its transcript, and its composer. */
function AgentSession({
  title,
  status,
  children,
}: {
  title: string;
  status: "ready" | "streaming";
  children: React.ReactNode;
}) {
  return (
    <Flex direction="column" className="kd-agent-session">
      <Toolbar className="kd-agent-band">
        <ToolbarTitle>{title}</ToolbarTitle>
        <ToolbarButton iconOnly aria-label="Session menu">
          <MoreIcon />
        </ToolbarButton>
      </Toolbar>
      <Conversation aria-label={title} jumpLabel="Jump to the latest" jumpIcon={<ArrowUpIcon />}>
        {children}
      </Conversation>
      <Composer>
        <ComposerInput aria-label="Message" placeholder="Reply" />
        <ComposerRow>
          <span />
          {/* The two sessions share one pane, so only the session in focus keeps its loud send
              (RULES.md 8); the one still working offers Stop at medium. */}
          <ComposerSend
            status={status}
            {...(status === "streaming" ? { emphasis: "medium" as const } : {})}
            icons={{ ready: <ArrowUpIcon />, streaming: <StopSquareIcon /> }}
          />
        </ComposerRow>
      </Composer>
    </Flex>
  );
}

/** A coding agent's desktop app with two sessions open side by side (2026-11-06, Kushagra: "lets
 *  actually show an agentic coding task ... being in control doesnt mean UI, it could also mean AI
 *  saying 'I won't proceed until you ask' ... with our composer. Show me a dense app, no code
 *  needed, why not a discussion from this thread and something in parallel like I have two windows
 *  open in split view"). Kookie has no split view yet, so the content pane holds two sessions in a
 *  grid. Control is in the words: the left session lists every step it took (see it) and says it
 *  will not push until it is told to (steer it); the right one is still working, and its send
 *  button is Stop. */
export function AgentApp() {
  return (
    <Shell contained className="kd-band-shell kd-agent-shell">
      <ShellSidebar aria-label="Sessions" defaultOpen presentation="fixed" flush>
        <ShellPaneHeader>
          <Toolbar>
            <ToolbarTitle>Sessions</ToolbarTitle>
            <ToolbarButton iconOnly aria-label="New session">
              <PlusIcon />
            </ToolbarButton>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="5" className="kd-wide">
            <TextField aria-label="Search sessions" placeholder="Search sessions" />
            {AGENT_SESSIONS.map(({ project, sessions }) => (
              <Stack key={project} gap="1" className="kd-wide">
                <Text size="2" emphasis="medium">
                  {project}
                </Text>
                {sessions.map(({ title, state, when }) => (
                  <ShellNavItem
                    key={title}
                    current={state === "open"}
                    trailing={
                      state === "running" ? (
                        <Spinner aria-label="Working" />
                      ) : when ? (
                        <Text size="2" emphasis="medium">
                          {when}
                        </Text>
                      ) : undefined
                    }
                  >
                    {title}
                  </ShellNavItem>
                ))}
              </Stack>
            ))}
          </Stack>
        </ShellScroll>
      </ShellSidebar>
      <ShellContent>
        <Grid columns="repeat(2, minmax(0, 1fr))" className="kd-agent-split">
          <AgentSession title="Principles figures" status="ready">
            <Turn id="first" from="person">
              <UserMessage size="2">The music figure needs a higher material, like 7.</UserMessage>
            </Turn>
            <Turn id="first-reply" from="agent">
              <Reply size="2">
                Both phones are at 7 now. The title under the mini player still reads sharp, because the glass no longer
                blurs what passes behind it.
              </Reply>
            </Turn>
            <Turn id="earlier" from="person">
              <UserMessage size="2">Can we show the Fit menu open in the hero?</UserMessage>
            </Turn>
            <Turn id="earlier-reply" from="agent">
              <Reply size="2">
                A real Select opens its panel on the page, outside the scaled figure, so it lands far from its trigger.
                A photograph of the app taken with the menu open would show the real one.
              </Reply>
            </Turn>
            <Turn id="ask" from="person">
              <UserMessage size="2">Let's make all the figures images?</UserMessage>
            </Turn>
            <Turn id="done" from="agent">
              <Stack gap="5" className="kd-wide">
                <Steps size="2" summary="Worked through 5 steps">
                  <Step size="2">Added a shoot page for every figure</Step>
                  <Step size="2">Shot 21 figures, light and dark</Step>
                  <Step size="2">Saved each image's size</Step>
                  <Step size="2">Ran the screen check: 0 errors</Step>
                  <Step size="2">Typechecked the docs</Step>
                </Steps>
                <Reply size="2">Every figure is an image now: 42 files, 3.2 MB in all.</Reply>
                <Reply size="2">Nothing is committed. I won't push until you tell me to.</Reply>
              </Stack>
            </Turn>
          </AgentSession>
          <AgentSession title="Shell header padding" status="streaming">
            <Turn id="first" from="person">
              <UserMessage size="2">Open the docs home and look at the app header, the band at the very top.</UserMessage>
            </Turn>
            <Turn id="first-reply" from="agent">
              <Reply size="2">I see it. The header is 89px tall with one toolbar in it, and the panes below it start lower than they need to.</Reply>
            </Turn>
            <Turn id="earlier" from="person">
              <UserMessage size="2">Why does the header feel heavier than the panes under it?</UserMessage>
            </Turn>
            <Turn id="earlier-reply" from="agent">
              <Reply size="2">It is taller than it needs to be. It has a full pane's padding above and below its toolbar.</Reply>
            </Turn>
            <Turn id="ask" from="person">
              <UserMessage size="2">Can you tighten it so it sits like the panes, without touching the sides?</UserMessage>
            </Turn>
            <Turn id="work" from="agent">
              <Stack gap="5" className="kd-wide">
                <Reply size="2">I'll halve the padding above and below and leave the sides alone.</Reply>
                <Steps size="2" summary="Checking every size" live>
                  <Step size="2">Read the Shell styles</Step>
                  <Step size="2">Halved the header's padding above and below</Step>
                  <Step size="2" pending>
                    Checking sizes 1 to 4
                  </Step>
                </Steps>
              </Stack>
            </Turn>
          </AgentSession>
        </Grid>
      </ShellContent>
    </Shell>
  );
}

export function ControlFigure() {
  return (
    <Band name="ControlFigure" aspect="4 / 3">
      <ScaleToBand share={1.13} className="kd-band-devices kd-render kd-render-start">
        <div className="kd-device">
          <Theme size="2" material="3" className="kd-band-window kd-agent-window">
            <BrowserBar kind="desktop" url="kookie.studio/agent" />
            <AgentApp />
          </Theme>
        </div>
      </ScaleToBand>
    </Band>
  );
}
