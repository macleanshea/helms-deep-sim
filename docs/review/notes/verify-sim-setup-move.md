# verify-sim-setup-move: skeptic's notes

Task: independently verify the 11 findings of reviewer "sim-setup-move" (src/sim/sim.js 1-863). Read-only on the repo.
Findings report: `node <scratchpad>/findings.js sim-setup-move`. Ids: sim-move-enters-refused-cells, sim-ladder-head-outside-wall-cells,
engines-crew-snap-through-wall, sim-propat-shared-by-wire-and-obstacle, sim-mine-props-never-retired, sim-unlink-leaves-second-ladder-unregistered,
sim-slot-reused-in-tick-of-death, sim-grid-constants-copied-across-modules, sim-startclimb-ignores-lashed-collapse, sim-dead-orderseq-and-neardef-param,
config-wire-cut-rate-comment-stale.

Step 1 (started): read sim.js 380-560 (_addWork, _clearOb, _move), 770-870 (_nearDef, _startClimb, _climb, _unlink), then engines.js _crewStep, lashed.js.

## Probe 1 (vsm/probe.mjs base): three-hundred, seed 1, no policy, hash 972723ea = golden (instrumentation transparent)
Wrapped _move (a string-patched copy with path markers only), _crewStep, _orc, _startClimb, _climb, kill, spawn. Results:
- _move ends in a cell canEnter refuses: 204 (slide 152, corner 29, float 23, other 0). Kinds: ground->wall 117, wall->ground 23, cliff 15, wire 10, other 39. Defenders 0.
  => sim-move-enters-refused-cells REPRODUCED exactly (same numbers as the reviewer).
- Carriers released while standing in a standing-wall cell: 27 units from 13 ladders, first at t=290.2. _crewStep in-place moves into a canEnter(raw)-refused cell: 218; carrier-ticks inside wall cells: 1257.
  => engines-crew-snap-through-wall REPRODUCED.
- el 0->1 in _orc: 1040 by climb, 27 carriers, 117 the tick after a _move leak, 651 other (stairs/portals/other, not examined).
- Ladder stretches 7, 10, 23: up 117/131/166 s with 0 climb starts. Static map check (vsm/head.mjs): head point of 7, 10, 23 is in a GROUND cell (mseg -1); 37's is in a CLIFF cell.
  => sim-ladder-head-outside-wall-cells REPRODUCED. NEW: stretch 35 also had 0 starts in 176 s (2 ladders up, head cell is a wall cell) - to look at.
- Arrivals landing off the wall (cell not elev): 52 of ~1040 (stretches 2, 4, 17, 26, 28, 32, 34) - matches reviewer's 52.
- Extra (unregistered) ladders: stretches 4, 12 (3 up), 17, 27, 34, 35 (2 up). "Registered ladder dead while another stands" (deadRegS): 0 in this battle.
- Same-tick slot reuse: 49, cross-team 0. Peak n 7153.
- Mines (three-hundred): 10 armed at the end, 54 mine props, 54 alive => mine props never retired (44 went off, still drawn).
Also confirmed by reading: config.js:26-27 comment says "cuts 1 a tick"; _cut (sim.js:562) is 1 on two ticks in five; docs/engine-redesign.md:209 agrees with the code => config-wire-cut-rate-comment-stale CONFIRMED.
orderSeq: grep of src, tools, index.html, docs: only sim.js:129 (plus review notes). _nearDef body (776-789) never reads i; callers sim.js:966, warlord.js:651, tools/checks.js:130 => CONFIRMED.
Next: stretch 35 question; fix run for finding 1 (vsm/probe.mjs fix); wire/av prop micro-test; _unlink; slot reuse readers; constants.

## Probe 2 (vsm/probe.mjs fix): same battle with the reviewer's three _move edits and the _crewStep canEnter guard in patched copies
Result: _move leaks 0 (all paths), carriers in wall cells 0 / released on wall 0, battle still ends (loss at 798.5 s vs 774 s), 44 ladders up, hash 9ec5a9a2 (moved, as expected).
=> fixes for sim-move-enters-refused-cells and engines-crew-snap-through-wall are effective. Both change battles; golden must be re-recorded.
Exact edits I ran (in probe.mjs): (a) `nx = Math.fround(nx); ny = Math.fround(ny);` after the clamp at 494 and after the corner step at 519;
(b) after 519: cc = cell(nx,ny); if cc !== c0 && cc !== diagonal: if cell(nx,y)===c0 ny=y; else if cell(x,ny)===c0 nx=x; else nx=x,ny=y;
(c) 538/539: slide to fa only if cA===c0 || cA===cN || canEnter(c0,cA,0,true) (cA = cell(nx,y), cN = cell(nx,ny) before the slide); same for fb with cB = cell(x,ny).
_crewStep 118: qx,qy = fround(x+dx*f, y+dy*f); move only if cell same or canEnter(q0,q1,d.sz,true,true).

