# fix-html-css: running notes (worktree /home/user/hd-wt/app, branch part6-app)

## Step 1: read the list and the earlier commits
- 12 findings (fixlist.js html-css). HEAD at start: 430e844.
- Already fixed by earlier stages (to verify in the code, then report as fixed by that commit, no new commit):
  - ui-rout-tooltip-stale-in-setup: a17a9ef (ui.js setup branch has `orcForce.title = ''`).
  - ui-roster-total-counts-ammo-caches: 3740886 (header total excludes C.CACHE).
  - main-unused-locals-and-export: 58bc4a3 took out z, z, b, simDt in main.js. `export function reachOf` in ui.js still there: to do.
  - text-conventions-breaks: ui.js strings done in 24fd358 (flees, falls, break it down, Rounds fired) and 6203ca0 (Best fmt). Left: index.html title, brand capitals, (Got it = accepted exception).
- Still to do: ui-topbar-button-keeps-focus-enter-fires-twice, css-card-span-dims-unit-name, ui-info-tip-mouse-only, css-html-dead-rules-and-ids, reachOf export, a11y-unlabeled-controls, css-loading-screen-never-leaves, layout-magic-numbers-js-css, css-stale-comments, index.html part of text-conventions-breaks.
