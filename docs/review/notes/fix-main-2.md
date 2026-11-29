# fix-main-2: running notes (worktree /home/user/hd-wt/app, branch part6-app)

Step 1. Read the task, the list (17 findings; saved as scratchpad/fixlist-main-2.txt) and
`git log cb4870c..HEAD` (6 commits by the main-1 stage, HEAD 9190186). Worktree clean.
Already covered by main-1 commits, to be re-checked in the code and reported, not redone:
 - main-preview-rebuild-in-battle  -> dad4da0 (preview-rebuild-mode-guard)
 - main-tool-drag-null             -> e51129d (drag-tool-canceled-throws)
 - main-wall-reach-duplicated      -> 9190186 (wall-range-bonus-dup)
 - main-focus-ring-nan             -> e51129d introduced `td` in the tool preview: check that the focus radius uses it
 - ui-fallback-button-everyone     -> owner's choice (rule 3): skip
Left to do in src/main.js (+ ui.js one line, README one sentence): main-auto-stale-simms, main-arty-cache-stale,
main-auto-gap-guard-dead, main-losses-legend-zero, main-selection-slot-reuse, main-end-report-reopens,
main-rain-reads-flash, main-alert-hint-stuck, main-auto-30hz-start (README is the tools team's file: comment in
main.js only, unless the finding cannot be fixed without it), main-dialog-clocks, main-dead-leftovers, main-toast-separators.
Scratch dir for scripts and outputs: scratchpad/fix-main-2/

Step 2. main-auto-stale-simms: FIXED, commit da9bc46. Re-derived: app.simMs was written only inside
`if (!halted && !sim.result)` in frame() and read by the Auto switcher on every frame. Change (src/main.js frame()):
dropped `app.simMs = simMs` from the stepping branch, added `app.simMs = simMs;` after the `if (app.mode === 'battle')`
block (local simMs is 0 on a frame that stepped nothing). Check: node --check; replica of the switcher
(scratchpad/fix-main-2/auto-replica.mjs old|new): 40 ms frames with simMs stuck at 12 step UP at 23.1 s and 45.8 s,
with simMs 0 step DOWN at 5.5 s (what paused frames now give).
Step 3. main-auto-gap-guard-dead: FIXED, next commit ("Auto quality counts at most one window's length..."). Re-derived:
rdt = Math.min(0.1, ...) so `rdt < 0.25` was always true; g.calm += now - g.w0 credited hidden time. Change: guard
dropped; `g.calm += Math.min(now - g.w0, 2600)`. Replica: 60 Hz 11.3 s then away 5 min: old "311.3 s UP to high",
new "no step"; 60 Hz still UP at 24.0 s; 300 ms frames still DOWN at 5.4 s; 30 Hz unchanged (DOWN 5.5 s, UP 65.7 s).
Next: main-arty-cache-stale (HUD tick in frame(): sim.updateArtillery() before ui.updateHud() in battle).

Step 4. main-arty-cache-stale: FIXED, commit 6c751ce. Re-derived: sim.updateArtillery() is called in the sim only at
set-up; in main.js from artyOrder, fireTool and refreshRangeCache. sim.arty is read inside src/sim only by
setArtyTarget (a player order) and is not in the hash. Change: frame() HUD tick, `if (app.mode === 'battle')
sim.updateArtillery();` before ui.updateHud(). Browser check to come (final script).
Step 5. main-losses-legend-zero: FIXED, commit b5b3a79. drawOverlay: the legend is the sum of sim.stats.lostDef, guard dropped
(sim.js: lostDef only ever counts up at a defender's death).
Step 6. main-selection-slot-reuse: FIXED, commit b8100e4. Writers of app.selection all replace the array (grep of src and
tools: main.js startBattle, backToSetup, recallGroup, box select, Escape, the frame filter). Change: `let selGenSrc, selGen`
beside the loop's variables; frame() takes sim.gen of each selected unit when the array's identity changes, before any
stepping; the `some` pre-test and the filter both test `sim.gen[i] === selGen[q]`.
Step 7. main-end-report-reopens: FIXED, commit after b8100e4 ("The battle report opens by itself once..."). ui.js showEnd
sets app.reportFor = sim; the 2.6 s timer in frame() tests `app.reportFor !== sim`; startBattle and backToSetup set it
to null so a finished Sim is not kept alive. The checker's optional `!ui.modalOpen()` was NOT added (the report would
then never open by itself if Help was up at that moment).
Next: main-rain-reads-flash (rainA and rainNow := app.env.wet), main-alert-hint-stuck, main-dialog-clocks,
main-dead-leftovers, main-toast-separators, main-auto-30hz-start (comment + README sentence); already-done ones to
verify in the browser script; then smoke.js and tools/uicheck.js.

