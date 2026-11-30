# ram-review-cure: skeptic's notes (lens: is it cured, is the cause right)

Scripts/outputs: scratchpad/ram/skeptic-cure/. Trees: before = /home/user/helms-deep-sim (final, no fix), after = /home/user/hd-wt/ram (c6134b6), base = /home/user/hd-wt/base (cb4870c, pre-review). Read and run only.

## Step 1 (12:07) read the fix
- `git -C /home/user/hd-wt/ram show HEAD`: c6134b6, engines.js _crewStep guard passes raw = (way[c1] === way[engine cell]) ? 2 : 1; sim.js canEnter roadway line gains `&& raw !== 2`.
- Next: read measuring agent's notes (rollcall-measure.md steps 9-12), its ram.mjs/crew.mjs/near.mjs, then _crewStep, canEnter, _move in all three trees; then write own trace.

## Step 2 (12:20) read the code and the measuring agent's notes
- rollcall-measure.md steps 9-12: its trees 1f07b4b/811c363 are both post-review, so "old fault in both trees" says nothing about pre-review. Agreed with the fixer on that point (to verify by a base run).
- base engines.js _crewStep line 118: `this.x[i] = x + dx * f` with no test. final engines.js line 122: guard canEnter(c0,c1,d.sz,true,true). canEnter body is identical base vs final (diff of the function: same). So the roadway rule existed pre-review; only its use on in-place carriers is new.
- /home/user/helms-deep-sim HEAD 4d81251; `git diff --stat HEAD f966b34 -- src tools` empty: before-tree src = f966b34.
- way = map.type === T.ROAD (sim.js:58). WAY_STEP 0.9, STEP 3.3 (config.js:20-21).
- Wrote skeptic-cure/trace.mjs (own design, not the fixer's): wraps _crewStep and _move on the instance, read-only; per carrier step: in place (d2<20) / shed (was in place, now out) / approach (never yet in place); guard refusals labeled by canEnter's own test order (cliff, orcBlock, level, step, way); in-place moves made across an edge canEnter(raw=true) refuses ("movedAcross", with max dz); walking-branch _move blocked cells and why; shed episodes with duration, end, last refusal; per-engine 1 s samples; ram series (pos, gate dist, rot, v, crewHave, crewPts), gate arrival (l<5.5), blows. Prints sim.hash() to compare with docs/baseline/golden.json (proof the wrappers do not perturb).
- Next: run flood s22 before with detail 590-602; then batch.

## Step 3 (12:40) first runs, Flood seed 22, stand-in commander (trace.mjs; outputs first-before-s22.keep.json, first-after-s22.keep.json)
- BEFORE (/home/user/helms-deep-sim): win 900 s 53/206 v 3230/11574 hash 7183b6da. ram: carrier-steps in place 25095, shed 3318; 4 shed episodes of 74-84 s (slots 0 2 4 6, start 596.1-598.5 s, man at (771.9-772.0, 596.8-598.1) in cell (192,149) z -0.48 way 0; last guard refusal `way` c(192,149)->c(193,149) dz 1.06; then _move blocked 655-756 ticks each ("way" 224-241, "step" 419-532 = under the causeway's side where it is over 3.3 m)). Ram never at the gate (last 59 m), mean in place while moving 7.23 (crewPts samples) [note: includes the approach march; see later per-phase numbers].
  Tick detail (show.mjs f-before-s22.json '^59[3-8]'): slot 0 in place at d 0.77 up to 593.9; 594.0 GUARD-REFUSED way c192,149->c193,149 dz1.06 with ram at (770.62,595.93) c192,148; refused every tick to 595.6 (d 4.29); 595.7 OUT d 4.54, _move blocked at c193,149 (way), slides +y along x=772.00 to cells (193,150) etc.
  => the refusal is at the cell and by the test the fixer names. CONFIRMED by my own trace.
- ALSO IN BEFORE, not in the fixer's account: LADDERS are shed at the same spot, the other way round. Ladders crossing the causeway's foot at about (790,594): carrier on the road cell (196,148) z 0.5 way 1 -> place in (197,148) z -0.47 way 0, dz -0.97: guard `way` refusals 150, 5 shed episodes of 10-35 s (ladders e729, e730, e3153; slots 0 2 4), all ended "released" (crew gave the ladder up), plus 2 approach episodes blocked by way 273 ticks. _move blocked by `way` 2083 ticks for ladder carriers.
- AFTER (/home/user/hd-wt/ram): win 900 s 51/206 v 4355/11574 hash 8dda3609. ram: in place 27612, shed 140 steps, 31 sheds (1 over 3 s: slot 3 at 625.5 s, 4.1 s, back), at the gate 650.6 s. Guard refused way 92, step 500: all on the causeway with the engine on the road and the place over its side (dz -2.59 ... -11.4): right. movedAcross way 4 (max dz 1.06) for the ram, 6 (max 0.97) for ladders. Ladder sheds 5, none over 3 s; ladder guard `way` refusals 0; walk blocked `way` 0.
- Bug in my blow counter (compared fireT to time after the step): fixed (counts changes of fireT while within 5.5 m).
- Started batch.sh (one battle at a time, log batch.log, errors batch.err): base/before/after flood s22, s9; first-night none 1; three-hundred none 1 (+base); flood 6 12 20 1 3 5; siege-train auto 1; escalade auto 1; flood 14 17 26 29; base flood 6, 1; garrison auto 1; base siege-train; flood 2 4 7 8.
