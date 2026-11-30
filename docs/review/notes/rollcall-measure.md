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

## Step 5. First aggregate (4 seeds: 1 9 14 22, v2 outputs now in measure/v2/) and runner v3
- Check against the matrix rows: result, end time, defenders, horde left, gate time, ladders raised, foothold time all equal for the 8 runs.
  (Only "peak on wall" differs by a few: I sample it once a second over company men, headless every 5 s over all attackers. Not a disturbance.)
- 4-seed means, before -> after: stall dissolves 15.3 -> 3.3 per battle; re-forms 13.3 -> 3.3; company-seconds halted by the roll 176 -> 55 (of ~46,000 on the march);
  slowed 2774 -> 2283. Up to 600 s NOTHING differs in the aggregate: companies within 110 m by 600 s 41 vs 40, men in them 2055 vs 1980,
  step-off to arrival 151 s both, defenders at 600 s 169 vs 175, horde 6768 vs 6819. Waves step off at the same times (wave 3 at 493 s, wave 4 at 524 s).
  So whatever loses the battles happens with waves 3 and 4 (arriving from about 640 s).
- Men behind at the moment a company breaks ranks at its aim: over 20 m 1.1% -> 2.7% of the men, over 60 m 0.6% -> 2.1%. Small, but 3x.
- Men standing for no reason for 120 s+: at most 3-4 men at any moment in either tree.
- Seed 22 (gate breached after, not before): the gate falls to the RAM. Before: the ram's crew is shot down 47 m short of the gate at ~670 s (crew 8 -> 4 -> 3 -> 0)
  and it lies there to the end. After: the crew stays at 8, the ram is at the gate at 654.6 s, 34 blows, gate breached 740.5 s.
  engines.js _draft (line 51-80): an engine short of crew drafts uruks within 45 m who are not routed/ordered back. So whether the ram gets through
  can depend on uruk companies being about it. To measure: hands within 45 m of the ram while it closes on the gate.
- Runner v3 adds: ramNear (once a second inside 260 m of the gate: distance, crew, hp, uruks within 45 m that could be drafted, of them in a marching company,
  all uruks within 45 m, defenders alive); fellAt (attackers killed per minute by distance band from the works; sim.kill wrapped on the instance as
  tools/headless.js itself does); attackers within 150 m by their company's mode. Hash at 150 s re-checked: after d3981f27, before 92a58b5c.
- batch.sh now stops between battles if measure/STOP exists. Batch restarted on all 30 seeds (same order). pkill pattern that works: pkill -f batch.sh.

## Step 6. Looked at single arrivals with many men far behind (seeds 1 9 14 22, v3 outputs)
- Company g88 (uruk, 12 men, wave 2) "arrives" (anchor 53 m from its aim) with ALL its men 140-270 m behind in every run, BEFORE AND AFTER alike,
  roll-call lag 0 and nobody on the roll. So it is not made by the commit. (Likely the ram's own hands: the ram enters with wave 2. Its men are crew, off the roll,
  and the empty box marches on alone. Old oddity, worth a note to the owner, not part of this question.)
- Men "far behind by the box" include uruks drafted to carry ladders (engines.js _draft takes uruks from companies within 45 m): they stay in the group
  but are off the roll (after s9 g115: 6 men 380 m back since the forming-up line, roll n20 = 0). So box counts overstate stragglers; the roll counts
  (wrapper) are the measure. aggregate.mjs now has a section that takes each arrival's roll from the 10 s mark before it.
- Real difference seen after the commit, crossbow companies: after s9 g125 halts at volley range (81 m) with 16 of 67 men over 60 m behind by the box,
  roll at 490 s: 3 men over 60 m, uncapped roll 5.5 (old rule: slowed to a crawl / on the stall clock), capped 1.2. after s9 g126: uncapped 15.8 with 3 of 25 men behind.
  after s14 g126: uncapped 10.6, 6 of 76 over 20 m. Under the old rule these companies would have been halted or dissolved short of volley range.
  The company then STANDS at volley range and the tail walks up to it (episodes closed "released:stand").
- The ram (seed 1 9 14 22): inside ~120 m of the gate (the causeway) there are no uruks within 45 m to draft, in either tree; the crew that is on it at 125 m
  is what it has. Before s9, s22: crew falls 8 -> 4 at ~600 s and dies out 47-78 m short. After: reaches the gate in all four. 4 seeds only: wait for 30.

