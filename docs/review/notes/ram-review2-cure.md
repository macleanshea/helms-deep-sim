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
