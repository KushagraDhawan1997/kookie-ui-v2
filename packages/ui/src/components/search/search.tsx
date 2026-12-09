"use client";
/**
 * Search (§18, §44; PLAN piece 1, 2026-12-08) — one field, and the answer to where its results
 * show. The app answers that one question with `results`; Kookie decides the rest from the size
 * of the window (Kushagra, 7 Dec: "Lets build search").
 *
 * - `"page"`: the field sits above a list that is part of the page, and the app's own list
 *   shrinks as people type. Search draws the field, its clear button, its spinner and the
 *   `SearchEmpty` message. The list and its keys are the app's. Escape clears the query.
 * - `"dropdown"`: the results drop down in a panel under the field while the page stays
 *   behind. It is `SearchField`'s anchored panel, the same engine, with rows that open things.
 *   On a narrow window a tap on the field opens the same rows as a full page instead, built
 *   from `Command`'s covering page (his items 7 and 8). Which one opens is read at the tap.
 *
 * The palette, the third answer, is `Command`. Kookie adds no browser history (item 9): an app
 * that wants Back to close the full page wires it with `open` and `onOpenChange`.
 */
import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

import type { Size } from "../../system/axes.ts";
import type { RenderElement } from "../../system/render.ts";
import { DISMISS_PATH, GLYPH_VIEWBOX } from "../../system/glyphs.ts";
import { useSize } from "../../system/size.ts";
import { useWindowClass } from "../../system/window.ts";
import { glyphStroke } from "../../tokens/config.ts";
import { Button } from "../button/button.tsx";
import { Spinner } from "../spinner/spinner.tsx";
import { TextField } from "../text-field/text-field.tsx";
import { useToolbarSeat } from "../toolbar/toolbar.tsx";
import {
  ComboboxCollection,
  ComboboxGroup,
  ComboboxLabel,
  SearchField,
  SearchFieldContent,
  SearchFieldEmpty,
  SearchFieldInput,
  SearchFieldItem,
  SearchFieldList,
  type ComboboxOpenChangeDetails,
  type ComboboxOption,
  type ComboboxOptionGroup,
} from "../combobox/combobox.tsx";
import {
  Command,
  CommandCollection,
  CommandContent,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandResultsContext,
} from "../command/command.tsx";

/** Where a row is drawn: the anchored panel, or the full page on a narrow window. */
const SearchRowContext = React.createContext<"panel" | "cover" | "page">("page");

/** The shape of one result: a string, or a `{ value, label }` object with your own fields. */
export type SearchOption = ComboboxOption;
/** A group of results: its name and its own results. A group with no match is hidden. */
export type SearchOptionGroup<T extends SearchOption = SearchOption> = ComboboxOptionGroup<T>;

export type SearchProps<T extends SearchOption = SearchOption> = ComponentRefusals & {
  /**
   * Where the results show. `"page"`: the field sits above a list on the page, and your list
   * shrinks as people type. `"dropdown"`: results drop down in a panel under the field, and on a
   * narrow window a tap on the field opens them as a full page. For a command palette, use
   * `Command`.
   */
  results: "page" | "dropdown";
  /** The name of the field, read by screen readers. It is required, because a placeholder is not a name. */
  label: string;
  /** An example of what to type, such as "Invoice March". It is not the name of the field. */
  placeholder?: string;
  /** The size step of the field and its results, from `"1"` to `"4"`. The default comes from the theme. */
  size?: Size;
  /** The text in the field, when you control it. Use it with `onQueryChange`. */
  query?: string;
  /** The text in the field at the start, when Search controls it. */
  defaultQuery?: string;
  /** Called with the text each time it changes: by typing, by the clear button, or by Escape. */
  onQueryChange?: (query: string) => void;
  /** Shows a spinner at the end of the field while your results are on their way. */
  loading?: boolean;
  /** Content before the text, usually a search icon. The package has no icons, so bring your own. */
  leading?: React.ReactNode;
  /**
   * For `"dropdown"`: whether the results are showing, in the panel or in the full page. Use it
   * with `onOpenChange`, for example to let the phone's Back button close the full page.
   */
  open?: boolean;
  /** For `"dropdown"`: called when the results open or close. */
  onOpenChange?: (open: boolean) => void;
  /**
   * For `"dropdown"`: every result, flat or in groups (`{ value, items }`). Keep the array stable
   * by defining it at module scope or in a `useMemo`.
   */
  items?: readonly (T | SearchOptionGroup<T>)[];
  /** For `"dropdown"`: renders one result. Return a `SearchItem`. */
  renderItem?: (item: T) => React.ReactNode;
  /**
   * For `"dropdown"`: decides which items match the text. Set it to `null` when your server
   * searches and you pass its results to `items`.
   */
  filter?: ((item: T, query: string) => boolean) | null;
  /** For `"dropdown"`: a `SearchEmpty`, shown in the results when nothing matches. */
  empty?: React.ReactNode;
  /** A class name for the root element. */
  className?: string;
};