## Step 7. The ram (14 seed pairs done so far: 1 2 9 14 15 16 18 20 22 23 25 26 28 30; all 28 runs equal their matrix rows)
- Ram at the gate: 7 of 13 battles before (54%), 13 of 13 after at the 13-pair mark. Strong and systematic, to confirm on 30.
- The ram comes within 260 m of the gate at 546 s in every battle. At 590-600 s (about 140 m out, where "Battering ram on the causeway" is announced) its crew
  drops from 8 to about 4.6-4.9 in BOTH trees. After that: before, crew stays ~4.8 then decays to 2.6 by 680 s and the ram often lies down 30-80 m short;
  after, crew is back to ~5.8-6.0 and stays there. Uruks within 45 m that could be drafted: ~330-360 at 600 s, ~250-270 at 610 s, under 50 by 630-640 s in both trees
  (on the causeway nobody is in reach).
- NOT the stand-in commander: it never has the command points for a strike on the ram (cp <= 4 all battle; its calls are air at 60/160/290/410 s then
  resupply at ~520/640/760 s in both trees). tools/autopilot.js siegeTarget would strike a ram inside 170 m if it could.
- Open: what kills the crew on the causeway and why less after. Probe written: measure/ram.mjs <tree> <seed> [max] (crew losses with the weapon, men drafted,
  defenders with the ram in reach / aiming at it, once a second). To run when the batch is done (one battle at a time).

## Step 8. Aggregate at 23 seed pairs (measure/agg-partial.txt; all 46 runs equal their matrix rows; wins 17/23 before, 9/23 after)
Mean per battle ± s.e., before -> after:
- stall dissolves 16.2±1.7 -> 3.8±0.5; of them over 300 m from the works 11.6 -> 0.1; under 150 m 4.4 -> 3.7. Median share of the men over 20 m behind at a stall: 4.7% -> 17.7%.
- re-forms 14.4 -> 2.8. Company-seconds halted by the roll 171 -> 62; slowed 3006 -> 2327 (of ~47,000 on the march). Anchor standing still 182 -> 76.
- anchor pace: uruk companies 2.936 -> 2.985 m/s, crossbow companies 2.822 -> 2.911 m/s. Step-off to within 110 m, median company: 157 -> 151 s (waves 3-4).
- waves step off at the same moments in both trees (66 s, 313 s, 492 s, 524 s). Up to 600 s arrivals are the same (43 companies, ~2040 men within 110 m).
- waves 3-4 by 660 s: 24.4±1.0 -> 26.6±1.1 companies within 110 m, 1460±72 -> 1665±79 men; by 720 s the same in both (36-37 companies, ~2340 men). All in ranks (100% / 99.8%).
- men on the roll over 20 m behind when a company breaks ranks at its aim: 11.7 -> 25.6 per battle (0.24% -> 0.62% of the men arriving); over 60 m: 1.7 -> 7.3.
  Arrivals with over 20% of the roll that far behind: 0.04 per battle in both. With over 30%: 0 -> 0.04.
- stragglers' episodes 394 -> 472 per battle; caught up 244 -> 300; died 24 -> 19; company broke ranks 64 -> 54; company halted in ranks 20 -> 41; open at the end 17 -> 36
  (after-battles end more often mid-march). Episodes of 120 s+: 4.3 -> 7.3. Long episodes where the man moved under 5 m: 1.4 -> 1.4.
- men standing for no reason 120 s+: at most 4.6 -> 5.9 at any moment (of 11,574).
- defenders alive: 600 s 171 -> 178; 660 s 152 -> 165 (AFTER IS AHEAD); 690 s 136 -> 137; 720 s 107 -> 93; 750 s 88 -> 68; 780 s 76 -> 45; 840 s 50 -> 22.
  So the garrison is not worse off until about 690 s; it then loses men faster.
- the ram reaches the gate in 48% -> 91% of battles; blows on the gate 5.3 -> 17.6; gate breached 4% -> 26% (matrix, 30 seeds: 2 -> 8). Crew on the way in 4.1 -> 6.1;
  seconds set down for want of crew 117 -> 32.
