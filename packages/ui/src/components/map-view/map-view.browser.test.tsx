import { describe, expect, it } from "vitest";

import { APPEARANCES, mounted } from "../../test/browser.tsx";
import { MapCallout, MapPin, MapView } from "./map-view.tsx";

describe("MapView (2026-12-06)", () => {
  for (const appearance of APPEARANCES) {
    it(`${appearance}: pins stand centred on their points, the picked one is loud, a callout stands above its point`, () => {
      const root = mounted(
        <div style={{ inlineSize: 400, blockSize: 300 }}>
          <MapView alt="Map of Lisbon">
            <MapPin x={0.25} y={0.5}>€120</MapPin>
            <MapPin x={0.75} y={0.5} selected>€95</MapPin>
            <MapPin x={0.5} y={0.25} aria-label="Time Out Market" />
            <MapCallout x={0.75} y={0.5}>Alfama loft</MapCallout>
          </MapView>
        </div>,
        { theme: { appearance } },
      );
      const map = root.querySelector<HTMLElement>(".kui-map")!.getBoundingClientRect();
      expect([map.width, map.height], "the map does not fill its parent").toEqual([400, 300]);
      const [a, b, dot] = [...root.querySelectorAll<HTMLElement>(".kui-map-pin")].map((p) => p.getBoundingClientRect());
      const centre = (r: DOMRect) => [r.left + r.width / 2 - map.left, r.top + r.height / 2 - map.top];
      expect(centre(a!).map(Math.round), "a pin is not centred on its point").toEqual([100, 150]);
      expect(centre(dot!).map(Math.round)).toEqual([200, 75]);
      const buttons = [...root.querySelectorAll<HTMLElement>(".kui-map-pin .kui-button")];
      expect(buttons[1]!.getAttribute("aria-pressed")).toBe("true");
      expect(getComputedStyle(buttons[1]!).backgroundColor, "the picked pin looks like the others").not.toBe(getComputedStyle(buttons[0]!).backgroundColor);
      expect(root.querySelector(".kui-map-dot")!.getAttribute("aria-label")).toBe("Time Out Market");
      const callout = root.querySelector<HTMLElement>(".kui-map-callout")!.getBoundingClientRect();
      expect(callout.bottom, "the callout covers its pin").toBeLessThan(b!.top);
      expect(Math.abs(callout.left + callout.width / 2 - (b!.left + b!.width / 2)), "the callout is not over its point").toBeLessThan(1);
    });
  }
});
