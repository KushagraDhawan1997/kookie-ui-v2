import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, VisuallyHidden } from "@kushagradhawan/kookie-ui-react";

// A calendar grid: the hour column's heading is blank on screen, and a screen reader hears "Hour".
export default function Example() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            <VisuallyHidden>Hour</VisuallyHidden>
          </TableHead>
          <TableHead>Mon</TableHead>
          <TableHead>Tue</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>9 AM</TableCell>
          <TableCell>Design review</TableCell>
          <TableCell />
        </TableRow>
      </TableBody>
    </Table>
  );
}
