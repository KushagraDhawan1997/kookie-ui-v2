"use client";

import type { ComponentRefusals } from "../../system/refused.ts";
import * as React from "react";

/** The shape of the artwork, width to height. */
export type ArtworkRatio = "1" | "4/3" | "3/2" | "16/9" | "3/4" | "2/3";

export type ArtworkProps = ComponentRefusals & {
  /** The picture, such as an album cover, a poster or a photo. */
  src?: string;
  /**
   * What the picture shows, for a screen reader. Defaults to empty, which is right when the
   * title next to it already names it, as an album's name does under its cover.
   */
  alt?: string;
  /** The shape, width to height. Defaults to square. The width is the container's. */
  ratio?: ArtworkRatio;
  className?: string;
  ref?: React.Ref<HTMLSpanElement>;
};

/**
 * ARTWORK (2026-12-06, the screen loop's second gap: album covers, posters, photos in a grid).
 * A picture at a fixed shape, as wide as the parent makes it, cropped to cover, with the small
 * surface corner and a hairline so a white cover still has an edge on a white page. While the
 * picture loads, or if it fails, the shape stays and shows the neutral soft fill, so a grid of
 * covers never jumps. Not interactive: a cover you can press is a Card or a Button around it.
 */
export function Artwork({ src, alt = "", ratio = "1", className, ref }: ArtworkProps) {
  const [state, setState] = React.useState<"loading" | "loaded" | "failed">(src ? "loading" : "failed");
  React.useEffect(() => setState(src ? "loading" : "failed"), [src]);
  return (
    <span
      ref={ref}
      data-ratio={ratio}
      data-state={state}
      data-tone="neutral"
      className={className ? `kui-artwork ${className}` : "kui-artwork"}
      {...(state === "loaded" || !alt ? {} : { role: "img", "aria-label": alt })}
    >
      {src && state !== "failed" ? (
        <img
          className="kui-artwork-image"
          src={src}
          alt={alt}
          decoding="async"
          onLoad={() => setState("loaded")}
          onError={() => setState("failed")}
          ref={(img) => {
            if (img?.complete && img.naturalWidth > 0) setState("loaded");
          }}
        />
      ) : null}
    </span>
  );
}
