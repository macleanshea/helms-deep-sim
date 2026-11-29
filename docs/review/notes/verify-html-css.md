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

## Code-read verdicts so far (before browser run)
- F6 css-html-dead-rules-and-ids: CONFIRMED by grep over src, tools, index.html, css, docs, README, server.js, vercel.json. `btnSkip` only at style.css:92; `.dim` class only at style.css:226 (other "dim" hits are a JS color helper in render/models); `brushTip` only index.html:77; `oobSec` only index.html:83; 'rotate' class only passed at ui.js:251-252, no `.rotate` selector (styled element is span.rot, style.css:196). mk() -> el('button', cls, t) accepts null. No battle change.
- F7 main-unused-locals-and-export: CONFIRMED. eslint output (scratchpad/lint/eslint.txt) lists main.js:813 z, :820 z, :907 b, :1361 simDt; read each scope. groupBounds (scenarios.js:181) is pure, so dropping `b` at 907 changes nothing but saves a call per formation per frame. simDt declared 1349, only `simDt += DT` at 1361. reachOf: only ui.js:142 and :493 use it; no importer. PORTRAIT_KEYS is parsed by tools/portraits.py:12 (regex on "PORTRAIT_KEYS = [" - an `export` removal would not break the regex, but leave it). Fix: 813 delete line; 820 `const h = heightAt(a.x, a.y) + 0.3;`; 907 `const col = ...;`; 1349 `let alpha = 1, simMs = 0;`; 1361 drop `simDt += DT;`; ui.js:11 drop `export`. No battle change (sim.step loop untouched).
- F4 css-card-span-dims-unit-name: history checked. `.card span` rule dates from bf4f703/3bc5f55; commit 6eb9146 wrapped the name in span.nm (ui.js diff: `<b>${d.name}...` -> `<b><span class="nm">...`), added only `.card b .nm { min-width: 0 }`. Specificity: `.card span` (0,1,1) sets color/font-size on .nm, nothing overrides. No doc states the name should be dim. Browser check pending (computed styles, wrap with fix).
- F9: loading.js only adds class 'done'; style.css:342 opacity 0 + pointer-events none. No tool reads #loading. a11y claim holds (opacity:0 stays in the accessibility tree); "composited layer" cost not measured.
- F10: numbers verified: main.js:87 insets 316/336/54/120, :619 `p[1] >= 54`, :1259 `[0, 54]`; style.css:52 height 54, :101 left 12 + width 292, :102 right 12 + width 312, :274 338, :396 328, :261 206.
- F11: style.css:403 comment stale (grep: no developer menu; .set-row/.set-seg/.set-inline only used by renderSettings ui.js:650-660). "Advanced" in comments at style.css:189, ui.js:193, main.js:979; button id is still btnAdvanced, label "Edit garrison" (index.html:84).
- F12: every quoted string is as quoted (ui.js:97, 522, 564, 565, 710; index.html:5, 20, 118). Max score = 400+300+100+100+100+50 = 1050 (score.js), so "Best 1050" vs report "Best 1,050" can occur. No tool reads these strings (grep tools). sw.js caches only /assets/game/, so index.html edits need no cache bump.
Next: browser run (scratchpad/vhc/run.mjs, ports 5243/9443) for F1, F2, F3, F4, F5, F8, F9.
