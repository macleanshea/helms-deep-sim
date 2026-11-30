# ram-fix: notes (worktree /home/user/hd-wt/ram, branch part6-ram, cut from f966b34; scripts under scratchpad/ram/w1/)

## Step 1. Read
- rollcall-measure.md Steps 7-12 + conclusions; measure/crew.mjs, near.mjs, ram.mjs (read-only probes; take a tree by absolute path).
- src/sim/engines.js _crewStep: d2 < 20 (4.47 m) of his place -> "in place", counted in crewAcc, moved 35% of the way to the place; since c042db4/ca0c33f only if
  canEnter(c0, c1, d.sz, true, true) (raw = no wire). Else he walks at it with _move(i, dir, speed*1.25, sz, 0, free=1); d2 > 6400 -> leaves the crew.
- base tree (cb4870c) _crewStep: same but `this.x[i] = x + dx * f` with no test.
- sim.js canEnter: CLIFF no; orcBlock no; same elev group: |dz| > STEP (3.3) no; `way[ct] !== way[cf] && |dz| > WAY_STEP (0.9)` no ("a roadway's walled side"); way = T.ROAD cells.
  So a road cell refusing a carrier ("blocked at type 5") = he is OFF the road, on ground more than 0.9 m below/above the road cell he wants.
Next: read the engine's own movement (sim.js ~900-1200), then run a crew trace on base and final, seed 22.

## Step 2. Crew trace, seed 22, final tree vs pre-review tree (script ram/w1/trace.mjs <tree> <seed> [t0 t1 verboseTicks]; outputs ram/w1/trace-final-s22.txt, trace-base-s22.txt)
- trace.mjs wraps _crewStep/_move/canEnter on the instance (read only) and logs per crew man and tick the branch taken: P in place and moved, G in place but the
  canEnter guard (raw=true call) refused, W walking with _move, w walking and _move refused a cell.
- NOTE: both of the measuring agent's trees (rc-before 1f07b4b, rc-after 811c363) already CONTAIN c042db4 and ca0c33f, so its "old fault, in both trees" says nothing
  about the pre-review tree. base (cb4870c) does not contain them.
- FINAL tree (f966b34), s22: ram walks east along y=595.93 (cell row 148). Slots 0 2 4 6 are at +0.85 m = y 596.78 = cell row 149. At 594.0 s slot 0's place crosses
  x=772 from cell (192,149) GROUND z-0.48 into (193,149) ROAD z0.58: dz 1.06 > WAY_STEP 0.9 -> guard refuses (G). He stands still at (771.75,596.78) "in place" while the
  ram goes on; 1.7 s later (595.7) his place is 4.5 m off -> walking branch -> _move refused the same road cell. Slots 2, 4, 6 follow at 594.8, 595.6, 596.2 the same way.
  Ticks 585-640 s per slot: k0 P90 G18 w394 W49; k2 P98 G18 w393; k4, k6 alike; right-hand k1 3 5 7: P369-444 G102-175 (refused on the causeway itself from 611 s
  but within 4.5 m so still counted). crewPts 8 -> 4 from 600 s; pace 1.4 m/s; at 640 s ram is 83 m from the gate, left-hand men 19-22 m behind.
- BASE tree (cb4870c), s22: all 8 slots P551 (every tick in place), no walking; pace 2.7 m/s; at 640 s the ram is 28 m from the gate with crew 8.
- So on seed 22 the fault is MADE BY THE REVIEW (the guard of ca0c33f in _crewStep). To confirm on more seeds and with numbers.
Next: map cells round (192..195,147..151); why the ram itself passes; why troops free the men; batch of 30 seeds on base/final.

## Step 3. The cause (map cells: ram/w1/cells.mjs <tree> gx0 gx1 gy0 gy1; no battle), and why bystanders free the men (ram/w1/trace-rcafter-s22.txt)
- Cells at the causeway's foot (type/way/cz): column 192 is ground (z -0.42 row 148, -0.48 row 149, -0.40 row 150); column 193 is ROAD from row 147 down
  (z 0.22 row 147, 0.35 row 148, 0.58 row 149, 0.75 row 150). Steps west->east onto the road: row 147 0.62, row 148 0.77 (both <= WAY_STEP 0.9: the mouth),
  row 149 1.06, row 150 1.15 (> 0.9: "a roadway's walled side", canEnter line `way[ct] !== way[cf] && |dz| > WAY_STEP`).
- The ram comes in along y = 595.93, i.e. in row 148 (y 592..596), 7 cm from the row line, and its own _move (sz 2, tested at its center only) steps
  (192,148) -> (193,148): 0.77, allowed. Its four left-hand places are 0.85 m to the side, y = 596.78 = row 149, where the same edge is 1.06 m: refused.
  So engine and crew are one body tested at different cells: the center passes at the last level cell of the mouth, the left file meets the first walled one.
