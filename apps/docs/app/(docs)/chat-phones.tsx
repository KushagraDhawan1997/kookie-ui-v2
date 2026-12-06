"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowUp02Icon,
  Call02Icon,
  Chatting01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  Search01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import {
  Avatar,
  Button,
  Composer,
  ComposerInput,
  ComposerSend,
  Flex,
  Link,
  Row,
  SegmentedControl,
  SegmentedItem,
  Separator,
  Shell,
  ShellContent,
  ShellPaneFooter,
  ShellPaneHeader,
  ShellRailItem,
  ShellRailList,
  ShellScroll,
  ShellTabBar,
  Stack,
  Text,
  Theme,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarTitle,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

import { PhoneAddressBar } from "./browser-chrome";
import { ScrolledToEnd } from "./scrolled-to-end";
import "./chat-phones.css";

/**
 * THE COMPOSITION CHAPTER'S MAIN IMAGE (2026-11-07, Kushagra: "Lets use it"), built first on the
 * site's stage (kushagradhawan-v3, /stage/chat-phones) and ported here. Each phone is drawn live in
 * the band, as Craft's are, under a touch pointer. Elements marked `data-annotate` get an outline
 * and the gestalt principle's name (annotations.tsx).
 *
 * The team chat on two phones (2026-11-07, Kushagra: "Can we do phone, sth like this but with
 * Kookie patterns", with a two-phone chat app as the reference). The structure every phone chat
 * shares, drawn as Kookie: the inbox (a list of conversations, unread ones in strong ink) and one
 * conversation (others' messages with their name, the reader's own on a tint at the end, the
 * composer at the foot). Each phone is its own page in a frame, so each app sees a phone-wide
 * window with touch: /figures/chat/inbox and /figures/chat/room.
 */

/** Each person and each group has a picture: a soft mesh gradient with grain (2026-11-07,
 *  Kushagra: "Use something better, maybe mesh + noisy gradients"), made once by a script into
 *  public/figures/chat/avatars. */
const pic = (name: string) => `/figures/chat/avatars/${name}.webp`;

const glyph = (icon: IconSvgElement) => <HugeiconsIcon icon={icon} strokeWidth={iconStroke} aria-hidden />;

const INBOX = [
  { name: "Offsite", avatar: "offsite", initials: "OF", preview: "Shruti: Is it walkable from the hotel?", time: "11:05", unread: 3, current: true },
  { name: "Shruti Bhatia", avatar: "shruti", initials: "SB", preview: "Can you run the workshop on Saturday?", time: "11:02", unread: 1 },
  { name: "Design", avatar: "design", initials: "DE", preview: "Leo: New icons are in the file", time: "10:40", unread: 2 },
  { name: "Marta Gil", avatar: "marta", initials: "MG", preview: "You: Thanks, see you Thursday", time: "Yesterday" },
  { name: "Leo Pons", avatar: "leo", initials: "LP", preview: "Booked for eight at 21:00", time: "Yesterday" },
  { name: "Studio", avatar: "studio", initials: "ST", preview: "Marta: The new desks arrive Monday", time: "Tue" },
  { name: "Random", avatar: "random", initials: "RA", preview: "Leo: Look at this paella", time: "Mon" },
  { name: "Clients", avatar: "design", initials: "CL", preview: "Marta: The deck is in the folder", time: "Mon" },
  { name: "Reading club", avatar: "offsite", initials: "RC", preview: "You: Chapter four by Friday?", time: "Sun" },
  { name: "Ana Ruiz", avatar: "marta", initials: "AR", preview: "See you at the market", time: "Sat" },
] as const;

/** One conversation in the inbox: who, their last line, when, and how many are unread. */
function inboxRow(c: (typeof INBOX)[number]) {
  const unread = "unread" in c;
  return (
    <Row
      key={c.name}
      className="kd-cp-inbox-row"
      leading={<Avatar src={pic(c.avatar)} fallback={c.initials} size="4" />}
      trailing={
        <Stack gap="1" align="end">
          <Text size="2" emphasis="medium">
            {c.time}
          </Text>
          {unread ? <span className="kd-cp-count">{c.unread}</span> : <span className="kd-cp-count" data-empty aria-hidden />}
        </Stack>
      }
    >
      <Stack gap="0" className="kd-cp-inbox-text">
        <Text size="3" weight={unread ? "medium" : "regular"}>
          {c.name}
        </Text>
        <Text size="3" {...(unread ? {} : { emphasis: "medium" as const })} className="kd-cp-one-line">
          {c.preview}
        </Text>
      </Stack>
    </Row>
  );
}

/** The inbox: every conversation, newest first. */
export function ChatInbox() {
  return (
    <Shell contained className="kd-band-shell kd-cp-shell">
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarTitle>Chats</ToolbarTitle>
            <ToolbarGroup data-annotate="Common region">
              <ToolbarButton iconOnly aria-label="Search chats">
                {glyph(Search01Icon)}
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="New chat">
                {glyph(PencilEdit02Icon)}
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
          {/* The filter is the header's second row: it stays with the title and floats as one
              glass band, and the list scrolls under both (Shell's stacked band, 2446726). */}
          <SegmentedControl backdrop defaultValue="all" aria-label="Show" className="kd-cp-wide">
            <SegmentedItem value="all">All</SegmentedItem>
            <SegmentedItem value="unread">Unread</SegmentedItem>
            <SegmentedItem value="groups">Groups</SegmentedItem>
          </SegmentedControl>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="5" className="kd-cp-wide kd-cp-phone-clear">
            {/* Scrolled a little, so the first chat passes under the band, as a list in use. */}
            <ScrolledToEnd top={40} />
            <Stack gap="1" role="list" aria-label="Conversations" className="kd-cp-wide">
              {/* Unread and read in two runs, drawn the same as one list; the first is the set the
                  figure points at, alike in weight and in their counts. */}
              <Stack gap="1" className="kd-cp-wide" data-annotate="Similarity" data-annotate-chip="below">
                {INBOX.filter((c) => "unread" in c).map(inboxRow)}
              </Stack>
              {INBOX.filter((c) => !("unread" in c)).map(inboxRow)}
            </Stack>
          </Stack>
        </ShellScroll>
      </ShellContent>
      <ShellTabBar>
        <ShellRailList>
          <ShellRailItem label="Chats" current>
            {glyph(Chatting01Icon)}
          </ShellRailItem>
          <ShellRailItem label="Calls">{glyph(Call02Icon)}</ShellRailItem>
          <ShellRailItem label="Profile">{glyph(UserCircleIcon)}</ShellRailItem>
        </ShellRailList>
      </ShellTabBar>
    </Shell>
  );
}

type Person = { name: string; initials: string; avatar: string };
const MARTA: Person = { name: "Marta", initials: "MG", avatar: "marta" };
const LEO: Person = { name: "Leo", initials: "LP", avatar: "leo" };
const SHRUTI: Person = { name: "Shruti", initials: "SB", avatar: "shruti" };

/** Someone else's message: their avatar, their name and time, then what they said. */
function Theirs({ from, time, children, annotate }: { from: Person; time: string; children: React.ReactNode; annotate?: string }) {
  return (
    <div className="kd-cp-message" {...(annotate ? { "data-annotate": annotate } : {})}>
      <Avatar src={pic(from.avatar)} fallback={from.initials} size="2" />
      <Stack gap="1" className="kd-cp-wide">
        <Flex align="baseline" gap="2">
          <Text size="3" weight="medium">
            {from.name}
          </Text>
          <Text size="2" emphasis="medium">
            {time}
          </Text>
        </Flex>
        {children}
      </Stack>
    </div>
  );
}

/** The reader's own message: at the end, on a tint, with no name. */
function Mine({ time, children }: { time: string; children: React.ReactNode }) {
  return (
    <Stack gap="1" align="end" className="kd-cp-wide">
      <div className="kd-cp-mine">
        <Text size="3">{children}</Text>
      </div>
      <Text size="2" emphasis="medium">
        {time}
      </Text>
    </Stack>
  );
}

/** One conversation, scrolled to its newest message. */
export function ChatRoom() {
  return (
    <Shell contained className="kd-band-shell kd-cp-shell">
      <ShellContent>
        {/* Floating, so the photo passes under the glass header (2026-11-07, Kushagra: "For now
            conversation"). */}
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <Flex align="center" gap="2">
              <ToolbarButton iconOnly aria-label="Back to chats">
                {glyph(ArrowLeft01Icon)}
              </ToolbarButton>
              <ToolbarTitle>Offsite</ToolbarTitle>
            </Flex>
            <ToolbarButton iconOnly aria-label="Conversation details">
              {glyph(MoreHorizontalIcon)}
            </ToolbarButton>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="6" className="kd-cp-wide kd-cp-phone-clear kd-cp-room">
            <ScrolledToEnd />
            <Flex align="center" gap="3" className="kd-cp-wide">
              <Separator className="kd-cp-rule" />
              <Text size="2" emphasis="medium">
                Today
              </Text>
              <Separator className="kd-cp-rule" />
            </Flex>
            <Theirs from={MARTA} time="9:12">
              <Text size="3">Flights are booked for everyone. We land on Thursday at 14:05.</Text>
            </Theirs>
            <Theirs from={LEO} time="9:40">
              <Text size="3">Found a place for the Friday dinner, right on the beach.</Text>
              <img src="/figures/export/malvarrosa.webp" alt="" className="kd-cp-photo" />
              <Link size="2" href="#" weight="medium" className="kd-cp-replies-link">
                5 replies
              </Link>
            </Theirs>
            <Mine time="10:02">Perfect. Let's walk there and take the tram back.</Mine>
            <Theirs from={SHRUTI} time="11:02" annotate="Proximity">
              <Text size="3">Can you run the workshop on Saturday morning?</Text>
            </Theirs>
            <Mine time="11:05">Yes, I'll bring the slides.</Mine>
            <Theirs from={MARTA} time="11:06">
              <Text size="3">Perfect, thank you!</Text>
            </Theirs>
            <Theirs from={LEO} time="11:08">
              <Text size="3">I'll book the boat on the lake for Saturday afternoon.</Text>
            </Theirs>
          </Stack>
        </ShellScroll>
        <ShellPaneFooter float>
          <Stack gap="2" className="kd-cp-wide">
            {/* Who is typing sits just above the composer, its words on the edge where the
                composer's own text starts (2026-11-07, Kushagra: "indented to where 'Message'
                appears in composer"). */}
            <Text size="2" emphasis="medium" className="kd-cp-typing">
              Shruti is typing
            </Text>
            {/* One line: with no ComposerRow, the composer lays its children out on one line. */}
            <Composer backdrop className="kd-cp-wide">
              <Button iconOnly aria-label="Add attachment">
                {glyph(Add01Icon)}
              </Button>
              <ComposerInput aria-label="Message" placeholder="Message" />
              <span data-annotate="One loud action" className="kd-cp-annotate-wrap">
                <ComposerSend icons={{ ready: glyph(ArrowUp02Icon) }} />
              </span>
            </Composer>
          </Stack>
        </ShellPaneFooter>
      </ShellContent>
    </Shell>
  );
}


/** Two phones at one scale: the inbox at its top, the conversation raised to its composer. The
 *  principles the chapter names are marked on the groups that show them. */
export function ChatPhones() {
  return (
    <>
      <div className="kd-band-phone">
        <Theme size="2" material="3" pointer="coarse" className="kd-band-phone-screen">
          <ChatInbox />
          <PhoneAddressBar url="kookie.studio/chat" />
          <span className="kd-band-home-indicator" />
        </Theme>
      </div>
      <div className="kd-band-phone">
        <Theme size="2" material="3" pointer="coarse" className="kd-band-phone-screen">
          <ChatRoom />
          <PhoneAddressBar url="kookie.studio/chat/offsite" />
          <span className="kd-band-home-indicator" />
        </Theme>
      </div>
    </>
  );
}
