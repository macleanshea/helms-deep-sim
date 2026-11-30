# rollcall-measure: notes (lens: measurement on The Flood, commit 811c363 / cfl-f16)

## Step 1 (start). Read the commit and the two matrix outputs
- Commit 811c363 changes only src/sim/company.js: const ROLL_MAX = 20; in _formDir (marching man) `roll = min(along, 20)` added to fAcc and (front ranks, fv<0.34) fAccF;
  in the second place (man on the roll who is not steering to his place, comment "he is still on the roll") `al` capped the same way into fAcc only.
- Matrix files (scratchpad/bisect/1f07b4b-flood-30.txt, 811c363-flood-30.txt), flood auto seeds 1..30: 21 wins before, 13 after.
  Won before and lost after: seeds 9, 14, 15, 16, 18, 20, 22, 23, 26, 30. Lost before and won after: 25, 28. Seeds 1,3,4 win both; 2 loses both.
  Reference rows to reproduce (result, end, defenders, horde left):
    before: s1 WIN 900 48/206 4729 ; s2 loss 807 0 6401 ; s9 WIN 900 37 3726 ; s14 WIN 900 11 5173 ; s17 loss 803 6006 ; s20 WIN 900 31 3815
    after:  s1 WIN 900 20/206 5032 ; s2 loss 780 0 5619 ; s9 loss 767 0 6142 ; s14 loss 757 0 6435 ; s17 loss 624 7241 ; s20 loss 741 0 5921
- Machine: 4 cores, load average ~10 at start. Runs must be few.
- Another agent's notes on the code reading are in notes/rollcall-code.md (not mine).
Next: read src/sim/company.js roll-call users (gLag, fAcc), tools/matrix.js, tools/headless.js, tools/autopilot.js; write runner in scratchpad/rollcall/measure/.

## Step 2. Read the code the measurement depends on (rc-after/src/sim/company.js, sim.js step order, tools/headless.js, matrix.js)
- Roll-call: each man in ranks adds his `along` (m behind his place, signed) to fAcc[g] in _formDir (line 488-491; front ranks fv<0.34 also to fAccF) or in
  _formStep's wire-gap branch (line 506-509, fAcc only). _companies (line 408) turns last tick's sums into gLag = max(mean all, mean front).
  gLag > 1.5 slows the anchor linearly, > 6 stops it (line 457); gLag > 4 for 15 s running dissolves the company to F_LOOSE ("stall", line 459).
  A loose company re-forms (F_LOOSE -> F_MARCH, _reanchor round its centroid) after 8 s if > 110 m from the works and > stand+110 m from its aim (lines 282-291).
  A marching company goes loose on arrival: anchor < LOOSE_AT 55 m from its aim, or garrison troops on open ground within 34 m (line 329); crossbows halt (F_STAND) 84 m out.
- With the cap, one man adds at most 20 to the sum: gLag > 6 now needs >= 30% of the roll at the cap (others at 0), > 4 needs 20%, > 1.5 needs 7.5%.
  Before, one man 600 m back in a company of 100 gave gLag 6.
- Men NOT on the roll at all (both before and after): snagged for 2.5 s (snagT), on a wall, fighting a man in reach ("direct"), fleeing/rallying, confused.
- sim.step(): _companies() runs before the soldiers, so after step() fAcc/fN hold this tick's roll. headless.js loop: step; pilot.step; events cleared.
- The Flood ref garrison includes 100 wire and 60 mines in front of the wall: wire is what holds men up in ranks.