## Ladder head (finding 2) - further checks
- vsm/face.mjs: stretches 7, 10, 23 are valid, not culvert => pickable by _pickLadderSeg; their head cell is ground. 0, 36, 37 are invalid (never picked), so 37's cliff head does not matter.
- flow.js:85 only reads ladder[u] when stepping ground->wall cell u, so a lad flag on a ground cell does nothing for paths either.
- vsm/headfix.mjs: the proposed _ringHeadAt-style search (step inward 0.25 m until point and +-0.6 m neighbors have mseg===k) finds a point on every valid stretch (moves 0.25-1.0 m inward on 2,4,7,10,15-18,23,26,28,32,34), and every such head cell has an outer open neighbor (so a man is blocked by it). Corners of the +-0.5 m landing box still fall off the wall on 2, 26, 28, 32 => the jitter clamp at 851 is needed as well.
- Other places that recompute the head with the same formula: lashed.js:274 (_headTarget) and platoon.js:319 (the reviewer named only lashed.js). _towerUnload (sim.js:1227) spawns at tx,ty +- 1.5 m along the wall: should also be kept on a wall cell.
- Stretch 35 (0 starts in 176 s / 220 s in the two runs): vsm/nav35.mjs shows its head cell is a face cell, neighbors blocked by it, and the path field leads into it. Not a geometry defect; not pursued (probably nobody was sent there).

## Findings 4, 5, 6 settled
- sim-propat-shared-by-wire-and-obstacle: CONFIRMED by vsm/prop.mjs on the empty map. wire then av in one cell: cutting the wire sets the av prop dead (ob still 2, cover 1) and the wire prop stays alive forever; av then wire: clearing av kills the wire prop, av prop stays alive. propAt is used only at sim.js 113, 398, 399, 415-417. canPlace (scenarios.js:17-27) has no rule against the two kinds sharing a cell. No preset (ref garrison) has such a cell (first-night 48 wire/0 av, garrison 85/32, three-hundred 49/32, flood 86/0, benchmark 85/32: 0 shared). sim.hash() (2102-2108) covers tick, counts, positions and hp only, not props => goldens do not move.
- sim-mine-props-never-retired: CONFIRMED. mines[] is touched only at sim.js 400, 523-524 (tools/plot.js reads). Nothing sets a mine prop's alive to 0 (only _clearOb 416 and claymores 1817 set alive = 0). renderer.js:573 draws every alive prop, PROP_MESH.mine exists. Measured in three-hundred: 54 mine props, 54 alive at the end, 10 mines armed. Fix does not change battles (hash does not cover props; the sim reads props only at warlord.js:434 for kind 'wire').
- sim-unlink-leaves-second-ladder-unregistered: CONFIRMED by vsm/unlink.mjs: two ladders raised on stretch 5 through _orc (same tx,ty; ladderAt = the second); kill the second => ladderAt -1, lad 0, first still S_DONE, seg.ladders 1, _startClimb false. Measured: 834 ladder-seconds of unregistered extra ladders in the base battle (stretches 4, 12, 17, 27, 34, 35); the fully unregistered state did not occur in either probe battle (deadRegS 0). Docs say nothing of two ladders on one stretch of the Deeping Wall.
  Fix detail: _unlink is called with L still alive from _throwCheck (engines.js:196, 202), so the re-register scan must skip j === L; scan all slots (rare event) rather than this.engines.
Next: lashed collapse micro-test (finding 9), stale 5-tick lists (finding 7), constants (finding 8).

