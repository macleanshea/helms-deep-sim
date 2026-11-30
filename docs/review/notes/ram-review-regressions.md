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
