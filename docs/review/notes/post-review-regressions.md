# post-review-regressions: review of the last pass (lens: regressions), worktree /home/user/hd-wt/post, read-only

## Step 1 (start)
- Read `git log --stat 16ae7c5..HEAD` in /home/user/hd-wt/post. Next: read post-leftovers.md and post-repair.md, then each commit's diff with the code round it.

## Step 2: read both agents' notes and the diffs of all 25 commits (30dff5b .. 40ad766). Golden started in background -> notes/golden-post-review-regressions-1.txt
Read and found clean so far (by reading, with greps):
- 30dff5b SUPPORT def/drag: Sim ctor merges DEFAULT_OPTIONS.support (sim.js:52), buildPreset too (scenarios.js:527); options only come from buildPreset; headless `support.<k>` writes numbers. No reader of .def/.drag on SUPPORT left. OK.
- 8d2d221 centre -> center: `grep -rn centre src tools index.html css` leaves only tools/assets/prop.js (asset recipe key, different object). 7 readers all AP.center. OK.
- 8cdee6b defTotal: stats literal holds reinforced: 0, sim.stats never reassigned; scoreBattle callers (main.js, headless.js) pass a real Sim. OK.
- 0a28363 platoon.js: stats literal (sim.js:147-148) has autoMoves, ladderParties; _initPlatoons called once at sim.js:160 after it. OK.
- 9f252f5 / 46c9f52 checks.js: CAP = 4 exported sim.js:28, R.ARCHER = 1, G_ROUT = 2 (morale.js:13); morale.js import placed after sim.js/warlord.js imports. OK.
- a0b8a1a folded imports: fine.
- 6a1c76c toast: callSupport's only refusals after canSupport are reinforce/!canLand and supply off-map (support.js:95-97). Text is a fragment, matches "Can't place here". OK.
- a0c8bff tower alerts: k >= 0 there (k < 0 returns above); key null so no throttle change; checks.js:290 folds sector names. No other reader of old text.
- 174cc73 comment only. 5157bf1 tries: only maker of a transport is support.js:137. 7708737 done count: nobody reads the value (main.js, shots.js, smoke.js only await it).
- docs commits: TAIL/520/EARLY (director.js:44, 25), ALLIN 240 (warlord.js:23), Sim.hash() (tick, counts, defCombat, living units' i/x/y/hp) match the new wording.
- 3ad3d55 focus reach: same expression as `range` 30 lines below (el = eg ? 1 : 0); only main.js and checks.js captains call setFocus.
To settle by running: 9b6c11d (Attackers killed = initial - count - fled: a fled ENGINE raises fled without lowering count, sim.js:938 + kill():313), 72f9d53 (css at several widths, setup mode too), 40ad766 (mg files, manifest, sw.js), strings in the page.
