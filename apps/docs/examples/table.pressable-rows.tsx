"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowButton,
} from "@kushagradhawan/kookie-ui-react";

const invoices = [
  ["INV-001", "Acme Ltd", "£240.00"],
  ["INV-002", "Northwind", "£1,180.00"],
  ["INV-003", "Globex", "£96.50"],
] as const;

export default function Example() {
  const [open, setOpen] = useState<string>("INV-002");
  return (
    <Table aria-label="Invoices">
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map(([id, customer, amount]) => (
          <TableRowButton key={id} selected={open === id} onClick={() => setOpen(id)}>
            <TableCell>{id}</TableCell>
            <TableCell>{customer}</TableCell>
            <TableCell align="end">{amount}</TableCell>
          </TableRowButton>
        ))}
      </TableBody>
    </Table>
  );
}
