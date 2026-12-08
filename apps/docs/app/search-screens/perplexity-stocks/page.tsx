"use client";
/**
 * Rebuilt from Perplexity's "Searching stocks" (web, Mobbin flow T37, Perplexity Finance): the
 * Finance page's top bar holds the stock search between the page's name and its Price Alert and
 * Share buttons, and the results drop down under the field, grouped into Recent and Trending, one
 * stock per row with its price. Picking a row opens that stock's page.
 *
 * results="dropdown": the search is over the app's catalogue of stocks, not a list on this
 * screen, and it is not a command (PLAN "The one answer", default; his item 7). The top bar has
 * other things in it, so the field sits in the bar (his item 2). On a narrow window a tap on the
 * field opens the same rows as a full page (his item 8), which the Search part decides.
 */
import * as React from "react";
import {
  Clock01Icon,
  ComputerIcon,
  Folder01Icon,
  Layers01Icon,
  Notification02Icon,
  PlusSignIcon,
  Search01Icon,
  Settings02Icon,
  Share08Icon,
  SidebarLeftIcon,
} from "@hugeicons/core-free-icons";
import {
  Column,
  Fact,
  Flex,
  Grid,
  Facts,
  Row,
  Search,
  SearchEmpty,
  SearchItem,
  Section,
  Shell,
  ShellContent,
  ShellNavGroup,
  ShellNavItem,
  ShellPaneHeader,
  ShellScroll,
  ShellSidebar,
  ShellTrigger,
  Stack,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarOverflow,
  ToolbarTitle,
  useWindowClass,
  type SearchOptionGroup,
} from "@kushagradhawan/kookie-ui-react";

import { icon } from "../shared";

type Stock = { value: string; label: string; exchange: string; price: string };

const STOCKS: SearchOptionGroup<Stock>[] = [
  { value: "Recent", items: [{ value: "AAPL", label: "Apple Inc.", exchange: "AAPL, NASDAQ", price: "$295.63" }] },
  {
    value: "Trending",
    items: [
      { value: "VSCO", label: "Victoria's Secret & Co.", exchange: "VSCO, NYSE", price: "$78.88" },
      { value: "ORCL", label: "Oracle Corporation", exchange: "ORCL, NYSE", price: "$184.10" },
      { value: "GOOG", label: "Alphabet Inc.", exchange: "GOOG, NASDAQ", price: "$356.56" },
      { value: "OPEN", label: "Opendoor Technologies Inc.", exchange: "OPEN, NASDAQ", price: "$4.47" },
    ],
  },
];

// A no-break space keeps each headline's last two words together (RULES.md 89).
const HEADLINES = [
  "US-Iran deal optimism posts the strongest single-day gains in\u00a0weeks",
  "Oil tumbles as Middle East tension\u00a0eases",
  "Bitcoin climbs back above\u00a0$63,000",
  "Oracle bucks the rally, slides over 8% on capital\u00a0raise",
  "ECB hikes rates as the dollar\u00a0softens",
];

const WATCHLIST = [
  { name: "Apple Inc.", ticker: "AAPL, NASDAQ", price: "$295.63", change: "+1.39%" },
  { name: "Bitcoin USD", ticker: "BTCUSD, crypto", price: "$63,554.75", change: "+1.99%" },
  { name: "Tesla, Inc.", ticker: "TSLA, NASDAQ", price: "$399.15", change: "+4.60%" },
];

