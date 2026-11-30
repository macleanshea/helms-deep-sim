# fix-xcut-sim-contract: running notes

Worktree /home/user/hd-wt/app, branch part6-app, HEAD be37bb8 at start. List: `node scratchpad/fixlist.js xcut-sim-contract` (20 findings),
saved as scratchpad/fixlist-xcut-sim-contract.txt.

## Step 1: what is already done (read git log cb4870c..HEAD here and on part6-sim, part6-render, part6-tools)

Already fixed in THIS worktree by earlier stages (re-read in the code, nothing to do):
- arty-panel-rows-bound-to-old-sim: 99ae256 (ui.js: artyRows/artyList rebuilt per Sim)
- arty-summary-never-refreshed: 6c751ce (main.js frame loop calls sim.updateArtillery() on the HUD tick in battle)
- losses-overlay-zero-after-reinforce: b5b3a79 (main.js Losses overlay prints the lostDef sum)
- report-breaches-count-gates: f8b46a7 (ui.js report row and score.js detail count kind 'wall' only)
- selection-no-generation: b8100e4 (main.js selGen beside the selection, prune tests gen)
- audio-incoming-unused: 5f34482
- main-unused-locals: 58bc4a3
- wall-reach-factor-duplicated: 9190186 (wallReach in sim.js, used at main.js:745, :799 and sim.js:1486)
- report-rounds-fired-vocabulary: 24fd358 ("Shots fired")

Fixed by another team on its own branch, in that team's files (not duplicated here, the branches would conflict):
- mine-props-never-removed: part6-sim 9b374db
- checks-stuck-float-modulo: part6-tools a9d2dd5
- fx-death-warg-branch-dead: part6-render 0a988c4
- fx-nan-test-and-extra-arg: part6-render d720326 (Number.isNaN) and renderer.js fx.fill has three arguments there
- tools-unused-imports: part6-tools 5d0980d
- tools-enum-literals: part6-tools 48fe9be (S_DONE), 7e96d37 (S_FLEE); CAP is exported on part6-sim (3e1884d). Left on part6-tools:
  tools/checks.js still has `d.role !== 1`? (to check) and `sim.occ[...] >= 4` at :170 (CAP is not exported on that branch yet).
- lab-base-garrison-cost-doc: part6-tools fd85d87
- matrix-usage-unknown-preset: part6-tools (matrix.js example names first-night,garrison and the default list is built from PRESETS)

