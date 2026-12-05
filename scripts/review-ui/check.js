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
            (t) => visible(t) && nameOf(t) && !t.closest(".kui-toolbar-title, .kui-control") && !t.parentElement.closest(".kui-type"),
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
          const outerStart = parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingTop);
          const outerEnd = parseFloat(cs.borderRightWidth) + parseFloat(cs.paddingTop);
          // The band's outermost items: a button, or a ToolbarGroup holding several, whose own
          // edge is what stands against the panel's. Only the item nearest each edge is
          // measured, and only against the edge it stands beside.
          const items = [...bar.querySelectorAll("button, .kui-toolbar-group")]
            .filter((el) => visible(el) && !el.parentElement.closest(".kui-toolbar-group"));
          if (!items.length) return;
          const middle = (panel.left + panel.right) / 2;
          const rects = items.map((el) => ({ el, r: el.getBoundingClientRect() }));
          const lead = rects.reduce((a, b) => (b.r.left < a.r.left ? b : a));
          const trail = rects.reduce((a, b) => (b.r.right > a.r.right ? b : a));
          const edges = [];
          if (lead.r.left < middle) edges.push({ el: lead.el, inset: lead.r.left - panel.left, want: outerStart });
          if (trail.r.right > middle) edges.push({ el: trail.el, inset: panel.right - trail.r.right, want: outerEnd });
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
        for (const b of own(scope, '.kui-toolbar .kui-button[data-emphasis="quiet"]'))
          if (!b.closest(".kui-toolbar-group"))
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
          if (pane.getBoundingClientRect().height <= window.innerHeight) continue;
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
      id: "accessible-name",
      run(scope, out) {
        for (const b of own(scope, "button, [role=button]"))
          if (!nameOf(b) && !b.getAttribute("aria-labelledby"))
            out(b, `${describe(b)} has no name. Give an icon-only control an aria-label.`);
      },
    },
  ];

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
