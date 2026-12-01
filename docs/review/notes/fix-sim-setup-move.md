# fix-sim-setup-move: running notes

Worktree /home/user/hd-wt/sim, branch part6-sim. At start HEAD = cb4870c (no earlier fix commits in this worktree).
Fix list printed to notes/fixlist-sim-setup-move.txt (11 findings).
golden-last.txt at start: all 13 identical to docs/baseline/golden.json.

Plan: first the no-battle-change findings (propat, mine props, constants, dead orderSeq/_nearDef param, config comment,
and part 1 guards of slot-reuse if neutral), one golden run; then battle-changing ones in order:
sim-move-enters-refused-cells + engines-crew-snap-through-wall, sim-ladder-head-outside-wall-cells,
sim-unlink..., sim-startclimb-ignores-lashed-collapse, sim-slot-reused (part 2 deferral).

## config-wire-cut-rate-comment-stale: FIXED (commit "WIRE_HP comment: ...")
src/config.js comment above WIRE_HP reworded per the checker's plan (3 lines). Comment only.

## sim-dead-orderseq-and-neardef-param: FIXED (commit "orderSeq removed ...")
grep of src, tools, index.html, docs (not docs/review), README: orderSeq only at sim.js constructor; _nearDef called at sim.js _orc, warlord.js:651, tools/checks.js:130.
Removed `this.orderSeq = 0`, dropped parameter i from _nearDef and the argument at all three call sites.
NOTE: tools/checks.js:130 is the tools team's file: one-argument change, needed because the old call would pass shifted arguments silently.
Next: propAt (two slots per cell), mine props, constants; then one golden run.

