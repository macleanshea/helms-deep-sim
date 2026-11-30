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