## Findings 9, 8, 7 settled
- sim-startclimb-ignores-lashed-collapse: CONFIRMED by vsm/lash.mjs (empty map, a lashed ladder raised with _raiseLashed, three men put on it, collapse roll forced): _startClimb returns true with the ladder dead, the man is S_CLIMB with target2 = dead ladder, lashClimbed++, the slip roll is still drawn; next tick _climb drops him: hp 130 -> 66.8 (63.2 damage at u = 0.01). _lashedLoad's only caller is sim.js:820. Docs (engine-redesign.md:340-341) say only "each man who steps on risks the lashing giving way". lashClimbed is only reported (headless.js:95). Fix `if (this.isLashed[L] && this._lashedLoad(L)) return false;` is safe for the three callers (961 ignores the result, 1032 returns either way, _footClimb passes it on and 989/1034 then fall through to ordinary movement).
- sim-grid-constants-copied-across-modules: CONFIRMED, every cited line checked (lashed.js:304, warlord.js:760 literal 70; engines.js:17, company.js:32 DCS; lashed.js:276-278 inline 8 with no yy upper bound; posts.js:23 FULL = 4; lashed.js:135 `st !== 1 && st !== 5`, :326 `=== 6`). MISSED by the reviewer: platoon.js:44-45 (DCS and OCS redeclared, OCS is already exported as LOSS_CELL), support.js:8 (DCS), director.js:154 (`/ 16`), company.js:314 (`state !== 2 && !== 3`), company.js:378 (`state !== 1`), warlord.js:463 (`!== 1 && !== 5`).
  RISK in the fix: sim.js and these modules import each other. Values imported from sim.js must not be used at module top level in them (sim.js's consts are still in their dead zone while engines.js etc. evaluate): `const DW = WORLD_W / DEF_CELL` at top level would throw. Export the finished numbers (DEF_CELL, DEF_W, DEF_H) and alias them in the import, as engines.js:13 already does with LOSS_*/FINE_*.
- sim-slot-reused-in-tick-of-death: facts CONFIRMED (kill 352 pushes, spawn 224 pops; 49 same-tick reuses in the base battle, 0 cross-team; 36 with 3 cross-team in the fix battle). vsm/stale.mjs (three-hundred seed 1, hash 972723ea): a 5-tick list held a slot since given to another unit only in hvt (68 units, 142 list-ticks); heavy, caches, cmds, engines: 0. Both hvt readers (sim.js 1615, 1638-1640) re-test the unit's kind and crewOf, so no wrong target. No wrong behavior shown; latent. The unguarded readers are real: heavy at 649-650, caches at support.js:26, platoon.js:385, sim.js:1279; _meleeSweep 1235 has no team test.
  Fix: reviewer's deferral moves every hash (slot numbers feed tick+i phases). Guards alone (kind test on heavy and caches) should not move three-hundred/none (0 stale hits measured).

## Final verdicts (all 11 confirmed; none refuted)
1 sim-move-enters-refused-cells (sim.js:536) CONFIRMED, fix confirmed by run (leaks 204 -> 0). Changes battles. No doc calls the leak intended (grep of docs for shoved/squeeze/canEnter). After the fix run `npm run checks` (the 'stuck' check, tools/checks.js:316) besides re-recording golden.
2 sim-ladder-head-outside-wall-cells (sim.js:1068) CONFIRMED. Fix not run; map-level check of the proposed head search passes on every valid stretch. _ringHeadAt(k) itself is generic and can be reused for the Deeping Wall. Also fix lashed.js:274, platoon.js:319, the landing jitter at 851 and _towerUnload 1227. Changes battles.
3 engines-crew-snap-through-wall (engines.js:118) CONFIRMED, fix confirmed by run (27 -> 0, 44 ladders still raised). s.ox = half + 3 (map.js:119), ladder turned to the wall at 1109, front slots 3.6 m ahead. Changes battles.
4 sim-propat-shared-by-wire-and-obstacle (sim.js:398) CONFIRMED by micro-test. No golden change.
5 sim-mine-props-never-retired (sim.js:524) CONFIRMED. No battle change.
6 sim-unlink-leaves-second-ladder-unregistered (sim.js:861) CONFIRMED by micro-test. Changes battles only where it occurs (not in three-hundred seed 1).
7 sim-slot-reused-in-tick-of-death (sim.js:352) CONFIRMED as latent debt; no wrong behavior shown. Deferral moves all hashes.
8 sim-grid-constants-copied-across-modules (sim.js:35) CONFIRMED, list extended, import-cycle caution.
9 sim-startclimb-ignores-lashed-collapse (sim.js:820) CONFIRMED by micro-test.
10 sim-dead-orderseq-and-neardef-param (sim.js:129) CONFIRMED by grep.
11 config-wire-cut-rate-comment-stale (config.js:26) CONFIRMED.
Scratch scripts: scratchpad/vsm/{probe,head,face,headfix,nav35,prop,unlink,lash,stale}.mjs; outputs out-base-three-hundred.json, out-fix-three-hundred.json. Nothing in the repository was touched. No memory notes were used.
