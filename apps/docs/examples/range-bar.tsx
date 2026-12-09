import { RangeBar, Row, RowGroup, GroupedList } from "@kushagradhawan/kookie-ui-react";

/* Apple Weather's ten-day forecast: every bar on one shared scale, so the column reads as a chart,
   and today's bar marks the temperature now. */
const DAYS = [
  { day: "Today", min: 9, max: 17, now: 13 },
  { day: "Tue", min: 7, max: 15 },
  { day: "Wed", min: 11, max: 21 },
  { day: "Thu", min: 8, max: 14 },
];

export default function Example() {
  return (
    <GroupedList fade={false}>
      <RowGroup label="10-day forecast">
        {DAYS.map((d) => (
          <Row
            key={d.day}
            render={<div />}
            trailing={
              <RangeBar
                min={d.min}
                max={d.max}
                low={6}
                high={22}
                {...(d.now === undefined ? {} : { current: d.now })}
                aria-label={`Low ${d.min}°, high ${d.max}°`}
              />
            }
          >
            {d.day}
          </Row>
        ))}
      </RowGroup>
    </GroupedList>
  );
}