function isGroup<T>(item: T | SearchOptionGroup<SearchOption>): item is SearchOptionGroup<SearchOption> & T {
  return typeof item === "object" && item !== null && Array.isArray((item as { items?: unknown }).items);
}

/** The clear button: an X, named "Clear search", shown only while there is text. Quiet on its
    own, and a band's button where the field stands in a Toolbar (RULES.md 4, "Toolbar buttons
    are glass"): there it rests as `ToolbarButton` does, at the default emphasis in the row and
    quiet in a group. */
function ClearButton({ onClear }: { onClear: () => void }) {
  const inBand = useToolbarSeat() === "band";
  return (
    <Button iconOnly {...(inBand ? {} : { emphasis: "quiet" as const })} aria-label="Clear search" onClick={onClear}>
      <svg viewBox={GLYPH_VIEWBOX} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
        <path d={DISMISS_PATH} stroke="currentColor" strokeWidth={glyphStroke} strokeLinecap="round" />
      </svg>
    </Button>
  );
}

function trailingSlot(query: string, loading: boolean | undefined, onClear: () => void) {
  if (!loading && query === "") return undefined;
  return (
    <>
      {loading ? <Spinner /> : null}
      {query !== "" ? <ClearButton onClear={onClear} /> : null}
    </>
  );
}

/**
 * A search field, and where its results show.
 *
 * ```tsx
 * <Search results="page" label="Search chats" query={query} onQueryChange={setQuery} />
 * ```
 */
export function Search<T extends SearchOption = SearchOption>({
  results,
  label,
  placeholder,
  size: sizeProp,
  query: queryProp,
  defaultQuery,
  onQueryChange,
  loading,
  leading,
  open,
  onOpenChange,
  items,
  renderItem,
  filter,
  empty,
  className,
}: SearchProps<T>) {
  const size = useSize(sizeProp);
  const [internalQuery, setInternalQuery] = React.useState(defaultQuery ?? "");
  const query = queryProp ?? internalQuery;
  const setQuery = React.useCallback(
    (next: string) => {
      if (queryProp === undefined) setInternalQuery(next);
      onQueryChange?.(next);
    },
    [queryProp, onQueryChange],
  );
  const rootClass = className ? `kui-search ${className}` : "kui-search";

  if (results === "page") {
    return (
      <PageSearch
        className={rootClass}
        label={label}
        placeholder={placeholder}
        size={size}
        query={query}
        setQuery={setQuery}
        loading={loading}
        leading={leading}
      />
    );
  }

  return (
    <DropdownSearch<T>
      className={rootClass}
      label={label}
      placeholder={placeholder}
      size={size}
      query={query}
      setQuery={setQuery}
      loading={loading}
      leading={leading}
      open={open}
      onOpenChange={onOpenChange}
      items={items ?? []}
      renderItem={renderItem}
      filter={filter}
      empty={empty}
    />
  );
}

type SharedProps = {
  className: string;
  label: string;
  placeholder: string | undefined;
  size: Size;
  query: string;
  setQuery: (query: string) => void;
  loading: boolean | undefined;
  leading: React.ReactNode;
};

/* ── "page": the field above the app's own list ──────────────────────────────────────────── */

function PageSearch({ className, label, placeholder, size, query, setQuery, loading, leading }: SharedProps) {
  const input = React.useRef<HTMLInputElement>(null);
  const clear = React.useCallback(() => {
    setQuery("");
    input.current?.focus();
  }, [setQuery]);
  const trailing = trailingSlot(query, loading, clear);
  return (
    <div className={className} data-search-results="page">
      <TextField
        ref={input}
        type="search"
        size={size}
        aria-label={label}
        {...(placeholder !== undefined ? { placeholder } : {})}
        {...(loading ? { "aria-busy": true } : {})}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          // Escape clears the query (the draft search page's key list). The browser clears a
          // search input on Escape too, but says nothing to a controlled value.
          if (event.key === "Escape" && query !== "") {
            event.preventDefault();
            setQuery("");
          }
        }}
        {...(leading !== undefined ? { leading } : {})}
        {...(trailing !== undefined ? { trailing } : {})}
      />
    </div>
  );
}