export default function PerplexityStocks() {
  const [query, setQuery] = React.useState("");
  const narrow = useWindowClass() === "narrow";

  return (
    <Shell>
      <ShellSidebar aria-label="Perplexity">
        <ShellPaneHeader>
          <Toolbar backdrop>
            <ToolbarTitle>Perplexity</ToolbarTitle>
          </Toolbar>
        </ShellPaneHeader>
        <ShellScroll>
          <ShellNavGroup>
            <ShellNavItem leading={icon(PlusSignIcon)}>New</ShellNavItem>
            <ShellNavItem leading={icon(ComputerIcon)}>Computer</ShellNavItem>
            <ShellNavItem leading={icon(Folder01Icon)}>Spaces</ShellNavItem>
            <ShellNavItem leading={icon(Layers01Icon)}>Artifacts</ShellNavItem>
            <ShellNavItem leading={icon(Settings02Icon)}>Customize</ShellNavItem>
            <ShellNavItem leading={icon(Clock01Icon)}>History</ShellNavItem>
          </ShellNavGroup>
        </ShellScroll>
      </ShellSidebar>

      <ShellContent>
        <ShellPaneHeader>
          {/* The band and the page share one Column, so the band's ends stand on the content's
              edges (RULES.md 90). Perplexity's page is a wide dashboard, so the widest step. */}
          <Column size="4">
            <Toolbar backdrop>
              <Flex align="center" gap="2">
                <ShellTrigger target="sidebar" render={<ToolbarButton iconOnly aria-label="Toggle sidebar" />}>
                  {icon(SidebarLeftIcon)}
                </ShellTrigger>
                {/* On a narrow window the band gives the page's name up so the field keeps its room
                    (RULES.md 78); the name is the app's, and the field is what the band is for. */}
                {narrow ? null : <ToolbarTitle>Perplexity Finance</ToolbarTitle>}
              </Flex>
              <Search<Stock>
                results="dropdown"
                label="Search stocks"
                placeholder="Search stocks and crypto"
                query={query}
                onQueryChange={setQuery}
                leading={icon(Search01Icon)}
                items={STOCKS}
                renderItem={(stock) => (
                  <SearchItem
                    key={stock.value}
                    value={stock}
                    render={<a href={`#stock-${stock.value}`} />}
                    trailing={<Text size="2">{stock.price}</Text>}
                  >
                    {stock.label}
                  </SearchItem>
                )}
                empty={
                  <SearchEmpty>
                    <Text>No stock matches “{query.trim()}”. Try its ticker, such as AAPL.</Text>
                  </SearchEmpty>
                }
              />
              <ToolbarOverflow label="More page actions">
                <ToolbarButton leading={icon(Notification02Icon)}>Price alert</ToolbarButton>
                <ToolbarButton iconOnly aria-label="Share">
                  {icon(Share08Icon)}
                </ToolbarButton>
              </ToolbarOverflow>
            </Toolbar>
          </Column>
        </ShellPaneHeader>

        <ShellScroll>
          <Column size="4">
            <Tabs defaultValue="us">
              <Stack gap="6">
                <TabsList aria-label="Markets">
                  <TabsTab value="us">US markets</TabsTab>
                  <TabsTab value="crypto">Crypto</TabsTab>
                  <TabsTab value="earnings">Earnings</TabsTab>
                </TabsList>
                <TabsPanel value="us">
                  {/* Perplexity's two columns: the market on the left, the watchlist beside it, so
                      a watchlist row's price stays near its name (RULES.md 46). One column on a
                      narrow window. */}
                  <Grid columns={{ initial: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(0, 1fr)" }} gap="6">
                    <Stack gap="6">
                      <Section title="Top assets">
                        <Facts>
                          <Fact label="S&P Futures">7,410.50</Fact>
                          <Fact label="NASDAQ Futures">29,539.50</Fact>
                          <Fact label="Dow Futures">50,898.00</Fact>
                          <Fact label="VIX">18.30</Fact>
                        </Facts>
                      </Section>
                      <Section title="Market summary">
                        <Stack gap="1">
                          {HEADLINES.map((headline) => (
                            <Row key={headline} render={<a href="#summary" />}>
                              {headline}
                            </Row>
                          ))}
                        </Stack>
                      </Section>
                    </Stack>
                    <Section title="Watchlist">
                      <Stack gap="1">
                        {WATCHLIST.map((stock) => (
                          <Row
                            key={stock.name}
                            render={<a href="#watchlist" />}
                            trailing={
                              <Stack gap="0" align="end">
                                <Text size="3">{stock.price}</Text>
                                <Text size="2" emphasis="medium">
                                  {stock.change}
                                </Text>
                              </Stack>
                            }
                          >
                            <Stack gap="0">
                              <Text size="3">{stock.name}</Text>
                              <Text size="2" emphasis="medium">
                                {stock.ticker}
                              </Text>
                            </Stack>
                          </Row>
                        ))}
                      </Stack>
                    </Section>
                  </Grid>
                </TabsPanel>
                <TabsPanel value="crypto">
                  <Text>Bitcoin, Ether and Solana prices, updated every minute.</Text>
                </TabsPanel>
                <TabsPanel value="earnings">
                  <Text>Oracle reports on Thursday after the close.</Text>
                </TabsPanel>
              </Stack>
            </Tabs>
          </Column>
        </ShellScroll>
      </ShellContent>
    </Shell>
  );
}
