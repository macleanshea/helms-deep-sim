# Verify: platoon.js / posts.js / morale.js findings (skeptic pass)
Step 1: reading src/sim/platoon.js in full, then morale.js, then sim.js call sites (orderMove, _toKeep, orderRetreat), support.js re-arm.
14 findings to verdict: rearm-no-exit, home-cleared-move-failed, retreat-keeps-task-home, party-recall-stale, merged-platoon-exempt, wall-never-returns, post-is-centroid, morale-cap-unbounded, party-picks-mortars, rout-bastion-mismatch, remnant-ignores-court, def-gstate-dead, isplatoon-unused, grid-consts-duplicated, platoon-comments.

## Read so far (by reading only, nothing run yet)
- platoon.js 1-483 full, morale.js 1-161 full, sim.js 150-240 (_spawnGroup, exempt rule line 198), 1830-1996 (orderMove, _blockMove, _toKeep, orderRetreat), support.js 1-75 (_supply).
- Code is as quoted in all 15 findings (line numbers match HEAD d053443).
- Preliminary (to be run): rearm-no-exit plausible (task-3 block returns before everything; only exit frac>0.8 && home>=0);
  home-cleared: _autoMove false on budget (>=2 solves per look) or orderMove fail, home cleared regardless at 380 and 450;
  retreat: _toKeep never touches gTask/gHomeX; party recall: P never pruned by orders; exempt: union never recomputes gExempt;
  wall-never-returns: return at 414 unconditional; gstate-dead: line 266 `!this.gAlive[g]` term is LIVE (after _remnant dissolves g), only the gState term is dead.
- grid-consts: WARNING for fix: platoon.js/company.js/etc import sim.js circularly; top-level `const DW = WORLD_W / DCS` with DCS imported from sim.js would hit TDZ at load. Need to check top-level uses.
Next: grep config (mortar cls, sz, DT), canPlace for mortars on walls, gState writers, ax/ay writers, then scratch scripts.

## Run 1: survey of shipped presets (scratch vp/survey.mjs; builds Sim per preset, no battle)
- merged-platoon-exempt CONFIRMED: platoonable DEF groups with gExempt=1 and >=5 men: first-night 18:5 19:5; siege-train 70:5 73:5 76:8 77:5; benchmark ten (5-8 men each). Matches the report.
  Golden battles (tools/golden.js BATTLES): first-night x2, garrison x2, three-hundred x2, benchmark 400 s. So this fix moves first-night and benchmark golden hashes.
- post-is-centroid: wall platoons whose centroid cell has mseg<0: three-hundred g36 (12 men), escalade g58 (27) g59 (17), siege-train g60 (7); 4 of 62 wall platoons. Matches the report. (elevD at centroid is 0 in all four.)
- ax/ay writers: platoon.js:238 (_assignSlots), sim.js:239 (spawn), 1907 (_blockMove), 1944 (_toKeep). So "every later order rewrites ax, ay" is true.
- el[] is 0/1 only (sim.js:242, 880, 1379), not the wall group.
- gState writers: morale.js 41, 104, 106, 116, 130 only. DEF only ever gets G_OK/G_SHAKEN (106 needs st===G_ROUT, which DEF never has).

## Run 2: rearm-no-exit CONFIRMED (vp/rearm.mjs, flood seed 1)
Platoon 86 (24 men, ground, all >70 m from cache at 988,518), ammo set to 3%, that cache left 6 points.
t=1 "Platoon going back for ammo" (task 3 -> 997,503), t=9 "Ammo cache empty"; t=20..380: gTask 3, home 1031,447 kept, frac 0.26, centroid 998,500 unmoved.
A second live cache (993,367; 150 pts) 133 m away is never used. With the reviewer's fix monkeypatched (vp/rearm_fix.mjs): t=23 task0 move home ok, gTask 0 afterwards. Fix works.
Extra edge noted (not in report): support.js:37 re-arms only men <=40%; a platoon whose re-armed frac ends in (0.775..0.8] stays in task 3 next to a live cache (rare; mixed-type platoons make it likelier).

## Run 3: instrumented flood seed 1 battles (vp/battle.mjs), three runs (~35 s CPU each)
- no retreat: ended t=794 wiped out. _autoMove ok by task [0,7,1,0] (7 wall shifts, 1 counter-attack, 0 returns home), refused for budget 0, orderMove failed 0. Matches report's 7/1/0.
  wall platoons with gTask 1, home set, >30 s since last shot and move: 86 group-seconds (groups 53,55,56) sampled each 1 s. Max DEF gBreaks 3, no negative morale. 4 ladder parties.
  => home-cleared-move-failed: the refused-move path did NOT occur in this battle (0 refusals). The defect is real by reading; reachability needs budget coincidence (2 solves used in the same look by parties/other platoons) or orderMove failing.
