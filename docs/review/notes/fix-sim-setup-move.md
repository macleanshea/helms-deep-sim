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
