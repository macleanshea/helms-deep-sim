# fix-sim-def-fire notes
Worktree /home/user/hd-wt/sim, branch part6-sim. Started at HEAD a87cb89 (81 commits past cb4870c).
Step 1: saved fixlist to notes/fixlist-sim-def-fire.txt; reading findings.
- hash-coverage-doc: reworded hash() doc comment in src/sim/sim.js. Commit 39f0506. Golden run 1 to follow (expect identical to golden-last.txt).
  golden run 1 (notes/golden-sim-def-fire-1.txt): every 'now' line identical to golden-last.txt (7 of 13 differ from baseline, as earlier agents left it). Neutral confirmed.
- Repro scripts copied to scratchpad/fsdf/*.mjs with imports pointed at the worktree. Added fsdf/focusnear.mjs (held infantry + circle on the horde in reach).
- focus-lifts-hold-everywhere: before fix, fsdf/focus.mjs: none 0 shots, focus far away 4001 shots (defect reproduced).
  Fix in sim.js _fire and _acquireDirect: fNear (circle within w.range*(eg?1.2:1)+f.r; mortar: center within w.range) lifts hold to 0;
  `own` keeps the man's fire mode; `rest` = his reach outside the circle (-1 Hold fire); kept target outside circle and within rest rejected;
  _acquireDirect(…, rest) narrows range to rest after the focus block. Checks: focus.mjs far circle 4001 -> 0 shots;
  focusnear.mjs Hold fire: in 2103/out 6341 -> in 2119/out 144 (out = circle spread). headless verify: hash 96a7c00f reproduced.
  golden-sim-def-fire-2.txt identical to previous (copied to golden-last). Committed (see git log). checks.js run in background -> notes/checks-sim-def-fire-focus.txt.
- arty-refused-mission-overwrites: setArtyTarget now skips a battery that cannot reach (artyReach) before writing its order or resetting reloads.
  fsdf/arty.mjs (garrison seed 1, Mortars battery, t=60-120): holdrefused before 58 rounds, mode 'target'; after 0 rounds, mode stays 'hold'. once 59 -> 59 unchanged.
  Golden run 3 queued (behind checks.js which holds the cpu lock).
  checks.js (full, ~30 min) partial: FAIL catapults (share 53%, limit 50%). Not from this area's commits: no tool path sets a focus
  in the catapult check (setFocus only at checks.js captains), and with focus null the code path is identical (golden identical). Earlier agents' battle changes moved it.
  golden-sim-def-fire-3 identical; checks.js full: 23 of 25, failed catapults (earlier agents) and keep (known); captains PASS 15 of 23. Committed arty-refused (git log).
- arty-reissue-reload-cut: setArtyTarget resets cd only when fresh (mode was not target, or a reload has passed since o.t); artyOrd entries get t: -1e9.
  arty.mjs reissue 165 -> 71 rounds, once 59 -> 59. verify 96a7c00f reproduced. golden-4 identical. Committed.
- ordermove-blockmove-keeps-task: orderMove clears gTask/gHomeX after the inf if/else when !auto && any (removed from slot loop).
  block2.mjs: block-move order gTask 3/gHomeX 1000 -> 0/-1. verify reproduced, golden-5 identical. Committed.
Next: keep-sectors-stale (battle-changing), then counterbattery-unfired-catapults (battle-changing), then browser checks.
- keep-sectors-stale: _keepSectors caches by structVersion (_keepSectV), doc comment reworded. keep.mjs early: wall 113/keep 128 at t=240 -> wall 0/keep 241 by t=120.
  verify reproduced; golden-6 identical. Committed. checks.js keep running -> notes/checks-sim-def-fire-keep.txt (before: OPEN keep, line in checks-sim-def-fire-focus.txt).
  checks keep after fix: identical to before (OPEN keep, same numbers per preset).
- counterbattery-unfired-catapults: _acquireIndirect skips catapults with fireT < 0. cb.mjs picks before t=20: 2 -> 0; cb300 still 16 picks by t=300.
  verify reproduced. golden-7: garrison no orders loss 1069.5 s 0/497 v 7910 -> loss 1056.5 s 0/497 v 7944;
  garrison stand-in win 1200 s 236/497 v 3614 -> win 1200 s 211/497 v 3885 (defenders -11%, attackers +7.5%). Others same. Committed; golden-last updated.
Next: browser smoke, uicheck, maplint.
- Browser: smoke.js -> no page errors, battle at t=120 def 501 orc 16871; 3-battle.png looks sane. uicheck: all PASS, no page errors. maplint 8 of 8 passed.
DONE: all 7 findings fixed. Commits 39f0506 828dcc2 4c8916f 876c84e c3127dc 3c20d5b f31bf77.