- general retreat at t=695.15 (just after the party look at 695.1): party-recall-stale CONFIRMED: t=701.1 ladder 1304 recall ordered 2 men whose anchors (ax,ay) were keep slots 927,647 / 929,646 back to the party's home 966,582, retreated=true.
## Run 4: retreat-keeps-task-home (vp/retreat.mjs, garrison, platoon 12, 20 men, 398 m from keep center, wall)
- gTask 3 + home + full ammo, orderRetreat(ids): all in keep by t=140; t=143.1 _autoMove task0 -> 975,312 ok; by t=260 mean distance back to 337 m. CONFIRMED.
- gTask 1 + home: platoon got ring slots (el=1), so the wall branch returned and it stayed. So for task 1/2 the walk-back needs court (ground) slots; for task 3 any level. As reported.
- With _toKeep patched to clear gTask/gHomeX of each man's group: stays (task 0, home -1).
- NOTE ordering: if wall-never-returns is fixed (wall platoons go home), every shifted platoon that falls back to the ring would walk out again unless _toKeep clears the state. The _toKeep fix must land with or before that one.

## Run 5: direct calls (vp/misc.mjs, vp/misc2.mjs, vp/post.mjs)
- home-cleared-move-failed CONFIRMED (garrison, platoon with gTask 3, home set, ammo full, _autoSolves=2 then _autoThink): task 3, home -1, 0 moving; three more looks with free budget: unchanged. Permanent.
  Better fix than the reviewer's: distinguish "no budget" (keep home, retry) from "orderMove failed" (give the post up, gTask=0) so a platoon whose home cannot be reached does not burn one of the two solves every look. See fix plan.
