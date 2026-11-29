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
