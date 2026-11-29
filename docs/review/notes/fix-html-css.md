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
