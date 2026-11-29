# fix-html-css: running notes (worktree /home/user/hd-wt/app, branch part6-app)

## Step 1: read the list and the earlier commits
- 12 findings (fixlist.js html-css). HEAD at start: 430e844.
- Already fixed by earlier stages (to verify in the code, then report as fixed by that commit, no new commit):
  - ui-rout-tooltip-stale-in-setup: a17a9ef (ui.js setup branch has `orcForce.title = ''`).
  - ui-roster-total-counts-ammo-caches: 3740886 (header total excludes C.CACHE).
  - main-unused-locals-and-export: 58bc4a3 took out z, z, b, simDt in main.js. `export function reachOf` in ui.js still there: to do.
  - text-conventions-breaks: ui.js strings done in 24fd358 (flees, falls, break it down, Rounds fired) and 6203ca0 (Best fmt). Left: index.html title, brand capitals, (Got it = accepted exception).
- Still to do: ui-topbar-button-keeps-focus-enter-fires-twice, css-card-span-dims-unit-name, ui-info-tip-mouse-only, css-html-dead-rules-and-ids, reachOf export, a11y-unlabeled-controls, css-loading-screen-never-leaves, layout-magic-numbers-js-css, css-stale-comments, index.html part of text-conventions-breaks.

## Step 2: page check script
- scratchpad/fixhc/check.mjs <root> <port>: Playwright (uicheck's Chromium args); measures title, welcome dialog role, #loading computed visibility, brand text, #feed aria-live, card name color, unnamed inputs/selects (challenge with roster open, settings open, sandbox), btnSettings aria-expanded through open/Esc/outside click, '?' tip on focus, Sound then Enter, Help+Esc then Enter.
- "Before" runs against a snapshot of 430e844 at scratchpad/fixhc/base (git archive), so edits in the worktree do not pollute it: output scratchpad/fixhc/before.json. The browser lock is busy (other teams), so it runs in the background.
- "After" to run: flock /tmp/hd-browser.lock node scratchpad/fixhc/check.mjs /home/user/hd-wt/app 5342 > scratchpad/fixhc/after.json

## ui-topbar-button-keeps-focus-enter-fires-twice: FIXED
- Found as described: btnResult, btnHelp, btnSound handlers in buildUI (ui.js ~120) had no blur. No dialog calls .focus(), so blurring before showHelp/showEnd interferes with nothing.
- Changed: `(e) => { e.currentTarget.blur(); ... }` in the three handlers, one comment line above. node --check ok.
- Page check: fixhc/check.mjs keys "sound" and "help" (before: Enter un-mutes / opens Help over the battle; after: to confirm in after.json).
- Commit: see git log ("The Sound, Help and Result buttons give up focus...").
- Seen in passing, not on the list: btnBegin and btnBack do not blur either (they are hidden by the mode change, which drops focus).

## css-card-span-dims-unit-name: FIXED (visible design change: owner should look)
- Found as described: `.card span` (0,1,1) sets color/size on span.nm; `.card b .nm` only set min-width.
- Changed css/style.css: `.card b .nm { min-width: 0; color: var(--text); }` with a comment. Size left at 11px (checker: 12px wraps four names). Left `.card b`'s font-size: 13px alone (optional in the plan; it styles nothing).
- Check: fixhc/check.mjs key "card" (nm color before rgb(141,152,163); after should be rgb(230,233,236), card heights identical).

## ui-info-tip-mouse-only: FIXED
- Found as described: bindTip (ui.js ~59) listened for mouseenter/mouseleave only; the '?' is `<i class="info" tabindex="0">`.
- Changed bindTip: handlers named show/hide, registered for focus and blur too (checker's plan). node --check ok.
- Side effect (checker's stated risk, accepted): every tipped button that blurs on click (cards, command bar, mode switch, Load suggested garrison) now hides its tip on click instead of keeping it up while still hovered. Option rows bind the tip to the row div, and focus does not bubble, so they are unchanged.
- Not done: a guard for browsers that fire no blur when the focused '?' is removed by an inspector rebuild (cannot be tested here; Chrome fires it per the checker).
- Check: fixhc/check.mjs key "infoTip" (before: tipHiddenOnFocus true).

## css-html-dead-rules-and-ids: FIXED
- Grepped src, tools, index.html, css, docs (outside docs/review), README.md, server.js, sw.js: btnSkip only in the CSS rule; class dim only in `.ap-head .dim`; brushTip and oobSec only in index.html; 'rotate' as a class only in the two mk() calls.
- Changed: style.css (two rules deleted), index.html (two ids dropped), ui.js refreshInspector (null for 'rotate'). node --check ok.

## main-unused-locals-and-export: FIXED (main.js part by 58bc4a3 earlier; export here)
- main.js: the two `z`, `b` and `simDt` were already gone (58bc4a3); grep confirms none left.
- ui.js: `export` dropped from reachOf; grep of src, tools, index.html, css, docs, README.md finds no use outside ui.js. node --check ok.

## a11y-unlabeled-controls: FIXED (attributes only)
- Found as described. Controls: index.html #preset, #brushCount; ui.js horde size (renderPalette), roster count (refreshRoster), addNum (refreshInspector), sel and num (refreshOptions), seed (renderSettings). These are all the inputs/selects ui.js builds (grep el('input') / el('select')).
- Changed: aria-label on each (Scenario, Formation size, Horde size, the unit's name, the row's label, Random seed); #btnSettings aria-expanded="false" in index.html and set in ui.toggleSettings; #feed aria-live="polite" (toasts are appended one by one, so a polite region reads each once); role="dialog" + aria-label on the welcome ("Helm’s Deep") and report ("Battle report") dialogs.
- No CSS selects on aria or role attributes; no tool queries them.
- Check: fixhc/check.mjs keys a11yChallenge, a11ySettingsOpen, a11ySandbox, settings, welcomeRole, feed.
- Risk to report: aria-live may be talkative in a busy battle (checker's note).

## css-loading-screen-never-leaves: FIXED
- Found as described: loading.js done() only adds class 'done'; `#loading.done` set opacity 0 and pointer-events none. Nothing (src, tools, smoke.js) reads the element after that; the WebGL2 message path never adds 'done'.
- Changed css/style.css: `transition: opacity 0.5s, visibility 0s 0.5s` on #loading; `visibility: hidden` in #loading.done.
- Check: fixhc/check.mjs key "loading" (computed visibility; before "visible").

## layout-magic-numbers-js-css: FIXED (main.js step only, as the checker planned)
- Found: insets() 316/336/54, select-all's `p[1] >= 54`, the minimap view outline's `[0, 54]`; CSS #topbar 54px, #left 12 + 292, #right 12 + 312.
- Changed src/main.js: `const TOP_H = 54, LEFT_W = 316, RIGHT_W = 336;` beside MAX_ZOOM, used in insets(), the on-screen test and the minimap outline. Same values, so no behavior change. node --check ok.
- Not done (checker: leave): CSS variables for the feed (338), perf (328) and grpbar (206) offsets; the battle inset b: 120 keeps its number.

## css-stale-comments: FIXED (comments only)
- style.css: "Advanced (a challenge's order of battle)" -> "Edit garrison (...)"; "developer menu (temporary): one switch per siege rule" -> "rows of the settings menu". ui.js refreshRoster and main.js (requisition label) comments say Edit garrison. The id btnAdvanced stays.

## text-conventions-breaks: FIXED (ui.js strings by 24fd358 and 6203ca0 earlier; index.html here)
- ui.js: help's Victory row says "it routs", the postern row "If the Deeping Wall is lost", the wall door row "can breach it", the report "Shots fired", the top bar `Best ${fmt(b.score)}`: all already in place.
- Changed here: index.html <title> "Helm’s Deep · Modern Defense Simulator"; brand `<b>Helm’s Deep</b>` with text-transform: uppercase on `.brand b` (style.css). Nothing in src or tools reads the title or the brand text.
- Left: "Got it" on the coach card (checker: accepted exception). Not on the list and left: README.md's heading has the same em dash (tools team's file, not a UI string); the meta description has a straight apostrophe.
- Check: fixhc/check.mjs keys "title" and "brand" (shown text and width must match before).

## Next
1. Wait for fixhc/before.json (background), run the after check (port 5342), compare.
2. smoke.js on the worktree (port 5340), read screenshots; uicheck.
3. Report (StructuredOutput), one item per finding.

## Step 3: browser checks queued (all code commits done, HEAD c923851, tree clean)
- No commit touched src/sim, config, scenarios, score, rng, render, map or layout, so no golden run is due.
- Queued behind /tmp/hd-browser.lock (several other teams ahead): before run (base snapshot, port 5341) -> fixhc/before.json; then one background job: after check (5342) -> fixhc/after.json, smoke.js (5340) -> fixhc/smoke.out + scratchpad/smoke-app, uicheck -> fixhc/uicheck.out.
- If this thread stops here: rerun those three commands (see the task text), compare before/after JSON, read the smoke screenshots.

## before.json (base snapshot 430e844) reproduces the defects
- title "Helm's Deep — Modern Defense Simulator"; welcome dialog role null; #loading.done visibility "visible"; feed aria-live null.
- card: b 13px rgb(230,233,236); .nm 11px rgb(141,152,163) 700; desc 11px rgb(141,152,163) 400; heights 58,58,58,58,72,58,...
- unnamed controls: challenge 38 of 38, settings open 39 of 39, sandbox 35 of 36 (the preset select has a title there). btnSettings aria-expanded null throughout.
- '?' focused: tooltip stays hidden.
- Sound click then Enter: active btnSound, mode battle, 'off' false (sound back on). Help, Esc, Enter: mode battle with the help dialog open.
- brand width 0 at 1280 px wide (a media query hides the brand text at that width), so the brand needs a wider viewport to compare.

## Step 4 (new thread, after a stop): after.json compared with before.json
- after.json (c923851): title with " · " and curly apostrophe; welcome role dialog + label; #loading.done visibility hidden; brand text "Helm’s Deep" with uppercase transform; feed polite; card .nm rgb(230,233,236), heights unchanged; 0 unnamed controls in challenge/settings/sandbox; btnSettings aria-expanded false/true/false/false; '?' tip shown on focus, hidden on blur; Sound+Enter and Help+Esc+Enter leave focus on BODY, sound stays off, no Help over the battle. No page errors.
- smoke.out was empty: the earlier background smoke/uicheck job died with the thread. Rerunning now in background: smoke (5340) -> fixhc/smoke.out, then uicheck -> fixhc/uicheck.out.

## Step 5: browser checks done (HEAD c923851, tree clean)
- look.mjs at 1600x900: brand shown "HELM’S DEEP", width 174.7 px before and after (identical); '?' tip shown on focus after (hidden before). No page errors.
- smoke.js (5340): "no page errors", smoke rc=0; screenshots 1-welcome, 2-setup, 3-battle look sane (card names now white).
- tools/uicheck.js: all PASS, rc=0.
- All 12 findings done. Next: final report only.
