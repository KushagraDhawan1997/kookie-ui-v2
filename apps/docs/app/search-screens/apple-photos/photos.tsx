"use client";
/**
 * Rebuilt from Apple Photos' "Searching Apple Photos" (iOS 26, Mobbin flow T07). Library: the
 * large title with the photo count, Select in the top bar, the photos in a grid, and a tab bar
 * of two places (Library, Collections) with Search as its own circle beside them. Search: its own
 * page with Select in the top bar, the field, a Photos / Collections switch, a line counting the
 * results, and the matching photos in the same grid.
 *
 * Search is its own place in the app (his core rule 2), and on a narrow window with a tab bar
 * the app's main search is the tab bar's search circle (core rule 3; PLAN piece 3): a
 * ShellRailAction rendered as a link to the Search page. On that page the results are listed in
 * the page, so Search takes results="page" (PLAN "The one answer"). On a wide window the same
 * three sit in the sidebar, and the tab bar shows nothing.
 */
import * as React from "react";
import { Album02Icon, Image02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import {
  Artwork,
  Button,
  Grid,
  Page,
  Search,
  SearchEmpty,
  SegmentedControl,
  SegmentedItem,
  Shell,
  ShellContent,
  ShellPaneHeader,
  ShellNavGroup,
  ShellNavItem,
  ShellRailAction,
  ShellRailItem,
  ShellRailList,
  ShellScroll,
  ShellSidebar,
  ShellTabBar,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
} from "@kushagradhawan/kookie-ui-react";

import { icon } from "../shared";

type Photo = { src: string; alt: string; words: string };

const PHOTOS: Photo[] = [
  { src: "/figures/export/malvarrosa.webp", alt: "Malvarrosa beach in the morning", words: "valencia beach malvarrosa sea" },
  { src: "/figures/export/cathedral.webp", alt: "Valencia Cathedral's bell tower", words: "valencia cathedral tower church" },
  { src: "/figures/export/city-hall.webp", alt: "Valencia City Hall from the square", words: "valencia city hall square" },
  { src: "/figures/export/old-town.webp", alt: "A street in Valencia's old town", words: "valencia old town street" },
  { src: "/figures/export/facades.webp", alt: "Painted facades in El Cabanyal", words: "valencia facades cabanyal street" },
  { src: "/figures/export/white-street.webp", alt: "A white street at noon", words: "valencia white street" },
  { src: "/living-room.jpg", alt: "The living room after the move", words: "home living room sofa" },
  { src: "/weather/sky-cumulus.jpg", alt: "Cumulus clouds over the roof", words: "sky clouds" },
];

const SEARCH_HREF = "/search-screens/apple-photos/search";
const LIBRARY_HREF = "/search-screens/apple-photos";

function PhotoGrid({ photos }: { photos: Photo[] }) {
  return (
    <Grid columns="repeat(auto-fill, minmax(7rem, 1fr))" gap="1">
      {photos.map((photo) => (
        <Artwork key={photo.src} src={photo.src} alt={photo.alt} />
      ))}
    </Grid>
  );
}

function LibraryPage() {
  return (
    <Page title="Library" description={`${PHOTOS.length} photos`}>
      <PhotoGrid photos={PHOTOS} />
    </Page>
  );
}

function SearchPage() {
  const [query, setQuery] = React.useState("Valencia");
  const [kind, setKind] = React.useState("photos");
  const words = query.trim().toLowerCase();
  const matches = PHOTOS.filter((photo) => photo.words.includes(words));

  return (
    <Page title="Search">
      <Stack gap="5">
        <Search
          results="page"
          label="Search photos"
          placeholder="Places, people, things"
          query={query}
          onQueryChange={setQuery}
          leading={icon(Search01Icon)}
        />
        <SegmentedControl value={kind} onValueChange={(value) => setKind(value as string)} aria-label="Show">
          <SegmentedItem value="photos">Photos</SegmentedItem>
          <SegmentedItem value="collections">Collections</SegmentedItem>
        </SegmentedControl>
        {matches.length > 0 ? (
          <Stack gap="3">
            <Text size="3" weight="medium">
              {matches.length === 1 ? "1 result" : `${matches.length} results`}
            </Text>
            <PhotoGrid photos={matches} />
          </Stack>
        ) : (
          <SearchEmpty>
            <Stack gap="3" align="start">
              <Text>No photos match “{query.trim()}”. Try a place, such as Valencia.</Text>
              <Button onClick={() => setQuery("")}>Clear search</Button>
            </Stack>
          </SearchEmpty>
        )}
      </Stack>
    </Page>
  );
}

export function Photos({ view }: { view: "library" | "search" }) {
  return (
    <Shell>
      {/* Wide: the sidebar holds the three places, Search among them (his core rule 2), as
          Photos on iPad and Mac. Narrow: the sidebar gives way to the tab bar below. */}
      <ShellSidebar aria-label="Photos">
        <ShellScroll>
          <ShellNavGroup>
            <ShellNavItem current={view === "library"} leading={icon(Image02Icon)} render={<a href={LIBRARY_HREF} />}>
              Library
            </ShellNavItem>
            <ShellNavItem leading={icon(Album02Icon)} render={<a href={`${LIBRARY_HREF}#collections`} />}>
              Collections
            </ShellNavItem>
            <ShellNavItem current={view === "search"} leading={icon(Search01Icon)} render={<a href={SEARCH_HREF} />}>
              Search
            </ShellNavItem>
          </ShellNavGroup>
        </ShellScroll>
      </ShellSidebar>
      <ShellTabBar aria-label="Photos">
        <ShellRailList>
          <ShellRailItem label="Library" current={view === "library"} render={<a href={LIBRARY_HREF} />}>
            {icon(Image02Icon)}
          </ShellRailItem>
          <ShellRailItem label="Collections" render={<a href={`${LIBRARY_HREF}#collections`} />}>
            {icon(Album02Icon)}
          </ShellRailItem>
        </ShellRailList>
        {/* The search circle: the app's main search on a phone (core rule 3), a link to the
            Search page through ShellRailAction's render (PLAN piece 3; shell.md ShellRailAction). */}
        <ShellRailAction label="Search" render={<a href={SEARCH_HREF} />}>
          {icon(Search01Icon)}
        </ShellRailAction>
      </ShellTabBar>
      <ShellContent>
        <ShellPaneHeader float>
          <Toolbar backdrop>
            <ToolbarTitle />
            <ToolbarButton>Select</ToolbarButton>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll fade>{view === "library" ? <LibraryPage /> : <SearchPage />}</ShellScroll>
      </ShellContent>
    </Shell>
  );
}
