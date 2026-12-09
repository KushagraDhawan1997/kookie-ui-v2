import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@kushagradhawan/kookie-ui-react";

const DAYS = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };

// With `multiple`, each option toggles and the panel stays open, so you can pick several days
// in one go. The trigger lists the picks.
export default function Example() {
  return (
    <Select multiple defaultValue={["mon", "wed", "fri"]} items={DAYS}>
      <SelectTrigger aria-label="Repeat" placeholder="Never" />
      <SelectContent>
        {Object.entries(DAYS).map(([value, label]) => (
          <SelectItem key={value} value={value}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
