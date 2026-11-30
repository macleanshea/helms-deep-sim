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

## Step 4: FINDING 1 (72f9d53, css/style.css:380-383, the lift of #minimap/#selinfo/#grpbar under 1480 px)
Measured (post-rr/layout.txt; "after" = post on 5450, "before" = merged tree on 5451; garrison battle, control groups 6 and 7 set, T pressed, then V):
- #leftHud is top 66; the artillery panel (3 batteries) ends at y 349 (405 at <= 1100 wide); with the Weapon Range key under it (7 rows, no selection) at y 507 (563). The panel stays open after Escape (only its x closes it), so this is a lasting state.
- After the lift the minimap's top is vh - 324 and the control-group bar is vh - 354 .. vh - 330 (before: vh - 200 and vh - 230 .. vh - 206). #leftHud is z-index 4, the two are z-index 3: the HUD lies over them and takes their clicks.
- Artillery panel alone, after: 1366 x 657 over grpbar 94 x 24 (all of it) and minimap 276 x 16; 1280 x 633 grpbar all, minimap 276 x 40; 1440 x 700 grpbar 94 x 3; 1024 x 640 grpbar all, minimap 270 x 89; 1280 x 720 and 1479 x 720: 0. Before, same windows: 0 everywhere (1366 x 657, 1280 x 633, 1280 x 720 measured).
  So the artillery panel alone now covers the control groups under 703 px of window height (before: under 579) and the minimap under 673 (before 549), at 1101..1479 px wide; 56 px more at <= 1100 wide.
- Artillery panel + Weapon Range key, after, at 1280 x 720 (the tools' own viewport): over minimap 276 x 111, over grpbar all (screenshot post-rr/layout/after-1280x720.png looked at: the key covers the top 60% of the minimap). Before at 1280 x 720: minimap 0, grpbar 94 x 17. At 1280 x 633 before: minimap 276 x 74 (so the two panels together already met the minimap in a short window; the commit moved the meeting up by 124 px).
- What the commit gained stands: before, the bar covered 92 x 112 px of the minimap at 1280 wide, 49 x 112 + 23 x 112 of the selection panel at 1366; after, 0 at every width measured.
- The repair agent's note (post-repair.md "what the lift costs") gives the minimap at 1024 x 640 and 1100 x 700 only, says "none at 1280 x 720 or 1366 x 768", had no control group set (grpbar null) and did not try the key under the panel.
Fix (one of): in the same query, keep the HUD above what was lifted: `#leftHud { max-height: calc(100vh - 66px - 362px); }` with `#artyPanel { overflow-y: auto; min-height: 0; }` (flex column: the panel scrolls, the key is pushed no further); or lift only where there is height for it (`@media (max-width: 1479px) and (min-height: 720px)`), which leaves the bar over the corners in short windows as before. For the coordinator/owner to choose. Not a battle change.
Still running: the "before" half of layout.js (holds the browser lock), `checks.js captains` under the cpu lock -> post-rr/captains.txt. Then smoke.js on 5452 and uicheck (--port 5453).

## Step 5: more runs
- layout.js finished ("before" half stopped by my own 900 s limit after 1440 x 700; enough). Before, artillery panel alone: 0 over minimap and grpbar at 1366 x 657, 1280 x 633, 1280 x 720, 1440 x 700. Before, panel + key: 1280 x 720 grpbar 94 x 17, minimap 0; 1440 x 700 grpbar all, minimap 276 x 7; 1280 x 633 minimap 276 x 74.
- `checks.js captains` on the worktree (post-rr/captains.txt, 7 min): "killed 18 of 23 (the stand-in, not hunting, 7) ... the hunter won", spread 44 m, 2 of 2 passed: the "after" figures of 3ad3d55's message reproduced. (Before figures read from post-repair/captains-before.txt: 11 of 23, the hunter lost.)
- smoke.js on 5452 (post-rr/smoke.txt): {"started":true,"t":120.3,"def":501,"orc":16871}, no page errors, exit 0 (assets on: the rebuilt mg pack and texture loaded without a 404). smoke/3-battle.png looked at.
- uicheck on 5453 running -> post-rr/uicheck.txt (first five lines PASS).
Verdict so far: one finding (72f9d53, the lifted panels under the left HUD), one stale-comment nit (map.js:363 after da56d8b). Every other commit: no regression found.

## Step 6: last runs and the result
- uicheck on 5453 (post-rr/uicheck.txt): every line PASS, "no errors on the page", exit 0.
- Tried a cure for finding 1 in the page only (post-rr/fixtry.js, rule injected with addStyleTag, worktree untouched; post-rr/fixtry.txt): `@media (max-width: 1479px) { #leftHud { max-height: calc(100vh - 428px); } #artyPanel { min-height: 0; overflow-y: auto; } #overlayKey { flex: none; } }` gives 0 px over the minimap and the control groups at 1280 x 720, 1366 x 657 and 1024 x 640 with both panels open, but the artillery panel is then squeezed to 132, 69 and 52 px of its 281 (337) px and scrolls. With the panel alone the cap leaves it 292 px at 720 (whole), 229 at 657, 212 at 640. So the cap cures the overlap at the price of a scrolling panel in short windows: a choice for the coordinator/owner, not an obvious repair. (The run's last screenshot was cut off by my own time limit; the three lines above are in.)
- Worktree: HEAD 40ad766, `git status --short` empty. I changed nothing, committed nothing.
## DONE. Findings: (1) 72f9d53 css/style.css:380 the lifted minimap and control groups under the left HUD (medium, measured); (2) src/map.js:363 comment left saying troops muster at posts.court after da56d8b (low, comment). All other commits: no regression found; golden identical; garrison verify reproduced (5e753be5); maplint 8 of 8; eslint 0 errors; smoke and uicheck clean; captains figures of 3ad3d55 reproduced (18 of 23, hunter won).