## sim-propat-shared-by-wire-and-obstacle: FIXED (0fc71d1)
sim.js: propAt is NC * 2 (slot c*2 wire, c*2+1 obstacle); _addWork and _clearOb use the slot of their kind.
Check: scratchpad/fsm/prop.mjs (the checker's vsm/prop.mjs pointed at the worktree): wire then av, wire cut -> wire:0 av:1; av cleared -> both 0.
av then wire, av cleared -> av:0 wire:1; wire cleared -> both 0. (Before: the other kind's prop was retired.)

## sim-mine-props-never-retired: FIXED (commit "A mine that has gone off is taken off the map")
sim.js: this.mineProps (Map cell -> props) filled in _addWork; in _move's mine trigger the last prop of the cell gets alive = 0 and propVersion++.
Check: scratchpad/fsm/mines.mjs three-hundred 400: mines armed 45, mine props 54, alive 45 (before: all 54 alive).
Next: sim-grid-constants-copied-across-modules, part 1 guards of slot reuse, then golden run 1.

## sim-grid-constants-copied-across-modules: FIXED, one exception (commit "The defender grid, the wire path cost ...")
sim.js: export DEF_CELL/DEF_W/DEF_H (beside LOSS_*), export CAP.
engines.js, company.js, platoon.js: local DCS/DW/DH (and platoon's OCS/OW/OH) deleted, imported aliased from sim.js (used inside methods only).
lashed.js: imports S_MOVE, S_WAIT, S_CLIMB, WIRE_COST, DEF_*; inline 8 replaced; `|| yy >= DH` added in _headTarget's grid loop; literal 70 -> WIRE_COST.
warlord.js: WIRE_COST and S_MOVE/S_WAIT. company.js: S_MOVE/S_ACT/S_DONE. director.js: /16 -> LOSS_CELL etc. posts.js: FULL is CAP imported.
EXCEPTION support.js: left with its own DCS copy and a comment. Reason found by test: main.js and ui.js import support.js directly for SUPPLY_R;
with `import ... from './sim.js'` in support.js, loading support.js before sim.js throws "Cannot access 'supportMethods' before initialization"
(sim.js's Object.assign at the bottom runs while support.js is still in its dead zone). Today main.js imports sim.js first, but it is a trap.
Checks: every src/sim file passes node --check; headless first-night 300 s auto --verify: hash 4612598b reproduced (same as main checkout); maplint 8 of 8.
Next: slot-reuse part 1 guards (neutral?), then golden run 1.

## Golden run 1 (after the 5 neutral commits, HEAD 3e1884d): all 13 identical to docs/baseline/golden.json
Output kept in notes/golden-sim-setup-move-1.txt and copied to golden-last.txt.
Baseline outcomes (docs/baseline/golden.json):
 first-night none: 1ebc117a loss at 546.5 s, 0/91 v 2431/4165 | first-night auto: a2c92072 win at 600 s, 64/91 v 1537/4165
 garrison none: bb9e5886 loss at 1073.5 s, 0/497 v 7585/18106 | garrison auto: 22e10e92 win at 1200 s, 220/497 v 5427/18106
 three-hundred none: 972723ea loss at 774 s, 0/309 v 6345/10098 | three-hundred auto s2: 4488350e loss at 764 s, 0/309 v 5468/10098
 benchmark 400 s: d18e25f8 unfinished, 965/965 v 23663/30242

## sim-slot-reused-in-tick-of-death: decision
Part 2 (deferred release of freed slots, at the top of _buildAux) removes the hazard at its root for the grids and the 5-tick lists alike,
so part 1 (per-reader guards) is not added. Part 2 changes battles: done last of the battle-changing fixes.

Order of battle-changing fixes: (1) sim-move-enters-refused-cells, (2) engines-crew-snap-through-wall, (3) sim-ladder-head-outside-wall-cells,
(4) sim-unlink-leaves-second-ladder-unregistered, (5) sim-startclimb-ignores-lashed-collapse, (6) sim-slot-reused-in-tick-of-death part 2.

## sim-move-enters-refused-cells: FIXED (commit "_move no longer puts a man into a cell canEnter refused ...")
sim.js _move: (a) nx, ny rounded with Math.fround after the world clamps; (b) corner step rounded and kept in c0 or the diagonal cell
(else one axis only, else stay); (c) crowd slide to fa/fb only if its coarse cell is c0, cN (cell of nx,ny) or canEnter(c0, cell, 0, true).
Cure: scratchpad/fsm/probe2.mjs (the checker's probe.mjs without string patches, wrapping the worktree's own methods), three-hundred none seed 1:
 before: leak total 204 (groundToWall 117, wallToGround 23, cliff 15, wire 10, other 39), hash 972723ea
 after:  leak total 0, battle ends (loss at 718.5 s), ladders up 35, hash 7e8f5456
headless first-night 300 auto --verify: hash f6142004 reproduced.
Golden run 2 (notes/golden-sim-setup-move-2.txt; copied to golden-last.txt): all 7 battles moved:
 first-night none: loss 546.5 s 0/91 v 2431 -> WIN at 600 s 3/91 v 2350   (FLIP, large shift)
 first-night auto: win 64/91 v 1537 -> win 53/91 v 1727
 garrison none: loss 1073.5 s v 7585 -> loss 1094.5 s v 7559
 garrison auto: win 220/497 v 5427 -> win 312/497 v 3192   (survivors move by more than a quarter)
 three-hundred none: loss 774 s v 6345 -> loss 718.5 s v 6436
 three-hundred auto s2: loss 764 s v 5468 -> loss 757 s v 5569
 benchmark 400 s: 965/965 v 23663 -> v 23810
Judgment: the fix keeps men off the wall who had no ladder, so the garrison should hold somewhat better: 4 of 6 finished battles go that way
(two strongly), three-hundred none ends 56 s sooner: headless summary there shows a different flow (79 defenders lost to troll smash against 0,
3 breaches against 9, most on the wall at once 365 against 454). Run time unchanged (1m19 against 1m23).
Next: engines-crew-snap-through-wall.

## npm run checks after the _move fix alone (commit c042db4; output scratchpad/fsm/checks-after-move.txt; 30 min under the cpu lock)
22 of 25 passed; failed alerts, stuck; known and open: keep. Before the fixes (scratchpad/base/checks.txt): 25 of 25 with alerts 7 (limit 8), stuck 2 men / longest 90 s.
 alerts: most banners in one minute 9 (limit 8). stuck: 4 men (limit 150), longest 130 s (limit 120): garrison/1 1, flood/1 2, garrison/2 1.
Looked at the 130 s man (scratchpad/fsm/stuckwho.mjs, trace.mjs, trace3.mjs; worktree with _move + crew fixes, garrison seed 1 auto, hash f982bb79):
 berserker 3308 at (122.6, 792.1), 762 m from the works, open ground, all 8 neighbor cells enterable, _move returns blocked -1 and _room true every tick;
 he is held by separation (sep about -0.5, +0.4) among held wargs standing still (4229, 4232, 4233) and oscillates across y = 792. None of the changed
 code paths is taken (no refused cell, no slide, no corner step). The same thing happens before the fixes (main checkout, flood seed 1: uruk 6057 stood
 90 s at (9.8, 142) with sep -0.51, -0.47). So the stuck figure moves with the battle's flow, not with the fix. To report as an observation.
DO NOT run the whole of tools/checks.js again under the lock unless needed: it holds /tmp/hd-cpu.lock for half an hour.

## engines-crew-snap-through-wall: FIXED (commit "A carrier in his place on an engine is no longer set down inside a wall face ...")
engines.js _crewStep in-place branch: new point rounded to float32, taken only if in his own cell or canEnter(c0, c1, d.sz, true, true). CELL, GW imported.
Cure (fsm/probe2.mjs, three-hundred none seed 1): crew refusedMoves 216 -> 0, ticksInWall 643 -> 0, releasedOnWall 16 -> 0 (27 before the _move fix);
 leak 0; ladders up 44; loss at 798.5 s; hash 9ec5a9a2 (exactly the checker's result for the two fixes together).
headless first-night 300 auto --verify: hash bea2e99e reproduced.
Golden run 3 (notes/golden-sim-setup-move-3.txt, copied to golden-last.txt), against run 2:
 first-night none: win 600 s 3/91 v 2350 -> loss 570.5 s 0/91 v 2446 (FLIP back to a loss; baseline was loss 546.5 s)
 first-night auto: win 53/91 v 1727 -> win 81/91 v 1359
 garrison none: loss 1094.5 s v 7559 -> loss 1100.5 s v 7927
 garrison auto: win 312/497 v 3192 -> win 213/497 v 4398
 three-hundred none: loss 718.5 s v 6436 -> loss 798.5 s v 6462
 three-hundred auto s2: loss 757 s v 5569 -> WIN at 900 s 104/309 v 3923 (FLIP, large shift)
 benchmark: same hash 2c4a302c
Next: sim-ladder-head-outside-wall-cells (sim.js _wallHead + raise, _climb landing, _towerUnload; lashed.js _headTarget; platoon.js:316).

## sim-ladder-head-outside-wall-cells: FIXED (commit "A ladder's head on the Deeping Wall is found in the stretch's own cells ...")
sim.js: this.wallHead = [] in the constructor; _wallHead(k) (cached; _ringHeadAt(k) or the old point); the raise branch of _orc uses it for tx, ty;
_climb landing: after the two rand() draws, if the point's cell has no elev he lands at tx, ty; _towerUnload: same guard on the +-1.5 m spread.
lashed.js _headTarget and platoon.js ladder parties use _wallHead(k) in place of the old formula.
Cure: scratchpad/fsm/heads.mjs: old head outside its stretch on 7 10 23 (and 54, a ring stretch, not used by this path); new: none.
scratchpad/fsm/climbtest.mjs (one ladder raised and 10 Uruk-hai per valid stretch, 90 s; starts/men up):
 before (main checkout): 7:0/0 10:0/0 23:0/0; 2:12/10 4:11/10 16:13/10 17:16/10 26:12/10 28:12/10 32:11/10 34:13/10 (repeat climbs after landing off the walk)
 after: every valid stretch 10/10 (1: 7/7 and 35: 6/6 in both, the end stretches).
probe2 three-hundred: stretches 7, 10, 23 now 9, 23, 32 climb starts; arriveOffWall 0 on every stretch; loss at 749 s, hash d2938c04.
headless first-night 300 auto --verify: hash 7b9af524 reproduced.
Golden run 4 (notes/golden-sim-setup-move-4.txt, copied to golden-last.txt), against run 3:
 first-night none: loss 570.5 s v 2446 -> loss 588 s v 2392
 first-night auto: win 81/91 v 1359 -> win 59/91 v 1184  (defenders' survivors down 27%)
 garrison none: loss 1100.5 s v 7927 -> loss 1080.5 s v 7946
 garrison auto: win 213/497 v 4398 -> win 188/497 v 4489
 three-hundred none: loss 798.5 s v 6462 -> loss 749 s v 6415
 three-hundred auto s2: win 104/309 v 3923 -> win 105/309 v 4618
 benchmark: same. As expected the horde gets onto the wall a little faster; no flips.
Next: sim-unlink-leaves-second-ladder-unregistered.

## sim-unlink-leaves-second-ladder-unregistered: FIXED (commit "When the ladder registered at a head is lost ...")
sim.js _unlink: after clearing the cell, scan all slots for another alive S_DONE ladder or tower (not L) whose head cell is c and register it.
Callers checked: kill (aux2 >= 0, S_DONE), _throwCheck (L alive, hence j === L), the breach loop (each ladder of the stretch is unlinked then killed at
once, so the cell ends cleared), _lashedLoad.
Cure: scratchpad/fsm/unlink.mjs (the checker's): after the registered ladder is destroyed ladderAt = the first ladder, lad 1, _startClimb true
(before: ladderAt -1, lad 0, false). Whether a second ladder should be a second way up stays the owner's question (not changed).
headless first-night 300 auto --verify: 7b9af524 reproduced (unchanged). Golden run 5 (notes/golden-sim-setup-move-5.txt -> golden-last.txt):
only garrison auto moved: 5d236973 win 188/497 v 4489 -> 25df91a1 win 189/497 v 4490. The other six identical to run 4.
Next: sim-startclimb-ignores-lashed-collapse.

## sim-startclimb-ignores-lashed-collapse: FIXED (commit "A man stepping onto a lashed ladder that gives way ...")
sim.js _startClimb: `if (this.isLashed[L] && this._lashedLoad(L)) return false;`.
Cure: scratchpad/fsm/lash.mjs (the checker's, with _climb called only for a man in S_CLIMB, as _orc does):
 before: _startClimb true, ladder dead, lashClimbed 1, man S_CLIMB on the dead ladder, 2 rand draws; next tick hp 130 -> 66.8.
 after:  _startClimb false, lashClimbed 0, man not climbing, 1 rand draw; hp stays 130.
headless verify 7b9af524 reproduced. Golden run 6 (notes/golden-sim-setup-move-6.txt -> golden-last.txt): identical to run 5 on all 7 battles.
Next: sim-slot-reused-in-tick-of-death part 2 (kill pushes to this.freed; released at the top of _buildAux).

## sim-slot-reused-in-tick-of-death: FIXED by part 2 (commit "A dead unit's slot is not given out again ...")
sim.js: this.freed = [] in the constructor; kill pushes to freed; _buildAux begins by moving freed into free. Part 1 guards not added (not needed:
no list or grid can now name a reused slot; _buildAux is called only from step, tick % 5 === 1, just before _buildGrids, and once from _initMorale).
Cure: fsm/probe2.mjs three-hundred: reuse n 44 / cross 8 (run before) -> 0 / 0; fsm/stale.mjs (the checker's): 0 stale entries on heavy, caches, hvt, cmds, engines
(base: hvt 68 units, 142 list-ticks). Peak n 7007 (7153 at base): no growth in slots used.
headless first-night 300 auto --verify: b05a942a reproduced.
Golden run 7 (notes/golden-sim-setup-move-7.txt -> golden-last.txt), against run 6: every battle moves (re-rolled):
 first-night none: loss 588 s v 2392 -> loss 562 s v 2216
 first-night auto: win 59/91 v 1184 -> win 28/91 v 1420   (defenders' survivors halved: LARGE SHIFT, a re-roll, not a cause)
 garrison none: loss 1080.5 s v 7946 -> loss 1074.5 s v 8015
 garrison auto: win 189/497 v 4490 -> win 192/497 v 4930
 three-hundred none: loss 749 s v 6415 -> loss 732 s v 6562
 three-hundred auto s2: win 105/309 v 4618 -> win 128/309 v 4017
 benchmark 400 s: v 23810 -> v 23639

## Balance across seeds 1-6, stand-in commander (headless --json; scratch copies of intermediate commits in scratchpad/fsm/at-<commit>)
first-night: before the fixes 5 wins of 6 (54-77 of 91 left; one loss at 593 s); now 6 of 6 (28, 51, 63, 72, 65, 70 left).
garrison:    before 5 of 6 (133-310 of 497; one loss at 1103 s); now 6 of 6 (192, 56, 253, 271, 208, 108).
three-hundred: before 1 of 6 (115 left; losses at 741-865 s); after the _move fix 2 of 6; after the carrier fix 3 of 6; after head/unlink/lashed 3 of 6;
               now 4 of 6 (105, 128, 15, loss 837.5 s, loss 894.5 s, 97).
=> the two fixes that keep attackers off the wall without a climb make Three Hundred Rifles easier for the garrison. For the owner.
Next: rule 7: smoke test in the browser, uicheck, maplint; then a subset of tools/checks.js (stuck alerts crews throw-down) if the lock is free.

## Rule 7 checks at HEAD 4604b6b
maplint: 8 of 8 passed.
smoke (scratchpad/smoke-sim, output fsm/smoke.txt): {"started":true,"t":120.2,"def":501,"orc":16819}; no page errors; screenshots 1-welcome, 2-setup, 3-battle looked at: sane.
uicheck (fsm/uicheck.txt): every line PASS, "no errors on the page: none".
tools/checks.js crews throwdown alerts stuck (fsm/checks-final-subset.txt, 4 min): 5 of 6 passed, failed stuck.
 crews: longest wait at the edge 8 s, 0 of 488 never crewed; stranded carriers longest 42 s (limit 120; 27 s before the fixes)
 throw-down: 5 of 128 raised (4%); alerts: 6 banners in a minute (limit 8), 15 repeats
 stuck: 6 men (limit 150), longest 180 s (limit 120): garrison/1 2, flood/1 2, garrison/2 2. (Before the fixes 2 men, 90 s; after the _move fix alone 4 men, 130 s.)
Who they are (fsm/stuckwho.mjs with neighbors; fsm/stuck2-*.txt; fsm/trace3.mjs, trace4.mjs):
 - five are men of a marching company caught among the held warg reserve, standing wargs within 3 m, all eight cells round them enterable, _move never
   blocked: at (122.5, 792) in garrison and at (9.6-9.8, 142 / 819) in flood. The main checkout has the same men at the same places and times
   (garrison/2 uruk of group 194 at (122.56, 791.95), t = 450, 90 s; flood uruk at (9.83, 142.04), 90 s).
 - one (garrison/2, berserker 7879, 180 s from about t = 850) is pinned 120 m from the works against the causeway's walled side: his company's place
   lies north-west across the roadway, the cell to the north refuses him (way step), and a body standing to the west pushes him back each time he
   closes on it (the "step round" turn sends him into the wall): an 8-tick cycle between x = 780.74 and 781.20. No slide, no corner step, no refused cell.
 None of them goes through code these fixes changed; the figure wobbles round its 120 s limit as the battles are re-rolled. Cause lies in
 formation/separation (company.js _formStep/_formDir, _move's step-round). NOT fixed here (not on this list): to report.
Page check of the mine props and the shared wire/obstacle cell (fsm/minepage.js): queued behind the browser lock, results in fsm/minepage-after.txt / -before.txt.

## Page check of two neutral fixes (scratchpad/fsm/minepage.js, Playwright, garrison challenge with 161 mines laid across the valley and wire + obstacle in one cell)
 before (main checkout, fsm/minepage-before.txt): at t = 400 armed 90, mine props alive 161; after the wire is cut: "wire:1 av:0" (the obstacle's prop retired instead); no page errors.
 after  (worktree,     fsm/minepage-after.txt):  at t = 400 armed 90, mine props alive 90;  after the wire is cut: "wire:0 av:1"; renderer.propVersion in step; no page errors.
 Screenshot fsm/minepage-after.png looked at: sane.

## DONE. HEAD 4604b6b, 11 commits on part6-sim after cb4870c. Worktree clean. golden-last.txt = golden run 7 (HEAD).
All 11 findings fixed (sim-grid-constants: support.js keeps its own copy, reason above; slot reuse: by the deferral, guards not added).
Not done / for others: golden.json not re-recorded (coordinator); stuck check (tools/checks.js) fails at HEAD on its 120 s limit (180 s), see above;
tools/checks.js:130 changed by one argument (tools team's file); no memory notes used.
