import { Fact, Facts } from "@kushagradhawan/kookie-ui-react";

// A place card's facts row: each label above its value, spread across the line.
export default function Example() {
  return (
    <Facts direction="across">
      <Fact label="Hours">Open</Fact>
      <Fact label="Ratings">94% (312)</Fact>
      <Fact label="Cost">$$</Fact>
      <Fact label="Distance">0.3 mi</Fact>
    </Facts>
  );
}
