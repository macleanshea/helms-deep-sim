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
