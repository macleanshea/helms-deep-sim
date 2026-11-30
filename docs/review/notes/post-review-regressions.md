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

## Step 3: runs (HEAD 40ad766, worktree clean, nothing changed by me)
- Golden: notes/golden-post-review-regressions-1.txt identical line for line to notes/golden-post.txt (9 of 13 differ against golden.json, the same nine).
- `node tools/headless.js --preset garrison --max 300 --policy auto --verify --quiet`: "deterministic: hash 5e753be5 reproduced".
- maplint: 8 of 8 passed. eslint: 0 errors, 20 warnings (19 no-use-before-define + headless.js `stats`), same as the leftovers agent recorded.
- 9b6c11d Attackers killed: scratchpad/post-rr/killed.mjs (first-night, auto; to dawn and with rout=0.6): new total = the non-engine attackers killed aloud exactly (2697 and 1730); the old sum was 5 more (5 engines). No engine fled in either (engine groups are morale-exempt, sim.js:207 d.sz > 0, so an engine flees only in the 14 s of the horde's rout). The fled-engine doubt is NOT established; dropped.
- 40ad766 mg files: names equal sha256(content).slice(0,10) (d806ec95fc, eaf0891b39), manifest names them, nothing else names the old two.
- 72f9d53 css: scratchpad/post-rr/layout.js (before = merged tree on 5451, after = post on 5450; garrison battle, a control group set, T and V pressed) -> post-rr/layout.txt, screenshots post-rr/layout/. First line in: after, 1366 x 657: artillery panel (bottom 349) lies over the control-group bar 94 x 24 (all of it: grpbar is 303..327) and over the minimap 276 x 16. Waiting for the rest.
- Stale comment seen: src/map.js:363 still says "where troops muster in the outer court (posts.court)"; da56d8b changed layout.js to say the men muster at courtMuster. Comment only (map.js source is not hashed).
Next: read layout.txt in full, look at screenshots; smoke.js on 5452 and uicheck on a port in 5450-5459 under the browser lock; then StructuredOutput.
