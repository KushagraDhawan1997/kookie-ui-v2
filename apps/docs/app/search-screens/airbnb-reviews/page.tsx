"use client";
/**
 * Rebuilt from Airbnb's "Searching reviews" (iOS, Mobbin flow T50): a page reached with Back from
 * a listing, titled with the review count, a "Most relevant" sort beside it, the field above the
 * reviews, a line counting the results, and each review as the guest's picture, name and home,
 * then the stars, the month and the stay, then what they wrote.
 *
 * results="page": the search only narrows the reviews already on this page (his core rule 1;
 * PLAN "The one answer"), so nothing opens, on a phone too (his 22:54 "yeah agreed"). The facts
 * Airbnb joins with dots each get their own place (RULES.md 27).
 */
import * as React from "react";
import { ArrowLeft01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import {
  Avatar,
  Button,
  Flex,
  Page,
  Rating,
  Search,
  SearchEmpty,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Shell,
  ShellContent,
  ShellPaneHeader,
  ShellScroll,
  Stack,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarTitle,
  Column,
} from "@kushagradhawan/kookie-ui-react";

import { icon } from "../shared";

type Review = { name: string; initials: string; home: string; stars: number; when: string; stay: string; words: string };

const REVIEWS: Review[] = [
  {
    name: "Vanessa",
    initials: "V",
    home: "Virginia, United States",
    stars: 5,
    when: "February 2025",
    stay: "Stayed one night",
    words:
      "Allison's place was exactly as shown in the pictures, and it is a short walk to everything in the Upper East Side. The room was nice and super cozy. Allison was a great host and her dog was a sweetheart.",
  },
  {
    name: "Maria Teresa",
    initials: "MT",
    home: "11 months on Airbnb",
    stars: 5,
    when: "January 2025",
    stay: "Stayed a few nights",
    words:
      "Lots of restaurants and delis around the area. The room was cozy and clean and I slept well. Matilda the dog is adorable and seemed used to guests too.",
  },
  {
    name: "Laura",
    initials: "L",
    home: "Naperville, Illinois",
    stars: 5,
    when: "March 2025",
    stay: "Stayed a few nights",
    words:
      "I stayed for 2 nights and it was perfect. Allison is very responsive and friendly. The location made it easy to walk to most places, and I felt very safe travelling alone.",
  },
  {
    name: "Nayda",
    initials: "N",
    home: "Boston, Massachusetts",
    stars: 5,
    when: "1 week ago",
    stay: "Stayed one night",
    words:
      "Allison is a great host. Communicative and quick to answer questions. The bedroom was comfortable and clean, and the street was quiet at night.",
  },
  {
    name: "Manning",
    initials: "M",
    home: "Boston, Massachusetts",
    stars: 4,
    when: "1 week ago",
    stay: "Stayed a few nights",
    words: "Very cost-efficient and a nice place. The bed was cozy, though the stairs are steep with a big suitcase.",
  },
];

const SORTS = { relevant: "Most relevant", recent: "Most recent", highest: "Highest rated", lowest: "Lowest rated" };

export default function AirbnbReviews() {
  const [query, setQuery] = React.useState("cozy");
  const words = query.trim().toLowerCase();
  const matches = REVIEWS.filter((review) => review.words.toLowerCase().includes(words));

  return (
    <Shell>
      <ShellContent>
        <ShellPaneHeader float>
          {/* Band and page share one Column, so the band's ends stand on the content's edges
              (RULES.md 90); the reviews read at a readable width (RULES.md 46). */}
          <Column size="2">
            <Toolbar backdrop>
              <Flex align="center" gap="2">
                <ToolbarButton iconOnly aria-label="Back to listing" render={<a href="#listing" />}>
                  {icon(ArrowLeft01Icon)}
                </ToolbarButton>
                <ToolbarTitle />
              </Flex>
            </Toolbar>
          </Column>
        </ShellPaneHeader>
        <ShellScroll fade>
          <Column size="2">
            <Page title="298 reviews">
              <Stack gap="5">
                <Search
                  results="page"
                  label="Search reviews"
                  placeholder="Search reviews"
                  query={query}
                  onQueryChange={setQuery}
                  leading={icon(Search01Icon)}
                />
                <Flex align="center" justify="space-between" gap="3">
                  <Text size="3" weight="medium">
                    {words ? `${matches.length} results` : `${REVIEWS.length} reviews`}
                  </Text>
                  <Select defaultValue="relevant" items={SORTS}>
                    <SelectTrigger aria-label="Sort reviews" />
                    <SelectContent>
                      {Object.entries(SORTS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Flex>
                {matches.length > 0 ? (
                  <Stack gap="6">
                    {matches.map((review) => (
                      <Stack key={review.name} gap="3">
                        <Flex align="center" gap="3">
                          <Avatar fallback={review.initials} size="4" />
                          <Stack gap="0">
                            <Text size="3" weight="medium">
                              {review.name}
                            </Text>
                            <Text size="2" emphasis="medium">
                              {review.home}
                            </Text>
                          </Stack>
                        </Flex>
                        <Stack gap="1">
                          <Flex align="center" gap="3">
                            <Rating value={review.stars} />
                            <Text size="2" emphasis="medium">
                              {review.when}
                            </Text>
                          </Flex>
                          <Text size="2" emphasis="medium">
                            {review.stay}
                          </Text>
                        </Stack>
                        <Text size="3">{review.words}</Text>
                      </Stack>
                    ))}
                  </Stack>
                ) : (
                  <SearchEmpty>
                    <Stack gap="3" align="start">
                      <Text>No reviews mention “{query.trim()}”. Try another word, such as clean or quiet.</Text>
                      <Button onClick={() => setQuery("")}>Show all reviews</Button>
                    </Stack>
                  </SearchEmpty>
                )}
              </Stack>
            </Page>
          </Column>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}
