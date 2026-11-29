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
