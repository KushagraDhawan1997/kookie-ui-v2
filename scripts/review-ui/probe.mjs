/* Put every row rule 28 asks about into :hover, and stamp whether it lit up.

   A page script can't force :hover, and a real pointer can't reach a figure's rows (a figure
   is an inert picture). Chromium's DevTools protocol can: `CSS.forcePseudoState` applies
   :hover to an element whatever sits over it. For each candidate the check names, compare
   its paint before and after. */
export async function probeHover(page) {
  const n = await page.evaluate(() => window.__kuiHoverCandidates());
  if (!n) return;
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
    const paint = (el) => {
      const s = getComputedStyle(el);
      return `${s.backgroundColor}|${s.backgroundImage}|${s.boxShadow}`;
    };
    for (let i = 0; i < n; i++) {
      const selector = `[data-review-probe="${i}"]`;
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
      if (!nodeId) continue;
      const row = page.locator(selector);
      const before = await row.evaluate(paint);
      await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover"] });
      const after = await row.evaluate(paint);
      await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
      await row.evaluate((el, lit) => (el.dataset.reviewLit = lit ? "1" : "0"), before !== after);
    }
  } finally {
    await cdp.detach();
  }
}

/* Close each open panel and stamp it when focus fell to the page body (RULES.md 68).

   Done on a copy of the page per close, as `probeCommit` does: once by Escape, once by the
   panel's main action. A close that doesn't happen (an alert that ignores Escape) or that
   navigates away says nothing about focus. */
export async function probeFocusReturn(page, { open, script }) {
  const n = await page.evaluate(() => window.__kuiFocusCandidates());
  if (!n || !open) return;
  for (let i = 0; i < n; i++) {
    for (const how of ["Escape", "its main action"]) {
      const copy = await open();
      try {
        await copy.addScriptTag({ content: script });
        if ((await copy.evaluate(() => window.__kuiFocusCandidates())) !== n) continue;
        const address = copy.url();
        const panel = copy.locator(`[data-review-panel="${i}"]`);
        const action = copy.locator(`[data-review-panel-action="${i}"]`);
        if (how === "Escape") {
          // Escape goes where focus is; a panel without focus inside it isn't a keyboard user's.
          await panel.evaluate((p) => {
            if (!p.contains(document.activeElement)) (p.querySelector("button, [href], input, [tabindex]") ?? p).focus();
          });
          await copy.keyboard.press("Escape");
        } else {
          if (!(await action.count())) continue;
          await action.click({ timeout: 5000 });
        }
        await copy.waitForTimeout(300);
        const lost = await copy.evaluate((i) => {
          const p = document.querySelector(`[data-review-panel="${i}"]`);
          const closed = !p || !p.isConnected || !p.checkVisibility();
          return closed && window.__kuiFocusLost();
        }, i);
        if (lost && copy.url() === address)
          await page.evaluate(
            ([i, how]) => {
              const p = document.querySelector(`[data-review-panel="${i}"]`);
              const was = p.dataset.reviewFocusLost;
              p.dataset.reviewFocusLost = was ? `${was} and ${how}` : how;
            },
            [i, how],
          );
      } catch {
        // A close that couldn't land is not a lost focus.
      } finally {
        await copy.close();
      }
    }
  }
}

/* Open each closed total (RULES.md 87) and stamp what the panel it opened shows first.

   Done on a copy of the page per total, as `probeCommit` does, so the screen under review stays
   as it was. A press that opens nothing, or navigates away, says nothing about a breakdown. */
export async function probeBreakdown(page, { open, script }) {
  const n = await page.evaluate(() => window.__kuiTotalCandidates());
  if (!n || !open) return;
  for (let i = 0; i < n; i++) {
    const copy = await open();
    try {
      await copy.addScriptTag({ content: script });
      if ((await copy.evaluate(() => window.__kuiTotalCandidates())) !== n) continue;
      const address = copy.url();
      await copy.locator(`[data-review-total="${i}"]`).click({ timeout: 5000 });
      await copy.waitForTimeout(300);
      if (copy.url() !== address) continue;
      const verdict = await copy.evaluate(() => window.__kuiBreakdown());
      if (verdict)
        await page.evaluate(
          ([i, verdict]) => (document.querySelector(`[data-review-total="${i}"]`).dataset.reviewBreakdown = verdict),
          [i, verdict],
        );
    } catch {
      // A press that couldn't land is not a buried breakdown.
    } finally {
      await copy.close();
    }
  }
}

/* Press each panel's main action (RULES.md 65) and stamp whether the page showed it.

   Pressing it on the page under review would close the panel the check is about to read, so
   each candidate is pressed on a copy: `open()` returns a fresh page brought to the same state,
   with `script` (the check) loaded into it. A press that closes its panel and leaves every word
   outside it, and the address, as they were did nothing a person can see. */
export async function probeCommit(page, { open, script }) {
  const n = await page.evaluate(() => window.__kuiCommitCandidates());
  if (!n || !open) return;
  for (let i = 0; i < n; i++) {
    const copy = await open();
    try {
      await copy.addScriptTag({ content: script });
      if ((await copy.evaluate(() => window.__kuiCommitCandidates())) !== n) continue;
      const address = copy.url();
      const before = await copy.evaluate((i) => {
        const b = document.querySelector(`[data-review-commit="${i}"]`);
        window.__kuiProbePanel = b.closest('[role="dialog"], [role="alertdialog"]');
        return window.__kuiSeenText(window.__kuiProbePanel);
      }, i);
      await copy.locator(`[data-review-commit="${i}"]`).click({ timeout: 5000 });
      await copy.waitForTimeout(300);
      if (copy.url() !== address) continue;
      const silent = await copy.evaluate((before) => {
        const panel = window.__kuiProbePanel;
        const closed = !panel.isConnected || !panel.checkVisibility();
        return closed && window.__kuiSeenText(null) === before;
      }, before);
      if (silent)
        await page.evaluate((i) => (document.querySelector(`[data-review-commit="${i}"]`).dataset.reviewSilent = "1"), i);
    } catch {
      // A press that navigated away or couldn't land is not a silent one.
    } finally {
      await copy.close();
    }
  }
}