- The guard (ca0c33f) then does nothing for him at all (no step, no slide): he stands at (771.75,596.78) while the ram goes on; 1.7 s later his place is > 4.47 m
  away (d2 >= 20), he stops counting (crewAcc) and runs straight at his place with _move, which refuses the same edge and slides him SOUTH along it (the place
  is to the SE), away from the only level cells (rows 147-148, to the north). _move steers, it does not path: he trails below the causeway's side for good.
- Why troops about the ram free him (rc-after s22, k0): refused 595.8-598.1 at (771.98, 596.8-600.3); at 598.2-598.6 he is carried NORTH (y 599.4 -> 595.5,
  against his own SE heading: the press's separation push) into (192,148); from there (193,148) is a legal step (598.8), he runs up the road and is in place
  at 600.3. So "freed" = shoved by chance one cell north to the mouth. Without a crowd nobody shoves him (final s22: never back).
- The review's own verifier wrote the risk down (part6-findings.json, engines-crew-snap-through-wall, verify.risk): "A carrier whose slot lies across ground canEnter
  refuses (a roadway's walled side, a cliff edge) now lags beside it ... so an engine could lose a hand on awkward ground."
- Batch "before" (frozen copy of f966b34 in ram/w1/tree-before, runner = measure/run.mjs, one battle at a time under ram/w1/battle.lock) started: out-before-s*.json, results-before.txt.

## Step 4. Plan of the repair
- Keep the guard for what it was for (wall face / wall walk: elev mismatch; cliff; rock edge > STEP; door) judged from the man's own cell, but judge the ROADWAY'S SIDE
  from the engine's cell: if the cell he would step to is roadway like the engine's cell (or ground like it), the WAY_STEP line does not bar him.
  canEnter gets raw === 2 ("nor a roadway's sides"); _crewStep passes `way[c1] === way[ce] ? 2 : 1`.
- Considered and dropped: (A) dropping the roadway rule for carriers altogether: a man whose place hangs over the causeway's side would step off it wherever it is under
  3.3 m high and be stranded below higher up. (E) testing the place from the engine's cell only: a man below the side would be hoisted any height. (H) sending a refused
  man through the engine's center: passes here only because the diagonal (192,149)->(193,148) is 0.83 < 0.9, by 7 cm: luck.

## Step 5. The change (uncommitted so far), and its first trace
- src/sim/sim.js canEnter: the roadway line gets `&& raw !== 2`; comment on `raw` extended.
- src/sim/engines.js _crewStep (in-place branch): guard call is now canEnter(c0, c1, d.sz, true, way[c1] === way[engine's cell] ? 2 : 1); comment says why.
- trace on the worktree, s22 (ram/w1/trace-fix1-s22.txt): all 8 carriers in the in-place branch through the turn (594-604 s: every tick), crew 8, pace 2.7 m/s;
  ram at the gate (5 m) at 651 s with 8 carriers. (trace.mjs at that run still looked for raw === true, so its G column read 0: fixed to `raw` truthy afterwards.)
- LEFT, seen in the same trace and in the final tree's (not in base): on the causeway the ram hugs its NE side; the right-hand file's next step clips the corner
  of an off-road cell (the 45-degree road's sawtooth edge), is refused (rightly: over the side), the man stands still until 4.5 m behind, then runs back in with _move.
  crew dips 8 -> 6-7 for a second or two (606-630 s), pace 2.2-2.6 instead of 2.7. To quantify from the batch (mean crew, arrival time against base).
- guard.mjs written (ram/w1/guard.mjs <tree> <preset> <seed> <policy> [max]): the purpose of the earlier guard, per kind of engine: moves into/out of standing-wall cells,
  carrier-ticks in wall and cliff cells, moves over a rock edge (> STEP / cliff / door), moves across a roadway's side (> WAY_STEP), released onto the wall walk without climbing.
Next: when the before batch ends: guard.mjs on base / before / worktree for three-hundred s1 none and siege-train s1 none and flood s22 auto; then after batch; then golden etc.

## Step 6. Guard purpose, three-hundred seed 1 no orders (ram/w1/guard-300.txt, guard-300-before-log.txt; GUARD_LOG=1 prints the entries)
- base cb4870c (hash 972723ea, 49 ladders up): ladder carriers: 27 in-place moves into standing-wall cells, 1257 carrier-ticks in wall cells, 27 released onto the wall walk
  without climbing (= the review's 27: the instrument agrees); ram carriers: 141 in-place moves over a rock edge (> STEP), 32 across a roadway's side up to 3.13 m.
- before f966b34 (hash 574c9e58 = golden, 48 up): in-place moves into wall cells 0, over a rock edge 0, across a roadway's side 0 (all refused). BUT 1511 carrier-ticks in wall cells
  and 6 released on the walk: all 8 entries are in the WALKING branch (_move), from a stair cell with a portal ((241,119) t6 and (232,162) t6) onto the walk: men INSIDE the fortress
  drafted through the wall by a ladder lying outside it (ladder #703, 18-20 m away) walk up the stairs at it. A legal step (stairs), not the guard's branch; old or not, not this fault. Report.
- worktree with the repair (hash 5b81727f, 41 up): in-place moves into wall cells 0, over a rock edge 0 for ladder, catapult, tower, ram; across a roadway's side: ladder 19 (largest 1.07 m),
  ram 7 (largest 1.06 m) = the causeway's mouth, what the repair allows (base: 18 up to 0.97 for ladders); wall-cell ticks 63, released on the walk 1 (to check: the stair route again).

## Step 7. Before batch done (ram/w1/out-before-s1..30.json; summary: node ram/w1/summary.mjs ram/w1 before)
- BEFORE (f966b34 frozen in ram/w1/tree-before), The Flood seeds 1-30, stand-in commander: wins 14/30; ram at the gate 20/30; gate breached 8/30;
  carriers at their places (of 8): 8.00 before the turn, 4.89 at 1-8 s after it, 4.94 at 10-25 s after it; no battle with 7 or more at 10-25 s, 15 with 5 or fewer;
  mean crew from the turn (141 m) to the gate 3.79; mean arrival 681.5 s; ram blows on the gate 14.6 a battle.
- worktree's src frozen as ram/w1/tree-after (code as in Step 5) so that later comment edits cannot touch the batch. After batch running (out-after-s*.json), then
  ram/w1/batch-lite.sh base /home/user/hd-wt/base 1..30 (ramlite.mjs: the ram only; run.mjs reads fields the pre-review tree has not).
- guard.mjs worktree three-hundred s1: the 1 man "released on the walk" is the stair route again (walking branch, (241,119) stair -> (240,119) walk, ladder #703).
- guard chain queued: siege-train 1 none, flood 22 auto, escalade 1 none, garrison 1 auto, each on tree-before then tree-after -> ram/w1/guard-more.txt.
Next: summary after/base; then golden, headless verify, maplint, checks crews (before: on tree-before; after: worktree), smoke; commit.

## Step 8. Guard chain (ram/w1/guard-more.txt) and golden-1 (ram/golden-1.txt) on the code of Step 5
- guard.mjs, tree-before -> tree-after, every kind of engine (ladder, catapult, tower, ram): in-place moves into standing-wall cells 0 -> 0, over a rock edge (> STEP, cliff, door) 0 -> 0,
  carrier-ticks in cliff cells 0 -> 0 in siege-train s1 none, flood s22 auto, escalade s1 none (garrison s1 auto: before 0/0/0, after pending). Across a roadway's side (> WAY_STEP):
  0 -> ladder 2-7, ram 4-7 moves a battle, largest 1.07 m (the mouth). Wall-cell ticks / released on the walk only by the stair route (flood s22 after: ladder #168, 3 men from stair (241,119)).
- golden-1: 6 of 13 differ; the four map lines, two mesh lines and the benchmark's first 400 s are the same.
  first-night, no orders, seed 1: win at 600 s, 19/91 v 2268/4165 -> win at 600 s, 10/91 v 2248/4165
  first-night, stand-in commander, seed 1: win at 600 s, 80/91 v 1415/4165 -> win at 600 s, 86/91 v 1498/4165
  garrison, no orders, seed 1: loss at 1056.5 s, 0/497 v 7944/18106 -> loss at 1130.5 s, 0/497 v 8031/18106
  garrison, stand-in commander, seed 1: win at 1200 s, 211/497 v 3885/18106 -> win at 1200 s, 218/497 v 3292/18106
  three-hundred, no orders, seed 1: loss at 840 s, 0/309 v 6391/10098 -> loss at 829.5 s, 0/309 v 6335/10098
  three-hundred, stand-in commander, seed 2: loss at 824.5 s, 0/309 v 5605/10098 -> win at 900 s, 151/309 v 4130/10098

## Step 9. After batch (ram/w1/out-after-s1..30.json, tree-after = the code of Step 5; the worktree now differs from it in comments only: checked by diff without comment lines)
- AFTER, The Flood seeds 1-30, stand-in commander: wins 15/30 (before 14/30); ram at the gate 27/30 (20/30); gate breached 13/30 (8/30);
  carriers at their places (of 8): 8.00 before the turn, 8.00 at 1-8 s after it (4.89), 7.46 at 10-25 s after it (4.94); 7 or more at 10-25 s in 29/30 battles (0/30), 5 or fewer in 0/30 (15/30);
  mean crew from the turn to the gate 7.02 (3.79) [7.7 in the 27 battles where it arrives]; mean arrival 651.0 s (681.5 s); ram blows on the gate 19.9 a battle (14.6).
- The three battles where the ram still falls short (seeds 6, 12, 20: 79, 29, 34 m): measure/ram.mjs on tree-after (ram/w1/ramprobe-after-s{6,12,20}.json): all 8 carriers assigned and in place
  until they are KILLED within 3-10 s: s6 615-625 s mg x4 rifle x3; s12 640-643 s mg x3 rifle x5; s20 633-642 s grenade launcher x4, mg x3, rifle x1. Nobody drafted after (no hands in reach on the causeway).
  That is the garrison's fire, not the fault.
- The 7.46 (not 8.00) at 10-25 s is the sawtooth of Step 5 on the causeway: the file on the side the ram hugs is refused the corner of an off-road cell (rightly), stands, runs back in.
- Checks on the worktree (code of Step 5): ram/golden-1.txt (6 of 13 battle lines moved, map/mesh/benchmark lines same); ram/verify-1.txt "deterministic: hash 5e753be5 reproduced";
  maplint 8 of 8 passed; checks crews after (ram/checks-crews-after.txt): PASS edge 8 s (limit 45), 0 of 488 never crewed, median set down 12%; PASS stranded 44 s (limit 120), 0 a minute or more.
  before (ram/checks-crews-before.txt, run in tree-before): PASS 8 s, 0 of 488, median 10%; PASS 44 s, 0. Smoke (ram/smoke-1.txt): no page errors; ram/smoke/3-battle.png looked at: battle at 02:00, HUD and map drawn.
- Comments reworded in engines.js/sim.js after the batch (no code change). Not yet committed. Base batch (ramlite) running: ram/w1/out-base-s*.json.
Next: summary of base; commit (message with these numbers); rerun golden as golden-2 on the commit only if code changed (it has not).

## Step 10. Base batch, the commit, and the end state
- BASE cb4870c (pre-review), The Flood seeds 1-30, stand-in commander (ram/w1/out-base-s*.json by ramlite.mjs; node ram/w1/summary.mjs ram/w1 base):
  carriers at their places 8.00 before the turn, 8.00 at 1-8 s, 8.00 at 10-25 s in all 30 battles; ram at the gate 26/30 (mean 655.9 s; 648.5-649.2 s when unhindered);
  gate breached 4/30; wins 21/30. /home/user/hd-wt/base untouched (git status clean).
- ANSWER: the fault was MADE BY THE REVIEW (guard of ca0c33f). Pre-review 30/30 battles keep 8 of 8 through the turn; final tree 0/30 (4.89 of 8); repaired 30/30 at 1-8 s (8.00), 7.46 at 10-25 s.
- guard.mjs totals per battle (before -> after): into wall cells 0 -> 0, over rock edge 0 -> 0, across a roadway's side 0 -> 7 (escalade), 9 (siege-train), 10 (flood s22), 22 (garrison), 26 (three-hundred), largest 1.07 m.
  Ram carriers' ticks out of place: three-hundred 7,962 -> 1,319; garrison 10,520 -> 1,909; siege-train 1,677 -> 891; flood s22 3,401 -> 223.
- COMMIT c6134b6 on part6-ram (one commit; message in ram/commit-msg.txt; amended once to correct "2 to 19" to "7 to 26" and add the carrier-ticks). Files: src/sim/engines.js (_crewStep), src/sim/sim.js (canEnter).
  Not pushed. No doc commit: docs/engine-redesign.md does not describe how a carrier keeps his place.
- After the commit: headless --preset garrison --max 300 --policy auto --verify: "deterministic: hash 5e753be5 reproduced" (the same hash as before the comments were reworded).
  Golden was run once (ram/golden-1.txt) on the same code; the committed files differ from that run's in comment lines only.
- LEFT, for the coordinator:
  1. Sawtooth on the causeway (7.46 not 8.00; arrival 650.6 s typical against 648.7 s pre-review): a refused carrier stands still instead of sliding along the edge. A slide would move every battle with ladders: not done.
  2. Men inside the fortress are drafted through the wall by a ladder lying outside and walk up the stairs onto the walk at it (three-hundred s1: 6 before, 1 after; flood s22 after: 2). _draft's reach, not the guard.
  3. A replacement drafted from below the causeway's side now steps up it where it is no more than STEP (3.3 m) high and he is within 4.5 m of his place; higher, he runs along under it as before. None was drafted there in the probes.
  4. Balance (owner's): gate breached 13/30 with the ram working (4/30 pre-review, 8/30 final tree); wins 15/30 (21/30 pre-review, 14/30 final tree).
  5. docs/baseline/golden.json needs re-recording (6 lines); the roll-call notes' "old fault" is wrong: both its trees had the guard.
- Nothing of mine left running. Scratch trees: ram/w1/tree-before (f966b34), ram/w1/tree-after (the repair's code).