/* ── "dropdown": the anchored panel, or a full page on a narrow window ──────────────────── */

type DropdownProps<T extends SearchOption> = SharedProps & {
  open: boolean | undefined;
  onOpenChange: ((open: boolean) => void) | undefined;
  items: readonly (T | SearchOptionGroup<T>)[];
  renderItem: ((item: T) => React.ReactNode) | undefined;
  filter: ((item: T, query: string) => boolean) | null | undefined;
  empty: React.ReactNode;
};

function DropdownSearch<T extends SearchOption>({
  className,
  label,
  placeholder,
  size,
  query,
  setQuery,
  loading,
  leading,
  open,
  onOpenChange,
  items,
  renderItem,
  filter,
  empty,
}: DropdownProps<T>) {
  const narrow = useWindowClass() === "narrow";
  const input = React.useRef<HTMLInputElement>(null);

  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = open ?? internalOpen;
  /* WHICH ONE OPENS IS READ AT THE TAP (PLAN piece 1): the window's class when the results were
     asked for. A window resized while they show keeps what opened. */
  const [cover, setCover] = React.useState(false);
  const coverOpen = React.useRef(false);
  coverOpen.current = isOpen && cover;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );

  const handlePanel = React.useCallback(
    (next: boolean, details: ComboboxOpenChangeDetails) => {
      if (next) {
        // On a narrow window nothing drops down: the same rows open as a full page.
        setCover(narrow);
        setOpen(true);
        if (narrow) details.cancel();
        return;
      }
      // Escape clears the query first; with the query already empty it closes the panel.
      if (details.reason === "escape-key" && query !== "") {
        details.cancel();
        setQuery("");
        return;
      }
      setOpen(false);
    },
    [narrow, query, setQuery, setOpen],
  );

  /* ON A NARROW WINDOW THE FULL PAGE OPENS FROM FOCUS (2026-12-08 check, finding 1). Opened from
     the panel's own pointer-down, the page came up and the browser then focused the field it was
     pressed on, behind the page, so typing went into a hidden field. Opened here, focus has
     already landed: the page mounts inside this focus event (a discrete event React flushes at
     once), `CommandInput`'s autofocus moves the caret into the page's field, and the first key
     goes there (finding 2). A tap, a click and Tab all arrive as this one focus. The page's field
     starts from `query`, so what was typed before carries over.

     When the page closes, focus comes back to this field (the effect below); that one focus must
     not open the page again, so the close marks it. A click on a field that already holds focus opens it
     too, through `onClick`. */
  const returning = React.useRef(false);
  const openCover = React.useCallback(() => {
    if (!narrow || isOpen) return;
    setCover(true);
    setOpen(true);
  }, [narrow, isOpen, setOpen]);
  const handleFocus = React.useCallback(() => {
    if (returning.current) {
      returning.current = false;
      return;
    }
    openCover();
  }, [openCover]);

  /* The page has no trigger for the dialog to hand focus back to, so the close moves it here
     itself: keyboard focus returns to the field that opened the page, marked so it does not open
     the page again. */
  const wasCover = React.useRef(false);
  React.useEffect(() => {
    const now = isOpen && cover;
    if (wasCover.current && !now && input.current && document.activeElement !== input.current) {
      returning.current = true;
      input.current.focus();
    }
    wasCover.current = now;
  }, [isOpen, cover]);

  const clear = React.useCallback(() => {
    setQuery("");
    input.current?.focus();
  }, [setQuery]);
  const trailing = trailingSlot(query, loading, clear);

  const row = React.useCallback(
    (item: T) => (renderItem ? renderItem(item) : null),
    [renderItem],
  );

  return (
    <div className={className} data-search-results="dropdown">
      <SearchField<T>
        size={size}
        items={items}
        value={query}
        onValueChange={setQuery}
        open={isOpen && !cover}
        onOpenChange={handlePanel}
        {...(filter !== undefined ? { filter } : {})}
      >
        <SearchFieldInput
          ref={input}
          aria-label={label}
          onFocus={handleFocus}
          onClick={openCover}
          {...(placeholder !== undefined ? { placeholder } : {})}
          {...(loading ? { "aria-busy": true } : {})}
          {...(leading !== undefined ? { leading } : {})}
          {...(trailing !== undefined ? { trailing } : {})}
        />
        <SearchFieldContent data-search-panel="">
          <SearchRowContext.Provider value="panel">
            {empty ? <SearchFieldEmpty>{empty}</SearchFieldEmpty> : null}
            <SearchFieldList>
              {(item: T | SearchOptionGroup<T>) =>
                isGroup(item) ? (
                  <ComboboxGroup key={item.value} items={item.items}>
                    <ComboboxLabel>{item.value}</ComboboxLabel>
                    <ComboboxCollection>{(child: T) => row(child)}</ComboboxCollection>
                  </ComboboxGroup>
                ) : (
                  row(item as T)
                )
              }
            </SearchFieldList>
          </SearchRowContext.Provider>
        </SearchFieldContent>
      </SearchField>

      {/* The narrow window's full page: Command's covering page, with this search's rows. */}
      <CommandResultsContext.Provider value="dropdown">
        <Command size={size} items={items} open={isOpen && cover}
          onOpenChange={setOpen}
        >
          <CommandContent
            aria-label={label}
            defaultQuery={query}
            {...(filter !== undefined ? { filter: filter as never } : {})}
            onQueryChange={(next) => {
              // The palette reports an empty query when it closes; the field keeps its text.
              if (coverOpen.current) setQuery(next);
            }}
          >
            <CommandInput
              aria-label={label}
              {...(placeholder !== undefined ? { placeholder } : {})}
              {...(leading !== undefined ? { leading } : {})}
            />
            <SearchRowContext.Provider value="cover">
              <CommandList>
                {(item: T | SearchOptionGroup<T>) =>
                  isGroup(item) ? (
                    <CommandGroup key={item.value} items={item.items}>
                      <CommandGroupLabel>{item.value}</CommandGroupLabel>
                      <CommandCollection>{(child: T) => row(child)}</CommandCollection>
                    </CommandGroup>
                  ) : (
                    row(item as T)
                  )
                }
              </CommandList>
              {empty ? <CommandEmpty>{empty}</CommandEmpty> : null}
            </SearchRowContext.Provider>
          </CommandContent>
        </Command>
      </CommandResultsContext.Provider>
    </div>
  );
}