To do here: start-check-ignores-strength (main.js), waveinfo-unread-fields (director.js), sim-fields-for-consumers-unread (sim.js, morale.js, platoon.js, support.js, score.js; tools/headless.js `|| 0` is the tools team's line).

## start-check-ignores-strength: FIXED (commit "Begin battle asks for a defender and an attacker as the sim counts them", see git log)
In code: main.js app.startBattle `real()` excluded only cls C.OBST. Changed to hasDef (DEF, cls not OBST and not CACHE) and hasOrc (ORC, (crew ? 0 : 1) + (carry || 0) > 0),
the rule of Sim.spawn/_per and ui.js `strength`. Units: ladder, ram, catapult have strength 0; tower 50 (carry); cache and crate are C.CACHE.
node --check ok. Browser check to do at the end (sandbox with a cache only / catapults only should toast, not start).

Next: waveinfo-unread-fields (director.js), then sim-fields-for-consumers-unread, then full golden, then smoke + uicheck.

## waveinfo-unread-fields: committed c010665, golden PENDING
Callers (ui.js updateHud, main.js "what is still to come" label, main.js minimap chevrons) read W, k, name, phase, reserve, sector, next.forming, next.in, next.sector.
grep of src, tools, docs, index.html, README.md and of the other three worktrees' tools: nothing reads eta, lullS (tools/headless.js reads sim.dir.lullS), next.name, next.note.
Changed src/sim/director.js waveInfo(): dropped those four, comment now lists sector. node --check ok.
Golden: /tmp/hd-cpu.lock was held by another team's checks.js for 15+ min, so the run is queued on a snapshot of the commit
(git archive HEAD src tools docs/baseline package.json -> scratchpad/snap-xsc-1), output -> notes/golden-xcut-sim-contract-1.txt.
If any line differs: git revert c010665 and report skipped.

Next: sim-fields-for-consumers-unread. Plan (merge-safe): part6-sim rewrote the line next to platoon.js `this.stats.autoMoves = 0; this.stats.ladderParties = 0;`
(_initPlatoons), so deleting that line here would conflict on merge: leave it, report it as left.

## sim-fields-for-consumers-unread: committed 4ba8c2e, golden PENDING (partly fixed)
Re-derived by grep over src, tools, docs, index.html, css, README.md and the other worktrees' tools: stats.startDef (sim.js only), stats.pinnedDef (sim.js, morale.js only),
support[k].max (sim.js only) have no reader. routsDef, reinforced, reformed were created with `x = (x || 0) + 1`.
Changed: sim.js constructor (stats initializer: -startDef, -pinnedDef, +routsDef, reinforced, reformed, autoMoves, ladderParties; support: -max; the start count fills startOrc only),
morale.js (pinned alert line: the pinnedDef sum is gone; routsDef++), support.js (reinforced++), platoon.js (reformed++), score.js (st.reinforced), tools/headless.js:71 (routsDef without `|| 0`;
one token in the tools team's file, no hunk of part6-tools is near it).
LEFT: platoon.js _initPlatoons still does `this.stats.autoMoves = 0; this.stats.ladderParties = 0;` (now a repeat of the initializer). part6-sim rewrote the comment on the next line
(this.parties = new Map(); ...), so deleting the line here would be a merge conflict. Delete it after the branches are merged.
No rand() call added, moved or removed; stats and support are not in hash(). node --check ok on the six files.
Golden queued on snapshot scratchpad/snap-xsc-2 -> notes/golden-xcut-sim-contract-2.txt (8 jobs waiting on /tmp/hd-cpu.lock when queued).
If a line differs: git revert 4ba8c2e, report skipped.

Next: browser checks (start-check Playwright script on a port 5341-5349, smoke.js on 5340, uicheck), then read the two golden outputs.

## Browser check of start-check-ignores-strength (scratchpad/xsc-startcheck.js, output notes/xsc-startcheck.txt)
Sandbox, empty preset, groups pushed into app.setup.groups, app.startBattle(), ten steps:
before (original checkout): cache+uruk -> battle, Defeat at 0.5 s; rifle+catapult and rifle+ladder -> battle, Victory at 0.5 s; rifle+tower, rifle+uruk -> battle goes on; wire+uruk -> toast.
after (worktree 4ba8c2e): cache+uruk, rifle+catapult, rifle+ladder -> stays in setup with the toast "Place at least one defender and one attacker"; rifle+tower, rifle+uruk -> battle goes on; wire+uruk -> toast. No page errors.

Next: smoke.js on port 5340, look at screenshots, uicheck; then the two golden outputs (still queued behind /tmp/hd-cpu.lock).

## Checks done (final state HEAD 4ba8c2e)
- golden on snapshot of c010665 (waveInfo): all 13 identical, exit 0 (notes/golden-xcut-sim-contract-1.txt)
- golden on snapshot of 4ba8c2e (stats fields): all 13 identical, exit 0 (notes/golden-xcut-sim-contract-2.txt)
- node: new Sim(first-night): stats.routsDef/reinforced/reformed/autoMoves/ladderParties all 0, no startDef, no pinnedDef, support.air = {left, ready, cd, cost}; scoreBattle on a forced win gives a number (1050).
- smoke.js on 5340: {"started":true,"t":120.2,"def":501,"orc":16766}, no page errors; screenshots 2-setup.png and 3-battle.png looked at: setup panels and wave list normal, battle HUD shows "Wave 1 of 4 · Ladder assault / Next wave in 00:46" (the waveInfo fields still read).
- uicheck: 9 PASS, exit 0 (notes/xsc-uicheck.txt)

## Final state: three commits here (8c0dd86, c010665, 4ba8c2e). Nothing left to do on this list in this worktree.
Left for after the merge: platoon.js _initPlatoons' repeat zeroing of autoMoves/ladderParties; tools/checks.js `d.role !== 1` -> R.ARCHER and `occ[...] >= 4` -> CAP (CAP is exported on part6-sim only).
