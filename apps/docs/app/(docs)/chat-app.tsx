import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowUp02Icon, Cancel01Icon, UserIcon, HashtagIcon, Search01Icon, UserGroupIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import {
  Avatar,
  Button,
  Checkbox,
  Composer,
  ComposerInput,
  ComposerRow,
  ComposerSend,
  Flex,
  Link,
  Separator,
  Shell,
  ShellContent,
  ShellInspector,
  ShellNavGroup,
  ShellNavItem,
  ShellPaneHeader,
  ShellScroll,
  ShellSidebar,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarTitle,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

import { ScrolledToEnd } from "./scrolled-to-end";

import "./chat-app.css";

/**
 * THE COMPOSITION CHAPTER'S MAIN IMAGE (2026-11-07, Kushagra: "Composition is to show a good UI,
 * dense, but good, with all gestalt principles and composition rules followed ... generic enough,
 * and difficult enough ... chat user interface ... with replies and threads etc. Or something like
 * Slack"). A team chat with no brand: the layout every team chat shares, drawn in Kookie. A
 * studio plans an offsite in Valencia.
 *
 * Each principle has a job. Proximity: one person's messages run together under one name.
 * Similarity: reactions read as one set, unread channels as another. Common region: the thread is
 * its own pane, and the message it opened from shares its tint. Continuity: the thread reads down
 * one edge from the message to its last reply. Figure and ground: unread stands out,
 * read recedes. One loud action per pane: Send in the channel, Reply in the thread.
 */

const glyph = (icon: IconSvgElement) => <HugeiconsIcon icon={icon} strokeWidth={iconStroke} aria-hidden />;

type Person = { name: string; initials: string };
const P = {
  marta: { name: "Marta Gil", initials: "MG" },
  leo: { name: "Leo Pons", initials: "LP" },
  shruti: { name: "Shruti Bhatia", initials: "SB" },
  kushagra: { name: "Kushagra", initials: "KD" },
} satisfies Record<string, Person>;

const CHANNELS = [
  { name: "general" },
  { name: "offsite", current: true },
  { name: "design", unread: 3 },
  { name: "random" },
] as const;

const DIRECT = [
  { person: P.shruti, unread: 1 },
  { person: P.marta },
  { person: P.leo },
] as const;

/** One message, or a run of them by the same person: the avatar and name once, then each line. */
function Message({
  from,
  time,
  children,
  current = false,
  mention = false,
}: {
  from: Person;
  time: string;
  children: React.ReactNode;
  /** The message whose thread is open. */
  current?: boolean;
  /** A message that mentions the person reading. */
  mention?: boolean;
}) {
  return (
    <div className="kd-chat-message" data-current={current || undefined} data-mention={mention || undefined}>
      <Avatar fallback={from.initials} size="3" />
      <Stack gap="1" className="kd-wide">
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

/** Reactions: a set of the same small pressable chips under a message. */
function Reactions({ items }: { items: readonly (readonly [string, number, boolean?])[] }) {
  return (
    <Flex gap="2" wrap="wrap" className="kd-chat-reactions">
      {items.map(([emoji, count, mine]) => (
        <Button key={emoji} size="2" className="kd-chat-reaction" aria-pressed={mine ?? false}>
          <span aria-hidden>{emoji}</span>
          {count}
        </Button>
      ))}
    </Flex>
  );
}

/** A labelled rule across the transcript: a day, or where the unread messages begin. */
function Divider({ children, tone }: { children: React.ReactNode; tone?: "info" }) {
  return (
    <Flex align="center" gap="3" className="kd-wide">
      <Separator className="kd-chat-rule" />
      <Text size="2" {...(tone ? { tone, weight: "medium" as const } : { emphasis: "medium" as const })}>
        {children}
      </Text>
      <Separator className="kd-chat-rule" />
    </Flex>
  );
}

function ChatComposer({ placeholder, children }: { placeholder: string; children?: React.ReactNode }) {
  return (
    <Composer>
      <ComposerInput aria-label="Message" placeholder={placeholder} />
      <ComposerRow>
        {children ?? <span />}
        <ComposerSend icons={{ ready: glyph(ArrowUp02Icon) }} />
      </ComposerRow>
    </Composer>
  );
}

export function ChatApp() {
  return (
    <Shell contained className="kd-band-shell kd-laptop-shell kd-chat-shell">
      <ShellSidebar aria-label="Conversations" defaultOpen presentation="fixed" flush>
        <ShellPaneHeader>
          <Toolbar backdrop>
            <ToolbarTitle>Studio</ToolbarTitle>
            <ToolbarButton iconOnly aria-label="New message">
              {glyph(PencilEdit02Icon)}
            </ToolbarButton>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Stack gap="0" className="kd-wide">
            <ShellNavGroup label="Channels">
              {CHANNELS.map((c) => (
                <ShellNavItem
                  key={c.name}
                  current={"current" in c}
                  leading={glyph(HashtagIcon)}
                  trailing={"unread" in c ? <Text size="2" weight="medium">{c.unread}</Text> : undefined}
                  className={"unread" in c ? "kd-chat-unread" : undefined}
                >
                  {c.name}
                </ShellNavItem>
              ))}
            </ShellNavGroup>
            <ShellNavGroup label="Direct messages">
              {DIRECT.map((d) => (
                <ShellNavItem
                  key={d.person.name}
                  leading={glyph(UserIcon)}
                  trailing={"unread" in d ? <Text size="2" weight="medium">{d.unread}</Text> : undefined}
                  className={"unread" in d ? "kd-chat-unread" : undefined}
                >
                  {d.person.name}
                </ShellNavItem>
              ))}
            </ShellNavGroup>
          </Stack>
        </ShellScroll>
      </ShellSidebar>
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarTitle>#offsite</ToolbarTitle>
            <ToolbarGroup>
              <ToolbarButton iconOnly aria-label="Members, 4">
                {glyph(UserGroupIcon)}
              </ToolbarButton>
              <ToolbarButton iconOnly aria-label="Search the channel">
                {glyph(Search01Icon)}
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        </ShellPaneHeader>
        <div className="kd-chat-column">
          <ShellScroll className="kd-chat-scroll">
            <Stack gap="6" className="kd-chat-transcript">
              {/* A channel opens at its newest message. */}
              <ScrolledToEnd />
              <Divider>Today</Divider>
              <Message from={P.marta} time="9:12">
                <Text size="3">Flights are booked for everyone. We land on Thursday at 14:05.</Text>
                <Text size="3">I'll share the hotel details once they confirm.</Text>
                <Reactions items={[["✈️", 4, true]]} />
              </Message>
              <Message from={P.leo} time="9:40" current>
                <Text size="3">Found a place for the Friday dinner, right on the beach.</Text>
                <img src="/figures/export/malvarrosa.webp" alt="" className="kd-chat-photo" />
                <Reactions items={[["🌊", 3], ["🥘", 2, true]]} />
                <Link size="2" href="#" weight="medium" className="kd-chat-replies-link">
                  5 replies
                </Link>
              </Message>
              <Divider tone="info">New</Divider>
              <Message from={P.shruti} time="11:02" mention>
                <Text size="3">
                  <span className="kd-chat-mention">@Kushagra</span> can you run the workshop on Saturday morning?
                </Text>
              </Message>
              <Message from={P.kushagra} time="11:05">
                <Text size="3">
                  Yes, I'll bring the slides.{" "}
                  <Text size="2" emphasis="medium">
                    (edited)
                  </Text>
                </Text>
              </Message>
            </Stack>
          </ShellScroll>
          <Stack gap="2" className="kd-chat-foot">
            <Text size="2" emphasis="medium">
              Shruti is typing
            </Text>
            <ChatComposer placeholder="Message #offsite" />
          </Stack>
        </div>
      </ShellContent>
      <ShellInspector aria-label="Thread" defaultOpen presentation="fixed" flush>
        <ShellPaneHeader>
          <Toolbar backdrop>
            <ToolbarTitle>Thread</ToolbarTitle>
            <ToolbarButton iconOnly aria-label="Close thread">
              {glyph(Cancel01Icon)}
            </ToolbarButton>
          </Toolbar>
        </ShellPaneHeader>
        <div className="kd-chat-column kd-chat-column-under-band">
          <ShellScroll className="kd-chat-scroll">
            {/* A thread reads from its first message down, so it starts at the top. */}
            <Stack gap="6" className="kd-chat-transcript kd-chat-thread">
              <Message from={P.leo} time="9:40">
                <Text size="3">Found a place for the Friday dinner, right on the beach.</Text>
                <img src="/figures/export/malvarrosa.webp" alt="" className="kd-chat-photo" />
              </Message>
              <Separator className="kd-wide" />
              <Stack gap="6" className="kd-wide">
                <Message from={P.shruti} time="9:52">
                  <Text size="3">Love it. Can we book for eight?</Text>
                </Message>
                <Message from={P.leo} time="10:03">
                  <Text size="3">Booked for eight at 21:00.</Text>
                </Message>
                <Message from={P.marta} time="10:31">
                  <Text size="3">Is it walkable from the hotel?</Text>
                </Message>
                <Message from={P.leo} time="10:44">
                  <Text size="3">About twenty minutes along the promenade, or a short tram ride.</Text>
                </Message>
                <Message from={P.kushagra} time="10:52">
                  <Text size="3">Let's walk there and take the tram back.</Text>
                  <Reactions items={[["👍", 3]]} />
                </Message>
              </Stack>
            </Stack>
          </ShellScroll>
          <div className="kd-chat-foot">
            <ChatComposer placeholder="Reply">
              <Flex align="center" gap="2">
                <Checkbox id="kd-chat-also" />
                <Text size="2" render={<label htmlFor="kd-chat-also" />}>
                  Also send to #offsite
                </Text>
              </Flex>
            </ChatComposer>
          </div>
        </div>
      </ShellInspector>
    </Shell>
  );
}
