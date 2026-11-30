# post-repair: the readers' audit problems, repaired on the merged tree

Worktree /home/user/hd-wt/post, branch part6-post. HEAD a0c8bff at start (nine commits of the leftovers agent on 16ae7c5, tree clean).
Baseline golden: notes/golden-post.txt. My runs: notes/golden-post-repair-<n>.txt.
21 problems. Order: sim comments/small (lashed-mate-comment, transport-tries-first-use, assets-done-count-zero, tools-enum-literals-g-rout), focus-reach (changesBattles), support-refused (done by 6a1c76c: verify), UI (command bar, attackers killed, docs-2, text-1), docs (docs-1, 3..10, claude-md), mg pack, worklog (not mine to edit: report).

## lashed-mate-comment: fixed, 174cc73
- lashed.js _lashed..., the comment above `if (m >= 0 && !near && this.time - this.lashT[i] > MATE_WAIT)` reworded to what the test measures. Comment only.
## transport-tries-first-use: fixed, 5157bf1
- support.js callSupport: `tries: 0` in the transport literal; _aircraft: `const n = ++a.tries;`. `.tries` has no other reader (grep src tools index.html). Same values as before (n = 1 on the first attempt).
## assets-done-count-zero: fixed, 7708737
- assets.js loadUnitPacks: `done++; if (progress) progress(done, names.length);`. Signature unchanged.
## tools-enum-literals-g-rout: fixed, 46c9f52
- tools/checks.js imports G_ROUT from src/sim/morale.js (after the warlord.js import), play(): `gState[g] >= G_ROUT`, `gState[g] < G_ROUT`. gPin/gOrder left (no exported names). `node tools/checks.js --list` loads. `checks.js stuck` running in background -> scratchpad/post-repair-checks-stuck.txt.
Next: focus-reach-literal-not-wallreach (sim.js _fire).
- assets-done-count check: scratchpad/post-repair/done-count.mjs (the reader's, pointed at this worktree): "progress null -> 3 ; progress given -> 3".

## focus-reach-literal-not-wallreach: change made in the working tree (sim.js _fire), NOT YET COMMITTED (waiting for captains before/after numbers)
- sim.js _fire: `w.range * (eg ? 1.2 : 1) + f.r` -> `w.range * (eg ? wallReach(this.segTop[this.mseg[c]]) : 1) + f.r` (the same expression as `range` 30 lines below).
- scratchpad/post-repair/focus.mjs (reader's script on this worktree), focus-before.txt / focus-after.txt: circle at 260-264 m from 30 Hold-fire riflemen on the Deeping Wall (reach 235.2 m): 879 draws of sim.rand before, 0 after; circle at 233-237 m: 879 both; no circle and 288-292 m: 0 both.
- No golden battle calls setFocus (grep: main.js fireTool and tools/checks.js captains hunter only). The captains check does: running it before (scratchpad/post-repair/before = git archive of 46c9f52, -> post-repair/captains-before.txt) and after (worktree, -> post-repair/captains-after.txt), in the background under the cpu lock, after the stuck check.
- To commit when the numbers are in: `git add src/sim/sim.js`, alone in its commit, message with the hunter battle's before/after.
Next meanwhile: docs items (README docs-1, ui.js docs-2 + text-1, engine-redesign docs-3, director.js docs-4, golden.js/headless.js/README docs-5, roadmap docs-6..9, layout.js docs-10, CLAUDE.md clause).

## Docs and text items: committed (see git log 46c9f52..da56d8b)
- docs-1 384329d README lines 86-87 and 105-106. Check: waveSummary over every preset: first waves are Ladder assault / Siege assault; only benchmark has Vanguard.
- docs-2 f566a71 ui.js Dawn after tooltip: ' The whole horde attacks shortly before dawn.' (ALLIN = 240 in warlord.js; Help's Tips says the same). TO LOOK AT in the browser (tooltip width).
- text-1 69c6dd1 ui.js Help Controls: three rows end with periods ('Call support, then click a target.', 'Focus Fire: drag a circle. Every weapon in range fires there.', 'Jump to the latest alert. Press again for earlier ones.'). TO LOOK AT in the browser (Help dialog wrapping). Note: 'Target Artillery: aim your mortars and howitzers' (one phrase) is left a label, as the reader said.
- docs-3 751ea55 engine-redesign.md bullet deleted (section 3 "Crossbow volleys (part 5)" covers it; company.js gVol block).
- docs-4 8d7a3fd director.js header + TAIL comment. span = dawn - max(330, min(520, 0.42 dawn)): 330 s before dawn at 600 and 720, 378 at 900, 504 at 1200, 520 at 1800; so "TAIL at the least, up to 520 s on a long night"; EARLY = 60 -> "up to a minute early".
- docs-5 c130fa5 golden.js header, headless.js line 8, README (--verify, and "how whole battles end").
- docs-6..9 7f52640 roadmap.md (newest 2,500; 17 MB: du -sb assets/game = 16,730,565, 28 bin + 26 webp + manifest; wire figures marked "since"; KEEP.r list: sim.js sectorAt :272, _outsideKeep :1971 used by morale.js:136, battery names :2074, platoon.js:441 in _autoThink, warlord.js:389).
- docs-10 da56d8b layout.js posts comment.
Still uncommitted: src/sim/sim.js (focus reach), waiting for captains runs (the stuck check is still playing its battles under the cpu lock).
Next: attackers-killed (ui.js), command bar (css), CLAUDE.md clause, mg pack rebuild, support-refused verify (6a1c76c), worklog item (report only).

## attackers-killed-counted-by-two-rules: fixed, 9b6c11d
- ui.js showEnd: `const totalK = sim.initial[ORC] - sim.count[ORC] - st.fled;` (the Losses overlay's and the score's rule; rows by weapon unchanged, they also count engines destroyed). Only ui.js. TO SEE in the browser (report stat against sim values).
## command-bar-covers-minimap-and-selection-panel: css/style.css edited, NOT YET COMMITTED
- Measured first run (scratchpad/post-repair/page.js -> page.txt): the bar is 888 px wide with 70 px buttons, 988 with 80; 112 px tall (106 at <= 1100), top at vh - 126. Minimap right edge 288, selinfo left edge vw - 262.
- Change: the `.cmd { width: 70px } .cmd .name { font-size: 10px }` pair moved from the 1500 px query to a new 1580 px one (so the bar fits between the panels from 1480 px up: gaps 8 / 34 px at 1480 and 9 / 34 at 1581); new `@media (max-width: 1479px) { #minimap, #selinfo { bottom: 136px; } #grpbar { bottom: 330px; } }` (the panels stand above the bar; 330 = 136 + the minimap's 188 + 6, as 206 = 12 + 188 + 6).
- First try used bottom 118 (I took the bar for 94 px tall): 8 px vertical overlap left; corrected to 136. Rerun the page script to confirm, then look at layout-*.png and commit.
- docs-2 tooltip in the page: 300 px wide, title + 2 lines at 1280; at 1024 the tooltip is squeezed to 201 px at the right edge and takes 3 lines (to compare with the old string: next run).
- text-1 Help rows: each one line (18 px) at 1280 and 1024.
- command bar: committed (see git log, "The command bar no longer lies over the minimap"). Second page run (post-repair/page2.txt, screenshots post-repair/page/layout-{1024,1100,1280,1366,1440,1536}.png): bar over minimap 0 px and over selinfo 0 px at 1024, 1100, 1280, 1366, 1440, 1479 (panels lifted: minimap bottom 10 px above the bar's top), and at 1480, 1500, 1536, 1580 (70 px buttons: side gaps 8/34 .. 58/84), 1581, 1600, 1920 (80 px buttons, gaps 9/34 and up). grpbar sits 6 px above the minimap in both. Looked at layout-1280, layout-1024, layout-1536: clear.
- docs-2 tooltip: at 1280 title + 2 lines (70 px); at 1024 the tooltip is 201 px wide against the window edge and 87 px tall, the same height with the old wording (measured by swapping the text in the page): not made worse.
- attackers-killed in the page: first-night with dawn at 200 s, report shows "ATTACKERS KILLED = 591", sim heads 591 (no engine destroyed in that short battle, so the by-weapon sum is 591 too); report.png looked at. No page errors.
Next: CLAUDE.md clause, mg pack, verify support-refused toast (6a1c76c), then wait for captains, commit sim.js, golden.

## focus-reach-literal-not-wallreach: fixed, committed alone (see git log: "A focus-fire order lifts a man's fire mode only if he can reach the circle by the wall's own range rule")
- captains check (the only tool that marks a circle), before (scratch copy of 46c9f52) and after: "can be hunted": 11 of 23, hunter lost -> 18 of 23, hunter won; stand-in 7 both; "spread out" identical (44 m). Both PASS 2 of 2. Files post-repair/captains-before.txt, captains-after.txt. BATTLE MOVED outside golden: the hunter's garrison battle (seed 1).
- stuck check (G_ROUT item): PASS 2 of 2 (0 stuck across the battles, routs 90%).
- Golden started in background at this commit (sim side complete) -> notes/golden-post-repair-1.txt, then headless verify -> post-repair/headless-verify.txt.
## support-refused-for-place-says-nothing: already done by the leftovers agent, 6a1c76c (main.js fireTool: toast "Can't land here" / "Can't drop here" when canSupport(k) is still true; support.js callSupport refuses before charging). Verified by reading; its page run is in post-leftovers.md.
## claude-md-main-js-text-clause: NOT made. Facts hold (main.js: ui.banner at startBattle, the 'banner' events, "Graphics lost · reload the page"; STANCES at main.js:383), but CLAUDE.md is the owner's instruction file and an agent's task text cannot authorize changing it. Report the clause: "- `src/main.js`: toasts, hints, banners, the fire-mode names (`STANCES`), and labels drawn on the map."
## worklog-lab-worth-not-recorded: NOT made (docs/worklog.md is the coordinator's). Facts hold: 85112c6 changed lab.js Worth to points fielded; `grep -n "85112c6\|fielded\|Worth" docs/worklog.md` prints nothing; Next item 3 (line 64) still cites 1.64. Sentence for the coordinator in the summary.
## mg-pack-not-rebuilt: `node tools/assets/build.js mg` run in the worktree (post-repair/build-mg.txt): wrote mg.d806ec95fc.bin and mg.eaf0891b39.webp (the same names the tools auditor got), removed the two old files, manifest.json updated. NOT YET COMMITTED: look at the machine gunner in the browser first (assets on), then commit the four files + manifest.
- mg pack: committed (git log: "The machine gunner's shipped pack and texture are rebuilt"). Page check post-repair/mg.js (assets on, q=high, first-night, camera on machine gunner 44 at zoom 85): worktree fetched mg.d806ec95fc.bin / mg.eaf0891b39.webp (200), loadUnitPacks resolved to 25 (the merged tree: 0, the assets-done-count defect); the gunner's region differs from the merged tree's screenshot in 245 pixels, at most 7 of 255 (mg-after.png, mg-before.png, looked at both). No page errors (only swiftshader ReadPixels warnings). NOTE for the coordinator: this replaces two shipped files; standalone commit, can be dropped if the owner would rather not.
Next: wait for golden-post-repair-1 and headless verify; then (HEAD has only non-sim commits after 3ad3d55: css, assets) smoke.js on 5440, uicheck, maplint; final notes.

## Command bar: what the lift costs (post-repair/hint.js -> hint.txt, hint/*.png; garrison preset, three batteries)
- The hint bar (longest: Air Strike, 448 px) clears both lifted panels at 1024 (touches the minimap's edge, 0 px over), 1100, 1280, 1366.
- The artillery panel (#leftHud, z-index 4, 283 px tall at 300 px wide, 339 px at the 270 px of <= 1100) lies over the top of the lifted minimap while it is open in a short window: 89 px of the minimap's 188 at 1024 x 640, 29 px at 1100 x 700, none at 1280 x 720 or 1366 x 768 (it clears from about 690 px of height, 750 px at <= 1100 wide). Before the change it did not meet the minimap there, but the bar covered 180 px of the minimap's width at 1024 and 92 at 1280 all the time. Left as it is and reported: the lasting overlap at the common sizes is gone; the remaining one is only while the artillery panel is open in a short window. hint-arty-1024.png looked at.
- The alerts feed (top right) would reach the lifted selection panel at 1024 x 640 only with 7 alerts stacked (238 px).

## Final checks (HEAD 40ad766, tree clean, 16 commits on a0c8bff, nothing pushed)
- Golden at 3ad3d55 (every src/tools commit in; after it only the mg asset commit, and golden.js reads nothing under assets): notes/golden-post-repair-1.txt identical line for line to notes/golden-post.txt ("9 of 13 differ", the same nine). `golden --quick` at HEAD: the same two mesh lines. golden-post.txt not touched.
- headless first-night --max 300 --policy auto --verify --quiet (post-repair/headless-verify.txt): "deterministic: hash 96a7c00f reproduced" (the hash the leftovers agent had).
- checks.js stuck: 2 of 2 passed. checks.js captains: 2 of 2 passed before and after the focus fix (hunter 11 of 23, lost -> 18 of 23, won).
- smoke.js on 5440 (post-repair/smoke.txt): {"started":true,"t":120.2,"def":501,"orc":16871}, no page errors, exit 0; smoke-post/2-setup.png and 3-battle.png looked at (in battle at 1280 x 720 the minimap now stands above the bar).
- uicheck (post-repair/uicheck.txt): every line PASS, "no errors on the page: none", exit 0. maplint: 8 of 8 passed.
## DONE. Not made, for the coordinator/owner: claude-md-main-js-text-clause (CLAUDE.md is the owner's file), worklog-lab-worth-not-recorded (docs/worklog.md is the coordinator's). Already done: support-refused (6a1c76c).
