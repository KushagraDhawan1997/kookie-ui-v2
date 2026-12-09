"use client";

import { SearchField, SearchFieldContent, SearchFieldEmpty, SearchFieldInput, SearchFieldItem, SearchFieldList, iconStroke } from "@kushagradhawan/kookie-ui-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";

const pages = ["Payments", "Payouts", "Balances", "Customers", "Products", "Invoices", "Subscriptions"];

export default function Example() {
  return (
    <SearchField items={pages}>
      <SearchFieldInput aria-label="Search" placeholder="Search" leading={<HugeiconsIcon icon={Search01Icon} strokeWidth={iconStroke} aria-hidden />} />
      <SearchFieldContent>
        <SearchFieldEmpty>No results</SearchFieldEmpty>
        <SearchFieldList>
          {(page: string) => (
            <SearchFieldItem key={page} value={page}>
              {page}
            </SearchFieldItem>
          )}
        </SearchFieldList>
      </SearchFieldContent>
    </SearchField>
  );
}
