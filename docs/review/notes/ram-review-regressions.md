# ram-review-regressions (skeptic, lens: regressions)
Scripts/outputs: scratchpad/ram/reg/. Read only under /home/user.
## Step 1: read the diff, the fix notes, the measuring notes
- Read: commit c6134b6 (git show), notes/ram-fix.md, ram/w1/guard.mjs, src/sim/engines.js _crewStep (l.100-131), src/sim/sim.js canEnter (l.386-404), _move (l.500-540), revsim/fuzz.mjs.
- before tree /home/user/helms-deep-sim HEAD 4d81251: src/ and tools/ identical to f966b34 (git diff f966b34 HEAD --stat: docs only). after = /home/user/hd-wt/ram c6134b6, clean.
- Diff by reading: canEnter's only other callers pass raw = true or nothing (company.js 172, 269; sim.js _move): `raw !== 2` leaves them as they were. Wire test `!raw` is the same for 1/2/true.
  way[] is static (sim.js l.58, T.ROAD cells: causeway and rear ramp). Engine's cell index: no bounds risk that throws (typed array read, undefined !== 0/1 -> raw 1).
- THOUGHT TO TEST: raw 2 is passed whenever way[c1] === way[engine's cell]; that is also true for a man ON the causeway whose engine is on the ground below (ladder passing under the
  causeway's side): he would now step DOWN off the walled side up to STEP 3.3 m; and for a man below whose engine is on the road: UP to 3.3 m. Commit says "a place over the causeway's side is still not taken".
## Step 2: my census script ram/reg/cens.mjs (independent of guard.mjs)
- node cens.mjs <tree> <preset> <seed> <none|auto> [max] [LOG n]: wraps _crewStep; counts cell changes inside _crewStep that the STRICT rule canEnter(c0,c1,sz,true,true) refuses, by reason
  (cliff, block, wall, step, way, big) and branch (P in place / W walking); roadway-side moves up/down, largest dz, engine on road or not; carrier-ticks standing in elev/cliff/orcBlock cells;
  shoves between crew steps that STRICT refuses; released on the walk without climbing; NaN scan each 50 ticks.
- first run, after tree, first-night 1 none: hash d69ec310; ladder bad wayP 6 (all DOWN off the road's foot at (196,148)->(197,14x), 0.97 m, engine on ground), ram wayP 4 (UP at (192,149)->(193,149) 1.06 m), stand {} for all.
- chain1.sh started (background): cens after on 12 battles -> ram/reg/cens-after-<preset>-<seed>-<policy>.txt, progress1.txt.
Next: while it runs, read map cells of the causeway (heights of its sides), build a synthetic A/B for the step-down/step-up case.
## Step 3: map survey and a constructed A/B (no battle)
- ram/reg/sides.mjs <tree>: every (road cell, 8-neighbor off-road cell) pair: 98 open both ways under the strict rule; 76 refused by strict and OPEN BOTH WAYS under raw 2; 5 open upward only under raw 2; 295 refused either way.
  So raw 2 opens 81 pairs: |dz| 0.9-1.0: 4, 1.0-1.5: 22, 1.5-2.0: 19, 2.0-2.5: 12, 2.5-3.0: 11, 3.0-3.3: 13; front causeway gx 193-200 and the rear ramp gx 258-268.
- ram/reg/cellz.mjs <tree> gx0 gx1 gy0 gy1: prints type and cz. Confirms the fixer's cells: (192,148) -0.42 -> (193,148) 0.35 = 0.77; (192,149) -0.48 -> (193,149) 0.58 = 1.06.
- ram/reg/synth.mjs <tree> <engine> ex ey ux uy [n] [secs] (V=1 for a per-second trace): blank map, garrison told to hold fire, one engine and n uruks placed by hand; counts cell changes
  inside _crewStep that the strict rule refuses. Output ram/reg/synth-out.txt.
  (a) ladder on the ground at (798,618) cell (199,154) z -0.68, six uruks on the causeway at (794.5,618) cell (198,154) z 2.45:
      BEFORE: 0 crossings in 8 s (6 assigned, crewPts 2). AFTER: 4 carriers step DOWN the walled side, dz -3.13 m, in the in-place branch (t 2.2, 3.4, 4.8, 5.1).
  (b) ram on the causeway at (784,618) cell (196,154) z 2.19, eight uruks on the ground below at (778.5,618) cell (194,154) z -0.39:
      BEFORE: 0 crossings; all 8 stay below, 3-5 of them counted in place from below (crewPts 3-5), the ram creeps. AFTER: 7 carriers step UP the walled side, dz 2.04 to 2.64 m, in place.
  => the commit's "a place over the causeway's side is still not taken" holds only when the ENGINE is on the other kind of ground from the place. Hands joining from the other side of a walled side
     0.9 to 3.3 m high cross it both ways (81 cell pairs). Fixer's note LEFT (3) names the upward case only, as never seen in probes.
## Step 4: census over real battles, AFTER tree (ram/reg/cens-after-*.txt), so far 8 of 12
- every one: bad = way (in place) only; no wall, cliff, block, step, big; no shove the strict rule refuses; nan 0; stand: only "wall" for ladders (flood 22 auto 247 ticks, 300 s1 none 63, 300 s2 auto 109; endWalk 2/1/1), no cliff, no block.
- roadway-side moves a battle: ladder 2-19 (down off the road's foot, 0.97-1.07 m), ram 4-8 (up at the mouth, 1.06 m). Largest in any battle 1.07 m. Hash three-hundred s1 none 5b81727f = the fixer's.
- chain2.sh queued behind chain1: fuzz after (12 battles, ram/reg/fuzzc.mjs = revsim/fuzz.mjs + carrier census) -> fuzz-after.txt; headless --verify flood s22 auto, siege-train s1 none max 700;
  maplint; checks crews (after); then cens on the BEFORE tree for the same battles (+ first-night none) -> cens-before-*.txt. progress2.txt.
Next: read results; timing (benchmark first 400 s, both trees, alternating); origin question (crew trace on base cb4870c vs final vs ram, seed 22); commit-message numbers.
## Step 5: commit message against the files (no battle run)
- node ram/w1/summary.mjs ram/w1 before|after|base: totals as the commit says (14/15/21 wins; ram at the gate 20/27/26; 4.89 -> 8.00 (8.00); 4.94 -> 7.46 (8.00); 0/29/30 battles with 7+; 681.5/651.0/655.9 s; breached 8/13/4).
- ram/w1/tree-after vs the commit: code identical once comment lines are stripped (diff run); ram/w1/tree-before/src identical to /home/user/helms-deep-sim/src.
- ram/golden-1.txt: the six moved lines are the commit's; my own cens runs reproduce the new hashes: first-night none d69ec310, garrison none 1d493163, garrison auto e5d375b3, three-hundred none 5b81727f,
  three-hundred s2 auto 29207a9e; flood s22 auto 8dda3609 = out-after-s22.json's hash.
- base cb4870c lacks c042db4 and ca0c33f (git merge-base --is-ancestor); its _crewStep moves the man with no test (engines.js l.118). Final tree has ca0c33f.
- ram/reg/ramtrace.mjs <tree> <seed> [t0 t1] written (my own trace for the origin question; not yet run).
## Step 6: census AFTER, all 12 battles (node ram/reg/sumcens.mjs after) and fuzz AFTER (ram/reg/fuzz-after.txt)
- Census after, 12 battles (garrison none/auto s1, three-hundred none s1 / auto s2, escalade none/auto s1, siege-train none/auto s1, flood auto s22 / none s3, first-night auto s1, benchmark none s1 to 1200 s)
  and every kind of engine (ladder, ram, tower, catapult): cell changes inside _crewStep the strict rule refuses = roadway side only, in place only: ladder 2-19 a battle (down, <= 1.07 m; 1-2 up at 1.06 in escalade
  and 300 s2), ram 0-20 (up, 1.06 m), tower 0, catapult 0. wall 0, cliff 0, block 0, step 0, big 0. Shoves the strict rule refuses: 0. nan 0. Standing in cliff or orcBlock cells: 0.
  Standing in elev cells: ladders only, flood s22 auto 247 ticks (endWalk 2), 300 s1 none 63 (1), 300 s2 auto 109 (1); to compare with before.
- Fuzz after, 12 battles (random orders and support calls, 300-700 s; presets garrison x2, three-hundred, first-night, escalade, siege-train x2, flood x2, blank map + hand-placed engines x2, benchmark):
  err null in all 12; no nan/offWorld/crewNaN; carriers' bad moves = way only, largest 1.07; viol orcGroundLevelInWallCell (NOT carriers: crewOf < 0) 2-30 in the 9 battles with breaches; crew stand.wall 2530 in three-hundred s2.
  Both to compare with the same fuzz on the before tree (chain3.sh).
- chain3.sh queued: fuzz before (12) -> fuzz-before.txt; timing benchmark --max 400 x3 each tree alternating -> timing.txt; ramtrace base/final/ram seed 22 -> ramtrace-<tree>-s22.txt.
- chain4.sh queued: EXPERIMENT in a scratch copy ram/reg/tree-cap (= the fixed tree's src with the waiver capped: `(raw !== 2 || dz > 1.6 || dz < -1.6)` in canEnter): synth (a),(b) -> synth-cap.txt;
  cens flood 22 auto, three-hundred 1 none, garrison 1 none -> cens-cap-*.txt (expect the same hashes as after: 8dda3609, 5b81727f, 1d493163, since no real move exceeded 1.07 m).
## Step 7: determinism, maplint, checks crews (after tree, run from /home/user/hd-wt/ram; outputs in ram/reg/)
- headless --preset flood --seed 22 --policy auto --verify: "deterministic: hash 8dda3609 reproduced" (= my cens run and the fixer's out-after-s22). verify-flood.txt
- headless --preset siege-train --seed 1 --policy none --max 700 --verify: "deterministic: hash 0595788a reproduced". verify-siege.txt
- node tools/maplint.js: 8 of 8 passed (maplint-after.txt). node tools/checks.js crews: 2 of 2 passed: edge 8 s (limit 45), 0 of 488 never crewed, median set down 12%; stranded 44 s (limit 120), 0 (checks-crews-after.txt). Same as the commit says.
## Step 8: census BEFORE (node ram/reg/sumcens.mjs before; cens-before-*.txt, 13 battles)
- bad {} in every battle and kind (the guard refuses everything, as built). Hashes = the golden's "was" hashes (d10ab323, 60d5a5f6, 551d4575, a5d18418, 574c9e58, 5497d5a9): the wrapper does not disturb a battle.
- Standing in elev cells while crewing (ladders only): before: three-hundred s1 none 1511 ticks (endWalk 6), escalade s1 auto 509 (4), siege-train s1 auto 2 (0); after: flood s22 auto 247 (2), 300 s1 none 63 (1), 300 s2 auto 109 (1).
  Present in both trees, in different battles; entries are moves the strict rule allows (no 'wall' under bad, no shove): the stair/portal route the fixer described, not the guard. Not made worse: 2022 ticks/10 men in 13 battles before, 419/4 in 12 after.
- Ram carriers' walking ticks before -> after: three-hundred s1 none 7962 -> 1319, garrison s1 auto 10520 -> 1909, siege-train s1 none 1677 -> 891, flood s22 auto 3401 -> 223: the commit's four figures, reproduced by my own counter.
Next: chain3 (fuzz before, timing, ramtrace), chain4 (cap experiment).
## Step 9: fuzz BEFORE (ram/reg/fuzz-before.txt, same 12 battles and seeds)
- err null in all 12; carriers' bad {} (guard). viol orcGroundLevelInWallCell (men NOT on a crew) is in the before tree too: 5,6,1,0,21,16,0,8,0,15,1 (73 samples in 12 battles) against after 16,14,6,9,30,20,0,2,0,6,3 (106):
  battles with breaches, differing battles (three-hundred s2: 1 breach before, 2 after; siege-train s5: 1 v 3). Old, not from this change: the change touches only the roadway line, and the elev test in canEnter is as it was.
- crew stand.wall: before 1157 (three-hundred s2), 228 (flood s6); after 2530 (three-hundred s2). In both trees.
- benchmark s10 to 300 s: the same hash ee51562d in both trees (as golden says for the first 400 s).
## Step 10: timing, the origin trace, the cap experiment
- timing.txt: headless --preset benchmark --max 400 --quiet, alternating before/after x3 (same battle, hash 25ef0340 in all six): before 3.82, 3.78, 4.20 ms a step; after 3.74, 3.83, 3.69. No slower (machine loaded, noise ~10%).
- ORIGIN (my own ramtrace.mjs, The Flood seed 22, stand-in commander, 585-640 s; ramtrace-<tree>-s22.txt):
  base cb4870c (no guard): every slot in place and moved on 551 of 551 ticks; crew 8 throughout; pace 2.5-2.7 m/s; 28 m from the gate at 640 s.
  final (helms-deep-sim, guard of ca0c33f): slots 0,2,4,6 first refused at 594.0, 594.8, 595.6, 596.2 s (18-20 refused ticks each), then walking 443, 435, 427, 419 ticks; crew 4 from 600 s; pace 1.3 m/s; 83 m at 640 s.
  ram c6134b6: crew 8 (7 once at 620 s), pace 2.4-2.7, 31 m at 640 s; left-hand slots walking 1, 0, 0, 0 ticks.
  => MADE BY THE REVIEW (the guard), not old. Agrees with the fixer's trace figures (551 ticks, 28 m, 83 m).
- CAP EXPERIMENT (scratch copy ram/reg/tree-cap; nothing under /home/user touched): waiver capped at 1.6 m. synth-cap.txt: (a) 0 crossings, (b) 0 crossings (as the before tree).
  cens-cap-*: flood s22 auto 8dda3609, garrison s1 none 1d493163, three-hundred s1 none 5b81727f: the SAME hashes as the uncapped repair. So a cap costs those battles nothing and closes the 0.9-3.3 m crossing.
Next: cens after on the flood seeds where the ram's crew is shot down on the causeway (6, 12, 20: replacements could be drafted from below) + garrison s2 auto + three-hundred s3 none -> cens-after-*.txt.
## Step 11: five more census battles on the after tree (cens-after-flood-{6,12,20}-auto.txt, cens-after-garrison-2-auto.txt, cens-after-three-hundred-3-none.txt)
- Hashes flood s6 4b029028, s12 7c42eb3a, s20 7e8e19d6 = the fixer's out-after hashes (with s22: 4 of its 30 after-battles reproduced bit for bit).
- All five: bad = way (in place) only; wall/cliff/block/step 0; shove {}; nan 0.
- flood s20 auto: ladder way moves 19 (17 down, 2 up), LARGEST 1.25 m: 187.0 s ladder#729 slot 3, man on the road (196,149) z 0.75 -> ground (197,149) z -0.50, engine on the ground at (197,148), he had been
  WALKING at his place one tick earlier (d 4.41 m): the "joins from the other side of the walled side" case happening in a real battle, at the causeway's foot. 9 of the 19 were by men walking within the last 3 s.
  So the commit's "none over 1.07 m" is true of the five battles it names, not of its own 30-seed batch.
- ca0c33f is the commit that put the canEnter test into _crewStep (git show ca0c33f -- src/sim/engines.js); c042db4 did not touch that line. Commit message's attribution is right.
- Trees untouched: git status clean in /home/user/hd-wt/ram, /home/user/hd-wt/base, /home/user/helms-deep-sim; main tree src/ and tools/ still equal f966b34.
## CONCLUSIONS (what each rests on)
1. Cure: confirmed by my own trace (ramtrace: final crew 4 from 600 s, repaired crew 8, base crew 8) and by reproducing the batch totals from the out files and 4 battle hashes.
2. Origin: made by the review (ca0c33f's guard); base 551/551 ticks in place for all 8.
3. Guard's purpose holds in real battles: 17 census battles (all 7 presets, none/auto) + 12 fuzz battles on the after tree: 0 moves into wall cells, cliff, orcBlock, over STEP; no NaN, no exception.
4. REGRESSION (medium): the waiver is not limited to "beside his engine at the mouth": any hand within 4.47 m of his place crosses a walled roadway side of 0.9-3.3 m, up or down, when the cell he steps to is of the
   engine's kind (81 cell pairs; constructed A/B 3.13 m down, 2.64 m up; real battles up to 1.25 m). Cap at 1.6 m tested in scratch: closes it, same hashes in 3 battles.
5. Commit message: numbers reproduce; two statements too wide ("a place over the causeway's side is still not taken"; "none over 1.07 m").
6. Deterministic (2 presets), maplint 8/8, checks crews 2/2, step time no slower.
7. Old, in both trees, not from this change: carriers standing in elev cells by the stair route (before 2022 ticks in 13 battles, after 419 in 12, +310 in 300 s3); fuzz viol orcGroundLevelInWallCell for men not on crews.
8. Observation: in the repaired tree slot 0 (front left, 1.9 m ahead of the middle) is still refused for some ticks from 594.0 s (his place reaches the road before the engine's middle does), but stays within 4.47 m and is counted: crew 8.
DONE. Nothing of mine left running.
