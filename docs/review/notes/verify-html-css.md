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

## Browser run 1 (scratchpad/vhc/run.mjs -> vhc/out1.json; headless Chrome + swiftshader, 1440x900, ?q=low&sw=0&assets=0)
- F1 CONFIRMED. (a) sandbox setup, click #btnSound: focus=btnSound, class off. Enter: mode=battle, class off removed (sound back on). (b) click #btnHelp, Esc (focus stays btnHelp), Enter: mode=battle AND help dialog open; sim.time stays 0 for 1 s (battle held by the modal, main.js:1350). With the fix simulated (extra click listeners that blur btnHelp/btnSound/btnResult): focus=BODY after click; Enter starts the battle, sound stays muted, no help dialog. Fix works.
  Team tab and brush chip also keep focus (F1d) - their re-click is harmless (re-render / same brush size).
- F2 CONFIRMED. In battle title = 'The horde routs at 1% strength (white mark)' (rout 0.01); after End battle: mode=setup, same title, #orcRout.hidden = true.
- F3 CONFIRMED on screen: top bar '497', roster header '· 501' in sandbox and in challenge (Edit garrison open).
- F4 CONFIRMED. Computed: `.card b` 13px rgb(230,233,236); `.card b .nm` 11px rgb(141,152,163) weight 700; description 11px rgb(141,152,163) weight 400. Injecting `.card b .nm { color: var(--text); }`: name 11px rgb(230,233,236), every card's title-row and card height unchanged (challenge, costs shown, Defenders tab). At 12px four names wrap (Anti-Armor Gunner, Mortar Gunner, Main Battle Tank, Anti-Personnel Mine); at 13px six wrap. So only the color-only fix is layout-neutral; do not raise the size. `.card b { font-size: 13px }` is dead and equals the inherited size anyway (body 13px, button font: inherit).
- F5 CONFIRMED. `.info` focused: #tooltip.hidden stays true. Extra checks: hovering the icon then pressing [ (inspector re-rendered): tooltip stays, and hides when the pointer moves off (new node gets mouseenter/mouseleave) - no stuck tooltip today. With focus/blur listeners simulated, pressing [ while focused: Chrome fires blur on the removed node, tooltip hides, focus goes to BODY. (Other browsers may not fire blur on removal - then the tooltip would stay until the next hover or mode change; setMode already hides it.)
- F8: 38 of 38 visible inputs/selects without label/aria-label/title in challenge setup with the roster open (reviewer measured 39 of 39; the count depends on which rows are open).
- F9: at 1.8 s after start the element had class 'done', pointer-events none, display flex, 1440x900 (computed opacity still 1: transition just starting on the slow software renderer). Re-check later in run 2, with the accessibility tree.
Next: run 2 (F9 a11y tree + fix; btnBegin double toast on a blank map).

## Browser runs 2 and 3 (vhc/run2.mjs, run3.mjs -> out2.json, out3.json)
- F9 CONFIRMED (a11y part). With the game in setup and #loading class 'done': Accessibility.getFullAXTree still exposes `heading: Helm’s Deep` and StaticText `100%` from the loading layer (678 nodes). After injecting the proposed CSS (`#loading { transition: opacity 0.5s, visibility 0s 0.5s; } #loading.done { opacity: 0; visibility: hidden; pointer-events: none; }`) computed visibility becomes hidden and the heading and 100% leave the tree (661 nodes). (The software renderer here makes ~2 frames per 3 s, so the transition took seconds of wall time; not a defect.) Compositing cost claim not measured.
- Side check, Begin button on a blank sandbox map: click Begin -> 1 toast, focus stays on btnBegin; Enter -> 2 toasts total (only one more, not two). Not pursued; no change proposed for btnBegin.

## F12 wording check
- docs/engine-redesign.md:349: the horde also goes "over the empty wall and through the Deep for the postern". So ui.js:564 "If the Deeping Wall falls" means lost by breach or by escalade; the reviewer's "is breached" narrows it wrongly. Corrected fix: "If the Deeping Wall is lost, the horde reaches it through the Deep." ("lost" is the opposite of the score line "Wall held"; not in the vocabulary's Not column).
- Other F12 items hold as proposed: 522 flees -> routs; 565 break it down -> breach it (a door forced open); 710 Rounds fired -> Shots fired; 97 fmt(b.score); index.html:5 title em dash and straight apostrophe; index.html:20 brand caps via CSS; 'Got it' optional.

## F8 / F10 / F11 fix notes
- F8: prefer aria-label on #preset and #brushCount over <label for> (a label click would focus the control, and the keydown handler main.js:644 swallows hotkeys while a select/input has focus). Rest as proposed.
- F10: do only the main.js constant (TOP_H) step; the CSS offsets (338, 328, 206) are not simple sums of the panel sizes, so deriving them from variables needs a look in the browser.
All 12 settled. Next: write verdicts.

## Final verdicts (all 12 confirmed; two fixes corrected)
1 ui-topbar-button-keeps-focus-enter-fires-twice: confirmed, fix as proposed (blur in btnHelp/btnSound/btnResult click handlers). UI only.
2 ui-rout-tooltip-stale-in-setup: confirmed, add `orcForce.title = '';` in the setup branch (ui.js:419).
3 ui-roster-total-counts-ammo-caches: confirmed, exclude C.CACHE at ui.js:203.
4 css-card-span-dims-unit-name: confirmed (also visible in the reviewer's screenshot setup-challenge-open.png); fix = color only on `.card b .nm`; do NOT raise the size (12px wraps 4 names, 13px wraps 6). Visible design change: owner should look.
5 ui-info-tip-mouse-only: confirmed; add focus/blur to bindTip.
6 css-html-dead-rules-and-ids: confirmed.
7 main-unused-locals-and-export: confirmed.
8 a11y-unlabeled-controls: confirmed; corrected to aria-label on #preset/#brushCount instead of label-for.
9 css-loading-screen-never-leaves: confirmed (a11y tree), fix verified.
10 layout-magic-numbers-js-css: confirmed facts; fix limited to main.js constant.
11 css-stale-comments: confirmed.
12 text-conventions-breaks: confirmed; corrected 564 wording to "is lost" (not "is breached").
Not in the list, seen in passing: the Anti-Armor Gunner card description runs to three lines in the palette at 292 px (CLAUDE.md asks for two at most); sandbox roster ORC total 18106 vs top bar 18104 on garrison (a few laid-out attackers do not spawn).
None of the fixes touches src/sim, config, scenarios or map: no battle changes, golden hashes unaffected.