Step 8. main-rain-reads-flash: FIXED, commit 9c3754c. drawOverlay `rainA = app.env.wet` (battle branch only; env.wet is set
earlier in the same frame from base.amb), frame() `rainNow = app.env.wet` (previous frame's value). env.wet is read
elsewhere only by renderer.js (uWet). To look at in the browser: night, during a bolt.
Step 9. main-alert-hint-stuck: FIXED, commit 4e255da. app.jumpAlert returns after the camera jump when a tool is armed.
Step 10. main-dialog-clocks: FIXED, commit 3984fae. app.halted (initial false) set in frame() where `halted` is computed;
marker age and app.rainT use app.halted in place of app.paused; slowT counts down only when not halted.
Step 11. main-dead-leftovers: FIXED, next commit ("Leftovers out of the overlay and the loop..."). Items 1-4, 6-8 as the
checker listed; (5) app.project kept; (9) src/render/perf.js untouched (the checker refuted it, and it is the render
team's file). Grep of src, tools, index.html, README.md, docs for simDt, rangeCache.key, noteAlert, homeView (used by
perf.js and tools/shots.js: kept), groupBounds (still imported: used twice more in main.js). eslint no-unused-vars on
main.js (config in scratchpad/fix-main-2/eslint.config.mjs): before 4 warnings (z, z, b, simDt), after none.
Next: main-toast-separators, main-auto-30hz-start, then the browser script (before = 9190186 extracted with git archive
to scratchpad/fix-main-2/base, after = worktree), smoke.js, uicheck.js.

Step 12. main-toast-separators: FIXED, commit 23fbaef. main.js armSupport "`${name} · none left`", cycleStance
"Fire mode · ${...}", placement label (drawOverlay setup branch) single spaces round each dot. Grep of tools, README,
docs: no tool reads these strings. Still to look at on screen (label wrapping/cramped): if cramped, restore the wide
spacing in the label only (a follow-up commit).
Step 13. main-auto-30hz-start: FIXED (wording only), next commit ("README and the loop's comment say what Auto does on a
30 Hz screen..."). src/main.js comment above g.best; README.md lines 242-244 (the tools team's file; no finding in
find-docs/verify-docs covers this sentence, so it was changed here, one sentence, own commit so it can be dropped at
merge). Replica: steady 30 Hz gives DOWN at 5.5 s, UP at 65.7 s, as the checker measured. No code change (owner's choice).
Already fixed by the main-1 stage, re-read in the code at HEAD:
 - main-preview-rebuild-in-battle: startBattle sets app.previewDirty = false; frame() rebuilds only in setup. (dad4da0)
 - main-tool-drag-null: pointerup 'place' returns unless app.tool === d.tool; 'tool' fires only if app.tool === d.tool. (e51129d)
 - main-focus-ring-nan: drawOverlay's `td` (drag only if kind 'tool' and this tool's) is used for the anchor, the focus
   radius and the air strike's direction. (e51129d)
 - main-wall-reach-duplicated: wallReach exported from sim.js, used in the firing line, rangeRings and the V overlay;
   golden identical per the main-1 notes. (9190186)
Skipped: ui-fallback-button-everyone (owner's choice: button to retreat(true), or reword the tooltip).
Browser: scratchpad/fix-main-2/repro.mjs <dir> <port> <out>; 'before' tree = git archive of 9190186 in
scratchpad/fix-main-2/base (port 5341, output before.out and before/), 'after' = the worktree (port 5342, after.out, after/).
The 'before' run was started at 18:50 and is waiting for /tmp/hd-browser.lock (other teams hold it).
Next: read before.out; run after; look at the screenshots; smoke.js (port 5340); tools/uicheck.js; final report.

Step 14. Browser, before (tree of 9190186, before-1.out) and after (worktree at 32ae4ae, after-1.out), sections LHBDCTFGI
of repro.mjs. Frames take about 2 s each here (software GL, shared CPU), so waits are counted in frames or app.clock.
 H simMs after a paused frame (set to 12): before 12, after 0.
 B artillery panel, first battery's 5 guns killed, no overlay: before row "5 guns · 100% ammo · 650 m" cachedN 5; after "Destroyed", 0.
 D selection [0,1], unit 0 killed and a spawn takes slot 0 (gen 1 to 2): before selection [0,1]; after [1].
 C losses legend with 6 dead and 40 landed (initial 497, defCombat 532): before "Defenders lost 0", after "Defenders lost 6" (losses-legend.png).
 T toasts: before "Fire mode: hold to 150 m", "Air Strike: none left"; after "Fire mode · hold to 150 m", "Air Strike · none left" (after/toasts.png, one line each).
 L placement label on the Deeping Wall: after "On the wall · 40 · 400 pts · over budget", reads well, not cramped (label-wall.png both dirs): kept.
 F G with Focus Fire armed: before the hint bar holds "Wall breached · center" 3 s later; after it holds the Focus Fire hint; camera jumped both times; with no tool the alert shows and clears.
 G marker (and slowT) behind Help: before (dur 1.5, 3 s of clock) markers 0, slowT 0; after (dur 0.5, 1.2 s of clock) marker still there, slowT 0.5 of 0.6; gone 0.8 s after closing.
 I bolt held at full: lit ambient 0.8, old formula gives rain 0, env.wet 0.84; before/rain-in-flash.png has no streaks, after/ has them.
 No page errors in either run.
Next: section E (report) before and after: `node repro.mjs <dir> <port> <out> E`; then smoke.js and tools/uicheck.js.

Step 15. Section E alone first came back "mode: setup": with the welcome dialog still open, startBattle's ui.hideModal()
runs the dialog's close hook (enterMode('sandbox')), which goes back to setup. Not a player's path (keys are swallowed
while a dialog is up); it is the same hook the checker named for perf.js:104. repro.mjs now clicks wlChallenge first in
every mode. Background job restarted (before E, after E, smoke.js, uicheck.js, each under /tmp/hd-browser.lock):
outputs in scratchpad/fix-main-2/{before-E,after-E,smoke,uicheck}.out. `node tools/golden.js --quick` on the worktree:
"all 6 identical" (no file under src/sim, config, scenarios, score, rng, render or map was changed by this stage:
git diff --stat 9190186..HEAD = README.md, src/main.js, src/ui/ui.js).
Next: read the four outputs; look at smoke-app/2-setup.png and 3-battle.png; final report.

Step 16. Section E (report), `repro.mjs <dir> <port> <out> E`: before {"openedByHand":true,"reopenedAfterClosing":true,
"opensByItselfWhenLeftAlone":true,"andAfterFightAgain":true}; after the same with "reopenedAfterClosing":false. No page errors.
Step 17. smoke.js on the worktree at 32ae4ae (port 5340): `{"started":true,"t":120.29999999999744,"def":501,"orc":16766}`,
"no page errors"; looked at smoke-app/2-setup.png and 3-battle.png: both sane (setup with the coach tip, night battle
with rain, tracers, HUD). tools/uicheck.js: 9 PASS lines, last "PASS  no errors on the page / none", exit 0
(scratchpad/fix-main-2/uicheck.out). scratchpad/fix-main-2/base (the extracted 'before' tree) removed; to rerun a
'before', `git -C /home/user/hd-wt/app archive 9190186 | tar -x -C <dir>`.
DONE. Commits (worktree /home/user/hd-wt/app, branch part6-app, nothing pushed):
 da9bc46 main-auto-stale-simms; 153e2ec main-auto-gap-guard-dead; 6c751ce main-arty-cache-stale; b5b3a79 main-losses-legend-zero;
 b8100e4 main-selection-slot-reuse; b38cc49 main-end-report-reopens; 9c3754c main-rain-reads-flash; 4e255da main-alert-hint-stuck;
 3984fae main-dialog-clocks; 58bc4a3 main-dead-leftovers; 23fbaef main-toast-separators; 32ae4ae main-auto-30hz-start (wording).
 Already fixed by main-1: main-preview-rebuild-in-battle (dad4da0), main-tool-drag-null (e51129d), main-focus-ring-nan (e51129d),
 main-wall-reach-duplicated (9190186). Skipped: ui-fallback-button-everyone (owner's choice).
For the owner: Fall Back button versus tooltip; whether Auto's start-up step down on a 30 Hz screen should be held back or
not stored; whether the report should stand down when Help is open at the 2.6 s mark (it replaces Help today).
Seen in passing, not on this list: in smoke-app/3-battle.png the HUD's "ATTACKERS · 14,323…" label is cut off with an ellipsis at 1280 px.
For the merge: 32ae4ae touches README.md (tools team's file), three lines round line 242.
