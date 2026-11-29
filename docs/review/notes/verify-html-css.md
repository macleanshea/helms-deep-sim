# verify-html-css: skeptic notes

Step 1: fetched reviewer report (12 findings) via findings.js html-css. Ids:
ui-topbar-button-keeps-focus-enter-fires-twice, ui-rout-tooltip-stale-in-setup, ui-roster-total-counts-ammo-caches,
css-card-span-dims-unit-name, ui-info-tip-mouse-only, css-html-dead-rules-and-ids, main-unused-locals-and-export,
a11y-unlabeled-controls, css-loading-screen-never-leaves, layout-magic-numbers-js-css, css-stale-comments, text-conventions-breaks.
Next: read src/ui/ui.js lines 1-300, main.js keydown handler (~640-670), then each finding in order.

## Read so far
- src/ui/ui.js 1-726 (whole file), index.html 1-137 (whole), src/main.js 60-304 and 600-690, tools/uicheck.js (window.__app/__ui hooks, main.js:1504).
- Reviewer's CDP harness exists at scratchpad/cdp.mjs (ports 5197/9337); I will write my own in scratchpad/vhc/ with other ports.

## F3 ui-roster-total-counts-ammo-caches: CONFIRMED (ran scratchpad/vhc/roster.mjs)
- ui.js:203 total excludes only C.OBST; sim.js:246 `if (d.team === DEF && d.cls !== C.CACHE) this.defCombat++`; ui.js:418 top bar shows sim.defCombat.
- Node run over every preset: garrison roster 501 vs top bar 497 (4 caches); first-night 92/91; three-hundred 310/309; benchmark 970/965; sandbox escalade 147/146 etc. With `cls !== C.CACHE` also excluded the header equals defCombat in every preset (challenge and sandbox).
- No DEF unit has carry or crew, so strength() is 1 for all DEF; cache-class units are 'cache' and 'crate'.
- Fix as proposed is correct: ui.js:203 `const c = UNITS[U[k]].cls; if (c !== C.OBST && c !== C.CACHE) total += ...`. No battle change (UI only).
- Side observation (not this finding): sandbox ORC roster total differs from sim.count[ORC] on garrison (18106 vs 18104) and benchmark (30242 vs 30224): a few attackers of the laid-out horde do not spawn. Not in the reviewer's list; minor.

## F2 ui-rout-tooltip-stale-in-setup: code read confirms (ui.js:417-421 setup branch never touches orcForce.title; 431 sets it in battle). Will reproduce in browser.
## F1: code read: main.js:642-668 keydown: no preventDefault on Enter; ui.js:121,123 no blur. Other non-blurring handlers: btnBegin(111)/btnBack(119) are hidden by the mode switch; tabs(169) and chips(176) re-click harmlessly; roster Clear/x and inspector buttons are re-rendered (removed) by groupsChanged(). Will reproduce in browser and test the fix by simulating blur.
Next: style.css read (F4, F6, F9, F10, F11), then browser session.