- morale-cap-unbounded CONFIRMED by forcing gBreaks: 4 -> morale 28; 5 -> 10; 6 -> -8; 7 -> -26 (state stays G_SHAKEN). In battle max seen 3 (flood x3). Reachability in play not shown.
- rout-bastion-mismatch CONFIRMED: 83 of 820 sampled ring-walk points (elevD 2) lie beyond KEEP.r+6 (max 86.9 m, KEEP.r 72). git: the `elevD !== 2` exemption was added to orderRetreat in 9dc3da5 (2026-11-27, bastions), morale.js line 137 dates from 9f2f504 and was not updated: drift, not design.
- party-picks-mortars CONFIRMED on synthetic state (empty map; 6 mortars 10-20 m along the walk from a standing ladder's head, 12 riflemen 22-32 m): _ladderParties makes 0 parties; with the battery excluded, 1 party. No shipped preset has a 6+ mortar battery on a wall (checked all 7), so goldens do not move.
- remnant-ignores-court CONFIRMED reachable: 2-man remnant (N0 8) in tier-0 court at 952,664 and 20-man platoon in tier-1 court 14 m away: _remnant merged them. Harm path: _deploy (flank turn) sends all to one tier with ord -1 (straight line, sim.js:1391-1404), men press against the wall until aux timeout and do not fire while S_MOVE. Docs say only "on their level" for remnants, so intent is not documented either way; low.
- post-is-centroid CONFIRMED: _autoMove(g, ids, gCx, gCy, 0) for escalade 58/59, three-hundred 36, siege-train 60: 0 destinations on a walk in all four (home cell elevD 0); with the member nearest the centroid as home: all destinations on a walk (27/27, 17/17, 12/12, 7/7). Extents are only 13-43 m, so these are ordinary platoons, not ring-wide ones.
- wall-never-returns: facts confirmed (0 task-0 moves in flood; return unreachable for el=1 platoons; gHomeX is recorded at line 413 and never used while on a wall, which shows a return was meant). Single commit 60a31ac wrote all of it; README and header mention a return only after re-arming; engine-redesign.md 6 lists it as general.
Next: copy src to scratch, apply all fixes there, run flood to see the wall-return fix behaves (no ping-pong), then grid consts / comments / dead checks.

## Run 6: fixes applied to scratch copies of src (vp/fx*, never the repo)
- fxA = home(_goHome helper) + rearm exit + party filter + _toKeep clear, WITHOUT wall return: first-night auto seed 1 hash a2c92072 == baseline a2c92072 (those four are inert where their paths do not run).
- fxW = wall-return only (else-branch in the wall block calling the same test as line 450): first-night auto seed 1: g3 shifts at t=275, is sent home at t=309 (34 s after the shift was ORDERED, i.e. on arrival: gFireT idle clock counts the walk and its new stretch is excluded by d<25), shifts again at 495. Result 38 survivors/4 defender routs vs 64/0 baseline (one seed, chaotic, not a balance measurement). Hash f7d80b8d.
  In flood seed 1 the wall fix did nothing: all 53 looks with task 1 + idle>30 s were platoons still walking (moving > 1/3 gate), so the reviewer's "105 group-seconds stayed where they had shifted" were men en route, not standing idle.
  => wall-never-returns: fact confirmed, but the proposed code fix is a rules change with a flaw (turns the platoon round on arrival). Recommend the doc/header correction in this pass; a real return needs an arrival-based clock and a "this stretch is quiet" test, plus re-tuning and re-recorded goldens.
- fxE = exempt recomputed for merged roots only: flips exactly the 16 groups found in run 1 (first-night 18,19; siege-train 70,73,76,77; benchmark 10), nothing else (394 DEF group rows compared).
- fxG = grid consts shared: sim.js exports DEF_CELL/DEF_W/DEF_H beside the existing LOSS_CELL/LOSS_W/LOSS_H (= OCS/OW/OH, already imported by engines.js), morale.js exports MAXG; platoon/company/support/engines import the full triplets. first-night 150 s hash 44a70561 == baseline. TRAP verified: deriving `const DW = W / DCS` at module top level from an imported DCS throws "ReferenceError: Cannot access 'DCS' before initialization" (sim.js imports these files before its own consts exist). Import all three names; never derive at top level.
- morale clamp: gMorale is read only by ui.js:493 (display) and sim.hash() covers tick/counts/x/y/hp only, so `if (m < 0) m = 0` changes no battle. The cap floor (28 for defenders) is a rules change: not recommended in a cleanup.

## Run 7: rearm-no-exit seen in an UNMODIFIED golden battle (vp/g9.mjs, three-hundred, seed 1, policy none)
t=281.1 platoon 9 (53 men, wall platoon at 967,352) "Platoon going back for ammo" -> 982,425; cache had 63 points; t=299.3 "Ammo cache empty" with the platoon at frac 0.74 (13 men still <=40%).
t=315..630: gTask 3, home 966,353 kept, standing at 981,423 (67 m off its wall), no cache alive; wiped out about t=675 still in task 3. Baseline hash at 700 s c22dc1af, 101 defenders.
With fixes fxA (rearm exit + _goHome + party filter + _toKeep clear): t=315.1 _autoMove task0 -> 966,353 ok; platoon back on its wall, shifts at 411. Battle diverges from there (hash 88d08683; garrison gone by 700 s vs 101 left in baseline: one seed, not a balance measurement, but the owner should look at matrix/checks after). So this fix MOVES the three-hundred goldens.
Also: baseline three-hundred to 700 s had 1 _autoMove refused for budget, so the refusal path of home-cleared-move-failed is reached in real battles (not shown for a home return specifically).
## Run 8: post-is-centroid fix (fxP: _anchor = member nearest centroid, used for the three home assignments and the mseg lookup): three-hundred seed 1 to 700 s hash c22dc1af == baseline. Low risk in practice.
## Run 9: fxA with general retreat at 695.15 in flood: 0 stale recalls; the only auto orders after the retreat go to points 71 m from the keep center (inside).

## Remaining verdicts by reading
- def-gstate-dead CONFIRMED: gState writers listed above; DEF never reaches >=2. At platoon.js:266 only the `this.gState[g] >= 2 ||` term is dead: `!this.gAlive[g]` is LIVE (true right after _remnant dissolved g, since `ids` still holds the old list). 446 `w ? w.range : 200` sits inside `if (w)`.
- isplatoon-unused CONFIRMED: grep of src, tools, index.html: only the definition (other hits are review notes under docs/review). main.js:624 repeats the test for a defender's group.
- grid-consts-duplicated CONFIRMED (see run 6 for the safe way and the TDZ trap). After the change engines.js no longer uses WORLD_W/WORLD_H and support.js no longer uses WORLD_H: drop those imports.
- platoon-comments CONFIRMED: THINK 20 x DT 0.1 = 2 s (line 37 says so); _remnant at 262 runs before the gAuto test at 263; party record at 342 has k, lx, ly.
Memory notes: none used (index lists UI-text/research/autonomy feedback only; not relevant to this step).
ALL 15 VERDICTS SETTLED. Final answer goes out via StructuredOutput.
