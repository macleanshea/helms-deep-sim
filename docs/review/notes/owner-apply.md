# Owner decisions applied (worktree /home/user/hd-wt/owner, branch part6-owner, base 5e3f954)

## 1. Fall Back tooltip
Behavior (src/main.js app.retreat, keydown handler; sim.orderRetreat):
- Button: app.retreat(false) -> always the general retreat: every living defender infantryman with speed outside the Hornburg, horn, banner "Falling back to the Hornburg"; selection ignored.
- R: app.retreat(true): with a selection, only selected infantry outside the Hornburg (toast "N falling back to the Hornburg", no horn); with no selection, the general retreat.
- Shift+R: app.retreat(false), same as the button.
Tooltip old: "Infantry outside the Hornburg retreat into it. With troops selected, only they retreat; <b>Shift+R</b> always sends everyone."
Tooltip new: "All infantry outside the Hornburg fall back into it. With troops selected, <b>R</b> pulls back only those; <b>Shift+R</b> sends everyone."
Title unchanged ("Fall Back <kbd>R</kbd>"). Behavior unchanged. Commit 706237e.

## 2. Help tab Enemy -> Attackers
src/ui/ui.js HELP entry ['enemy','Enemy',...] -> ['attackers','Attackers',...]. Key used only in that line (HELP map, data-tab, helpTab default 'basics', not stored); nothing in tools/uicheck.js, css, index.html refers to it. No other player-facing "enemy" in the help panel (Basics/Controls/Tips/that tab); config.js has none; one in a comment at ui.js:138 and scenarios.js:402 (comments, left). Commit f528cd7.

## 3. Unused assets deleted
git grep over the repo (src, tools, index.html, css, sw.js, README.md, CLAUDE.md, manifests, docs) for loading-source, assets/support, support/, air.webp, gunship.webp, reinforce.webp, supply.webp: the only readers outside docs/review were .vercelignore and docs/worklog.md:59 (a note, not a loader). css/style.css:342 says "assets/splash/loading-*.webp" about the loading picture's gradient (still true for the three used files). index.html loads loading-phone/tall/wide only. sw.js caches assets/game/ only.
Deleted: assets/support/{air,gunship,reinforce,supply}.webp, assets/splash/loading-source.webp.
.vercelignore: the two lines removed; the comment now reads only the assets/units note ("The full-size paintings in assets/units are not loaded, only atlas.webp. They stay on the deployment, reachable by URL, until the owner says otherwise.").
No doc outside docs/review and docs/worklog.md lists the files. docs/worklog.md item 7 ("now kept off the deployment by .vercelignore, not deleted") is now out of date: for the coordinator to update (not edited here, per rules). docs/review mentions are historical record (not edited).

## 6. CLAUDE.md "Where the text lives"
Verified in src/main.js: ui.banner(...) at 306 (battle start objective), 1416 (sim banner events), 1428 (Victory/Defeat), 1539 (Graphics lost); STANCES at 384 (At will, Hold to 150 m, Hold to 75 m, Hold fire), used for the fire-mode toast and app.stanceName.
Line changed to: "- `src/main.js`: toasts, hints, banners, the fire-mode names (`STANCES`), and labels drawn on the map."

## 1 (revised). Fall Back tooltip, two lines
In the browser the first wording ("... With troops selected, <b>R</b> pulls back only those; <b>Shift+R</b> sends everyone.") took three lines at 1280x720 and 1024x640. Measured candidates in the #tooltip element (span height 48.6 px = 3 lines vs 31.8 px = 2 lines, line height 16.8): every wording naming Shift+R as well took three lines. Kept: "All infantry outside the Hornburg fall back into it. With troops selected, <b>R</b> pulls back only those." (2 lines at both sizes). Shift+R stays documented in Help > Controls ("R · Shift+R") and README:162. Folded into the item-1 commit (rebased): b03d902.
Screenshots: scratchpad/owner/look/tip-1280.png, tip-1024.png, help-1280.png, help-1024.png (tab row "Basics | Controls | Tips | Attackers", fits on one row at both sizes).

## 4. Golden: Build challenges added
tools/golden.js BATTLES += ['escalade','auto',1,2400], ['siege-train','auto',1,2400], ['flood','auto',1,2400] (headless default --garrison ref: the suggested garrison). Header comment updated ("the Build challenges are not covered" -> "the three Build challenges with their suggested garrison and the stand-in commander").
`node tools/golden.js` (full, before the commit, under load from other sessions): exit 1, real 2m50.8s, user 6m34.7s.
  13 old lines: all "same".
  DIFFERENT battle escalade, stand-in commander, seed 1: was undefined, now 8e641c2f win at 720 s, 18/146 v 3013/7508
  DIFFERENT battle siege-train, stand-in commander, seed 1: was undefined, now 8ccdd055 win at 900 s, 33/157 v 3853/9140
  DIFFERENT battle flood, stand-in commander, seed 1: was undefined, now 0c613808 loss at 765.5 s, 0/206 v 6658/11574
  "3 of 16 differ"
Determinism: headless --verify, each: escalade 8e641c2f reproduced, siege-train 8ccdd055 reproduced, flood 0c613808 reproduced (all exit 0; same hashes as the golden lines).
Docs: docs/roadmap.md guard rails "(under a minute)" -> "(about three minutes)"; docs/lab/flood-part6.md "The golden battles do not include The Flood" -> "did not ... then ... (they do now: seed 1, the stand-in commander)". README.md, CLAUDE.md, package.json state no count or coverage list: unchanged. docs/worklog.md mentions "13" in past entries (not edited). Baseline not re-recorded (coordinator).
Commit 5158a45 (after rebase).

## 5. Room check limit 5 -> 6
tools/checks.js:349 maxCell <= 6, message "(limit 6)". docs/engine-redesign.md:471 "peaks at 5 (the limit)" -> "(the limit then; it is 6 since part 6)". No other statement of the limit (README, roadmap, comments) found.
`node tools/checks.js lanes`: 5 of 5 passed, room for everyone "most standing defenders in one 2 m cell: 6 (limit 6)", real 6m30s, exit 0. Commit 12e1ad1.

## Common checks
golden --quick: worktree and /home/user/helms-deep-sim outputs identical ("all 6 identical", exit 0 both).
maplint: 8 of 8 passed, exit 0.
uicheck: all PASS incl. "no errors on the page", exit 0.
smoke (port 5490): {"started":true,"t":120.2,"def":501,"orc":16871}, "no page errors" (it records HTTP >= 400 and failed requests: none, so no missing file after the deletions), exit 0. Screenshots welcome/setup/battle look normal.
Final commits (after the rebase that folded the tooltip trim into item 1): b03d902 (1), 8c38d3f (2), 68c816b (3), 2f372d5 (6), 5158a45 (4), 12e1ad1 (5).