/* ── Rows and the empty state ───────────────────────────────────────────────────────────── */

export type SearchItemProps = ComponentRefusals & {
  /** The result this row shows. Pass the item that `renderItem` receives. */
  value: SearchOption;
  /**
   * The element to render the row as, such as an `<a href>` or your framework's link component.
   * The row then goes to that page and works as a real link.
   */
  render?: RenderElement;
  /** Runs when the row is picked, by a press or by Enter. Use it for a row that runs an action. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Content before the label, such as an icon or a logo. */
  leading?: React.ReactNode;
  /** Content at the far end of the row, such as a price or a count. */
  trailing?: React.ReactNode;
  /** Turns the row off. It stays in the list and screen readers still announce it. */
  disabled?: boolean;
  /** The words of the row. */
  children?: React.ReactNode;
  className?: string;
};

/**
 * One result in a `"dropdown"` search. It opens something: a page through `render`, or an action
 * through `onClick`, and picking it closes the results while the field keeps what was typed. It
 * is drawn as a panel row on a wide window and as a page row on a narrow one.
 */
export function SearchItem({ value, render, onClick, leading, trailing, disabled, children, className }: SearchItemProps) {
  const where = React.use(SearchRowContext);
  const shared = {
    ...(render !== undefined ? { render } : {}),
    ...(onClick !== undefined ? { onClick } : {}),
    ...(leading !== undefined ? { leading } : {}),
    ...(trailing !== undefined ? { trailing } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(className !== undefined ? { className } : {}),
  };
  if (where === "cover") {
    return (
      <CommandItem value={value} {...shared}>
        {children}
      </CommandItem>
    );
  }
  return (
    <SearchFieldItem value={value} {...shared}>
      {children}
    </SearchFieldItem>
  );
}

export type SearchEmptyProps = ComponentRefusals & {
  /**
   * What people see when nothing matches: say that nothing matched, repeat the query, and offer
   * one way forward, such as a button that clears a filter.
   */
  children: React.ReactNode;
  className?: string;
};

/**
 * What a search shows when nothing matches. In a `"page"` search, put it where your list was. In
 * a `"dropdown"` search, pass it to `empty`, and it shows inside the results.
 */
export function SearchEmpty({ children, className }: SearchEmptyProps) {
  const where = React.use(SearchRowContext);
  const cls = className ? `kui-search-empty ${className}` : "kui-search-empty";
  // Inside the results the part around it is already the live region; on a page it is its own.
  return (
    <div className={cls} {...(where === "page" ? { role: "status" } : {})}>
      {children}
    </div>
  );
}
