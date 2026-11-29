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
