/* The composition check, run on what the browser actually rendered.

   The builder's reviewer (`apps/docs/app/builder/review.ts`) knows the rules but only reads
   builder documents, so it never saw a docs example, a figure or an app screen. This reads the
   DOM instead, which every one of those ends up as. Components already stamp what a rule needs
   (`data-emphasis`, `data-tone`, `data-size`, `kui-*` classes), and geometry comes from layout.

   Every finding names its rule in RULES.md. A rule here must be one that no good screen
   breaks: a check that fires on good work teaches agents to dodge it (RULES.md, "How to work").

   Loaded into a page as a plain script; it defines `window.__kuiReview(options)`. */
(() => {
  const SCOPES =
    '[role="dialog"], [role="alertdialog"], .kd-figure-stage, .kd-band-stage, .kd-hero-stage, [data-review-scope]';
  const PANELS = '[role="dialog"]';
  const CLOSE_NAME = /^(close|dismiss|done)\b/i;
  // Tones that carry no extra colour: they don't count against the three-tone budget.
  const PLAIN_TONES = new Set(["neutral", "accent"]);

  const visible = (el) =>
    el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
    el.getBoundingClientRect().width > 0;

  const nameOf = (el) =>
    (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ");

  const describe = (el) => {
    const label = nameOf(el).slice(0, 40);
    const cls = [...el.classList].filter((c) => c.startsWith("kui-")).slice(0, 2).join(".");
    return `<${el.tagName.toLowerCase()}${cls ? "." + cls : ""}>${label ? ` "${label}"` : ""}`;
  };

  // The wrong half of a do/don't figure breaks a rule on purpose. It is marked the way a reader
  // sees it, by its Wrong verdict glyph, and the check skips the smallest block holding that
  // glyph and something being judged. Nothing else is exempt.
  const deliberate = () =>
    [...document.querySelectorAll('[aria-label="Wrong"]')].map((mark) => {
      let el = mark.parentElement;
      while (el && !el.querySelector(".kui-control, .kui-surface:not(.kui-type)")) el = el.parentElement;
      return el;
    }).filter(Boolean);
  let skipped = [];

  // A scope's own elements: inside it, not inside a nested scope (a dialog opened from a
  // figure is its own screen, RULES 8), and not inside a deliberately wrong example.
  const own = (scope, selector) =>
    [...scope.querySelectorAll(selector)].filter(
      (el) =>
        visible(el) &&
        (el.parentElement.closest(SCOPES) ?? document.body) === scope &&
        !skipped.some((root) => root.contains(el)),
    );

  const alpha = (color) => {
    const m = color.match(/\/\s*([\d.]+%?)\s*\)$|rgba\([^)]*,\s*([\d.]+)\)$/);
    if (!m) return color === "transparent" ? 0 : 1;
    const v = m[1] ?? m[2];
    return v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v);
  };

  // Where an element's content starts: its first words or its icon, whichever is further left.
  // A row's fill hangs outside this edge (RULES 15), so a row is measured by its content.
  const start = (el) => {
    let left = Infinity;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const r = range.getClientRects()[0];
      if (r) left = Math.min(left, r.left);
      break;
    }
    // A row's leading slot (an icon, an avatar) is where the row starts: its box, not the glyph
    // inside it, whose drawing has its own side bearing.
    const slot = el.querySelector(':scope > [data-slot="leading"]');
    if (slot && visible(slot)) return Math.min(left, slot.getBoundingClientRect().left);
    const icon = el.querySelector("svg");
    if (icon && visible(icon)) left = Math.min(left, icon.getBoundingClientRect().left);
    return left;
  };

  const isGlass = (el) => getComputedStyle(el).backdropFilter !== "none";

  const contentBox = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return {
      left: r.left + parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth),
      right: r.right - parseFloat(s.paddingRight) - parseFloat(s.borderRightWidth),
    };
  };

  // A button that spends money, and words that name an amount (total-shown, title-outweighs-figure).
  const COMMIT = /^(reserve|book|book now|request to book|buy|buy now|pay|pay now|pay [€$£¥₹].*|confirm and pay|purchase|place (your )?order|check ?out|proceed to checkout|rent|rent now)$/i;
  const MONEY = /[€$£¥₹]\s?\d|\d\s?(€|EUR|USD|GBP)\b/;

  // A total that opens something (breakdown-first): a press whose name holds an amount and the
  // word total, and that isn't the commit itself.
  const totalPress = (el) =>
    el.matches("button, a[href], [role=button]") &&
    (el.hasAttribute("aria-haspopup") || el.hasAttribute("aria-expanded")) &&
    MONEY.test(nameOf(el)) &&
    // textContent runs lines together ("totalDec 18"), so only the word's start is bounded.
    /\btotal/i.test(nameOf(el)) &&
    !COMMIT.test(nameOf(el));

  // What a panel opened from a total shows first. Its amounts are the breakdown; the first must
  // come before every control the panel's body holds (its bands and footers aside) and sit in
  // the panel's first view. Returns what is wrong, or "".
  const breakdownVerdict = (panel) => {
    const amounts = [];
    const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || !MONEY.test(n.textContent) || el.closest("[aria-hidden=true], .kui-visually-hidden, .kui-toolbar")) continue;
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      amounts.push(range.getBoundingClientRect());
    }
    if (amounts.length < 2)
      return "shows no breakdown: none of the nights × the price and the fees are in it. Open the total on its parts.";
    const first = amounts.reduce((a, b) => (b.top < a.top ? b : a));
    const CONTROL = "button, a[href], input, select, textarea, [role=button], [role=grid], [role=spinbutton], [role=slider], [role=radio], [role=tab], [role=switch], [role=checkbox]";
    const before = [...panel.querySelectorAll(CONTROL)].filter(
      (c) => visible(c) && !c.closest(".kui-toolbar") && !c.closest("[aria-hidden=true]") && c.getBoundingClientRect().bottom <= first.top + 1,
    );
    // The panel's first view: what its nearest scroller and the window show, above any footer band.
    let bottom = Math.min(window.innerHeight, panel.getBoundingClientRect().bottom);
    for (const bar of panel.querySelectorAll(".kui-toolbar"))
      if (visible(bar) && bar.getBoundingClientRect().top >= first.top - 1) bottom = Math.min(bottom, bar.getBoundingClientRect().top);
    const findings = [];
    if (before.length)
      findings.push(`starts with ${before.length} control${before.length === 1 ? "" : "s"} (${describe(before[0])} first) and puts the breakdown under them`);
    if (first.bottom > bottom + 1)
      findings.push(`shows its first price line at ${Math.round(first.top)}px, below the panel's first view (${Math.round(bottom)}px)`);
    if (!findings.length) return "";
    return `${findings.join(", and ")}. Pressing a total asks how it is made: open on the nights × the price, each fee and the total, and put the calendar and steppers below them or behind their own press.`;
  };

  // A box a reader sees as a shape: a fill, an edge, a shadow, a backdrop, or a picture.
  const paintedBox = (el) => {
    if (el.matches("img, video, canvas, picture")) return true;
    const s = getComputedStyle(el);
    return (
      alpha(s.backgroundColor) > 0.05 ||
      s.backgroundImage !== "none" ||
      s.backdropFilter !== "none" ||
      (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none" && alpha(s.borderTopColor) > 0.05) ||
      s.boxShadow !== "none"
    );
  };

  // Every visible line of words under `root`, each with the text node it belongs to.
  const wordLines = (root, keep = () => true) => {
    const found = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!n.textContent.trim() || !el || !visible(el) || el.closest("[aria-hidden=true], .kui-visually-hidden")) continue;
      if (!keep(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.height > 2 && r.width > 2) found.push({ node: n, el, r });
    }
    return found;
  };

  // How many lines a set of word boxes takes: tops closer than 4px are one line.
  const lineCount = (rects) => {
    const tops = rects.map((r) => r.top).sort((a, b) => a - b);
    return tops.filter((t, i) => i === 0 || t - tops[i - 1] > 4).length;
  };

  // A glass's blur: a CSS blur() in its backdrop-filter, or the Gaussian its SVG lens runs.
  const blurOfFilter = (filter) => {
    let px = 0;
    for (const [, v] of filter.matchAll(/blur\(([\d.]+)px\)/g)) px += parseFloat(v);
    for (const [, id] of filter.matchAll(/url\("?#([^")]+)"?\)/g))
      for (const g of document.getElementById(id)?.querySelectorAll('feGaussianBlur[in="SourceGraphic"]') ?? []) px += parseFloat(g.getAttribute("stdDeviation")) || 0;
    return px;
  };

  // The bars that float over a screen's content: a pane's header and footer bands, and a box
  // fixed to the window's top or bottom edge that isn't a panel.
  const barsIn = (scope) => {
    const bars = own(scope, ".kui-pane-header, .kui-pane-footer");
    for (const el of scope.querySelectorAll("*")) {
      if (bars.some((b) => b.contains(el) || el.contains(b))) continue;
      if (getComputedStyle(el).position !== "fixed" || !visible(el)) continue;
      if (el.closest('[role="dialog"], [role="alertdialog"], [role=menu], [role=listbox], [role=tooltip]')) continue;
      if ((el.parentElement.closest(SCOPES) ?? document.body) !== scope || skipped.some((root) => root.contains(el))) continue;
      const r = el.getBoundingClientRect();
      if (r.width < window.innerWidth / 2 || r.height > 200) continue;
      if (r.bottom >= window.innerHeight - 48 || r.top <= 48) bars.push(el);
    }
    return bars.filter((b) => !bars.some((o) => o !== b && o.contains(b)));
  };

  // The loud action in a bar, or the button that spends money.
  const barAction = (bar) =>
    [...bar.querySelectorAll('.kui-control[data-emphasis="loud"], button, [role=button]')].find(
      (b) => visible(b) && (b.matches('[data-emphasis="loud"]') || COMMIT.test(nameOf(b))),
    );

  // The nearest box at or above `el`, up to `stop`, that paints a ground under it.
  const groundOf = (el, stop) => {
    for (let a = el; a; a = a.parentElement) {
      if (paintedBox(a) && !a.matches("img, video, canvas, picture")) return a;
      if (a === stop) break;
    }
    return null;
  };

  const RULES = [
    {
      id: "one-figure",
      run(scope, out) {
        // A disabled control is not the figure; it can't be pressed.
        const loud = own(scope, '.kui-control[data-emphasis="loud"]').filter(
          (el) => !el.matches(":disabled, [aria-disabled='true'], [data-disabled]"),
        );
        // Counted per pane (RULES.md 8, 2026-11-03): a Shell pane or any other region is its own
        // count, so a sidebar's add button and the work area's Export don't compete.
        const panes = new Map();
        for (const b of loud) {
          const pane = b.closest(".kui-shell-pane, [role=region]") ?? scope;
          panes.set(pane, [...(panes.get(pane) ?? []), b]);
        }
        for (const group of panes.values())
          if (group.length > 1)
            out(group[1], `${group.length} loud controls in one pane: ${group.map(describe).join(", ")}. Keep one.`);
      },
    },
    {
      id: "panel-close",
      run(scope, out) {
        if (!scope.matches(PANELS)) return;
        // RULES.md 1 is about TITLED panels. A popover with no title (a picker, a menu-like
        // panel) has no band to hold Close, so it isn't asked for one.
        const titled = scope.hasAttribute("aria-labelledby") || own(scope, "h1, h2, h3, .kui-toolbar-title").length > 0;
        if (!titled) return;
        const buttons = own(scope, "button, [role=button]");
        if (!buttons.some((b) => CLOSE_NAME.test(nameOf(b))))
          out(scope, "This panel has no Close button. Every titled panel has Close at the end of its band.");
      },
    },
    {
      id: "hand-built-band",
      run(scope, out) {
        if (!scope.matches(PANELS)) return;
        const first = own(scope, ".kui-type, .kui-control")[0];
        if (!first) return;
        // The band is the row the panel's first element sits on: anything whose middle falls
        // inside that element's height.
        const row = first.getBoundingClientRect();
        for (const b of own(scope, "button, [role=button]")) {
          const r = b.getBoundingClientRect();
          const middle = (r.top + r.bottom) / 2;
          if (middle >= row.top && middle <= row.bottom && !b.closest(".kui-toolbar"))
            out(b, `${describe(b)} sits in the panel's top row outside a Toolbar. Use the band the component draws.`);
        }
      },
    },
    {
      // A Flex or Box inside a band, holding Back and a title at a hand-picked gap, skips the
      // band's own spacing (the row gap plus the title's air). Seen 2 Nov 2026: gap 2 between
      // Back and the title read cramped.
      id: "band-wrapper",
      run(scope, out) {
        // A cluster (`<Flex gap>{back}{title}</Flex>`) is how a band is written: the Flex says
        // which controls belong together and the toolbar spaces the clusters (toolbar.css). The
        // title's own air comes from ToolbarTitle and reaches inside a cluster. So the break is
        // a title in the band that isn't a ToolbarTitle, as Navigator's was on 2 Nov 2026: a
        // plain heading at the cluster's gap 2 beside Back, which read cramped.
        for (const bar of own(scope, ".kui-toolbar")) {
          const titles = [...bar.querySelectorAll(".kui-type")].filter(
            (t) => visible(t) && nameOf(t) && !t.closest(".kui-toolbar-title, .kui-control, .kui-composer") && !t.parentElement.closest(".kui-type"),
          );
          for (const title of titles)
            out(title, `${describe(title)} is a title in the band that isn't a ToolbarTitle, so it misses the band's title spacing.`);
        }
      },
    },
    {
      id: "band-inset",
      run(scope, out) {
        // The band's edge buttons (Back at the leading edge, Close or actions at the trailing
        // one), each measured from the edge it stands against. Since 29 Nov 2026 (Kushagra, the
        // safe-areas thread) a pane has two lines: its top and bottom pad to the OUTER line,
        // where the band's buttons, boxes and titles sit, and its sides to an inner one, where
        // words sit. So the band's edge items stand on the outer line, read off the pane's own
        // block padding (the outer line, by construction), and the words are not what it is
        // measured against any more. Until then the band sat one step outside the words.
        const measure = (container, bar) => {
          const panel = container.getBoundingClientRect();
          const cs = getComputedStyle(container);
          // ONE LINE since 5 Dec 2026 (Kushagra: "make it stick to inner safe area"): the band's
          // edge items stand on the pane's side padding, the line the words sit on.
          // A SIDEBAR's band stands on the OUTER line (6 Dec 2026, Kushagra: "Sidebar items should
          // extend to outer safe area", "toolbar too"), which is the pane's block padding.
          const sidebar = container.closest(".kui-shell-sidebar");
          const side = (s) => sidebar ? parseFloat(cs.paddingTop) : parseFloat(s);
          const outerStart = parseFloat(cs.borderLeftWidth) + side(cs.paddingLeft);
          const outerEnd = parseFloat(cs.borderRightWidth) + side(cs.paddingRight);
          // The band's outermost items: a button, or a ToolbarGroup holding several, whose own
          // edge is what stands against the panel's. Only the item nearest each edge is
          // measured, and only against the edge it stands beside.
          const items = [...bar.querySelectorAll("button, .kui-toolbar-group")]
            .filter((el) => visible(el) && !el.parentElement.closest(".kui-toolbar-group, .kui-composer"));
          if (!items.length) return;
          const middle = (panel.left + panel.right) / 2;
          const rects = items.map((el) => ({ el, r: el.getBoundingClientRect() }));
          const lead = rects.reduce((a, b) => (b.r.left < a.r.left ? b : a));
          const trail = rects.reduce((a, b) => (b.r.right > a.r.right ? b : a));
          const edges = [];
          if (lead.r.left < middle) edges.push({ el: lead.el, inset: lead.r.left - panel.left, want: outerStart });
          // One item measures against the edge it stands beside, not both (a lone account button
          // at the start of a sidebar footer is not short of the end).
          if (trail.r.right > middle && !(trail.el === lead.el && lead.r.left < middle))
            edges.push({ el: trail.el, inset: panel.right - trail.r.right, want: outerEnd });
          for (const { el, inset, want } of edges)
            if (Math.abs(inset - want) > 1)
              out(el, `${describe(el)} stands ${Math.round(inset)}px from the edge, the pane's outer line ${Math.round(want)}px. The band sits on the outer line, with the boxes.`);
        };
        if (scope.matches(PANELS)) {
          const bar = own(scope, ".kui-toolbar")[0];
          if (bar) measure(scope, bar);
        }
        // A pane's band: ShellPaneHeader and ShellPaneFooter, pinned or floating (2 Nov 2026:
        // the reviewer caught a pinned header level with its content; this rule only read
        // dialogs until then).
        for (const bar of own(scope, ".kui-pane-header, .kui-pane-footer")) {
          const pane = bar.closest(".kui-shell-pane");
          if (!pane) continue;
          measure(pane, bar);
        }
      },
    },
    {
      // A pane's band against the content under it, not the pane's padding (RULES.md 90).
      // band-inset reads the pane's own padding, so a band on that line passed while the content
      // sat in a narrower Column, and a bar whose items outgrew the pane on touch passed because
      // the run had a mouse. (6 Dec 2026, Airbnb: Back and Share 176px outside the content column
      // on desktop; on an iPhone, Reserve 14px past the content's right edge.)
      id: "band-content-edge",
      run(scope, out) {
        // The content's edges: the boxes in the pane's body wide enough to be a column's
        // (a quarter of the pane), leaving out what bleeds to the pane's own edge (a photo run
        // edge to edge) and what a sideways rail has scrolled out of the pane.
        const BOX = ".kui-surface, .kui-control, .kui-type, .kui-separator, img, [role=img]";
        const measure = () => {
          const found = [];
          for (const pane of own(scope, ".kui-shell-pane")) {
            const bars = [...pane.querySelectorAll(".kui-pane-header, .kui-pane-footer")].filter(
              (b) => visible(b) && b.closest(".kui-shell-pane") === pane,
            );
            if (!bars.length) continue;
            const p = pane.getBoundingClientRect();
            const boxes = [...pane.querySelectorAll(BOX)]
              .filter((el) => el !== pane && visible(el) && el.closest(".kui-shell-pane") === pane)
              .filter((el) => !el.closest(".kui-pane-header, .kui-pane-footer, [aria-hidden=true]"))
              // A panel opened from the pane is its own screen; the pane may sit in one itself.
              .filter((el) => !pane.contains(el.closest("[role=dialog], [role=alertdialog]")))
              .map((el) => el.getBoundingClientRect())
              .filter((r) => r.width >= p.width / 4 && r.left > p.left + 1 && r.right < p.right - 1);
            if (!boxes.length) continue;
            const left = Math.min(...boxes.map((r) => r.left));
            const right = Math.max(...boxes.map((r) => r.right));
            // Text set to a reading width (48rem or less, like a docs page) is the exception: the
            // band stays on the pane's inner line there (RULES.md 90 and 3; 8 Dec 2026, Kushagra:
            // "The pane's edge"). A wider Column, such as a listing page, still takes the band.
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            if (right - left <= 48 * rem + 1) continue;
            const middle = (p.left + p.right) / 2;
            for (const bar of bars) {
              const items = [...bar.querySelectorAll("button, .kui-toolbar-group")]
                .filter((el) => visible(el) && !el.parentElement.closest(".kui-toolbar-group, .kui-composer"))
                .map((el) => ({ el, r: el.getBoundingClientRect() }));
              if (!items.length) continue;
              const lead = items.reduce((a, b) => (b.r.left < a.r.left ? b : a));
              const trail = items.reduce((a, b) => (b.r.right > a.r.right ? b : a));
              // Only a band reaching past the content is measured: content wider than the band
              // is the content's own break (band-inset, cut-off).
              if (lead.r.left < middle && left - lead.r.left > 2)
                found.push({ el: lead.el, past: left - lead.r.left, side: "left", edge: left });
              if (trail.r.right > middle && trail.r.right - right > 2)
                found.push({ el: trail.el, past: trail.r.right - right, side: "right", edge: right });
            }
          }
          return found;
        };
        const fine = measure();
        // A Theme on `auto` ships the touch layout to a phone, where a bar's controls grow and can
        // outrun the pane (touch-fit, RULES.md 88). Measured there too, then put back.
        const themes = [...document.querySelectorAll('[data-pointer="auto"]')].filter(
          (t) => t.contains(scope) || scope.contains(t),
        );
        let coarse = [];
        if (themes.length) {
          themes.forEach((t) => (t.dataset.pointer = "coarse"));
          try {
            coarse = measure();
          } finally {
            themes.forEach((t) => (t.dataset.pointer = "auto"));
          }
        }
        const said = new Set();
        for (const [list, where] of [[fine, ""], [coarse, " on a touch screen, where controls grow"]])
          for (const { el, past, side, edge } of list) {
            if (said.has(el.textContent + side)) continue;
            said.add(el.textContent + side);
            out(el, `${describe(el)} in the band reaches ${Math.round(past)}px past the content's ${side} edge (${Math.round(edge)}px)${where}. One edge: the band's first and last buttons stand on the content's edges. Put the band in the content's Column, or let the band's words shrink so its items fit the pane.`);
          }
      },
    },
    {
      id: "flow-cta-width",
      run(scope, out) {
        if (!scope.matches(PANELS) || !scope.querySelector(".kui-navigator")) return;
        for (const b of own(scope, '.kui-button[data-emphasis="loud"]')) {
          if (b.closest(".kui-toolbar")) continue;
          const box = contentBox(b.parentElement.closest(".kui-navigator-screen") ?? scope);
          const width = b.getBoundingClientRect().width;
          if (width < (box.right - box.left) * 0.97)
            out(b, `${describe(b)} is ${Math.round(width)}px wide in a ${Math.round(box.right - box.left)}px flow. A flow's main action is full width.`);
        }
      },
    },
    {
      id: "opaque-in-glass",
      run(scope, out) {
        if (!isGlass(scope)) return;
        for (const s of own(scope, ".kui-surface")) {
          if (s === scope || s.classList.contains("kui-control") || s.classList.contains("kui-type")) continue;
          const st = getComputedStyle(s);
          if (st.backdropFilter === "none" && alpha(st.backgroundColor) >= 0.99)
            out(s, `${describe(s)} is opaque inside a glass panel. Use a Card, which reads the glass around it.`);
        }
      },
    },
    {
      id: "size-1-retired",
      run(scope, out) {
        for (const t of own(scope, '.kui-type[data-size="1"]'))
          if (nameOf(t)) out(t, `${describe(t)} is size 1. Use size 2 or 3 in a muted ink.`);
      },
    },
    {
      id: "mixed-control-sizes",
      run(scope, out) {
        const rows = new Map();
        for (const b of own(scope, ".kui-button")) {
          if (b.closest(".kui-toolbar")) continue;
          const key = b.parentElement;
          rows.set(key, [...(rows.get(key) ?? []), b]);
        }
        for (const group of rows.values()) {
          const list = group.map((b) => Math.round(b.getBoundingClientRect().height));
          const heights = new Set(list);
          // Three or more sizes in rising order is a size ladder, shown on purpose.
          const ladder = list.length >= 3 && heights.size === list.length && list.every((h, i) => i === 0 || h > list[i - 1]);
          if (heights.size > 1 && !ladder)
            out(group[0], `Buttons side by side at ${[...heights].join(" and ")}px. Same job, same size.`);
        }
      },
    },
    {
      id: "tone-budget",
      run(scope, out) {
        const tones = new Set(
          own(scope, "[data-tone]").map((el) => el.dataset.tone).filter((t) => !PLAIN_TONES.has(t)),
        );
        if (tones.size > 3) out(scope, `${tones.size} tones on one surface (${[...tones].join(", ")}). Keep three or fewer.`);
      },
    },
    {
      // Words sliced off by an edge. A window may bleed off a figure's band; a sentence may not.
      id: "clipped-text",
      run(scope, out) {
        // Only a box that HIDES its overflow cuts words. A scroller shows the rest when you
        // scroll, so text running past a scroll viewport's edge isn't cut (2026-11-03: four
        // false hits on the Navigation chapter's scrolling panes).
        const hides = (v) => v === "hidden" || v === "clip";
        const clippers = (el) => {
          const out = [];
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
            const s = getComputedStyle(a);
            // Past a scroller, an edge further out clips the scroller, not these words.
            if (/auto|scroll/.test(s.overflowX + s.overflowY)) break;
            if (hides(s.overflowX) || hides(s.overflowY)) out.push(a);
            if (a === scope) break;
          }
          return out;
        };
        for (const t of own(scope, ".kui-type")) {
          if (!nameOf(t) || t.querySelector(".kui-type")) continue;
          const r = t.getBoundingClientRect();
          const cut = clippers(t).find((c) => {
            const b = c.getBoundingClientRect();
            return r.right > b.right + 1 || r.left < b.left - 1 || r.bottom > b.bottom + 1;
          });
          if (cut) out(t, `${describe(t)} is cut off by the edge of ${describe(cut)}. Fit the words, or show less.`);
        }
      },
    },
    {
      // Kushagra, 2 Nov 2026: "I HATE AND LOATHE THE • THING, PURE SLOP. Less is more." No dot
      // glued between two facts: give each fact its own place, or drop one.
      id: "dot-separator",
      run(scope, out) {
        for (const t of own(scope, ".kui-type"))
          if (!t.querySelector(".kui-type") && /\s[·•∙⋅]\s|^[·•∙⋅]\s|\s[·•∙⋅]$/.test(t.textContent))
            out(t, `${describe(t)} joins facts with a dot. Give each its own place, or cut one.`);
      },
    },
    {
      // Kushagra, 2 Nov 2026: hover states and separators together read badly. A list divided
      // by lines doesn't light its rows; one lit by hover doesn't draw lines.
      id: "hover-with-separators",
      run(scope, out) {
        const pressable = "a[href], button, [role=button], [role=option], [role=menuitem], [role=row][tabindex]";
        // A row drawn lit (hover, highlight or selection fill) counts too: a figure shows the
        // state without anyone hovering it.
        const lit = (el) => el.matches(".kui-row") && alpha(getComputedStyle(el).backgroundColor) > 0;
        // A pressable row counts only if it really lights up under the pointer. The runner
        // hovers each one first (probe.mjs) and stamps what it saw; with no stamp (the check run
        // by hand in a console) a pressable row is assumed to light, the stricter reading.
        const lights = (el) => el.dataset.reviewLit !== "0";
        const pressableRow = (el) =>
          [el, el.querySelector(`:scope > :is(${pressable})`)].some((t) => t && t.matches(pressable) && lights(t));
        const row = (el) => visible(el) && !field(el) && (lit(el) || pressableRow(el));
        // A field (a Select's trigger, a text field) is bordered and pressable but is not a row.
        const field = (el) => !!el.closest(".kui-field, .kui-field-group > .kui-control");
        const lined = (el) => {
          if (field(el)) return false;
          const s = getComputedStyle(el);
          return (
            (parseFloat(s.borderBottomWidth) > 0 && alpha(s.borderBottomColor) > 0) ||
            (parseFloat(s.borderTopWidth) > 0 && alpha(s.borderTopColor) > 0)
          );
        };
        const lists = new Set();
        // A list's lines run across it. A vertical rule between toolbar buttons divides groups
        // of controls, not rows.
        for (const sep of own(scope, '.kui-separator, [role="separator"], hr'))
          if (sep.getAttribute("aria-orientation") !== "vertical" && sep.dataset.orientation !== "vertical" && !sep.parentElement.matches(".kui-toolbar, [role=toolbar]"))
            lists.add(sep.parentElement);
        // Lines drawn as row borders make a list only when two or more ROWS draw them. Buttons
        // draw a border too (a bordered button, a chip), and two side by side are not a list.
        const rowish = ".kui-row, [role=option], [role=menuitem], [role=row]";
        const bordered = new Map();
        for (const el of own(scope, rowish))
          if (lined(el)) bordered.set(el.parentElement, (bordered.get(el.parentElement) ?? 0) + 1);
        for (const [list, n] of bordered) if (n >= 2) lists.add(list);
        // A grouped list's box is the exception (Kushagra, 27 Nov 2026: "inside a pane, hover
        // should be edge to edge, no roundedness of its own", then "yes" to lines and hover
        // together). There the fill is the whole row from edge to edge of the box, so it does
        // not read as a second box between the lines, which is what the rule is about.
        for (const list of lists)
          if (!list.matches(".kui-plate") && [...list.children].some(row))
            out(list, `${describe(list)} draws lines between rows and also lights a row. Drop the lines or the hover.`);
      },
    },
    {
      // Kushagra, 2 Nov 2026: in a list, sidebar or group, the group's label, every row's text
      // and the separators start on one left edge. A selection or hover fill sits outside that
      // edge; it never pushes the text in.
      id: "text-axis",
      run(scope, out) {
        // A tree indents each level on purpose; its rows are not one axis.
        const groups = new Set(own(scope, ".kui-row").filter((r) => !r.closest(".kui-tree, [role=tree]")).map((r) => r.parentElement));
        for (const group of groups) {
          const rows = [...group.children].filter((c) => c.matches(".kui-row") && visible(c));
          // Rows at several sizes are a size specimen; their edges move with the size on purpose.
          if (rows.length < 2 || new Set(rows.map((r) => r.dataset.size)).size > 1) continue;
          const edges = rows.map((r) => ({ el: r, left: start(r) }));
          for (const sep of group.querySelectorAll(":scope > .kui-separator, :scope > [role=separator]"))
            if (visible(sep)) edges.push({ el: sep, left: sep.getBoundingClientRect().left });
          // The group's label: the text just before the rows, in the same column.
          const label = group.previousElementSibling;
          if (label && label.matches(".kui-type") && visible(label) && nameOf(label)) edges.push({ el: label, left: start(label) });
          const lefts = edges.map((e) => e.left).filter(Number.isFinite);
          const spread = Math.max(...lefts) - Math.min(...lefts);
          if (spread > 1.5) {
            const odd = edges.reduce((a, b) => (Math.abs(b.left - lefts[0]) > Math.abs(a.left - lefts[0]) ? b : a));
            out(group, `${describe(group)} starts its text on ${new Set(lefts.map(Math.round)).size} left edges, ${Math.round(spread)}px apart (${describe(odd.el)}). Label, rows and lines share one edge; a fill sits outside it.`);
          }
        }
      },
    },
    {
      // RULES.md 30 (2026-12-05, Kushagra: "4 full size buttons? My main action is Save here and
      // secondary is Save draft. Why is cancel and delete not icon buttons?"). An action row
      // holds the main action and at most one other in words; the rest are icon buttons.
      id: "action-row",
      run(scope, out) {
        const texts = own(scope, ".kui-button:not([data-icon-only])").filter(
          (b) => !b.closest(".kui-segmented, [role=menu], [role=listbox], .kui-notice-action"),
        );
        // A row is the buttons that share a band (a Toolbar) or a parent and a line on screen.
        const rows = new Map();
        for (const b of texts) {
          // The band, or the nearest container (three levels up at most) holding another one.
          let key = b.closest(".kui-toolbar");
          if (!key) {
            key = b.parentElement;
            for (let i = 0; i < 3 && key && !texts.some((o) => o !== b && key.contains(o)); i++) key = key.parentElement;
          }
          const top = Math.round(b.getBoundingClientRect().top / 4);
          const list = rows.get(key) ?? [];
          list.push({ b, top });
          rows.set(key, list);
        }
        for (const list of rows.values()) {
          const byLine = new Map();
          for (const { b, top } of list) byLine.set(top, [...(byLine.get(top) ?? []), b]);
          for (const line of byLine.values())
            if (line.length > 2)
              out(line[2], `${line.length} text buttons in one action row: ${line.map(describe).join(", ")}. Keep the main action and one other in words; make the rest icon buttons.`);
        }
      },
    },
    {
      // RULES.md 4 (2026-12-05, Kushagra: "We always use glass buttons in toolbar as a rule").
      // A button standing in a band is glass, which a quiet button can't be: it has no face. A
      // quiet button inside a ToolbarGroup is the group's own item, and the group is the glass.
      id: "toolbar-glass",
      run(scope, out) {
        // A Composer is its own pane: its tools are the composer's, not the band's.
        for (const b of own(scope, '.kui-toolbar .kui-button[data-emphasis="quiet"]'))
          if (!b.closest(".kui-toolbar-group, .kui-composer"))
            out(b, `${describe(b)} is a quiet button in a band. Toolbar buttons are glass: leave its emphasis at the default and give the Toolbar backdrop.`);
      },
    },
    {
      // RULES.md 31 (2026-12-05: "isn't it wrong to have a UI for which I have to scroll so
      // much, without seeing its close and start?"). A pane taller than the window scrolls
      // inside, so its title and its actions stay in view.
      id: "contained-pane",
      run(scope, out) {
        const panes = own(scope, '.kui-card, [role="dialog"]').filter((p) => !p.parentElement.closest(".kui-card"));
        for (const pane of panes) {
          // Taller than the window, or cut off inside its own clipped box (a dialog clips: the
          // content past its foot is hidden, not scrolled; 2026-12-06, the sabotage stopped
          // being taller than the window once dialogs clipped).
          const cs = getComputedStyle(pane);
          const clipped = /clip|hidden/.test(cs.overflowY) && pane.scrollHeight > pane.clientHeight + 1;
          if (pane.getBoundingClientRect().height <= window.innerHeight && !clipped) continue;
          const scrolls = [...pane.querySelectorAll("*")].some((el) => {
            const o = getComputedStyle(el).overflowY;
            return (o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight + 1;
          });
          if (!scrolls)
            out(pane, `${describe(pane)} is taller than the window and doesn't scroll inside, so its title or its actions are out of view. Contain it: a band, a ScrollArea, an action row.`);
        }
      },
    },
    {
      // RULES.md 32 (2026-12-05: "this save with S is not near save button"). A shortcut hint
      // sits on the action it triggers: inside its button, its menu item or its tooltip.
      id: "shortcut-near-action",
      run(scope, out) {
        for (const k of own(scope, ".kui-kbd")) {
          if (k.closest("button, [role=menuitem], [role=option], [role=tooltip], .kui-tooltip")) continue;
          const r = k.getBoundingClientRect();
          const near = own(scope, ".kui-button").some((b) => {
            const q = b.getBoundingClientRect();
            const dx = Math.max(q.left - r.right, r.left - q.right, 0);
            const dy = Math.max(q.top - r.bottom, r.top - q.bottom, 0);
            return Math.hypot(dx, dy) <= 16;
          });
          if (!near)
            out(k, `${describe(k)} is a shortcut hint away from the action it triggers. Put it in that button, menu item or tooltip.`);
        }
      },
    },
    {
      // RULES.md 44 (2026-12-05, Kushagra: "WE LITERALLY HAVE BLEED"). A scroller that moves
      // sideways reaches its pane's edges; its padding moves inside it.
      id: "scroll-bleed",
      run(scope, out) {
        for (const el of own(scope, "*")) {
          if (el.matches("input, textarea, .kui-field, .kui-field *")) continue;
          const s = getComputedStyle(el);
          if (!/(auto|scroll)/.test(s.overflowX) || el.scrollWidth <= el.clientWidth + 1) continue;
          const pane = el.parentElement.closest(".kui-surface:not(.kui-type):not(.kui-control)") ?? scope;
          if (pane === el) continue;
          const p = pane.getBoundingClientRect();
          const ps = getComputedStyle(pane);
          const r = el.getBoundingClientRect();
          const gapL = r.left - (p.left + parseFloat(ps.borderLeftWidth));
          const gapR = p.right - parseFloat(ps.borderRightWidth) - r.right;
          if (gapL > 1 || gapR > 1)
            out(el, `${describe(el)} scrolls sideways but stops ${Math.round(Math.max(gapL, gapR))}px short of its pane's edge. A scroller bleeds to the pane's edges and pads its content back in.`);
        }
      },
    },
    {
      // RULES.md 45 (2026-12-05: a language value cut off at a menu's edge). Words are never
      // cut: no text runs past the box that holds it.
      id: "clipped-text",
      run(scope, out) {
        for (const el of own(scope, "*")) {
          // A chosen line limit (`Text lines`) is a cut the author asked for, as a list row's
          // name and preview are on every platform; only an accidental cut is a break.
          if (el.matches("input, textarea, svg, svg *, [data-lines]") || !el.childNodes.length) continue;
          const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          if (!hasText) continue;
          const s = getComputedStyle(el);
          if (/(auto|scroll)/.test(s.overflowX)) continue;
          const clips = /(hidden|clip)/.test(s.overflowX) || s.textOverflow === "ellipsis";
          if (clips && el.scrollWidth > el.clientWidth + 1)
            out(el, `${describe(el)} cuts its words off. Give them room, wrap them, or shorten them.`);
        }
      },
    },
    {
      // RULES.md 46 (2026-12-05, Kushagra: "shouldnt there be a good max width"). A row's
      // trailing control stays near its words: content stops at a readable width.
      id: "readable-width",
      run(scope, out) {
        for (const row of own(scope, ".kui-row")) {
          const trailing = row.querySelector(':scope > [data-slot="trailing"]');
          if (!trailing || !visible(trailing)) continue;
          // Where the words end: the row's own nodes but its slots, text nodes included, read
          // as text ranges so a stretched label box doesn't count as words.
          let end = -Infinity;
          for (const n of row.childNodes) {
            if (n.nodeType === 1 && n.matches("[data-slot]")) continue;
            if (n.nodeType === 3 && !n.textContent.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            for (const r of range.getClientRects()) if (r.width) end = Math.max(end, r.right);
          }
          if (!Number.isFinite(end)) continue;
          const gap = trailing.getBoundingClientRect().left - end;
          // Apple's readable width is about 672pt; a size-2 Column (704px) is the library's own.
          // A row inside that width is fine whatever the gap; only a row wider than it drifts.
          if (row.getBoundingClientRect().width > 760 && gap > 560)
            out(row, `${describe(row)} puts its trailing control ${Math.round(gap)}px from its words. Keep a list at a readable width.`);
        }
      },
    },
    {
      // RULES.md 47 (2026-12-05, Kushagra: "WHY IS SEARCH THE LONE THING IN HEADER"). A band is
      // not spent on one field: a lone search goes where it belongs, such as the sidebar.
      id: "lone-field-band",
      run(scope, out) {
        for (const bar of own(scope, ".kui-toolbar, .kui-pane-header, .kui-shell-header")) {
          const controls = [...bar.querySelectorAll(".kui-control, .kui-field")].filter(visible).filter((c) => !c.parentElement.closest(".kui-control, .kui-field"));
          const titled = bar.querySelector(".kui-toolbar-title") && nameOf(bar.querySelector(".kui-toolbar-title"));
          if (controls.length === 1 && controls[0].matches(".kui-field") && !titled)
            out(bar, `${describe(bar)} holds one field and nothing else. Put the search where it belongs (a sidebar item, the top of the list) instead of spending a band on it.`);
        }
      },
    },
    {
      // RULES.md 48 (2026-12-05: "the title is huge for a form"). A dense pane takes a title
      // sized for it, not a page's display title.
      id: "title-size",
      run(scope, out) {
        // A dense pane is a narrow one holding several fields or rows, a tool panel or an
        // inspector. A page's own title in a wide pane is the page's, and not this rule's.
        for (const t of own(scope, "h1, h2, .kui-type")) {
          if (t.closest(".kui-toolbar-title")) continue;
          const pane = t.closest(".kui-surface:not(.kui-type):not(.kui-control), .kui-shell-pane") ?? scope;
          // The work pane is a page, not a tool panel, even on a phone where it is narrow.
          if (pane.matches(".kui-shell-content") || pane.getBoundingClientRect().width > 480) continue;
          if (pane.querySelectorAll(".kui-field-group, .kui-row").length < 4) continue;
          if (parseFloat(getComputedStyle(t).fontSize) > 24)
            out(t, `${describe(t)} is a display-size title over a dense pane of fields or rows. Use the pane's own title size.`);
        }
      },
    },
    {
      // RULES.md 49 (2026-12-05: toolbars squeezed against the content). A band keeps its room
      // from what follows it: the title sets the room above it, and content never touches a band.
      id: "band-crowding",
      run(scope, out) {
        for (const bar of own(scope, ".kui-toolbar")) {
          if (bar.closest(".kui-control, .kui-composer") || getComputedStyle(bar).position !== "static") continue;
          const r = bar.getBoundingClientRect();
          for (const [sib, before] of [[bar.nextElementSibling, false], [bar.previousElementSibling, true]]) {
            if (!sib || !visible(sib) || getComputedStyle(sib).position !== "static") continue;
            const q = sib.getBoundingClientRect();
            if (q.right <= r.left || q.left >= r.right) continue;
            const gap = before ? r.top - q.bottom : q.top - r.bottom;
            if (gap >= 0 && gap < 8)
              out(bar, `${describe(bar)} sits ${Math.round(gap)}px from ${describe(sib)}. A band keeps its room from the content.`);
          }
        }
      },
    },
    {
      // RULES.md 50 (2026-12-05: filter chips wrapping onto a second line). A row of filters or
      // tools stays one line: it scrolls sideways or sheds into a menu.
      id: "wrapping-row",
      run(scope, out) {
        for (const row of own(scope, "*")) {
          if (getComputedStyle(row).flexWrap !== "wrap") continue;
          const items = [...row.children].filter(visible);
          if (items.length < 3 || !items.every((i) => i.matches(".kui-button, .kui-chip, .kui-toggle, .kui-control"))) continue;
          const lines = new Set(items.map((i) => Math.round(i.getBoundingClientRect().top / 4)));
          if (lines.size > 1)
            out(row, `${describe(row)} wraps its ${items.length} controls onto ${lines.size} lines. Keep a row of filters or tools on one line: scroll it or shed the rest into a menu.`);
        }
      },
    },
    {
      // RULES.md 51 (2026-12-05: a loose stack of fields, a stray paragraph and a switch). A
      // setting that turns on and off is a row: a switch lives in a Row or a FieldItem.
      id: "loose-switch",
      run(scope, out) {
        for (const sw of own(scope, ".kui-switch"))
          if (!sw.closest(".kui-row, .kui-field-item, .kui-toolbar, label"))
            out(sw, `${describe(sw)} stands loose. A switch is a setting: put it in a grouped Row, with its name, or a FieldItem.`);
      },
    },
    {
      // RULES.md 52 (2026-12-05: a page's main action at the foot of its content). On a page in
      // a Shell pane, the main action sits in the pane's top band, iOS's navigation bar.
      id: "page-action-in-band",
      run(scope, out) {
        for (const b of own(scope, '.kui-button[data-emphasis="loud"]')) {
          if (b.closest(".kui-toolbar, .kui-pane-header, .kui-pane-footer, .kui-card, .kui-notice, .kui-composer")) continue;
          if (!b.closest(".kui-shell-content")) continue;
          out(b, `${describe(b)} is a page's main action in its content. Put it in the pane's top band.`);
        }
      },
    },
    {
      // RULES.md 52 (2026-12-05): every page has a top toolbar, iOS's navigation bar, which holds
      // its title's band and its main action.
      id: "page-has-band",
      run(scope, out) {
        for (const pane of own(scope, ".kui-shell-content"))
          if (!pane.querySelector(":scope > .kui-pane-header"))
            out(pane, `${describe(pane)} has no top toolbar. Every page has one: its band holds the way back, the title and the main action.`);
      },
    },
    {
      // RULES.md 1 (2026-12-06, the screen loop: a plain <button> drew the browser's own grey fill
      // and border and no check caught it). Every pressable thing is a Kookie control.
      id: "bare-button",
      run(scope, out) {
        for (const b of own(scope, "button, [role=button]"))
          if (![...b.classList].some((c) => c.startsWith("kui-")) && !b.closest(".kui-control, .kui-surface.kui-card[role], .kui-row"))
            out(b, `${describe(b)} is a bare button. Use Button, ToolbarButton, a Row rendered as a button, or a Card rendered as one.`);
      },
    },
    {
      id: "accessible-name",
      run(scope, out) {
        for (const b of own(scope, "button, [role=button]"))
          if (!nameOf(b) && !b.getAttribute("aria-labelledby"))
            out(b, `${describe(b)} has no name. Give an icon-only control an aria-label.`);
      },
    },
    {
      // RULES.md 54 (2026-12-06, Kushagra: "why is sidebar trigger inside sidebar?"). A ShellTrigger
      // names its pane in aria-controls; it must not sit inside that pane. A drawer on a narrow
      // window is a modal panel with its own Close, so it isn't asked.
      id: "pane-toggle-outside",
      run(scope, out) {
        for (const b of own(scope, "button[aria-controls], [role=button][aria-controls]")) {
          const pane = document.getElementById(b.getAttribute("aria-controls") ?? "");
          if (pane && pane !== b && pane.contains(b) && !pane.closest("[role=dialog]") && visible(b))
            out(b, `${describe(b)} shows and hides the pane it sits in. Put it in the toolbar of the content beside the pane.`);
        }
      },
    },
    {
      // RULES.md 56 (his call 2026-12-06: "never a row of six icon buttons"; Mail's message band had
      // nine). A band shows one or two actions as icons; the rest go under More. The pane toggle, Back
      // and the More button itself don't count.
      id: "band-icon-count",
      run(scope, out) {
        for (const bar of own(scope, ".kui-toolbar")) {
          if (!visible(bar) || bar.closest(".kui-composer")) continue;
          const icons = [...bar.querySelectorAll("button, a[href]")].filter((b) => {
            if (!visible(b) || b.closest(".kui-toolbar") !== bar || b.textContent.trim()) return false;
            if (b.hasAttribute("aria-controls") || b.closest(".kui-navigator-back, [data-navigator-back]")) return false;
            return !/^(back|more)\b/i.test(b.getAttribute("aria-label") ?? "");
          });
          if (icons.length > 2)
            out(bar, `${describe(bar)} shows ${icons.length} icon actions. Keep one or two as icons and put the rest under More.`);
        }
      },
    },
    {
      // RULES.md 55 (2026-12-06: Weather at iPhone width ran 156px past the screen, and every check,
      // run at 1280, passed it). Only a strip scrolls sideways: a page that is wider than its pane
      // hides words off the edge. Run the check at a phone width too.
      id: "no-sideways-page",
      run(scope, out) {
        for (const el of own(scope, "*")) {
          const s = getComputedStyle(el);
          if (!/auto|scroll/.test(s.overflowX) || el.scrollWidth <= el.clientWidth + 1 || !visible(el)) continue;
          if (el.closest(".kui-carousel-rail, pre, table") || el.querySelector(":scope > pre, :scope > table")) continue;
          out(el, `${describe(el)} is ${el.scrollWidth - el.clientWidth}px wider than its pane, so it scrolls sideways. Only a strip (Carousel) scrolls sideways; let the rest wrap or shrink.`);
        }
      },
    },
    {
      // RULES.md 71 (2026-12-06: Google Calendar at iPad width, 820. The band ran past its pane,
      // the pane's clip cut "+" and Search in half and hid More and Sunday, and every check passed:
      // clipped-text reads only words, no-sideways-page only scrollers, and the runner never
      // looked at 820). Nothing a person presses is cut by an edge: every control ends inside each
      // box that hides its overflow, and inside the window. Past a scroller's edge is reachable,
      // so a scroller ends the walk. A figure's stage may crop a bleeding window (RULES.md 26),
      // so the walk stops there too.
      id: "cut-off",
      run(scope, out) {
        const stage = scope.matches(".kd-figure-stage, .kd-band-stage, .kd-hero-stage");
        const told = new Set();
        const pressable = "button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=link], .kui-control";
        for (const el of own(scope, pressable)) {
          // A control's own parts are measured as the control; a hidden subtree is not on screen.
          if (el.parentElement.closest(".kui-control") || el.closest("[inert], [aria-hidden=true]")) continue;
          const r = el.getBoundingClientRect();
          // A visually hidden input (a switch's, a radio's) is 1px on purpose.
          if (r.width < 4 || r.height < 4) continue;
          let edge = null;
          let reachable = false;
          for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
            if (stage && a === scope) { reachable = true; break; }
            const x = getComputedStyle(a).overflowX;
            if (x === "auto" || x === "scroll") { reachable = true; break; }
            if (x !== "hidden" && x !== "clip") continue;
            const b = a.getBoundingClientRect();
            if (r.right > b.right + 1 || r.left < b.left - 1) { edge = a; break; }
          }
          let by;
          if (edge) {
            const b = edge.getBoundingClientRect();
            by = Math.round(Math.max(r.right - b.right, b.left - r.left, 0));
          } else if (!reachable && (r.right > innerWidth + 1 || r.left < -1)) {
            by = Math.round(Math.max(r.right - innerWidth, -r.left, 0));
          } else continue;
          // Say it once per band or row: the first control cut names the box that is too wide.
          const holder = el.closest(".kui-toolbar, .kui-pane-header, [role=toolbar], [role=tablist], [role=row]") ?? el;
          if (told.has(holder)) continue;
          told.add(holder);
          const where = edge ? `the edge of ${describe(edge)}` : "the window's edge";
          const what = holder === el ? describe(el) : `${describe(el)} in ${describe(holder)}`;
          out(el, `${what} runs ${by}px past ${where}, so it is cut off. At this width make it fit: shed actions into More, or change the layout.`);
        }
      },
    },
    {
      // RULES.md 72 (2026-12-06: Google Calendar at iPad width, 820. Every event in the week's
      // 40px columns was cut to five letters, "Out of ...", "Summariz...", and every check passed:
      // clipped-text exempts a chosen line limit, and broken-word sees no word split). A limit
      // trims a long title; it may not leave a stub. Measured in characters of the text's own
      // font: a cut text whose line holds fewer than 8, or that shows fewer than 12 in all, is a
      // stub. A mail preview cut after two lines of 30 passes; a title cut at 5 does not.
      id: "stub-label",
      run(scope, out) {
        const ctx = document.createElement("canvas").getContext("2d");
        for (const el of own(scope, "[data-lines], .kui-type")) {
          if (el.querySelector("[data-lines], .kui-type")) continue;
          const s = getComputedStyle(el);
          if (!el.matches("[data-lines]") && s.textOverflow !== "ellipsis" && s.webkitLineClamp === "none") continue;
          const text = el.textContent.trim().replace(/\s+/g, " ");
          if (!text || (el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1)) continue;
          ctx.font = s.font;
          const perChar = ctx.measureText(text).width / text.length;
          if (!perChar) continue;
          const lineHeight = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.4;
          const perLine = el.clientWidth / perChar;
          const shown = perLine * Math.max(1, Math.round(el.clientHeight / lineHeight));
          if (perLine >= 8 && shown >= 12) continue;
          out(el, `${describe(el)} is cut to about ${Math.max(0, Math.floor(Math.min(shown, text.length)))} of its ${text.length} characters in a ${Math.round(el.clientWidth)}px box. A cut title still names its thing: at this width change the layout's shape (fewer columns, a list, a day for a week).`);
        }
      },
    },
    {
      // RULES.md 78 (2026-12-06: Airbnb's iPhone bar. The total over the dates and guests sat in
      // a button that Reserve squeezed to 34px; both lines shrank to 0px wide and the button was
      // a blank blob. Every check passed: stub-label and every other law read only boxes wider
      // than 0, so words squeezed to nothing were never looked at). Words whose clipping box is a
      // full line tall but narrower than two of their own characters show nothing. Measured at
      // the nearest box that hides its overflow; a scroller's content is reachable, and a
      // visually hidden label (clipped to a hairline) is out of sight on purpose.
      id: "squeezed-words",
      run(scope, out) {
        const ctx = document.createElement("canvas").getContext("2d");
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
        const told = new Set();
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const text = n.textContent.trim().replace(/\s+/g, " ");
          const el = n.parentElement;
          if (!/[\p{L}\p{N}]/u.test(text) || !el || (el.closest(SCOPES) ?? document.body) !== scope) continue;
          if (el.closest("[inert], [aria-hidden=true], .kui-visually-hidden") || skipped.some((root) => root.contains(el))) continue;
          if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
          let clipper = null;
          for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
            const s = getComputedStyle(a);
            if (s.clipPath !== "none" || s.clip !== "auto") { clipper = null; break; }
            if (/auto|scroll/.test(s.overflowX)) break;
            if (s.overflowX === "hidden" || s.overflowX === "clip") { clipper = a; break; }
          }
          if (!clipper || told.has(clipper)) continue;
          const s = getComputedStyle(el);
          const box = clipper.getBoundingClientRect();
          // A closed disclosure is clipped to no height; this is words in a line that is there.
          if (box.height < parseFloat(s.fontSize) * 0.75) continue;
          ctx.font = s.font;
          const perChar = ctx.measureText(text).width / text.length;
          if (!perChar || box.width >= perChar * 2 || ctx.measureText(text).width <= box.width + 1) continue;
          told.add(clipper);
          const holder = clipper.parentElement.closest(".kui-control, button, [role=button], a[href]");
          const where = holder && holder !== clipper && scope.contains(holder) ? ` inside ${describe(holder)} (${Math.round(holder.getBoundingClientRect().width)}px)` : "";
          out(clipper, `"${text.slice(0, 40)}" is squeezed into a ${Math.round(box.width)}px box${where}, so none of its words show and the box reads blank. Give the words room: let a neighbour give way, drop a word, or change the layout at this width.`);
        }
      },
    },
    {
      // RULES.md 79 (2026-12-06: Airbnb's iPhone bar. Reserve sat beside a 42px button whose
      // total and dates were clipped to nothing, the one press to the price breakdown; no fees
      // and no nights × price anywhere. squeezed-words saw blank words; nothing saw that the
      // screen asked for money it never showed). A screen that holds a price and a button that
      // spends it (Reserve, Pay, Buy, Checkout) shows an amount that can be read, whole. A total
      // there shows how it's made: its parts on screen, or the total itself a press to them.
      id: "total-shown",
      run(scope, out) {
        const commits = own(scope, "button, a[href], [role=button]").filter((b) => COMMIT.test(nameOf(b)));
        if (!commits.length) return;
        const amounts = [];
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          if (!el || !MONEY.test(n.textContent) || el.closest("script, style, [aria-hidden=true], .kui-visually-hidden")) continue;
          if ((el.closest(SCOPES) ?? document.body) !== scope || skipped.some((root) => root.contains(el))) continue;
          if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          const words = range.getBoundingClientRect();
          // How much of the words their nearest clipping box lets through. A scroller's content
          // is reachable, so the walk stops there.
          let shown = words.width;
          for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
            const s = getComputedStyle(a);
            if (/auto|scroll/.test(s.overflowX)) break;
            if (s.overflowX !== "hidden" && s.overflowX !== "clip") continue;
            const box = a.getBoundingClientRect();
            shown = Math.max(0, Math.min(shown, Math.min(words.right, box.right) - Math.max(words.left, box.left)));
          }
          const text = n.textContent.trim().replace(/\s+/g, " ");
          amounts.push({ el, text, width: words.width, shown, readable: words.width > 0 && shown >= words.width - 2 });
        }
        if (!amounts.length) return;
        const commit = commits[0];
        const readable = amounts.filter((a) => a.readable);
        if (!readable.length) {
          const a = amounts[0];
          out(commit, `${describe(commit)} spends money, but no amount on this screen can be read: "${a.text.slice(0, 40)}" shows ${Math.round(a.shown)}px of its ${Math.round(a.width)}px. Show the total before the commit in words that fit, with a visible press to how it's made (the nights × the price, the fees).`);
          return;
        }
        const PRESS = "button, a[href], [role=button], [aria-haspopup], [aria-expanded]";
        for (const total of readable.filter((a) => /total/i.test(a.text) || /^total$/i.test(nameOf(a.el.parentElement ?? a.el)))) {
          if (total.el.closest(PRESS) && !COMMIT.test(nameOf(total.el.closest(PRESS)))) continue;
          if (readable.filter((a) => a !== total).length >= 2) continue;
          out(total.el, `"${total.text.slice(0, 40)}" sits before ${describe(commit)} with none of its parts on screen and no press to them. Show how the total is made (the nights × the price, each fee), or make the total a press that opens them.`);
        }
      },
    },
    {
      // RULES.md 87 (2026-12-06: Airbnb's iPhone total opened Your trip, a calendar and guest
      // steppers first and Price details below the fold; total-shown passed, since the total
      // was a press, and nothing read what the press opened). A total opened shows its parts
      // first. The runner opens each closed total on a copy of the page (probe.mjs,
      // `probeBreakdown`) and stamps what it found; a panel already open from a total is read here.
      id: "breakdown-first",
      run(scope, out) {
        for (const el of own(scope, "[data-review-breakdown]"))
          if (el.dataset.reviewBreakdown) out(el, `${describe(el)} opens a panel that ${el.dataset.reviewBreakdown}`);
        if (!scope.matches(PANELS)) return;
        const opener = [...document.querySelectorAll('[aria-expanded="true"]')].find(
          (t) => totalPress(t) && (t.getAttribute("aria-controls") === scope.id || !t.hasAttribute("aria-controls")),
        );
        if (!opener) return;
        const verdict = breakdownVerdict(scope);
        if (verdict) out(scope, `${describe(scope)}, opened from ${describe(opener)}, ${verdict}`);
      },
    },
    {
      // RULES.md 81 (2026-12-06: Airbnb's reserve panel at iPad width. Guests was a stretched
      // Button in a Field, "2 guests" centred in a 304px box under two date fields whose values
      // started at their edge; every check passed, since none read where a box's words start).
      // A field's box shows its value from its leading edge: the words start at the box's own
      // padding, as a select, a date field and a text field do. Measured on each box a field
      // label heads, when the box is wider than its words; a segmented control or a group of
      // choices lays its parts out by design and is not a value.
      id: "field-value-edge",
      run(scope, out) {
        for (const group of own(scope, ".kui-field-group")) {
          const box = [...group.querySelectorAll("button, [role=combobox], .kui-control")].find(
            (c) => visible(c) && !c.parentElement.closest(".kui-control") && group.contains(c),
          );
          if (!box || box.matches("input, textarea, [role=radiogroup], [role=group], [role=tablist], [role=slider], [role=switch], [role=checkbox], [role=radio]")) continue;
          if (box.closest("[role=radiogroup], [role=tablist], [role=group]")?.closest(".kui-field-group") === group) continue;
          // A text or number field's value is its input, at its padding by construction; the
          // words beside it (a scrub label, a unit) are adornments.
          if (box.querySelector("input:not([type=hidden]), textarea")) continue;
          // The value's words: the first text in the box, outside its leading and trailing slots.
          const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
          let words = null;
          let text = "";
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const slot = n.parentElement.closest("[data-slot]");
            if (!n.textContent.trim() || (slot && box.contains(slot)) || n.parentElement.closest("[aria-hidden=true]")) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            const r = range.getBoundingClientRect();
            if (r.width) { words = r; text = n.textContent.trim(); break; }
          }
          if (!words) continue;
          const s = getComputedStyle(box);
          const b = box.getBoundingClientRect();
          // Where the box's content starts: a leading slot (an icon, a swatch) or the words.
          const leading = box.querySelector(':scope > [data-slot="leading"]');
          const first = leading && visible(leading) ? leading.getBoundingClientRect().left : words.left;
          const drift = first - (b.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft));
          // Only a box wider than its words can push them in; 8px is more than any gap a
          // leading slot or a rounding leaves.
          if (drift <= 8 || b.width - words.width < 48) continue;
          const label = group.querySelector("label, .kui-field-label");
          const name = label ? `"${nameOf(label)}"` : describe(box);
          out(box, `${name}'s value "${text.slice(0, 30)}" starts ${Math.round(drift)}px in from its box's edge (${s.justifyContent === "center" || s.textAlign === "center" ? "centred" : "pushed in"}). A field shows its value from its leading edge, as a select and a date field do; use a field-shaped trigger, not a stretched Button.`);
        }
      },
    },
    {
      // RULES.md 69 (2026-12-06: Google Calendar's week at iPhone width was the desktop seven
      // columns squeezed to 34px, titles broken a syllable a line, "Flig/ht"). A word split across
      // two lines means a box too narrow for the words in it: a desktop layout squeezed onto a
      // phone. Each text's words are measured by their line boxes; code is exempt.
      id: "broken-word",
      run(scope, out) {
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
        const done = new Set();
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          if (!el || done.has(el) || (el.closest(SCOPES) ?? document.body) !== scope) continue;
          if (el.closest("pre, code, .kui-code, [aria-hidden=true]") || skipped.some((root) => root.contains(el)) || !visible(el)) continue;
          for (const m of n.textContent.matchAll(/\p{L}{2,}/gu)) {
            const range = document.createRange();
            range.setStart(n, m.index);
            range.setEnd(n, m.index + m[0].length);
            const lines = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
            if (lines.size < 2) continue;
            done.add(el);
            out(el, `${describe(el)} breaks "${m[0]}" across ${lines.size} lines in a ${Math.round(el.getBoundingClientRect().width)}px box. Give the words room: on a phone, change the layout (a day for a week, one column for two) instead of squeezing the desktop one.`);
            break;
          }
        }
      },
    },
    {
      // RULES.md 89 (2026-12-06: Airbnb's reserve card at iPad width. "Free cancellation before
      // December 13" wrapped to a lone "13"; every check passed, since broken-word reads words
      // split inside, and nothing read how many words the last line held). A box of words whose
      // text wraps keeps at least two words on its last line. Measured on each block that lays
      // out only inline words: each word's line box, grouped by line, with a mouse and on touch.
      // Prose of two sentences or more is a paragraph and exempt, so is code; a word split across
      // lines is broken-word's.
      id: "lone-word",
      run(scope, out) {
        const INLINE = /^(inline|inline-block|contents)$/;
        // Each block whose last line holds one word, keyed by element, with that word.
        const lone = () => {
          const found = new Map();
          for (const el of [scope, ...scope.querySelectorAll("*")]) {
            if ((el.closest(SCOPES) ?? document.body) !== scope || el.matches("input, textarea, select, svg, svg *, script, style")) continue;
            const s = getComputedStyle(el);
            if (INLINE.test(s.display) || /^(nowrap|pre)$/.test(s.whiteSpace) || s.textWrapMode === "nowrap") continue;
            if (![...el.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent))) continue;
            if (el.closest("pre, code, .kui-code, [aria-hidden=true], .kui-visually-hidden") || skipped.some((root) => root.contains(el)) || !visible(el)) continue;
            // Only a block of inline words: a child laid out as a block or a flex item is a line of its own.
            if ([...el.querySelectorAll("*")].some((c) => !INLINE.test(getComputedStyle(c).display) && !c.matches("br, svg *"))) continue;
            const lineHeight = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.4;
            const words = [];
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            for (let n = walker.nextNode(); n; n = walker.nextNode())
              for (const m of n.textContent.matchAll(/\S+/g)) {
                const range = document.createRange();
                range.setStart(n, m.index);
                range.setEnd(n, m.index + m[0].length);
                const rects = [...range.getClientRects()].filter((r) => r.width > 0);
                if (rects.length !== 1) continue;
                words.push({ text: m[0], top: rects[0].top });
              }
            if (words.length < 3) continue;
            // A phrase, not prose: a note, a label, a title. Two sentences or more (a message
            // preview, a host's words) read as a paragraph, where a short last line is ordinary.
            if (/[.!?]["'”’)\]]?\s+\S/u.test(words.map((w) => w.text).join(" "))) continue;
            const lines = [];
            for (const w of words) {
              const line = lines.find((l) => Math.abs(l.top - w.top) < lineHeight / 2);
              if (line) line.words.push(w.text);
              else lines.push({ top: w.top, words: [w.text] });
            }
            if (lines.length < 2) continue;
            const last = lines.reduce((a, b) => (b.top > a.top ? b : a));
            if (last.words.length !== 1 || !/[\p{L}\p{N}]/u.test(last.words[0])) continue;
            found.set(el, { word: last.words[0], width: el.getBoundingClientRect().width });
          }
          return found;
        };
        const fine = lone();
        // A Theme on `auto` ships the touch layout to an iPad, where controls grow and the words
        // beside them get less room (touch-fit, RULES.md 88). Measured there too, then put back.
        const themes = [...document.querySelectorAll('[data-pointer="auto"]')].filter(
          (t) => t.contains(scope) || scope.contains(t),
        );
        let coarse = new Map();
        if (themes.length) {
          themes.forEach((t) => (t.dataset.pointer = "coarse"));
          try {
            coarse = lone();
          } finally {
            themes.forEach((t) => (t.dataset.pointer = "auto"));
          }
        }
        for (const [el, { word, width }] of new Map([...coarse, ...fine])) {
          const where = fine.has(el) ? "" : " on a touch screen, where controls grow";
          out(el, `${describe(el)} wraps to a lone "${word.slice(0, 30)}" on its last line${where}, in a ${Math.round(width)}px box. Keep at least two words together at the end: a shorter phrase, a no-break space before the last word, or a layout that gives the line room.`);
        }
      },
    },
    {
      // RULES.md 70 (2026-12-06: Google Calendar's band had Today and no way to step a week; the
      // only arrows paged the mini month in the sidebar, on a phone a press away behind "Month").
      // A Today button says the view is paged by time, so Previous and Next sit in the same pane
      // as Today, on screen at every width. Arrows in another pane page that pane's own view.
      id: "time-step",
      run(scope, out) {
        const named = (el, re) => re.test(nameOf(el));
        for (const today of own(scope, "button, a[href]").filter((b) => named(b, /^today$/i))) {
          const pane = today.closest(".kui-shell-pane, [role=region]") ?? scope;
          const steps = [...pane.querySelectorAll("button, a[href]")].filter(
            (b) => visible(b) && (b.closest(".kui-shell-pane, [role=region]") ?? scope) === pane,
          );
          const prev = steps.some((b) => named(b, /^(previous|prev|earlier|back)\b/i) && !b.closest(".kui-shell-back"));
          const next = steps.some((b) => named(b, /^(next|later|forward)\b/i));
          if (!prev || !next)
            out(today, `${describe(today)} pages the view by time, but its pane has no ${!prev && !next ? "Previous and Next" : !prev ? "Previous" : "Next"} beside it. Put Previous and Next (a week, a day, a month) next to Today in the band, at every width.`);
        }
      },
    },
    {
      // RULES.md 73 (2026-12-06: Google Calendar's month title, day names and dates floated over
      // the hour grid with nothing under them, so hour lines and "02", "03", "04" ran through
      // "January" and the dates, and every check passed: text-contrast reads the solid ground
      // only, and nothing looked at what scrolls behind a band). A word in a floating band (a
      // pane's header or footer, or anything sticky or fixed) sits on a ground: glass or a fill
      // in the band, or the scroller's fade under it. Measured at rest: every line, word or
      // label from the scroller that shows through a band's words, through any clip and fade.
      id: "band-ground",
      run(scope, out) {
        const bands = own(scope, ".kui-pane-header, .kui-pane-footer, *").filter((el) => {
          const p = getComputedStyle(el).position;
          return el.matches(".kui-pane-header, .kui-pane-footer") ? p !== "static" && p !== "relative" : p === "sticky" || p === "fixed";
        });
        const lenOf = (s, L) => {
          s = (s ?? "").trim();
          if (!s) return null;
          const px = s.replace(/(-?[\d.]+)%/g, (_, v) => String((parseFloat(v) / 100) * L)).replace(/px/g, "").replace(/^calc/, "");
          return /^[\d.+\-*/ ()e]+$/.test(px) ? Function(`return (${px})`)() : null;
        };
        // How much of what an element paints its mask lets through at (x, y): each layer a
        // linear gradient read from its computed stops; layers meet as mask-composite says.
        const maskAt = (el, x, y) => {
          const s = getComputedStyle(el);
          const image = s.maskImage || s.webkitMaskImage;
          if (!image || image === "none") return 1;
          const split = (str) => {
            const parts = [];
            let depth = 0, from = 0;
            for (let i = 0; i < str.length; i++) {
              if (str[i] === "(") depth++;
              else if (str[i] === ")") depth--;
              else if (str[i] === "," && depth === 0) { parts.push(str.slice(from, i).trim()); from = i + 1; }
            }
            parts.push(str.slice(from).trim());
            return parts;
          };
          const r = el.getBoundingClientRect();
          const layers = split(image).map((layer) => {
            const m = layer.match(/^linear-gradient\((.*)\)$/s);
            if (!m) return 1;
            const args = split(m[1]);
            let dir = "to bottom";
            if (/^(to |-?[\d.]+(deg|turn|rad))/.test(args[0])) dir = args.shift();
            const across = /right|left|^(90|270)deg/.test(dir);
            const L = across ? r.width : r.height;
            let p = across ? x - r.left : y - r.top;
            if (/left|top|^270deg/.test(dir)) p = L - p;
            const stops = [];
            for (const arg of args) {
              const c = arg.match(/^((?:rgba?|hsla?|color|oklch|oklab|lab|lch)\([^)]*\)|transparent|black|white|#[0-9a-f]+)\s*(.*)$/i);
              if (!c) continue; // a colour hint: the ramp's curve, not its ends
              const a = c[1] === "white" || c[1] === "black" ? 1 : alpha(c[1]);
              stops.push({ a, at: lenOf(c[2].split(/\s+(?![^(]*\))/)[0], L) });
            }
            if (!stops.length) return 1;
            stops[0].at ??= 0;
            stops.at(-1).at ??= L;
            for (let i = 1; i < stops.length; i++) stops[i].at = Math.max(stops[i].at ?? stops[i - 1].at, stops[i - 1].at);
            if (p <= stops[0].at) return stops[0].a;
            for (let i = 1; i < stops.length; i++)
              if (p <= stops[i].at) {
                const span = stops[i].at - stops[i - 1].at;
                return span ? stops[i - 1].a + ((stops[i].a - stops[i - 1].a) * (p - stops[i - 1].at)) / span : stops[i].a;
              }
            return stops.at(-1).a;
          });
          return /add/.test(s.maskComposite || s.webkitMaskComposite || "")
            ? 1 - layers.reduce((n, a) => n * (1 - a), 1)
            : layers.reduce((n, a) => n * a, 1);
        };
        // A ground under a word: glass, or a fill solid enough to hide what passes beneath.
        const grounded = (el, band) => {
          for (let a = el; a; a = a.parentElement) {
            for (const pseudo of [null, "::before", "::after"]) {
              const s = getComputedStyle(a, pseudo);
              if (pseudo && s.content === "none") continue;
              if (s.backdropFilter !== "none" || alpha(s.backgroundColor) >= 0.85 || s.backgroundImage !== "none") return true;
            }
            if (a === band) break;
          }
          return false;
        };
        const meet = (a, b) => {
          const r = { left: Math.max(a.left, b.left), right: Math.min(a.right, b.right), top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom) };
          return r.right > r.left && r.bottom > r.top ? r : null;
        };
        const scrolls = (el) => /auto|scroll/.test(getComputedStyle(el).overflowY);
        for (const band of bands) {
          // The band's words without a ground of their own, line by line. A band inside it (a
          // pane's header in a fixed dialog) answers for its own.
          const inner = bands.filter((b) => b !== band && band.contains(b));
          const words = [];
          const walker = document.createTreeWalker(band, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const el = n.parentElement;
            if (!n.textContent.trim() || inner.some((b) => b.contains(el)) || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || grounded(el, band)) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            for (const rect of range.getClientRects()) if (rect.width > 1 && rect.height > 1) words.push({ el, rect });
          }
          if (!words.length) continue;
          // What scrolls behind it: a scroller it sticks in, or one in its pane it floats over.
          const position = getComputedStyle(band).position;
          const scrollers = [];
          if (position === "sticky") {
            let a = band.parentElement;
            while (a && a !== document.body && !scrolls(a)) a = a.parentElement;
            scrollers.push(a ?? document.body);
          } else if (position === "fixed") scrollers.push(document.body);
          else
            for (const el of band.parentElement.querySelectorAll("*"))
              if (!band.contains(el) && scrolls(el) && meet(el.getBoundingClientRect(), band.getBoundingClientRect()) && !scrollers.some((s) => s.contains(el)))
                scrollers.push(el);
          const told = new Set();
          const hits = [];
          for (const scroller of scrollers) {
            for (const el of scroller.querySelectorAll("*")) {
              if (band.contains(el) || el.contains(band) || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
              const r = el.getBoundingClientRect();
              if (!meet(r, band.getBoundingClientRect())) continue;
              // What the element paints: its lines (a border, or a fill a couple of pixels thin)
              // and its own words.
              const s = getComputedStyle(el);
              const marks = [];
              for (const [side, strip] of [
                ["Top", (w) => ({ ...r.toJSON(), bottom: r.top + w })],
                ["Bottom", (w) => ({ ...r.toJSON(), top: r.bottom - w })],
                ["Left", (w) => ({ ...r.toJSON(), right: r.left + w })],
                ["Right", (w) => ({ ...r.toJSON(), left: r.right - w })],
              ]) {
                const w = parseFloat(s[`border${side}Width`]);
                if (w > 0 && !/none|hidden/.test(s[`border${side}Style`]) && alpha(s[`border${side}Color`]) > 0.1) marks.push({ rect: strip(w), what: "a line" });
              }
              if (alpha(s.backgroundColor) > 0.1 && (r.height <= 2 || r.width <= 2)) marks.push({ rect: r, what: "a line" });
              for (const n of el.childNodes)
                if (n.nodeType === Node.TEXT_NODE && n.textContent.trim()) {
                  const range = document.createRange();
                  range.selectNodeContents(n);
                  for (const rect of range.getClientRects()) marks.push({ rect, what: `"${n.textContent.trim().slice(0, 20)}"`, text: true });
                }
              for (const mark of marks)
                for (const word of words) {
                  if (told.has(word.el)) continue;
                  let o = meet(mark.rect, word.rect);
                  if (!o || (mark.text && (o.right - o.left < 3 || o.bottom - o.top < 3))) continue;
                  // Through every clip between the mark and the scroller, and every fade.
                  let through = 1;
                  for (let a = el; o && a; a = a.parentElement) {
                    const as = getComputedStyle(a);
                    if (a !== el && (as.overflowX !== "visible" || as.overflowY !== "visible")) o = meet(o, a.getBoundingClientRect());
                    if (o) through *= maskAt(a, (o.left + o.right) / 2, (o.top + o.bottom) / 2);
                    if (a === scroller) break;
                  }
                  if (!o || through < 0.25) continue;
                  told.add(word.el);
                  hits.push(`${mark.what} through "${nameOf(word.el).slice(0, 20)}"`);
                }
            }
          }
          if (hits.length)
            out(band, `${describe(band)} floats over content with nothing under its words: ${hits.slice(0, 3).join(", ")}${hits.length > 3 ? ` and ${hits.length - 3} more` : ""}. Words in a band sit on the band's ground (the scroller's fade under the band, or glass): put the row where that ground reaches, or let it scroll with the content.`);
        }
      },
    },
    {
      // RULES.md 57 (his call 2026-12-06 01:35, Weather's sidebar: the selected fill reached the
      // outer line on the left and only the inner line on the right). A row's hover or selected
      // fill is even: the same distance from its pane's two sides.
      id: "even-fill",
      run(scope, out) {
        for (const row of own(scope, ".kui-shell-nav-item[aria-current], .kui-row[aria-current], [data-review-lit]")) {
          if (alpha(getComputedStyle(row).backgroundColor) === 0) continue;
          const pane = row.closest(".kui-shell-pane");
          if (!pane) continue;
          const r = row.getBoundingClientRect(), p = pane.getBoundingClientRect();
          const left = Math.round(r.left - p.left), right = Math.round(p.right - r.right);
          if (Math.abs(left - right) > 1)
            out(row, `${describe(row)}'s fill sits ${left}px from its pane's left side and ${right}px from its right. A fill is even: the same on both sides.`);
        }
      },
    },
    {
      // RULES.md 58 (his call 2026-12-06: Weather's selected place read in accent purple). The fill
      // alone says "selected"; the words keep the same ink as the rows beside them.
      id: "selection-ink",
      run(scope, out) {
        for (const row of own(scope, ".kui-shell-nav-item[aria-current], .kui-row[aria-current]")) {
          const sib = [...row.parentElement.children].find((s) => s !== row && s.matches(".kui-row, .kui-shell-nav-item") && !s.hasAttribute("aria-current") && visible(s));
          if (!sib) continue;
          const ink = (el) => { const t = [...el.querySelectorAll("*")].find((e) => !e.children.length && e.textContent.trim()) ?? el; return getComputedStyle(t).color; };
          if (ink(row) !== ink(sib))
            out(row, `${describe(row)}'s words change colour when selected. Selection is the fill alone; keep the words in the same ink as the other rows.`);
        }
      },
    },
    {
      // RULES.md 59 (his call 2026-12-06: a big gap between Weather's sidebar band and its search).
      // Under a sidebar's band the first content starts one token step below, and no further than
      // the pane's own side air.
      id: "band-gap",
      run(scope, out) {
        const steps = [...Array(12)].map((_, i) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--space-${i + 1}`)) || 0);
        const px = (v) => { const d = document.createElement("div"); d.style.inlineSize = v; document.body.append(d); const w = d.getBoundingClientRect().width; d.remove(); return w; };
        const tokens = [...Array(12)].map((_, i) => Math.round(px(`var(--space-${i + 1})`)));
        for (const pane of own(scope, ".kui-shell-sidebar")) {
          const bar = pane.querySelector(":scope > .kui-pane-header .kui-toolbar");
          const body = pane.querySelector(".kui-scroll-content");
          if (!bar || !body || !visible(bar)) continue;
          const first = [...body.querySelectorAll(".kui-control, .kui-field, .kui-type, img")].find(visible);
          if (!first) continue;
          const f = first.getBoundingClientRect(), p = pane.getBoundingClientRect();
          const gap = Math.round(f.top - bar.getBoundingClientRect().bottom), side = Math.round(f.left - p.left);
          if (gap > side + 1 || !tokens.some((t) => Math.abs(t - gap) <= 1))
            out(pane, `${describe(pane)}: ${gap}px from the band to the first content, against ${side}px of side air. Start the content one token step under the band, no more than the side air.`);
        }
      },
    },
    {
      // RULES.md 60 (his call 2026-12-06, Messages wire: "this weird dot against Dad"). A mark (an
      // unread dot, a badge, a count) sits in a row's leading or trailing slot, never mid-row.
      id: "mark-in-slot",
      run(scope, out) {
        for (const mark of own(scope, ".kui-row .kui-badge")) {
          if (mark.closest('[data-slot="leading"], [data-slot="trailing"], .kui-avatar')) continue;
          out(mark, `${describe(mark)} floats inside its row. Put it in the row's leading or trailing slot.`);
        }
      },
    },
    {
      // RULES.md 64 (his call 2026-12-06, Messages' sidebar: "WHY THE FUCK IS THIS NOT MATCHING
      // YET", "WHEN IT MATCHES ON FUCKING WEATHER"). In a sidebar every box shares the outer line:
      // each row's box (lit or not, whatever its leading slot holds) and each search field, text
      // area or segmented control starts and ends where the others do. Measured off the boxes,
      // not the fills, so a resting row counts too.
      id: "sidebar-line",
      run(scope, out) {
        for (const pane of own(scope, ".kui-shell-sidebar")) {
          const boxes = [...pane.querySelectorAll(".kui-shell-nav-item, .kui-row, .kui-field, .kui-textarea, .kui-segmented, .kui-card, .kui-composer, .kui-attachment, .kui-code-block:not([data-hosted]), .kui-notice")].filter(
            (b) => visible(b) && !b.closest(".kui-plate, .kui-field-group, .kui-floating-rows, .kui-tree, .kui-pane-header, .kui-pane-footer") && !b.parentElement.closest(".kui-control, .kui-card, .kui-composer"),
          );
          if (boxes.length < 2) continue;
          const p = pane.getBoundingClientRect();
          const mode = (xs) => xs.slice().sort((a, b) => xs.filter((x) => x === b).length - xs.filter((x) => x === a).length)[0];
          const lefts = boxes.map((b) => Math.round(b.getBoundingClientRect().left - p.left));
          const rights = boxes.map((b) => Math.round(p.right - b.getBoundingClientRect().right));
          const L = mode(lefts), R = mode(rights);
          // A box that shares its row with another control answers only for its outer side: the
          // first in the row for the start, the last for the end.
          const ctl = (el) => el && el.matches?.(".kui-control");
          boxes.forEach((b, i) => {
            const before = ctl(b.previousElementSibling), after = ctl(b.nextElementSibling);
            if ((!before && Math.abs(lefts[i] - L) > 1) || (!after && Math.abs(rights[i] - R) > 1))
              out(b, `${describe(b)} spans ${lefts[i]}px to ${rights[i]}px in from the sidebar's sides, the other boxes ${L}px to ${R}px. Every box in a sidebar shares the outer line.`);
          });
        }
      },
    },
    {
      // RULES.md 61 (same message: the selected row's picture and words started further right than
      // the rows below). Rows in one list share one start edge, selected row included.
      id: "row-edge",
      run(scope, out) {
        for (const list of own(scope, ".kui-shell-nav-group, .kui-row-group")) {
          const rows = [...list.children].filter((r) => r.matches(".kui-row, .kui-shell-nav-item") && visible(r));
          if (rows.length < 2) continue;
          const edges = rows.map((r) => Math.round(start(r)));
          const base = edges.filter((e, i) => edges.indexOf(e) === i).sort((a, b) => edges.filter((x) => x === b).length - edges.filter((x) => x === a).length)[0];
          rows.forEach((r, i) => {
            if (Math.abs(edges[i] - base) > 1) out(r, `${describe(r)} starts ${edges[i] - base}px off the other rows. Rows in one list share one start edge.`);
          });
        }
      },
    },
    {
      // RULES.md 62 (his call 2026-12-06: Weather's "10-day forecast" label vanished into a white
      // cloud). Words straight on a photo are measured against the pixels behind them: the
      // brightest tenth for light words, the darkest tenth for dark ones. WCAG 4.5:1, 3:1 for large.
      id: "photo-contrast",
      run(scope, out) {
        const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const rgb = (c) => { const d = document.createElement("canvas").getContext("2d"); d.fillStyle = c; d.fillRect(0, 0, 1, 1); return [...d.getImageData(0, 0, 1, 1).data]; };
        const grounds = own(scope, "img").filter((img) => img.complete && img.naturalWidth && img.getBoundingClientRect().width > 300);
        for (const img of grounds) {
          const ir = img.getBoundingClientRect();
          const scale = Math.max(ir.width / img.naturalWidth, ir.height / img.naturalHeight);
          const ox = (ir.width - img.naturalWidth * scale) / 2, oy = (ir.height - img.naturalHeight * scale) / 2;
          const canvas = document.createElement("canvas"); canvas.width = Math.ceil(ir.width / 4); canvas.height = Math.ceil(ir.height / 4);
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          ctx.drawImage(img, ox / 4, oy / 4, (img.naturalWidth * scale) / 4, (img.naturalHeight * scale) / 4);
          const host = img.closest(".kui-shell-pane") ?? img.parentElement;
          for (const el of own(scope, "*")) {
            if (!host.contains(el) || el.children.length || !el.textContent.trim() || el.closest("img")) continue;
            let bare = true;
            for (let a = el; a && a !== host; a = a.parentElement) { const st = getComputedStyle(a); if (alpha(st.backgroundColor) > 0 || st.backdropFilter !== "none") { bare = false; break; } }
            if (!bare) continue;
            const r = el.getBoundingClientRect();
            if (r.bottom < ir.top || r.top > ir.bottom || r.right < ir.left || r.left > ir.right) continue;
            const x = Math.max(0, Math.floor((r.left - ir.left) / 4)), y = Math.max(0, Math.floor((r.top - ir.top) / 4));
            const w = Math.max(1, Math.min(canvas.width - x, Math.ceil(r.width / 4))), h = Math.max(1, Math.min(canvas.height - y, Math.ceil(r.height / 4)));
            let data; try { data = ctx.getImageData(x, y, w, h).data; } catch { continue; }
            const ls = []; for (let i = 0; i < data.length; i += 4) ls.push(lum(data[i], data[i + 1], data[i + 2]));
            ls.sort((a, b) => a - b);
            const [tr, tg, tb] = rgb(getComputedStyle(el).color), tl = lum(tr, tg, tb);
            const bl = tl > 0.5 ? ls[Math.floor(ls.length * 0.9)] : ls[Math.floor(ls.length * 0.1)];
            const ratio = (Math.max(tl, bl) + 0.05) / (Math.min(tl, bl) + 0.05);
            const large = parseFloat(getComputedStyle(el).fontSize) >= 24;
            if (ratio < (large ? 3 : 4.5))
              out(el, `${describe(el)} sits straight on the photo at ${ratio.toFixed(1)}:1 against what's behind it (needs ${large ? 3 : 4.5}:1). Choose a photo or crop that keeps that spot dark enough, or put the words on a plate.`);
          }
        }
      },
    },
    {
      // RULES.md 80 (2026-12-06: Airbnb's iPhone photo count, "1 / 14", was dark words on a 13%
      // glass pill over dark grass, unreadable; every check passed: photo-contrast skips any word
      // with a plate, text-contrast skips glass). Glass is a plate that lets the photo through, so
      // its words are measured against what the glass shows: the photo under it, averaged (the
      // blur does that), run through the glass's own contrast() and brightness(), then its tint.
      id: "glass-contrast",
      run(scope, out) {
        const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
        const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgba = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data]; };
        const photos = own(scope, "img").filter((img) => img.complete && img.naturalWidth && img.getBoundingClientRect().width > 300);
        if (!photos.length) return;
        const told = new Set();
        for (const el of own(scope, "*")) {
          if (el.children.length || !el.textContent.trim() || el.closest("[aria-hidden=true]")) continue;
          let glass = null;
          for (let a = el; a; a = a.parentElement) {
            const st = getComputedStyle(a);
            if (st.backdropFilter !== "none") { glass = a; break; }
            if (alpha(st.backgroundColor) >= 0.9) break;
          }
          if (!glass || told.has(glass)) continue;
          const gr = glass.getBoundingClientRect();
          const photo = photos.find((img) => {
            const ir = img.getBoundingClientRect();
            return !glass.contains(img) && gr.left >= ir.left - 1 && gr.right <= ir.right + 1 && gr.top >= ir.top - 1 && gr.bottom <= ir.bottom + 1;
          });
          if (!photo) continue;
          // The photo as drawn (object-fit: cover), sampled under the glass.
          const ir = photo.getBoundingClientRect();
          const scale = Math.max(ir.width / photo.naturalWidth, ir.height / photo.naturalHeight);
          const ox = (ir.width - photo.naturalWidth * scale) / 2, oy = (ir.height - photo.naturalHeight * scale) / 2;
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(gr.width)); canvas.height = Math.max(1, Math.round(gr.height));
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          ctx.drawImage(photo, ir.left + ox - gr.left, ir.top + oy - gr.top, photo.naturalWidth * scale, photo.naturalHeight * scale);
          let data; try { data = ctx.getImageData(0, 0, canvas.width, canvas.height).data; } catch { continue; }
          let mean = [0, 0, 0], n = 0;
          for (let i = 0; i < data.length; i += 4) { mean[0] += data[i]; mean[1] += data[i + 1]; mean[2] += data[i + 2]; n++; }
          mean = mean.map((v) => v / n);
          // The glass's own filters, in order, then its tint.
          const filter = getComputedStyle(glass).backdropFilter;
          for (const [, fn, v] of filter.matchAll(/(contrast|brightness)\(([\d.]+)%?\)/g)) {
            const k = parseFloat(v) > 5 ? parseFloat(v) / 100 : parseFloat(v);
            mean = mean.map((c) => Math.min(255, Math.max(0, fn === "contrast" ? (c - 127.5) * k + 127.5 : c * k)));
          }
          const tint = rgba(getComputedStyle(glass).backgroundColor), ta = tint[3] / 255;
          const shown = mean.map((c, i) => tint[i] * ta + c * (1 - ta));
          const t = rgba(getComputedStyle(el).color);
          const lt = lum(t[0], t[1], t[2]), lg = lum(shown[0], shown[1], shown[2]);
          const ratio = (Math.max(lt, lg) + 0.05) / (Math.min(lt, lg) + 0.05);
          const st = getComputedStyle(el);
          const large = parseFloat(st.fontSize) >= 24 || (parseFloat(st.fontSize) >= 18.66 && parseInt(st.fontWeight) >= 700);
          if (ratio >= (large ? 3 : 4.5)) continue;
          told.add(glass);
          out(el, `${describe(el)} sits on glass over a photo at ${ratio.toFixed(1)}:1 against what the glass shows (needs ${large ? 3 : 4.5}:1). The glass follows the appearance, not the photo: ${lt < lg ? "dark" : "light"} words over a ${lg < 0.18 ? "dark" : "light"} spot. Use a solid plate, or words and glass that suit the photo under them.`);
        }
      },
    },
    {
      // RULES.md 86 (2026-12-06: Airbnb's "Show all photos", a glass pill over the 183px corner
      // tile, dark words with a black stair rail running behind "photos"; light words in dark
      // over a pale floor. glass-contrast missed it twice: it reads only photos over 300px, and
      // it averages the whole pill, which a busy photo passes while its dark parts eat the words).
      // Here every photo counts, tiles included, and the words are read pixel by pixel against
      // what the glass shows behind them (blurred by the glass's own blur, its contrast() and
      // brightness(), then its tint). The worst tenth of that ground is the measure.
      id: "glass-detail",
      run(scope, out) {
        const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
        const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgba = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data]; };
        // An avatar or an icon is not a photo under a control; a tile is.
        const photos = own(scope, "img").filter((img) => { const r = img.getBoundingClientRect(); return img.complete && img.naturalWidth && r.width >= 96 && r.height >= 96; });
        if (!photos.length) return;
        // The glass's blur: a CSS blur() in its backdrop-filter, or the Gaussian its SVG lens
        // runs on the backdrop before the bend.
        const blurOf = (filter) => {
          let px = 0;
          for (const [, v] of filter.matchAll(/blur\(([\d.]+)px\)/g)) px += parseFloat(v);
          for (const [, id] of filter.matchAll(/url\("?#([^")]+)"?\)/g))
            for (const g of document.getElementById(id)?.querySelectorAll('feGaussianBlur[in="SourceGraphic"]') ?? []) px += parseFloat(g.getAttribute("stdDeviation")) || 0;
          return px;
        };
        const told = new Set();
        for (const el of own(scope, "*")) {
          // Words are an element's own text nodes: a Button writes its label straight beside its
          // icon, so a leaf-element walk never sees "Show all photos".
          const words = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
          if (!words.length || el.closest("[aria-hidden=true]")) continue;
          let glass = null;
          for (let a = el; a; a = a.parentElement) {
            const st = getComputedStyle(a);
            if (st.backdropFilter !== "none") { glass = a; break; }
            if (alpha(st.backgroundColor) >= 0.9) break;
          }
          if (!glass || told.has(glass)) continue;
          const gr = glass.getBoundingClientRect();
          const photo = photos.find((img) => {
            const ir = img.getBoundingClientRect();
            return !glass.contains(img) && gr.left >= ir.left - 1 && gr.right <= ir.right + 1 && gr.top >= ir.top - 1 && gr.bottom <= ir.bottom + 1;
          });
          if (!photo) continue;
          // The words' own box, where they cross the photo.
          const range = document.createRange();
          range.setStartBefore(words[0]);
          range.setEndAfter(words.at(-1));
          const wr = range.getBoundingClientRect();
          const ir = photo.getBoundingClientRect();
          const x0 = Math.max(wr.left, ir.left), x1 = Math.min(wr.right, ir.right), y0 = Math.max(wr.top, ir.top), y1 = Math.min(wr.bottom, ir.bottom);
          if (x1 - x0 < 4 || y1 - y0 < 4) continue;
          // The photo as drawn (object-fit: cover), blurred as the glass blurs it, cut to the words.
          const st = getComputedStyle(glass);
          const blur = blurOf(st.backdropFilter);
          const pad = Math.ceil(blur * 3);
          const scale = Math.max(ir.width / photo.naturalWidth, ir.height / photo.naturalHeight);
          const ox = (ir.width - photo.naturalWidth * scale) / 2, oy = (ir.height - photo.naturalHeight * scale) / 2;
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(x1 - x0) + pad * 2); canvas.height = Math.max(1, Math.round(y1 - y0) + pad * 2);
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (blur) ctx.filter = `blur(${blur}px)`;
          ctx.drawImage(photo, ir.left + ox - x0 + pad, ir.top + oy - y0 + pad, photo.naturalWidth * scale, photo.naturalHeight * scale);
          let data; try { data = ctx.getImageData(pad, pad, Math.max(1, Math.round(x1 - x0)), Math.max(1, Math.round(y1 - y0))).data; } catch { continue; }
          const steps = [...st.backdropFilter.matchAll(/(contrast|brightness)\(([\d.]+)%?\)/g)].map(([, fn, v]) => [fn, parseFloat(v) > 5 ? parseFloat(v) / 100 : parseFloat(v)]);
          const tint = rgba(st.backgroundColor), ta = tint[3] / 255;
          const t = rgba(getComputedStyle(el).color), lt = lum(t[0], t[1], t[2]);
          const ratios = [];
          for (let i = 0; i < data.length; i += 4) {
            let px = [data[i], data[i + 1], data[i + 2]];
            for (const [fn, k] of steps) px = px.map((c) => Math.min(255, Math.max(0, fn === "contrast" ? (c - 127.5) * k + 127.5 : c * k)));
            const lg = lum(...px.map((c, j) => tint[j] * ta + c * (1 - ta)));
            ratios.push((Math.max(lt, lg) + 0.05) / (Math.min(lt, lg) + 0.05));
          }
          ratios.sort((a, b) => a - b);
          const worst = ratios[Math.floor(ratios.length * 0.1)];
          const es = getComputedStyle(el);
          const large = parseFloat(es.fontSize) >= 24 || (parseFloat(es.fontSize) >= 18.66 && parseInt(es.fontWeight) >= 700);
          if (worst >= (large ? 3 : 4.5)) continue;
          told.add(glass);
          out(el, `${describe(el)} sits on glass over a photo, and behind a tenth of its words the photo shows through at ${worst.toFixed(1)}:1 or less (needs ${large ? 3 : 4.5}:1). ${blur < 4 ? `The glass blurs ${blur}px, so the photo's detail runs straight behind the words.` : "The photo's detail runs behind the words."} Put the words on a solid plate, or move the control off the photo.`);
        }
      },
    },
    {
      // RULES.md 63 (2026-12-06: Weather went dark but its page stayed white, so the sidebar's words
      // were white on white and every check passed). Words are measured against the solid ground
      // they sit on, up to the page itself. Glass and photos are left to their own checks.
      id: "text-contrast",
      run(scope, out) {
        const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgb = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
        let n = 0;
        for (const el of own(scope, "*")) {
          if (el.children.length || !el.textContent.trim() || n > 400) continue;
          const pane = el.closest(".kui-shell-pane");
          if (pane && [...pane.querySelectorAll("img")].some((i) => i.getBoundingClientRect().width > 300 && !el.contains(i))) continue;
          n++;
          let ground = null;
          for (let a = el; a; a = a.parentElement) {
            const st = getComputedStyle(a);
            if (st.backdropFilter !== "none" || st.backgroundImage !== "none" || a.querySelector(":scope > img")) { ground = "skip"; break; }
            const al = alpha(st.backgroundColor);
            if (al >= 0.9) { ground = st.backgroundColor; break; }
            if (al > 0) { ground = "skip"; break; }
          }
          if (ground === "skip") continue;
          ground ??= "white";
          const t = rgb(getComputedStyle(el).color), g = rgb(ground);
          const lt = lum(t[0], t[1], t[2]), lg = lum(g[0], g[1], g[2]);
          const ratio = (Math.max(lt, lg) + 0.05) / (Math.min(lt, lg) + 0.05);
          if (ratio < 3)
            out(el, `${describe(el)} is ${ratio.toFixed(1)}:1 against the ground it sits on, so it can barely be seen. Check the ground follows the appearance (a dark app paints a dark page).`);
        }
      },
    },
    {
      // RULES.md 65. A page script can't press a button without changing the screen under
      // review, so the runner presses each candidate on a copy of the page (probe.mjs,
      // `probeCommit`) and stamps the ones that closed their panel and left the page as it was.
      id: "silent-commit",
      run(scope, out) {
        for (const b of own(scope, '[data-review-silent="1"]'))
          out(b, `${describe(b)} closes its panel and nothing on the page changes, so the person can't see what it did. Show the choice on the button that opened the panel, or show the results.`);
      },
    },
    {
      // RULES.md 66 (2026-12-06: Airbnb's guest note read "3 guests. Up to 16 guests, 5 infants
      // and 5 pets.", a live total glued to the limits). A note (a group's footnote, a field's or a
      // panel's description) that counts a thing in one sentence and names it again in another
      // says two facts about it in one place.
      id: "counted-twice",
      run(scope, out) {
        const stem = (w) => w.toLowerCase().replace(/(es|s)$/, "");
        const described = [...document.querySelectorAll("[aria-describedby]")]
          .flatMap((el) => el.getAttribute("aria-describedby").split(/\s+/))
          .map((id) => `[id="${CSS.escape(id)}"]`);
        const sel = [".kui-row-group-note", ".kui-dialog-description", ...described].join(", ");
        for (const note of own(scope, sel)) {
          const sentences = nameOf(note).split(/(?<=[.!?])\s+/).filter(Boolean);
          if (sentences.length < 2) continue;
          const words = sentences.map((s) => new Set((s.match(/[a-z]{3,}/gi) ?? []).map(stem)));
          sentences.some((s, i) =>
            [...s.matchAll(/\d[\d,.]*\s+([a-z]{3,})/gi)].some(([, noun]) => {
              const again = words.some((w, j) => j !== i && w.has(stem(noun)));
              if (again)
                out(note, `${describe(note)} counts "${noun}" and names it again in another sentence: two facts in one note. Put the count where the choice is shown, and let the control that stops show the limit.`);
              return again;
            }),
          );
        }
      },
    },
    {
      // RULES.md 67 (2026-12-06: Airbnb's When screen in its search popover was two closed date
      // dropdowns, each opening a calendar on top of the popover; the real app shows one calendar
      // inline). A date field that opens its own popup inside a popover or a sheet stacks a panel
      // on a panel and costs extra presses for every date.
      id: "calendar-in-panel",
      run(scope, out) {
        const fields = own(scope, '.kui-date-trigger, input[type="date"], input[type="datetime-local"]').filter((f) =>
          f.closest(PANELS),
        );
        const panels = new Map();
        for (const f of fields) {
          const panel = f.closest(PANELS);
          panels.set(panel, [...(panels.get(panel) ?? []), f]);
        }
        for (const [, found] of panels)
          out(
            found[0],
            `${found.length === 1 ? `${describe(found[0])} is a closed date field` : `${found.length} closed date fields`} inside a popover or a sheet: each opens a calendar on top of the panel, so every date takes extra presses. Show one calendar in the panel and pick the dates, or the range, on it.`,
          );
      },
    },
    {
      // RULES.md 68 (2026-12-06: Airbnb's phone sheet was a Dialog opened by a plain Button, so
      // Escape and Search left focus on the page body). Where focus lands is only seen by closing
      // the panel, so the runner closes each open panel on a copy of the page, once by Escape and
      // once by its main action (probe.mjs, `probeFocusReturn`), and stamps how focus was lost.
      id: "focus-return",
      run(scope, out) {
        if (!scope.matches('[role="dialog"], [role="alertdialog"]')) return;
        const lost = scope.dataset.reviewFocusLost;
        if (lost)
          out(scope, `Closing ${describe(scope)} by ${lost} leaves focus on the page body, so a keyboard or screen-reader user is thrown back to the top of the page. Open the panel from its trigger (DialogTrigger, PopoverTrigger, or a trigger rendering your Button) so closing returns focus there.`);
      },
    },
    {
      // RULES.md 74 (2026-12-06: Google Calendar's mini month stacked a 14px accent disc under
      // every busy date, so those numbers rode 7px above their plain neighbours and the dot wore
      // the today badge's colour). In a row of cells the words share one line; a mark stacked
      // above or below them must not move them. And a wordless mark in a grid never wears the
      // fill of a badge with words in it: one colour, two meanings.
      id: "mark-rhythm",
      run(scope, out) {
        const firstLine = (el) => {
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (!n.textContent.trim() || !n.parentElement.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            const r = range.getClientRects()[0];
            if (r && r.height > 0) return r;
          }
          return null;
        };
        // A wordless mark: a dot or an empty badge, small, filled.
        const marksIn = (el) =>
          [...el.querySelectorAll("*")].filter((m) => {
            if (!visible(m) || m.textContent.trim() || m.closest("svg") || m.matches("svg, img, input")) return false;
            const r = m.getBoundingClientRect();
            return r.width <= 16 && r.height <= 16 && (m.matches(".kui-badge") || alpha(getComputedStyle(m).backgroundColor) > 0.1);
          });
        const grids = new Map();
        for (const row of own(scope, '[role="row"], tr')) {
          const cells = [...row.querySelectorAll(':scope > :is([role="gridcell"], [role="cell"], td)')].filter(visible);
          if (cells.length < 3) continue;
          const grid = row.closest('[role="grid"], [role="treegrid"], table') ?? row.parentElement;
          grids.set(grid, [...(grids.get(grid) ?? []), ...cells]);
          const seen = cells.map((c) => {
            const line = firstLine(c);
            const stacked = line ? marksIn(c).filter((m) => { const r = m.getBoundingClientRect(); return r.bottom <= line.top + 1 || r.top >= line.bottom - 1; }) : [];
            return { c, line, stacked };
          }).filter((s) => s.line);
          const plain = seen.filter((s) => !s.stacked.length).map((s) => Math.round((s.line.top + s.line.bottom) / 2));
          if (!plain.length) continue;
          // Off the line of every plain cell, so a today badge's own centre doesn't count as a move.
          const off = (s) => Math.min(...plain.map((y) => Math.abs((s.line.top + s.line.bottom) / 2 - y)));
          const moved = seen.filter((s) => s.stacked.length && off(s) > 1.5);
          if (moved.length) {
            const by = Math.round(Math.max(...moved.map(off)));
            out(moved[0].c, `${moved.length} cell${moved.length > 1 ? "s" : ""} in this row stack a mark over or under the words, which ride ${by}px off their neighbours' line (${describe(moved[0].c)}). Rows lose their rhythm. Keep the mark in a slot every cell reserves, or draw it beside the words, small.`);
          }
        }
        for (const [grid, cells] of grids) {
          const worded = new Set(cells.flatMap((c) => [...c.querySelectorAll(".kui-badge")].filter((b) => visible(b) && b.textContent.trim()).map((b) => getComputedStyle(b).backgroundColor)));
          const clash = cells.flatMap(marksIn).find((m) => worded.has(getComputedStyle(m).backgroundColor));
          if (clash)
            out(clash, `A wordless mark in ${describe(grid)} wears the same fill as a badge with words in it (the today date), so one colour means two things and the marks compete. Draw the mark quieter, or in the colour of what it stands for.`);
        }
      },
    },
    {
      // RULES.md 75 (2026-12-06: Google Calendar's today "20" was a Badge at 9.6px among 14px
      // dates, in the week header and the mini month, so it sat smaller and higher than 21-26).
      // In a run of three or more side-by-side items, the words at the same place in each item
      // (the date under each weekday) are one series. The one wearing a fill its neighbours don't
      // (the today badge) keeps their type size and their baseline: the fill marks it, the words
      // stay in line.
      id: "marked-baseline",
      run(scope, out) {
        const ctx = document.createElement("canvas").getContext("2d");
        const leaves = (item) =>
          [...item.querySelectorAll("*")].filter(
            (el) => ![...el.children].some((c) => c.textContent.trim()) && el.textContent.trim() && visible(el) && !el.closest("svg"),
          );
        // Where the words' baseline falls: the top of the text's own box plus the font's ascent.
        const baseline = (el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const r = range.getClientRects()[0];
          if (!r) return null;
          const st = getComputedStyle(el);
          ctx.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
          return r.top + ctx.measureText(el.textContent.trim()).fontBoundingBoxAscent;
        };
        // The first fill between the words and their item: "" for words on the item's own ground.
        const fillOf = (el, item) => {
          for (let a = el; a && a !== item; a = a.parentElement) {
            const bg = getComputedStyle(a).backgroundColor;
            if (a.matches(".kui-badge") || alpha(bg) > 0.1) return bg;
          }
          return "";
        };
        const shape = (t) => (/^\d{1,4}$/.test(t) ? "number" : /^[\p{L}]{1,4}\.?$/u.test(t) ? "short" : "");
        const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
        for (const parent of own(scope, "*")) {
          const items = [...parent.children].filter(visible);
          if (items.length < 3) continue;
          const boxes = items.map((c) => c.getBoundingClientRect());
          // Side by side: one top, no two overlapping across.
          if (Math.max(...boxes.map((b) => b.top)) - Math.min(...boxes.map((b) => b.top)) > 2) continue;
          const across = [...boxes].sort((a, b) => a.left - b.left);
          if (across.some((b, i) => i && b.left < across[i - 1].right - 1)) continue;
          const lists = items.map(leaves);
          const depth = Math.max(...lists.map((l) => l.length));
          for (let i = 0; i < depth && i < 4; i++) {
            const series = lists
              .map((l, k) => l[i] && { el: l[i], item: items[k], t: l[i].textContent.trim() })
              .filter((s) => s && shape(s.t));
            if (series.length < 3) continue;
            const kind = shape(series[0].t);
            if (!series.every((s) => shape(s.t) === kind)) continue;
            for (const s of series) s.fill = fillOf(s.el, s.item);
            const plain = series.filter((s) => s.fill === "");
            const marked = series.filter((s) => s.fill !== "");
            if (plain.length < 2 || !marked.length) continue;
            const size = median(plain.map((s) => parseFloat(getComputedStyle(s.el).fontSize)));
            const line = median(plain.map((s) => baseline(s.el)).filter((b) => b != null));
            for (const s of marked) {
              const own = parseFloat(getComputedStyle(s.el).fontSize);
              const b = baseline(s.el);
              const smaller = own < size * 0.9;
              const off = b == null ? 0 : Math.abs(b - line);
              if (smaller || off > 1.5)
                out(s.el, `${describe(s.el)} wears a fill its neighbours don't and ${smaller ? `is set at ${own}px among ${size}px` : ""}${smaller && off > 1.5 ? " and " : ""}${off > 1.5 ? `sits ${Math.round(off)}px off their baseline` : ""}, so the marked one reads as a different, lesser thing. Give it the same type size as the others and let its fill be the mark; it sits on their line.`);
            }
          }
        }
      },
    },
    {
      // RULES.md 76 (2026-12-06: Google Calendar's Calendars list put a blue, green or purple
      // dot beside a black checkbox at each row's end, so the colour and the check read as two
      // things and the check said nothing about which calendar). In a row that turns something
      // on or off, a colour swatch and the check are one mark: the check wears the swatch's
      // colour, or the swatch is the check.
      id: "colour-check",
      run(scope, out) {
        const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        // Any computed colour (rgb, oklch, color()) to OKLab chroma and hue, through a pixel.
        const lab = (color) => {
          if (!color || color === "none" || alpha(color) < 0.1) return null;
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = "#000";
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
          const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
          const [R, G, B] = [lin(r), lin(g), lin(b)];
          const l = Math.cbrt(0.4122214708 * R + 0.5363015887 * G + 0.0514459929 * B);
          const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
          const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
          const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
          const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
          return { c: Math.hypot(A, Bb), h: (Math.atan2(Bb, A) * 180) / Math.PI };
        };
        const tinted = (v) => v && v.c > 0.04;
        const CONTROL = 'input[type="checkbox"], [role="checkbox"], [role="switch"], .kui-checkbox, .kui-switch';
        const TOGGLE = '[aria-pressed], [aria-checked], [role="menuitemcheckbox"], [role="checkbox"], [role="switch"]';
        // A swatch: a small wordless box filled with a colour, not part of a control's own drawing.
        const swatchesIn = (row) =>
          [...row.querySelectorAll("*")].filter((m) => {
            if (!visible(m) || m.textContent.trim() || m.closest("svg") || m.matches("svg, img, input") || m.closest(CONTROL)) return false;
            const r = m.getBoundingClientRect();
            return r.width >= 4 && r.height >= 4 && r.width <= 20 && r.height <= 20 && tinted(lab(getComputedStyle(m).backgroundColor));
          });
        // The most coloured ink a check shows: its fill, its border, its glyph's stroke and fill.
        const inkOf = (el) => {
          let best = null;
          for (const e of [el, ...el.querySelectorAll("*")]) {
            if (!visible(e) && !e.closest("svg")) continue;
            const st = getComputedStyle(e);
            const inks = [st.backgroundColor, parseFloat(st.borderTopWidth) > 0 ? st.borderTopColor : null];
            if (e.closest("svg")) inks.push(st.color, st.fill, st.stroke);
            for (const v of inks.map(lab)) if (v && (!best || v.c > best.c)) best = v;
          }
          return best ?? { c: 0, h: 0 };
        };
        const seen = new Set();
        for (const row of own(scope, `${TOGGLE}, label, li, [role="row"], [role="option"], .kui-row`)) {
          const controls = [...row.querySelectorAll(CONTROL), ...(row.matches(CONTROL) ? [row] : [])].filter(visible);
          if (!controls.length && !row.matches(TOGGLE)) continue;
          for (const sw of swatchesIn(row)) {
            if (seen.has(sw)) continue;
            const s = sw.getBoundingClientRect();
            const beside = (el) => {
              const r = el.getBoundingClientRect();
              const gap = Math.max(r.left - s.right, s.left - r.right, 0);
              return gap <= 24 && r.top < s.bottom && r.bottom > s.top;
            };
            // The check: the row's checkbox or switch, or else the glyph drawn beside the swatch.
            const checks = controls.length
              ? controls.filter((c) => c !== row && !c.contains(sw))
              : [...row.querySelectorAll("svg")].filter((g) => visible(g) && !g.contains(sw) && !sw.contains(g) && beside(g));
            if (!checks.length) continue;
            seen.add(sw);
            const want = lab(getComputedStyle(sw).backgroundColor);
            const wrong = checks.filter((c) => {
              const ink = inkOf(c);
              const dh = Math.abs(((ink.h - want.h + 540) % 360) - 180);
              return !tinted(ink) || dh > 45;
            });
            if (wrong.length === checks.length)
              out(row, `${describe(row)} pairs a colour swatch with a check that doesn't wear its colour (${describe(wrong[0])}), so the colour and the check read as two separate marks and the check says nothing about which one. Make them one mark: the swatch is the check, filled in its colour with a tick when on and an outline in its colour when off.`);
          }
        }
      },
    },
    {
      // RULES.md 77 (2026-12-06: Google Calendar's now-line, a 2px black rule lifted above the
      // events, ran through "Finalize presentation" at 10:40 and struck it out, and every check
      // passed: band-ground looks only at bands, text-contrast only at solid grounds). A drawn
      // line (a now-line, a drop line, a guide, a seam) that crosses the body of a word is
      // painted under that word, or stops at the edge of the block the word sits on. Measured
      // at rest: each wordless box 4px or thinner that paints a stroke through the middle of a
      // line of words, and what the browser paints on top at that spot.
      id: "line-over-words",
      run(scope, out) {
        const strokes = [];
        for (const el of own(scope, "*")) {
          if (el.children.length || el.textContent.trim() || el.closest("svg") || el.matches("input, textarea, select, img, video, canvas, iframe")) continue;
          const r = el.getBoundingClientRect();
          const across = r.width >= r.height;
          if (Math.min(r.width, r.height) > 4 || Math.max(r.width, r.height) < 12) continue;
          const st = getComputedStyle(el);
          const side = (s) => parseFloat(st[`border${s}Width`]) > 0 && st[`border${s}Style`] !== "none" && alpha(st[`border${s}Color`]) > 0.3;
          let band = null; // where the stroke runs, across the line's short side
          if (alpha(st.backgroundColor) > 0.3) band = across ? [r.top, r.bottom] : [r.left, r.right];
          else if (across && side("Top")) band = [r.top, r.top + parseFloat(st.borderTopWidth)];
          else if (across && side("Bottom")) band = [r.bottom - parseFloat(st.borderBottomWidth), r.bottom];
          else if (!across && side("Left")) band = [r.left, r.left + parseFloat(st.borderLeftWidth)];
          else if (!across && side("Right")) band = [r.right - parseFloat(st.borderRightWidth), r.right];
          if (band) strokes.push({ el, r, across, mid: (band[0] + band[1]) / 2 });
        }
        if (!strokes.length) return;
        // A line drawn with pointer-events off is still drawn: let every box answer the hit test
        // while the stack is read, then put the page back.
        const lift = document.createElement("style");
        lift.textContent = "* { pointer-events: auto !important; }";
        document.head.append(lift);
        try {
          const flagged = new Set();
          const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const el = n.parentElement;
            if (!el || !/\p{L}{2,}/u.test(n.textContent) || (el.closest(SCOPES) ?? document.body) !== scope) continue;
            if (skipped.some((root) => root.contains(el)) || !visible(el)) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            for (const t of [...range.getClientRects()].filter((t) => t.width > 0 && t.height > 0)) {
              for (const s of strokes) {
                if (flagged.has(s.el)) continue;
                let x, y;
                if (s.across) {
                  // Through the body of the letters, not along the top or bottom of their line.
                  if (s.mid < t.top + t.height * 0.25 || s.mid > t.bottom - t.height * 0.2) continue;
                  const from = Math.max(s.r.left, t.left), to = Math.min(s.r.right, t.right);
                  if (to - from < 4) continue;
                  [x, y] = [(from + to) / 2, s.mid];
                } else {
                  if (s.mid < t.left + 2 || s.mid > t.right - 2) continue;
                  if (s.r.top > t.top + t.height * 0.3 || s.r.bottom < t.bottom - t.height * 0.3) continue;
                  [x, y] = [s.mid, (t.top + t.bottom) / 2];
                }
                const stack = document.elementsFromPoint(x, y);
                const line = stack.indexOf(s.el), words = stack.indexOf(el);
                if (line < 0 || words < 0 || line > words) continue;
                flagged.add(s.el);
                out(s.el, `${describe(s.el)}, a ${Math.round(Math.min(s.r.width, s.r.height))}px line, is drawn on top of "${n.textContent.trim().slice(0, 30)}" (${describe(el)}) and strikes the words through, so they read as done or deleted. Draw the line under the words (below the block's fill), or stop it at the block's edge.`);
              }
            }
          }
        } finally {
          lift.remove();
        }
      },
    },
    {
      // RULES.md 82 (2026-12-06: Airbnb's listing. The name was a 64px display title, two lines
      // at 1280, four at 820, three 44px lines on a phone, over a 24px total, the screen's main
      // figure; it outweighed the total and pushed the facts below the fold. title-size reads
      // only dense narrow panes, so a page's title was never weighed against anything). On a
      // screen that spends money, the amount is the figure. A title more than two of its sizes
      // over the largest amount, that also wraps, outweighs it: the name is a label, not the hero.
      id: "title-outweighs-figure",
      run(scope, out) {
        if (!own(scope, "button, a[href], [role=button]").some((b) => COMMIT.test(nameOf(b)))) return;
        // The figure's size: the largest amount on screen, read even when it is squeezed out of
        // sight (squeezed-words and total-shown say that part).
        let figure = 0;
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          if (!el || !MONEY.test(n.textContent) || el.closest("script, style, [aria-hidden=true], .kui-visually-hidden")) continue;
          if ((el.closest(SCOPES) ?? document.body) !== scope || skipped.some((root) => root.contains(el))) continue;
          if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
          figure = Math.max(figure, parseFloat(getComputedStyle(el).fontSize));
        }
        if (!figure) return;
        for (const t of own(scope, "h1, .kui-page-title")) {
          if (t.closest(".kui-toolbar-title") || MONEY.test(t.textContent)) continue;
          const s = getComputedStyle(t);
          const size = parseFloat(s.fontSize);
          const line = parseFloat(s.lineHeight) || size * 1.2;
          const lines = Math.round(t.getBoundingClientRect().height / line);
          if (size > figure * 2 && lines >= 2)
            out(t, `${describe(t)} is a ${Math.round(size)}px title on ${lines} lines over a ${Math.round(figure)}px amount, the figure of a screen that spends money. It outweighs the total and pushes the facts down. Size the title as a name (a section or card title step) so the amount leads.`);
        }
      },
    },
    {
      // RULES.md 83 (2026-12-06: Airbnb's reserve card drew "€1,389 total" as an accent Link,
      // magenta and underlined; tone-budget counts tones, not what one is spent on, and nothing
      // read the ink of an amount). An amount is a figure, in the page's ink. Coloured ink on it
      // reads as a link and spends a tone on decoration. A tone that means something (a refund in
      // success, an overdue sum in destructive) may colour it; a button or a badge colours its
      // words with its fill and is not read here.
      id: "amount-ink",
      run(scope, out) {
        const MEANING = new Set(["destructive", "success", "warning", "info"]);
        const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const chroma = (color) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = "#000";
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
          const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
          const [R, G, B] = [lin(r), lin(g), lin(b)];
          const l = Math.cbrt(0.4122214708 * R + 0.5363015887 * G + 0.0514459929 * B);
          const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
          const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
          return Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s);
        };
        const seen = new Set();
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          if (!el || seen.has(el) || !MONEY.test(n.textContent) || el.closest("script, style, [aria-hidden=true], .kui-visually-hidden")) continue;
          if ((el.closest(SCOPES) ?? document.body) !== scope || skipped.some((root) => root.contains(el))) continue;
          if (!visible(el) || el.closest(".kui-control, .kui-badge")) continue;
          if (MEANING.has(el.closest("[data-tone]")?.dataset.tone)) continue;
          const s = getComputedStyle(el);
          if (alpha(s.color) < 0.1 || chroma(s.color) <= 0.04) continue;
          seen.add(el);
          const link = el.closest(".kui-link") || /underline/.test(s.textDecorationLine);
          out(el, `"${n.textContent.trim().slice(0, 40)}" is an amount in coloured ink${link ? ", underlined like a link" : ""}. An amount is a figure: write it in the page's ink and let size and weight lead. To open its breakdown, keep the ink and mark the press another way (an underline in ink, a chevron, a quiet button).`);
        }
      },
    },
    {
      // RULES.md 84 (2026-12-06: Airbnb's listing page was judged beside the App Store's home and
      // search shots, which its own Step 1 record called "not this screen"; every measured check
      // passed and the side by side judged nothing). The runner reads the example's saved shots
      // and Step 1 record (refs.mjs) and hands them here as `window.__kuiReferenceShots`; a page
      // that isn't a scratch example gets none. Reported on every scope, said once by the dedupe.
      id: "reference-shots",
      run(scope, out) {
        const refs = window.__kuiReferenceShots;
        if (!refs) return;
        const better = refs.better.length ? ` The record says ${refs.better.join(", ")} show it.` : "";
        for (const s of refs.shots) {
          if (s.shows !== false) continue;
          out(
            scope,
            s.file
              ? `The side by side shows ${s.file} as the real ${s.device}, but the Step 1 record says it is not this screen ("${s.says.slice(0, 70)}"). The judge compares the build with another screen.${better} Put a shot of this screen beside it, or record the ladder.`
              : `The side by side has no real ${s.device} shot: refs/${refs.id} holds no ${s.prefix} file.${better} Put a shot of this screen beside it, or record the ladder.`,
          );
        }
      },
    },
    {
      // RULES.md 85 (2026-12-06: Airbnb's listing at 1280 and 820. The reserve panel was pinned
      // with a sticky top 24px past where its column began, so at rest it sat at 136px beside
      // photos at 112px, its top on no line of the page beside it; no law read a pinned column).
      // A column pinned beside content that scrolls (a sticky box in a grid or row track) starts
      // on a top line of its neighbour: the first box's top, or any box or line's top. Then the
      // pin is tried: the scroller is scrolled and the column must still be in view.
      id: "pinned-column",
      run(scope, out) {
        const painted = (el) => {
          if (el.matches("img, svg, video, canvas, picture, hr")) return true;
          const s = getComputedStyle(el);
          return (
            alpha(s.backgroundColor) > 0.05 ||
            s.backgroundImage !== "none" ||
            (parseFloat(s.borderTopWidth) > 0 && alpha(s.borderTopColor) > 0.05) ||
            s.boxShadow !== "none"
          );
        };
        // Every top edge a reader sees in a box: painted boxes and lines of words.
        const edges = (root) => {
          const tops = [];
          for (const el of [root, ...root.querySelectorAll("*")]) {
            if (!visible(el) || el.closest("[aria-hidden=true], .kui-visually-hidden")) continue;
            if (painted(el)) tops.push(el.getBoundingClientRect().top);
          }
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (!n.textContent.trim() || !n.parentElement || !visible(n.parentElement)) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            for (const r of range.getClientRects()) if (r.height) tops.push(r.top);
          }
          return tops;
        };
        const scrollerOf = (el) => {
          for (let p = el.parentElement; p; p = p.parentElement)
            if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
          return document.scrollingElement;
        };
        const sticky = [...scope.querySelectorAll("*")].filter(
          (el) => getComputedStyle(el).position === "sticky" && visible(el) &&
            (el.closest(SCOPES) ?? document.body) === scope && !skipped.some((root) => root.contains(el)),
        );
        for (const pin of sticky) {
          const scroller = scrollerOf(pin);
          // The pinned track: the sticky box or one of its two nearest ancestors, laid out in a
          // grid or a row beside a sibling that scrolls in the same scroller.
          let track = null, beside = null;
          for (let t = pin, i = 0; t && i < 3 && !beside; t = t.parentElement, i++) {
            const parent = t.parentElement;
            if (!parent) break;
            const d = getComputedStyle(parent);
            if (!(d.display.includes("grid") || (d.display.includes("flex") && !d.flexDirection.startsWith("column")))) continue;
            const r = t.getBoundingClientRect();
            const sibs = [...parent.children].filter((c) => {
              if (c === t || !visible(c) || !scroller.contains(c)) return false;
              const q = c.getBoundingClientRect();
              return (q.right <= r.left + 1 || q.left >= r.right - 1) && q.top < r.bottom && q.bottom > r.top;
            });
            if (sibs.length) [track, beside] = [t, sibs.sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0]];
          }
          if (!beside || beside.contains(pin)) continue;
          const was = scroller.scrollTop;
          try {
            scroller.scrollTop = 0;
            const own = edges(pin);
            if (!own.length) continue;
            const top = Math.min(...own);
            const theirs = edges(beside);
            if (!theirs.length) continue;
            const first = Math.min(...theirs);
            if (!theirs.some((y) => Math.abs(y - top) <= 2))
              out(pin, `${describe(pin)} is pinned beside ${describe(beside)} but starts at ${Math.round(top)}px, ${Math.round(top - first)}px ${top > first ? "below" : "above"} the first box beside it (${Math.round(first)}px), on no line of the content it sits beside. Start the pinned column on the neighbour's top line, and set its sticky top to that same line so it stays there as the page scrolls.`);
            // The pin itself: scrolled past its rest, the column must still be in view.
            const port = scroller === document.scrollingElement ? { top: 0 } : scroller.getBoundingClientRect();
            const rest = pin.getBoundingClientRect();
            const room = scroller.scrollHeight - scroller.clientHeight;
            const by = Math.min(room, rest.top - port.top + rest.height / 2);
            if (room < 48 || by < 48) continue;
            scroller.scrollTop = by;
            const moved = pin.getBoundingClientRect();
            if (moved.top < port.top - 2)
              out(pin, `${describe(pin)} is meant to stay in view beside ${describe(beside)}, but scrolled ${Math.round(by)}px it leaves the top by ${Math.round(port.top - moved.top)}px: the pin does nothing (its track ends with it). Let its track run the full height of the row so the column stays in view as the page scrolls.`);
          } finally {
            scroller.scrollTop = was;
          }
        }
      },
    },
    {
      // RULES.md 88 (2026-12-06: Airbnb's reserve panel on an iPad, 1180 wide. "Dec 18, 2026"
      // and "Dec 21, 2026" sat side by side in two date fields that fit with a mouse; on touch
      // the fields grow and both read "Dec 18, ..." / "Dec 21, ...", and every check passed:
      // the runner's browser has a mouse, so clipped-text only ever saw the fine layout).
      // A Theme left on `auto` follows the device's pointer, so the same screen ships to touch.
      // This measures each field's words in the coarse world too: the Theme is flipped to
      // `coarse` (how the library itself judges the touch layout on a desktop), measured, and
      // put back before anything else runs. A Theme pinned `fine` is a mouse-only app; left alone.
      id: "touch-fit",
      run(scope, out) {
        const fields = own(scope, ".kui-field");
        if (!fields.length) return;
        // The words in each field that a box cuts off now, keyed by element.
        const cut = () => {
          const found = new Map();
          for (const field of fields)
            for (const el of [field, ...field.querySelectorAll("*")]) {
              if (el.matches("input, textarea, svg, svg *, [data-lines]")) continue;
              if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
              const s = getComputedStyle(el);
              if (/(auto|scroll)/.test(s.overflowX)) continue;
              if (!/(hidden|clip)/.test(s.overflowX) && s.textOverflow !== "ellipsis") continue;
              if (el.scrollWidth > el.clientWidth + 1) found.set(el, { field, need: el.scrollWidth, has: el.clientWidth });
            }
          return found;
        };
        const fine = cut();
        const themes = [...document.querySelectorAll('[data-pointer="auto"]')].filter(
          (t) => t.contains(scope) || scope.contains(t),
        );
        if (!themes.length) return;
        themes.forEach((t) => (t.dataset.pointer = "coarse"));
        let coarse;
        try {
          coarse = cut();
        } finally {
          themes.forEach((t) => (t.dataset.pointer = "auto"));
        }
        // A cut the mouse layout shows already is clipped-text's; this reports the touch-only one.
        for (const [el, { field, need, has }] of coarse) {
          if (fine.has(el)) continue;
          const text = el.textContent.trim().replace(/\s+/g, " ");
          out(field, `"${text.slice(0, 40)}" fits ${describe(field)} with a mouse but is cut on a touch screen, where fields grow: it needs ${need}px and gets ${has}px. The Theme follows the device's pointer, so an iPad shows the cut. Pick a layout that fits on touch too: stack the fields, or write a shorter value (Dec 18, not Dec 18, 2026).`);
        }
      },
    },
    {
      // RULES.md 91 (2026-12-06: Airbnb's iPhone bar. The total sat on a 13% glass pill with no
      // blur, over "What this place offers" and "Wifi", and both read at once; text-contrast
      // measures words against a solid ground, so words on words passed).
      // A bar floats over content. Where its words cross the page's words, its ground there must
      // hide them: solid enough, or blurred enough, that only the bar's words read.
      id: "bar-show-through",
      run(scope, out) {
        const bars = barsIn(scope);
        if (!bars.length) return;
        const behind = wordLines(scope, (el) => !bars.some((b) => b.contains(el)) && (el.closest(SCOPES) ?? document.body) === scope)
          .filter((w) => w.r.bottom > 0 && w.r.top < window.innerHeight);
        for (const bar of bars) {
          const mine = wordLines(bar);
          if (!mine.length) continue;
          for (const w of mine) {
            const hit = behind.find(({ r }) => {
              const x = Math.min(r.right, w.r.right) - Math.max(r.left, w.r.left);
              const y = Math.min(r.bottom, w.r.bottom) - Math.max(r.top, w.r.top);
              return x > 4 && y > Math.min(r.height, w.r.height) * 0.3;
            });
            if (!hit) continue;
            // The bar's ground under these words: every fill from the words up to the bar.
            let clear = 1, blur = 0;
            for (let a = w.el; a; a = a.parentElement) {
              const s = getComputedStyle(a);
              clear *= 1 - alpha(s.backgroundColor);
              if (s.backdropFilter !== "none") blur += blurOfFilter(s.backdropFilter);
              if (a === bar) break;
            }
            const solid = 1 - clear;
            if (solid >= 0.85 || blur >= 8) continue;
            out(bar, `"${w.node.textContent.trim().slice(0, 30)}" in ${describe(bar)} sits over "${hit.node.textContent.trim().slice(0, 30)}" on the page, which shows through: the bar's ground there is ${Math.round(solid * 100)}% solid with ${blur}px of blur. Words on a bar read alone. Give the bar a ground that hides what passes under it (solid, or glass that blurs), or keep the page's words clear of it at rest.`);
            break;
          }
        }
      },
    },
    {
      // RULES.md 92 (2026-12-06: Airbnb's iPhone bar was two floating pills, the total on one and
      // Reserve on the other, with the page showing between them).
      // A bar that carries a figure or a summary and its action paints one ground under both.
      id: "pinned-bar",
      run(scope, out) {
        for (const bar of barsIn(scope)) {
          const action = barAction(bar);
          if (!action) continue;
          // The summary: words that aren't the action's, holding an amount or running two lines.
          const words = wordLines(bar, (el) => !action.contains(el));
          if (!words.length) continue;
          const groups = new Map();
          for (const w of words) {
            const g = groundOf(w.el, bar);
            groups.set(g, [...(groups.get(g) ?? []), w]);
          }
          const actionGround = groundOf(action, bar);
          for (const [g, ws] of groups) {
            const summary = ws.some((w) => MONEY.test(w.node.textContent)) || lineCount(ws.map((w) => w.r)) >= 2;
            if (!summary || !g || !actionGround || g === actionGround || g.contains(actionGround) || actionGround.contains(g)) continue;
            const a = g.getBoundingClientRect(), b = actionGround.getBoundingClientRect();
            const gap = Math.round(Math.max(b.left - a.right, a.left - b.right));
            out(bar, `${describe(bar)} is two pieces, not one bar: its summary sits on ${describe(g)} and its action on ${describe(actionGround)}${gap > 0 ? `, with ${gap}px of the page showing between them` : ""}. A pinned bar is one ground under the figure and its action, edge to edge on the content: give the bar the ground, and put the total and the action on it.`);
            break;
          }
        }
      },
    },
    {
      // RULES.md 93 (2026-12-06: Airbnb's iPhone bar wrote "€1,389 total", "Dec 18 – 21" and
      // "2 guests" on three lines; the bar stood 64px tall and its last line ran into the page).
      // A bar's words beside its action take two lines at most: the figure over one line of facts.
      id: "bar-lines",
      run(scope, out) {
        for (const bar of barsIn(scope)) {
          const action = barAction(bar);
          const words = wordLines(bar, (el) => !action?.contains(el));
          const n = lineCount(words.map((w) => w.r));
          if (n > 2)
            out(bar, `${describe(bar)} writes its words on ${n} lines. A bar holds two at most: the figure, and one line of facts under it ("Dec 18 – 21, 2 guests"). Join the facts on one line, or move the rest into what the bar opens.`);
        }
      },
    },
    {
      // RULES.md 94 (2026-12-06: Airbnb's listing. "Entire home in Yucca Valley, California"
      // wrapped at 435px with 200px more room beside it, and "Hosted by Homestead Modern" broke in
      // two inside a row with room to spare; every line was whole, so no check saw it).
      // Short words (a label, a name, a subtitle) wrap only when the room around them runs out:
      // the line they would make, set on one line, must not fit in the room their box sits in.
      id: "needless-wrap",
      run(scope, out) {
        for (const el of own(scope, "*")) {
          if (el.matches("input, textarea, select, option, svg, svg *, code, pre, [data-lines]")) continue;
          if (getComputedStyle(el).display === "inline") continue;
          if ([...el.children].some((c) => getComputedStyle(c).display !== "inline" || c.matches("br"))) continue;
          const text = el.textContent.trim().replace(/\s+/g, " ");
          if (!text || text.split(" ").length > 12 || /[.!?]\s+\S/.test(text)) continue;
          if (el.closest("[aria-hidden=true], .kui-visually-hidden, [contenteditable]")) continue;
          const range = document.createRange();
          range.selectNodeContents(el);
          const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 2);
          if (lineCount(rects) < 2) continue;
          // The line it would make: the same words on one line.
          const was = el.style.whiteSpace;
          el.style.whiteSpace = "nowrap";
          const one = range.getBoundingClientRect();
          el.style.whiteSpace = was;
          const box = el.getBoundingClientRect();
          // The room: the nearest box around it with more room to its right, held by a ground or
          // a control it sits in, and cut short by anything beside it.
          let room = null;
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
            const s = getComputedStyle(a);
            const right = a.getBoundingClientRect().right - parseFloat(s.paddingRight) - parseFloat(s.borderRightWidth);
            if (right > box.right + 8 || paintedBox(a) || a.matches(".kui-control") || a === scope) {
              room = { a, right };
              break;
            }
          }
          if (!room) continue;
          let limit = room.right;
          for (const o of room.a.querySelectorAll("*")) {
            if (o.contains(el) || el.contains(o) || !visible(o)) continue;
            const q = o.getBoundingClientRect();
            if (q.left >= box.right - 1 && q.top < box.bottom - 2 && q.bottom > box.top + 2) limit = Math.min(limit, q.left);
          }
          const has = limit - one.left;
          if (one.width <= has - 1)
            out(el, `"${text.slice(0, 40)}" wraps onto ${lineCount(rects)} lines at ${Math.round(box.width)}px, but it is ${Math.round(one.width)}px on one line and has ${Math.round(has)}px of room. Short words wrap only when the room runs out: take off the cap on its width, or let its box fill the room it sits in.`);
        }
      },
    },
    {
      // RULES.md 95 (2026-12-06: Airbnb's listing at desktop width. The facts row and the host
      // card ended at 743px under photos that ended at 825px: one column, two right edges; on an
      // iPad, Baths ran onto the photos' edge).
      // Boxes stacked in one column end on one right edge. Ragged words are free to end short; a
      // box (a fill, a picture) or a row spread edge to edge is not.
      id: "column-edge",
      run(scope, out) {
        // How far right a block's hard edge reaches: its boxes and its spread rows, not its words
        // or its buttons, which end where their words do.
        const hardRight = (k) => {
          let right = -Infinity;
          for (const el of [k, ...k.querySelectorAll("*")]) {
            if (!visible(el) || el.closest(".kui-control, button, [role=button]")) continue;
            const s = getComputedStyle(el);
            if (s.position === "absolute" || s.position === "fixed") continue;
            const spread = s.display.includes("flex") && !s.flexDirection.startsWith("column") && /space-(between|around|evenly)/.test(s.justifyContent) && el.children.length >= 2;
            if (paintedBox(el) || spread) right = Math.max(right, el.getBoundingClientRect().right);
          }
          return right;
        };
        const told = new Set();
        for (const c of own(scope, "*")) {
          const s = getComputedStyle(c);
          const stacked = (s.display.includes("flex") && s.flexDirection.startsWith("column")) || s.display === "block" || s.display === "flow-root";
          if (!stacked || c.matches(".kui-control, button, [role=button], p, span, li")) continue;
          const kids = [...c.children].filter((k) => visible(k) && !/absolute|fixed/.test(getComputedStyle(k).position));
          if (kids.length < 2) continue;
          const cr = c.getBoundingClientRect();
          const inner = cr.width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
          const blocks = kids
            .map((k) => ({ k, r: k.getBoundingClientRect(), right: hardRight(k) }))
            .filter(({ r, right }) => right > -Infinity && right - r.left >= inner * 0.5);
          for (let i = 0; i < blocks.length; i++)
            for (let j = i + 1; j < blocks.length; j++) {
              const [a, b] = [blocks[i], blocks[j]];
              if (Math.abs(a.r.left - b.r.left) > 2 || a.r.bottom > b.r.top + 1 && b.r.bottom > a.r.top + 1) continue;
              if (Math.abs(a.right - b.right) <= 4) continue;
              const short = a.right < b.right ? a : b, long = short === a ? b : a;
              if (told.has(short.k)) continue;
              told.add(short.k);
              out(short.k, `${describe(short.k)} ends at ${Math.round(short.right)}px, under ${describe(long.k)} that ends at ${Math.round(long.right)}px, in the same column: two right edges, ${Math.round(long.right - short.right)}px apart. Boxes stacked in one column end on one edge: let both fill the column, or put both in the same narrower one.`);
            }
        }
      },
    },
    {
      // CHECKLIST §10 and RULES.md 96 (2026-12-06: Airbnb's facts, Guests, Bedrooms, Beds and
      // Baths, spread edge to edge, so the gaps between their starts ran 219, 241 and 207px).
      // Facts laid side by side are columns: each starts the same distance after the one before.
      id: "even-columns",
      run(scope, out) {
        const stackedWords = (k) => {
          if (k.matches(".kui-control, button, a, [role=button]") || k.querySelector(".kui-control, button, input, a[href]")) return false;
          return lineCount(wordLines(k).map((w) => w.r)) >= 2;
        };
        for (const row of own(scope, "*")) {
          const s = getComputedStyle(row);
          if (!(s.display.includes("flex") && !s.flexDirection.startsWith("column")) && !s.display.includes("grid")) continue;
          const kids = [...row.children].filter(visible);
          if (kids.length < 3 || !kids.every(stackedWords)) continue;
          const rs = kids.map((k) => k.getBoundingClientRect());
          if (rs.some((r) => Math.abs(r.top - rs[0].top) > 4)) continue;
          const rr = row.getBoundingClientRect();
          const left = rr.left + parseFloat(s.paddingLeft), right = rr.right - parseFloat(s.paddingRight);
          // A row packed at its start reads as a list, not columns; only a row that spans is judged.
          if (Math.abs(rs[0].left - left) > 2 || Math.abs(rs.at(-1).right - right) > 2) continue;
          const pitch = rs.slice(1).map((r, i) => r.left - rs[i].left);
          const spread = Math.max(...pitch) - Math.min(...pitch);
          if (spread > 8)
            out(row, `${describe(row)} spreads ${kids.length} facts edge to edge, so the gaps between where they start run ${pitch.map(Math.round).join(", ")}px. Facts side by side are columns: give each the same width (a grid of equal columns), so each starts the same distance after the last.`);
        }
      },
    },
    {
      // RULES.md 97 (2026-12-06: Airbnb's listing. "What this place offers" sat at the foot of the
      // first view, faded by the scroll edge on a desktop and under the bar on a phone, with
      // nothing of its list in sight: a heading with no content reads as a rendering bug).
      // A heading seen in the first view brings at least the first line of what it heads.
      id: "stranded-label",
      run(scope, out) {
        const bars = barsIn(scope);
        const heads = own(scope, "h1, h2, h3, h4, h5, h6, [role=heading], .kui-row-group-label, legend").filter(
          (h) => !h.closest(".kui-toolbar, .kui-pane-header, .kui-pane-footer, [role=dialog] > :first-child") && !bars.some((b) => b.contains(h)),
        );
        for (const h of heads) {
          const hr = h.getBoundingClientRect();
          // What it heads: the next box after it, or after its wrapper when it is the last in it.
          let next = null;
          for (let a = h; a && a !== scope && !next; a = a.parentElement) {
            let sib = a.nextElementSibling;
            while (sib && !visible(sib)) sib = sib.nextElementSibling;
            next = sib;
          }
          if (!next) continue;
          let scroller = null;
          for (let p = h.parentElement; p; p = p.parentElement)
            if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1) { scroller = p; break; }
          if (scroller && scroller.scrollTop > 1) continue;
          const port = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
          let bottom = Math.min(port.bottom, window.innerHeight);
          if (scroller) {
            // The scroll edge's fade: where its mask falls under two thirds, the words are a ghost.
            let fade = 0;
            for (const [, a, px] of getComputedStyle(scroller).maskImage.matchAll(/rgba\(0, 0, 0, ([\d.]+)\) calc\(100% - ([\d.]+)px\)/g))
              if (parseFloat(a) < 0.67) fade = Math.max(fade, parseFloat(px));
            bottom -= fade;
          }
          for (const b of bars) {
            const ink = [...b.querySelectorAll("*")].filter((e) => visible(e) && paintedBox(e)).map((e) => e.getBoundingClientRect());
            const top = ink.length ? Math.min(...ink.map((r) => r.top)) : b.getBoundingClientRect().top;
            if (top > window.innerHeight / 2) bottom = Math.min(bottom, top);
          }
          if (hr.top >= Math.min(port.bottom, window.innerHeight) || hr.bottom <= port.top) continue;
          const first = wordLines(next)[0]?.r ?? next.getBoundingClientRect();
          if (first.bottom > bottom + 1)
            out(h, `"${nameOf(h).slice(0, 40)}" is in the first view at ${Math.round(hr.top)}px, but the first line of what it heads is at ${Math.round(first.top)}px, past what can be read (${Math.round(bottom)}px, above the scroll edge's fade and any bar). A heading alone at the fold reads as a stray. Bring its first row into view, or let the section start lower.`);
        }
      },
    },
    {
      // RULES.md 98 (2026-12-06: Airbnb's reserve panel. "Free cancellation before December 13"
      // sat 48 to 100px above Reserve, more than the card's own padding, so the button belonged to
      // the card's edge more than to the note above it).
      // Inside a card, no gap between its pieces is wider than the card's own inset.
      id: "card-gap",
      run(scope, out) {
        for (const card of own(scope, ".kui-card:not(.kui-plate)")) {
          // A card stretched to match a neighbour's height may hold its action at the foot.
          const parent = card.parentElement;
          const cr = card.getBoundingClientRect();
          if (parent && [...parent.children].some((o) => o !== card && o.matches(".kui-card") && Math.abs(o.getBoundingClientRect().height - cr.height) <= 2 && Math.abs(o.getBoundingClientRect().top - cr.top) <= 2)) continue;
          const spans = [];
          for (const el of card.querySelectorAll("*")) {
            if (!visible(el) || el.closest("[aria-hidden=true]")) continue;
            if (/absolute|fixed/.test(getComputedStyle(el).position)) continue;
            const words = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
            if (!words && !el.matches(".kui-control, button, input, img, svg") && !paintedBox(el)) continue;
            const r = el.getBoundingClientRect();
            if (r.height > 0) spans.push([r.top, r.bottom]);
          }
          if (spans.length < 2) continue;
          spans.sort((a, b) => a[0] - b[0]);
          const merged = [spans[0].slice()];
          for (const [t, b] of spans.slice(1)) {
            const last = merged.at(-1);
            if (t <= last[1] + 0.5) last[1] = Math.max(last[1], b);
            else merged.push([t, b]);
          }
          if (merged.length < 2) continue;
          const pad = Math.max(merged[0][0] - cr.top, cr.bottom - merged.at(-1)[1]);
          let worst = 0, at = 0;
          for (let i = 1; i < merged.length; i++) {
            const gap = merged[i][0] - merged[i - 1][1];
            if (gap > worst) [worst, at] = [gap, i];
          }
          if (worst > pad + 8)
            out(card, `${describe(card)} leaves ${Math.round(worst)}px between two of its pieces (at ${Math.round(merged[at][0])}px), more than its own ${Math.round(pad)}px inset, so what follows belongs to the card's edge more than to what's above it. Inside a card no gap is wider than the card's padding: close it up, and let the card be as tall as its content.`);
        }
      },
    },
  ];

  // The open panels, numbered so the runner can close each on a copy (probe.mjs,
  // `probeFocusReturn`), and in each its main action (a loud button that isn't Close).
  window.__kuiFocusCandidates = () => {
    for (const el of document.querySelectorAll("[data-review-panel], [data-review-panel-action]")) {
      delete el.dataset.reviewPanel;
      delete el.dataset.reviewPanelAction;
      delete el.dataset.reviewFocusLost;
    }
    const panels = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].filter(
      (p) => visible(p) && !skipped.some((root) => root.contains(p)),
    );
    panels.forEach((p, i) => {
      p.dataset.reviewPanel = String(i);
      const action = [...p.querySelectorAll('button.kui-control[data-emphasis="loud"], [role=button].kui-control[data-emphasis="loud"]')].find(
        (b) =>
          visible(b) &&
          b.closest('[role="dialog"], [role="alertdialog"]') === p &&
          !b.matches(":disabled, [aria-disabled='true'], [data-disabled]") &&
          !CLOSE_NAME.test(nameOf(b)),
      );
      if (action) action.dataset.reviewPanelAction = String(i);
    });
    return panels.length;
  };

  // Focus is lost when nothing a person can see holds it.
  window.__kuiFocusLost = () => {
    const a = document.activeElement;
    return !a || a === document.body || a === document.documentElement || !a.isConnected || !visible(a);
  };

  // The main action of an open panel: a loud button in a dialog or a popover that isn't Close.
  // Stamped so the runner can press each on a copy of the page (probe.mjs, `probeCommit`).
  window.__kuiCommitCandidates = () => {
    for (const el of document.querySelectorAll("[data-review-commit]")) {
      delete el.dataset.reviewCommit;
      delete el.dataset.reviewSilent;
    }
    const found = [
      ...document.querySelectorAll(
        ':is([role="dialog"], [role="alertdialog"]) :is(button, [role=button]).kui-control[data-emphasis="loud"]',
      ),
    ].filter(
      (b) =>
        visible(b) &&
        !b.matches(":disabled, [aria-disabled='true'], [data-disabled]") &&
        !CLOSE_NAME.test(nameOf(b)) &&
        !skipped.some((root) => root.contains(b)),
    );
    found.forEach((b, i) => (b.dataset.reviewCommit = String(i)));
    return found.length;
  };

  // Closed totals that open a panel (RULES.md 87), numbered so the runner can open each on a
  // copy of the page (probe.mjs, `probeBreakdown`); `__kuiBreakdown` reads the panel it opened.
  window.__kuiTotalCandidates = () => {
    for (const el of document.querySelectorAll("[data-review-total]")) {
      delete el.dataset.reviewTotal;
      delete el.dataset.reviewBreakdown;
    }
    const found = [...document.querySelectorAll("button, a[href], [role=button]")].filter(
      (t) => visible(t) && totalPress(t) && t.getAttribute("aria-expanded") !== "true" && !skipped.some((root) => root.contains(t)),
    );
    found.forEach((t, i) => (t.dataset.reviewTotal = String(i)));
    // Panels open before a total is pressed are not the one it opens.
    for (const p of openPanels()) p.dataset.reviewWasOpen = "";
    return found.length;
  };
  const openPanels = () => [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].filter(visible);
  window.__kuiBreakdown = () => {
    const panel = openPanels().filter((p) => !p.hasAttribute("data-review-was-open")).at(-1);
    return panel ? breakdownVerdict(panel) : null;
  };

  // What a person can read on the page, leaving out one panel: every visible line of text and
  // every field's value, in document order.
  window.__kuiSeenText = (leaveOut) => {
    const seen = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (leaveOut && leaveOut.contains(n)) continue;
      if (n.nodeType === Node.TEXT_NODE) {
        const t = n.textContent.trim();
        if (t && n.parentElement?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) seen.push(t);
      } else if (n.matches("input, textarea, select") && visible(n)) seen.push(`[${n.value}]`);
    }
    return seen.join("\n");
  };

  // `page: true` treats the whole document as a screen too, for an app rather than a docs page
  // (whose own chrome is not under review).
  // The rows rule 28 needs to see hovered: pressable rows in a list with lines between them.
  // Stamped so the runner can hover each and record whether it lights (probe.mjs).
  window.__kuiHoverCandidates = () => {
    const pressable = "a[href], button, [role=button], [role=option], [role=menuitem], [role=row][tabindex]";
    // A flow reviews several screens on one page, so the last pass's stamps are cleared and
    // every candidate numbered afresh; a stale "0" left on a hidden screen made the probe's
    // selector match twice (the 2026-11-03 audit).
    for (const el of document.querySelectorAll("[data-review-probe]")) {
      delete el.dataset.reviewProbe;
      delete el.dataset.reviewLit;
    }
    const found = [];
    for (const sep of document.querySelectorAll('.kui-separator, [role="separator"], hr'))
      for (const c of sep.parentElement?.children ?? [])
        for (const t of [c, c.querySelector(`:scope > :is(${pressable})`)])
          if (t && t.matches(pressable) && visible(t) && !t.closest(".kui-field") && !found.includes(t)) {
            t.dataset.reviewProbe = String(found.length);
            found.push(t);
          }
    return found.length;
  };

  // Each rule's words (title, severity, reason, RULES.md number) come from the list the
  // builder reads too, `apps/docs/app/builder/rules.json`. The runner loads it as
  // `window.__kuiRuleList` before this script. Only detection lives here.
  window.__kuiRuleIds = () => RULES.map((r) => r.id);

  window.__kuiReview = ({ only, page = false } = {}) => {
    const list = new Map((window.__kuiRuleList ?? []).map((r) => [r.id, r]));
    const missing = RULES.filter((r) => !list.get(r.id)?.checkedBy.includes("screen")).map((r) => r.id);
    if (missing.length) throw new Error(`rules.json has no screen rule for: ${missing.join(", ")}`);
    const findings = [];
    skipped = deliberate();
    // A figure showing two windows side by side shows two screens. Each top-level pane in a
    // figure stage becomes its own scope when there are two or more. A device frame (a laptop
    // lid, a phone) is a screen of its own too, so a pair of phones is two screens, and so is a
    // Theme: two Themes side by side are one thing shown twice, as on Depth and Materials.
    const PANE = ".kui-surface:not(.kui-type):not(.kui-control), .kui-theme, .kd-device, .kd-band-phone";
    for (const stage of document.querySelectorAll(".kd-figure-stage, .kd-band-stage, .kd-hero-stage")) {
      const panes = [...stage.querySelectorAll(PANE)].filter(
        (el) => visible(el) && el.parentElement.closest(PANE + ", " + SCOPES) === stage,
      );
      if (panes.length >= 2) panes.forEach((el) => el.setAttribute("data-review-scope", ""));
    }
    const scopes = [...(page ? [document.body] : []), ...document.querySelectorAll(SCOPES)].filter(visible);
    for (const scope of scopes) {
      for (const rule of RULES) {
        if (only && !only.includes(rule.id)) continue;
        const words = list.get(rule.id);
        rule.run(scope, (el, message) =>
          findings.push({
            rule: rule.id,
            ref: words.rule ? `RULES.md ${words.rule}` : words.title,
            severity: words.severity,
            scope: describe(scope),
            message,
          }),
        );
      }
    }
    // A pane nested in a stage can report the same element twice; say it once.
    const seen = new Set();
    const unique = findings.filter((f) => !seen.has(f.rule + f.message) && seen.add(f.rule + f.message));
    return { scopes: scopes.length, findings: unique };
  };
})();