## Step 3. Runner written: scratchpad/rollcall/measure/run.mjs  (node run.mjs <tree> <seed> <out.json> [maxSeconds])
- Same build and loop as tools/headless.js --preset flood --policy auto. Reads state after each step. Wraps sim._formDir and sim._formStep ON THE INSTANCE
  (original called unchanged; wrapper only reads each man's `along` on every 10th tick) so the roll is the sim's own, man by man.
- Records per company: ticks by mode, march ticks halted by the roll (gLag>6) / slowed / standing / on the stall clock, halt lengths, every mode change
  with its cause (stall | arrive | contact | works | few | reform | hold | stepoff | volley | advance | closein | march>free | free>march) and the men's spread at it,
  mode and spread when the company's centroid first comes within 110 m of the works (near110), first man / half the men within 40 m.
- Once a second for every company on the march: the roll recomputed both ways (uncapped as before the commit, capped at 20 as after) -> cross table
  of company-seconds by bucket (<=1.5, 1.5-4, 4-6, >6); who carries each uncapped halt (number and share of men over 20 m).
- Straggler episodes (man on the roll > 20 m behind his place): closed as caught up (< 5 m) / released:<mode> (company left the ranks) / died / open at end,
  with duration; men released while behind are looked up 60 s later (dead / advanced / stuck / on wall or inside).
- Every 30 s: men of companies who moved < 2 m in 30 s, by context; "ODD" = company not waiting, not forming, not ordered, not routed, not F_STAND, man > 60 m from works and not inside.
- Every 10 s: timeline (defenders, horde, on wall, within 40/150 m, gate hp, ladders up, companies by mode, ram, cp, ammo). Every 30 s: per-company spread snapshot.
- CHECK that the instrument does not disturb the battle (150 s of seed 1): hash after = d3981f27 instrumented and plain headless; before = 92a58b5c both. Same horde count.
- CHECK of the roll: in rc-after my capped roll equals the sim's fAcc/fN (mean abs diff 0.0002 m, max 0.12); in rc-before my uncapped roll equals it (max diff 0.09).
  (First attempt recomputed the roll from all living men and overstated it by 2x: men fleeing/fighting are not on the sim's roll. Dropped for the wrapper.)
- Batch: measure/batch.sh <seeds...> runs before then after for each seed, one battle at a time, into measure/out-<tree>-s<seed>.json; one summary line per run in measure/results.txt.
Next: run seeds 9 14 (won before, lost after), 1 (won both), 22 (won before, lost after with the gate breached at 741), 2 (lost both), 16; write analyze.mjs.

## Step 4. First pair (seed 9) and what it changed in the plan
- A full Flood battle takes about 50 s of wall time here (not minutes), so all 30 seeds in both trees are affordable one at a time (about 1 h).
- Seed 9 before reproduces the matrix row exactly (WIN 900, 37/206, 3726 left, 24 ladders, foothold 526, peak on wall 226), hash 4a07d813.
- Seed 9, FIRST SURPRISE: in The Flood the roll-call halt hardly fires in EITHER tree. Company-seconds on the march 46,368 before / 43,336 after;
  halted by the roll (gLag>6) 8.6 s before, 45.5 s after; stall dissolves 4 before, 2 after; re-forms 5 and 2.
  (The commit's own probe was on the Hornburg Garrison: 71 -> 3 re-forms. The Flood is not like that.)
  What the uncapped roll does in the Flood before the commit is SLOW companies: 900 company-seconds (2%) where the uncapped roll was over 1.5 m
  and the capped roll would not have been in the same bucket.
- SECOND: the two battles part company within the first minute (first wave holds at 44.2 s before / 43.7 s after, steps off at 67.7 / 63.7),
  and from there everything differs (air strikes land elsewhere, different companies rout). One seed compared with itself across the trees says
  nothing about cause: the comparison has to be of distributions over many seeds.
- Read warlord.js _wlForm (lines 608-640): a wave steps off from the forming-up line when 80% of its companies have their ANCHOR at the line
  (or 50 s after the first). The anchor is what the roll-call slows. So the cap can move the step-off time: to measure per wave.
- Runner extended (v2): spread recorded at every mode change (hold and stepoff too), anchor path per company, gate hits by size of blow
  (sim.damageSeg wrapped on the instance: ram 230, troll 240, rock 260, sapper charge 1300), rams found as they appear, routs/fled in the timeline,
  wl.waveGo / waveLineT at the end. Hash at 150 s re-checked after the change: after d3981f27, before 92a58b5c (same as plain headless).
- v1 outputs moved to measure/v1/. Batch restarted on all 30 seeds, order: 9 14 1 22 2 16 20 23 26 30 15 18 25 28 3 4 5 6 7 8 10 11 12 13 17 19 21 24 27 29.
Next: write aggregate.mjs (means over seeds per tree: step-off times, march pace, halts, arrivals by time, men behind at arrival, stragglers' fate, stuck men,
defenders/horde/at-wall curves, gate hits); check every run against its matrix row.
- Slip: the first batch (seeds 9 14 1 22 2 16) survived my pkill and ran beside the new one for about 2 minutes (two battles at once). Killed it (pid 29048);
  removed its v1-format out-after-s1.json. Only the batch started 09:14 with all 30 seeds runs now. Seed 9 after: hash 516e0b24 from both runner versions.
- Scripts: measure/analyze.mjs <seed...> (one seed, before and after side by side), measure/aggregate.mjs (means ± s.e. over all seeds done in both trees,
  and a check of every run against its matrix row).
