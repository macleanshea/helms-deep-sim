# ram-review2-cure: skeptic of the second pass on part6-ram (lens: is each fault cured, for the right reason)
Read only. Commits under review (on c6134b6): A 9b9360f (waiver capped 1.6 m), B 47059d8 (in place only on engine's level), C 2c8afc2 (slide).
My dir: scratchpad/ram/review2-cure/. Trees exported with git archive: tree-A (9b9360f), tree-B (47059d8), tree-H (2c8afc2 = head).
Base (pre-review) = /home/user/hd-wt/base (cb4870c), run read only. Battles one at a time under flock scratchpad/ram/refix/battle.lock.
## Step 1: read plan, refix2 account, the four commits' diffs. STEP=3.3, WAY_STEP=0.9 (config.js).
Reading of the head code (_crewStep, engines.js ~100-140): in-place branch = d2<20 AND elev[c0]==elev[ce] AND |cz[c0]-cz[ce]| <= (same way ? 3.3 : 1.6).
crewAcc[e] is incremented only in that branch, so my trace classifies "in place" by crewAcc delta (works on every tree).
## Step 2: my trace ctrace.mjs (review2-cure/ctrace.mjs)
Wraps _crewStep; in place = crewAcc[e] rose; move class full/slideX/slideY/still; flags: in place but off the engine's level (B's test false),
"would fail B" (d2<20 and level test false, any tree), cells crossed by in-place men (wall/elev change, cliff, >STEP, roadway side >0.9 and >1.6),
sheds (in place -> walking) with duration and where (sector of nearest wall stretch, foot<12 m/near<40/field, road/roadedge(within 2 cells of a road edge)/ground);
per ram: first tick on a road cell (tRoad), at gate (<5.5 m), from tRoad to gate while S_MOVE: mean/min crewPts, crewHave, s with crewPts<crewHave, pace (m/s while moving).
Smoke: flood 22 auto on tree-H: win 900 s hash 3a1ac578, ladders up 14; ram road 594.5 s gate 648.9 s, mean in 8 min 8, short 0 s, pace 2.69 m/s;
ram: slideX 69 slideY 181, way crossings 4 max 1.06; ladder slideY 35, way crossings max 0.97. 40 s wall time.
batch.sh <label> <tree>: flood auto 22 6 9 20 1 3 11 12 14 17 26 29, three-hundred none 1, garrison auto 1, siege-train none 1, escalade none 1. Chain H, A, base started (chain.log).
## Step 3: constructed cases (reg/synth.mjs, 8 s, on R=c6134b6, A, B, H) -> review2-cure/synth.txt
(a) ladder under causeway, 6 hands on the road; (b) ram on causeway, 8 hands below:
R: (a) 4 crossings max 3.13 m, crewPts 4; (b) 7 crossings max 2.64 m, crewPts 7.  [problem 1 reproduced]
A: (a) 0 crossings, crewPts 2, ladder moved; (b) 0 crossings, crewPts 3, ram moved 4.7 m.  [problem 1 cured by A; problem 5 still open at A: men counted from 2-3 m above/below]
B: (a) 0, crewPts 0, ladder did not move; (b) 0, crewPts 0, ram did not move.  H: same as B.  [problem 5 cured by B in the constructed case]
## Step 4: head (H) traces done for the 12 Flood seeds + three-hundred none 1 (others running)
- Flood hashes on H equal refix2's out-C-s*.json for all 12 seeds (trace does not perturb; refix2's C figures are of the head code).
- Ram on H, Flood: in every seed the ram's carriers: in place mean 8, min 8, 0 s short from road (594 s) to gate (648.6-649.3 s) where it got there (22 9 1 3 14 17 26); pace 2.68-2.69 m/s.
  Seeds 6 11 12 20 29: gate never reached (crew shot down on the causeway), later figures are after that.
- Slides (C) happen NOT only on the causeway: ladder carriers slide at the wall foot (cliff end/keep end/center/Hornburg foot, ground) hundreds of
  carrier-ticks per battle (three-hundred none 1: cliff end foot 538, Hornburg foot 553, keep end 356, center 347). Need A to see if these were "still" there.
- B bites in real battles: ram men d2<20 but off level near the gate, roadedge (three-hundred 1: 89 ticks; flood 29: 37) and ladders (300: 16 center near; flood 11: 9 keep end foot).
Next: cmp.mjs H,A,base when the chain finishes.
## Step 5: A traces done; cmp.mjs H,A (review2-cure/cmp.mjs); rdet.mjs (per-carrier ram detail) on H s11 and s29
- A vs H on the Flood (12 seeds), ram of the first wave, from first road cell to gate:
  A: every ram that reaches the gate has min crew 5-6 on the causeway, mean in place 7.49-7.87 with 8 assigned; at gate 9/12 at 649.6-652.6 s (mean 650.91); in(10-25 s) mean 7.59.
     ram "still, step refused" on the road 8686 carrier-ticks; ram sheds >3 s at road/edge 21 (all on the causeway). [problem 3 present at A]
  H: every ram that reaches the gate (7/12) has 8 in place, min 8, 0 s short, gate 648.6-649.3 s (mean 648.99), pace 2.68-2.69 m/s. still-refused 0; ram sheds >3 s 0;
     slides on the road 4084 carrier-ticks. [problem 3 cured, by the slide: the same ticks that were "still" in A are slides in H]
  base s22: ram gate 648.8 s, min 8 (rest pending).
- H seeds not reaching the gate: 6 12 20 = crew shot down (have == in all the way down to 0). 11 and 29: mostly shot down, BUT also 1-3
  replacements drafted from the ground under the causeway's side stand there for 20-50 s, move refused at the walled side (z -0.6 vs 2-8 m road):
  s11: m339 m1410 m1027 from 605-616 s to 630+ s, ram moves with 3 of 6 assigned in place (pace 1.79 m/s). s29: m883 616.7 to 661+ s.
  This is the old fault (_draft reach, _move does not path) listed in refix2's "old faults"; not made by B or C (those men are 9-29 m from place, B's test is irrelevant).
  refix2's "in the other three the crew is shot down" is incomplete for s11 (3 of 6 assigned were stuck replacements). A s11 and s29 reached the gate: chance (who was nearest at the draft).
- C changes what ladder carriers do at the wall foot: in A they stand when the step is refused (still, wall foot ground: 5419 carrier-ticks over 16 battles),
  in H they slide along (6235 slide ticks at the wall foot: cliff end, keep end, center, Hornburg foot; culvert 5 in three-hundred). No crossings into wall/cliff/>STEP (0 in both).
- B in real battles: A counted 55 ladder carrier-ticks off the engine's level (flood 14: 16, three-hundred 1: 39), H 0. H "d2<20 but off level" ladder 25, ram 126 (gate roadedge; men under the causeway by the gate).
- Road side crossings by in-place men: max 1.22 m (H, flood s20 ladder), 1.24 (A); none over 1.6 in either. wall/cliff/>STEP: 0 in both.
- Ladders raised (16 battles) H: 14,22,21,29,24,38,23,29,29,18,11,24,41,22,17,13 ; A: 15,20,21,17,24,38,14,29,26,17,10,11,41,27,13,13. Flood mean H 23.50, A 20.17.