- defenders lost to melee 106 -> 120, to crossbows 60 -> 60.
Next: finish the batch (30 pairs), run measure/ram.mjs on seeds 9 16 22 26 in both trees, run measure/sym.mjs (one-sided cap check).

## Step 9. Batch complete: 30 seeds x 2 trees. measure/agg-30.txt
- All 60 instrumented runs equal their matrix rows (result, end, defenders, horde left, gate time, ladders raised, thrown, foothold time). Wins 21/30 before, 13/30 after: reproduced.

## Step 10. Why the ram gets to the gate after the commit (probes measure/ram.mjs and measure/crew.mjs, seeds 9 and 22, both trees)
- ram.mjs: the ram's 8 hands are drafted at 546 s from company g141 (uruk, 8 men: the ram's own party) in every run. Nobody of the crew is killed before ~655 s.
  The fall "crew 8 -> 4" at 596-600 s is NOT losses: 8 men stay assigned, only 4 are at their places.
- crew.mjs (seed 22): at 594-596 s, 140 m from the gate at about (772, 596), the ram turns 45 degrees onto the causeway (rot 0 -> 0.8). The four men on its
  left side (slots 0 2 4 6) are refused by map cells of type 5 (logged "Bt5": _move returns a blocked cell with mtype 5) and drop behind.
  BEFORE s22: they never get back (10-17 m off, 7-10 m to the left of the ram's line, blocked at type-5 cells for the next minute); the ram crawls at half pace
  (1.4 m/s) with 4 carriers, is on the causeway 60 s longer inside the reach of ~110 defenders, and its crew is shot out at 665-678 s 47 m short (rifle, grenade launcher).
  AFTER s22: three of the four are back in place by 602 s and the fourth by 616 s; pace 2.4-2.7 m/s; at the gate at 654 s with no man lost.
  In AFTER there were 11-25 other attackers within 10 m of the ram at 592-598 s (BEFORE: 0-2): the men who dropped off stayed closer to the ram's line.
- So the gate's fall goes: ram's left-hand carriers thrown off at the turn onto the causeway (an old fault of the crew/terrain, in both trees) -> whether they get
  back seems to turn on who is around the ram at that second -> after the commit a body of uruks is about the ram at the turn more often.
- Seed 9: before, crew at places 4 from 600 s, set down at 83 m, crew shot out 655-664 s (grenade launcher, rifle, mg) at 78 m. After: 5 at places, at the gate 684 s.
Next: which companies are about the ram at 586-602 s in each tree and why (probe near.mjs), then sym.mjs.

## Step 11. Final numbers (30 seeds x 2 trees, measure/agg-30.txt) and the last probes
Mean per battle ± s.e., before 1f07b4b -> after 811c363:
- stall dissolves 16.1±1.4 -> 3.7±0.5 (over 300 m from the works 11.8 -> 0.2; under 150 m 4.1 -> 3.6); re-forms 14.7 -> 3.0;
  halted by the roll 168 -> 58 company-s; slowed 3036 -> 2282 (of ~47,000 on the march); median share of the men over 20 m behind at a stall 5% -> 17%.
  Wave 3 alone, before 600 s: 4.9 stall dissolves per battle before (anchor x median 449: on the approach march, in column) -> 0 after.
- old-rule halts (uncapped roll > 6) in the before-runs: 171 company-s, 100 of them carried by 1 or 2 men, 123 with under 10% of the roll over 20 m.
- anchor pace uruk 2.933 -> 2.972 m/s, crossbows 2.826 -> 2.901. Step-off to within 110 m (waves 3-4) 156.5±1.6 -> 150.5±2.2 s.
- arrivals within 110 m by 600 s: 43.6 -> 43.3 companies, 2047 -> 2084 men; in ranks 95.5% -> 95.8%.
  waves 3-4: by 660 s 24.2 -> 26.3 companies, 1454±59 -> 1637±71 men; by 720 s 36.6 -> 36.1, 2332 -> 2341 men; median arrival 649.9 -> 643.9 s;
  10th-90th centile spread 66.6 -> 61.0 s; most men arriving in any 30 s 1327 -> 1341.
- on the roll over 20 m behind when a company breaks ranks at its aim: 11.7 -> 24.9 men per battle (0.25% -> 0.58%); over 60 m 1.8 -> 6.6.
  Arrivals with over 20% of the roll behind: 0.03 both; over 30%: 0 -> 0.03 (one in 30 battles). Old rule would have had the company halted at 0.3 -> 1.6 arrivals per battle.
- "anchor arrives without its men" (median man over 60 m away): 1.70 -> 1.83 per battle, the same companies in both trees: g88 (12 uruks) and g141 (8 uruks: the ram's party,
  drafted to it at 546 s), plus once or twice g115/g148/g150/g125. Old: the box of a party that is all crew marches on empty.
- stragglers' episodes 406 -> 457; caught up 256 -> 285; died 25 -> 19; company broke ranks 63 -> 56; company halted in ranks 21 -> 40; open at end 18 -> 36.
  120 s+: 4.3 -> 6.8. Long episodes with under 5 m moved: 1.4 -> 1.2. Men standing for no reason 120 s+: 5.0 -> 5.8 at the worst moment.
- defenders alive: 600 s 171 -> 174; 660 s 153 -> 160; 690 s 134.5 -> 134.5; 720 s 104 -> 95; 750 s 84 -> 71; 780 s 72 -> 51; 840 s 49 -> 27.
  Attackers within 40 m, on the wall, ladders raised: no difference beyond the s.e. at 690-780 s.
- THE RAM: at the gate in 14/30 -> 25/30 battles; blows on the gate 6.4 -> 15.8; gate breached 2/30 -> 7/30 (the after matrix file also shows 7 gate times).
  Wins by ram: before, ram at gate 8/14, not at gate 13/16; after, at gate 9/25, not at gate 4/5. Pooled: 17/39 with the ram at the gate, 17/21 without.
  Gate breached: wins 1/2 before, 0/7 after.
  With before's share of rams at the gate and after's win rates: 30 x (0.47 x 0.36 + 0.53 x 0.80) = 17.8 wins, against 13 measured and 21 before:
  about 5 of the 8 wins lost go with the ram reaching the gate more often (an association, not a controlled test).
- Crowd at the turn: uruks within 45 m of the ram at 594-598 s under 150 in 13/30 runs before, 7/30 after. Ram at the gate with under 150: 5/20 (pooled);
  with 150 or more: 34/40 (before 12/17, after 22/23). Why the wave-3 companies are about the ram more often after the commit is NOT established:
  the seven uruk companies concerned are all in ranks in both trees at 580-600 s; their mean anchor positions differ by about 10 m, inside the noise.
- crew.mjs on the FINAL tree (/home/user/helms-deep-sim, read only, seeds 22 and 9): the same fault is still there: at the turn (772, 596) the four left-hand
  carriers are refused at cells of type 5 = T.ROAD (the causeway's edge) and trail 10-23 m behind; the ram goes on with 4-5 carriers.
- sym.mjs (after tree, seeds 9 and 14; hashes 516e0b24, 0aef99ac = the main runs): men more than 20 m AHEAD of their places are 0.02% of man-samples; a cap on both
  sides would change the roll's bucket in 11 of 42,699 and 1 of 40,816 company-seconds. The one-sided cap is not a problem in practice.
- No file under /home/user changed (git status clean in both worktrees and the final tree). Nothing of mine left running.

## Conclusions
1. 811c363 does what it says in The Flood too: companies no longer dissolve on the approach for one or two men (11.8 -> 0.2 dissolves over 300 m out).
2. No sign of a new defect in what companies do: no arrivals with most men cut off (beyond the two all-crew parties, old), nobody stranded (5-6 men at worst, both trees),
   companies still halt and dissolve when a fifth or more of the roll is behind (3.6 dissolves under 150 m in both), wave step-off unchanged, one-sided cap immaterial.
   Cost of the cap: about 13 more men per battle (of ~4,400 arriving in ranks) are over 20 m behind when their company breaks ranks, and crossbow companies
   reach volley range with a tail about once in two battles (over 10% of the roll behind: 0.17 -> 0.63 arrivals per battle).
3. The horde does not arrive much "more together": same numbers at the wall by 600 s and by 720 s, waves 3-4 six seconds earlier and a little tighter.
   The garrison is not behind until 690 s.
4. What moves the result is the ram: at the gate 14 -> 25 of 30. Its failure half the time before the commit was itself an old fault (left-hand carriers thrown off
   at the turn onto the causeway), still in the final tree. So part of The Flood's old balance rested on that fault.
