# ram-refix: notes (agent: second repair pass on part6-ram)

Label for my scripts and outputs: scratchpad/ram/refix/
Worktree: /home/user/hd-wt/ram (branch part6-ram), HEAD at start c6134b6 (one commit over f966b34).

## Step 1 (start): reading
Reading: notes/rollcall-measure.md (steps 9-12), notes/ram-fix.md, notes/ram-review-regressions.md,
notes/ram-review-cure.md, the fix's diff (c6134b6), _crewStep in src/sim/engines.js, canEnter in src/sim/sim.js.

## Step 2: read; origin trace of my own (ram/refix/origin.sh; one battle at a time under ram/refix/battle.lock)
- Read: rollcall-measure.md steps 7-11, ram-fix.md, both reviewers' notes, commit c6134b6, _crewStep (engines.js 100-131), canEnter (sim.js 386-404), _move (sim.js 435-535: on a refused
  step it tries the x part alone, then the y part alone = "slides").
- ORIGIN, The Flood seed 22, stand-in commander, 585-640 s. reg/ramtrace.mjs -> ram/refix/ramtrace-{base,final,ram}-s22.txt; the measuring agent's crew.mjs -> ram/refix/crew-{base,final,ram}-s22.txt
  base cb4870c (pre-review): all 8 slots in the in-place branch and moved on 551 of 551 ticks; crew 8 at every 5 s sample; pace 2.5-2.7 m/s; 28 m from the gate at 640 s.
  final f966b34: slots 0 2 4 6 refused from 594.0 / 594.8 / 595.6 / 596.2 s (18-20 ticks each), then walking 443 / 435 / 427 / 419 ticks; crew 4 from 600 s; pace 1.3 m/s; 83 m at 640 s.
     crew.mjs: k0 k2 k4 k6 "Bt5" (blocked at a T.ROAD cell) from 596 s, 12-21 m from their places at 612-636 s.
  ram c6134b6: crew 8 (7 at 620 s), pace 2.4-2.7, 31 m at 640 s. Left-hand slots walk 1, 0, 0, 0 ticks. Right-hand slots 1 3 5 7: "in place but not moved" 104-123 ticks, walking 12, 50, 36, 7 ticks
     (the hug along the causeway's NE side = problem 3). The final tree has the same (102-173 not moved); base has 0.
  => MADE BY THE REVIEW (guard of ca0c33f). base /home/user/hd-wt/base not touched (git status clean).
- PROBLEM 1 established by run (reg/synth.mjs, output ram/refix/synth-p1.txt): final tree (a) 0 crossings, (b) 0 crossings (crewPts 3 counted from below = problem 5);
  c6134b6 (a) 4 carriers step DOWN 3.13 m in place; (b) 7 step UP 2.04-2.64 m in place. As the reviewer says.
Next: map survey of what a cap leaves open; design: cap (commit A); in-place height test (B) and slide (C) only if a census shows them clean.
