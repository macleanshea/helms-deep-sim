# Review notes: src/sim/sim.js lines 1-863 (setup, spawn, kill, _move, grids, _nav, step, climbing)

Read-only review. Scratch scripts are in scratchpad/rev1/ (probe*.mjs, q*.mjs); they import the repo's modules and wrap Sim methods, nothing in the repo was touched.
Reference battle for all measurements: preset three-hundred, policy none, seed 1 (ends t=774 s, hash 972723ea, about 30 s CPU).

## Covered so far
- src/sim/sim.js 1-1820 read line by line (area is 1-863; 864-1820 read for callers).
- src/config.js whole. src/sim/engines.js whole. src/sim/lashed.js whole. src/sim/posts.js whole. src/sim/morale.js whole.
- src/sim/company.js 1-200 and 380-548. src/sim/director.js 30-130. src/sim/support.js 18-53. tools/headless.js 1-140, tools/golden.js 1-60.
- Not yet read: src/sim/flow.js, platoon.js (only grepped), warlord.js, sim.js 1820-2111.

## Findings held (in order of weight)

### F1 bug: _move lets a foot attacker into a nav cell canEnter refused (three separate holes). CHANGES BATTLES. Confidence high (measured, and a patched copy removes all of them).
Measured in the reference battle by wrapping _move and re-testing canEnter(c0, finalCell): 204 illegal cell entries in 28.6 M calls: 117 from the ground onto a standing wall walk (16 of them on a stretch with no ladder at all), 23 off a wall walk other than by stair or portal, 39 over a height step greater than STEP, 15 onto a CLIFF cell, 10 into uncut wire. By mechanism: crowd sidestep 152, corner step 29, float32 rounding 23.
 a) sim.js:536-540, the crowding sidestep. After the terrain test has passed for c1 (a diagonal move), `if (!free && !this._room(f1, lt, i))` picks `fa` = (nx, y) or `fb` = (x, ny) and moves there: `if (fa !== f0 && this._room(fa, lt, i)) { ny = y; vy *= 0.3; to = fa; }`. That point can lie in the orthogonal nav cell, which canEnter was never asked about (a wall cell, a cliff, wire, a drop).
 b) sim.js:516-519, the corner step. `ex = (gx0 + (qx > 0 ? 1 : 0)) * CELL + qx * 0.2 - x ...; nx = x + (ex / el2) * stp; ny = y + (ey / el2) * stp; blocked = -1;` aims at a point 0.2 m beyond the corner and walks a straight line to it. Unless he stands on the cell's diagonal the line leaves c0 through its side, into the orthogonal cell that has just been found blocked. Example seen: from (975.99, 311.98) to (975.47, 312.01), into the wall cell below.
 c) sim.js:492-496 with 549. nx, ny are doubles; c1 is taken from the doubles; x[i] is a Float32Array. A value such as 771.99997 tests as cell 192 (so no canEnter call at all) and is stored as 772.0, cell 193. Examples seen at x = 772 and 788 (step) and at wall faces.
What the player sees: now and then an Uruk on the wall walk of a stretch with no ladder, or stepping off the walk through the parapet, or standing on rock. It is rare (1 in 140,000 moves) but it is a way round the rules the whole siege rests on. It also skips the mine roll at 523, which only runs for the cell tested at 500.
Fix (minimal, tested in a patched copy: 0 illegal entries, battle hash moved to 7e8f5456): (1) round first: after the clamps at 493-494 `nx = Math.fround(nx); ny = Math.fround(ny);`; (2) in the sidestep accept fa / fb only if its nav cell is c0, the cell already accepted, or passes `this.canEnter(c0, cell, 0, true)`; (3) after the corner step, if the landing cell is neither c0 nor the diagonal cell, keep only the component that stays in c0.

### F2 bug (engines.js:113-119, called from my area's _orc; flag for the engines reviewer): a ladder's front carriers are dragged through the wall face onto the walk. CHANGES BATTLES. Confidence medium-high.
`if (d2 < 20) { ... const f = d2 > 0.04 ? 0.35 : 1; this.x[i] = x + dx * f; this.y[i] = y + dy * f;` moves the carrier toward his slot with no canEnter test, though the comment says "(or as near as the wall lets him get)". While a ladder is being raised (S_ACT, 4 s) it lies at the wall's foot (ox, oy = half + 3 m out) facing the wall, and its front slots (3.6 m forward) lie inside the wall's cells. When it goes S_DONE the crew is released and sim.js:879-880 sets `el` from the cell he stands in: he is on the walk without climbing. Measured: 27 carriers from 13 ladders in the reference battle; with a canEnter guard on that step (and F1 fixed) 0.
Fix: move him only if the new cell is his own or `this.canEnter(c0, c1, d.sz, true, true)`.

### F3 bug: on some stretches of the Deeping Wall the ladder's head point is not on the walk. CHANGES BATTLES. Confidence high for the geometry, medium for how much it matters to balance.
sim.js:1068-1071: `this.tx[i] = s.x + s.nx * (s.half - 1.6); ... const cw = this.map.cellOf(this.tx[i], this.ty[i]); this.ladderAt[cw] = i; this.lad[cw] = 1;`. The point is 1.6 m inside the outer face, on a 4 m grid. Checked for all 38 stretches (q4.mjs): for stretches 7, 10 and 23 that cell has mseg -1 / elev 0 (open ground). A ladder raised there is registered on a ground cell: nobody is ever blocked by that cell, so _startClimb is never reached. In the reference battle ladders stood 117, 131 and 166 ladder-seconds on those three stretches with 0 climbs started (other stretches: 20-85 climbs).
Same cause, climbing side, sim.js:851: `this.x[i] = this.tx[i] + (this.rand() - 0.5) * j` lands the man within +-0.5 m of the head point; on 13 stretches part of that square is off the wall (5-33% of it on 2, 4, 15, 16, 17, 18, 26, 28, 32, 34). He gets `el = 1` at 852 and loses it next tick at 879-880: back on the valley floor outside. Measured: 52 of 1040 completed climbs.
Fix: do for the Deeping Wall what lashed.js `_ringHeadAt` already does for the ring: step the head inward from half - 1.6 until the point and its +-0.6 m neighbors are in cells with mseg === k, keep it per stretch, use it at 1068, and in lashed.js:274 (_headTarget) which repeats the formula.

### F4 bug (display only): wire and an anti-vehicle obstacle in one cell share one propAt slot. Does not change battles. Confidence high (reproduced, q2.mjs).
sim.js:398-399 both write `this.propAt[c] = this.props.length`; sim.js:415-417 `_clearOb` kills `this.props[this.propAt[c]]` whatever its kind and sets propAt to -1. With an obstacle then wire in a cell: cutting the wire removes the WIRE prop... no: it removes whichever was laid second, and the other never goes. Seen: av then wire, wire cut -> wire prop gone (right), av dragged -> av prop stays drawn for good; wire then av, wire cut -> the AV prop vanishes while ob still has AV, and the wire prop stays for good. No preset has such a cell (checked all 8); a player laying a line of each across the other in setup gets it. main.js:1166 draws hp bars from the same props.
Fix: one index array per kind (wireProp, avProp), `_clearOb` picks by flag.

### F5 bug (display only): a mine that has gone off stays drawn. Does not change battles. Confidence medium-high.
sim.js:400 pushes a prop for every mine; sim.js:523-526 `this.mines[c1]--` and nothing else. renderer.js:573 draws every prop with alive. Garrison, seed 1, t = 900 s: 6 mines still armed, 90 mine props still alive (q3.mjs). Claymores do retire theirs (1817).
Fix: keep the mine props of a cell (a small list per cell) and on detonation set one `alive = 0; this.propVersion++`.

### F6 bug, small: _startClimb ignores _lashedLoad's result. Changes battles only where a lashed ladder collapses. Confidence medium.
sim.js:820 `if (this.isLashed[L]) this._lashedLoad(L);` then 821 puts the man in S_CLIMB on L. _lashedLoad (lashed.js:324-336) may kill L and returns true; its return value is read nowhere. The man is counted in stats.lashClimbed, and next tick _climb drops him at u = 0.01 with 60 damage.
Fix: `if (this.isLashed[L] && this._lashedLoad(L)) return false;`.

### F7 debt: several ladders on one stretch stand in the same spot and share one ladderAt slot.
_pickLadderSeg's fallback (1253-1257) allows up to 3 on a stretch; all get the same x, y, tx, ty (1066-1068) and the last raised overwrites `ladderAt[cw]` (1071). Climbers queue on the one registered ladder (one linkT), so the others add nothing; if the registered one goes first, _unlink clears the cell while the others still stand. Measured: up to 3 at once, 1669 samples of a standing ladder not registered. Still to quantify (how many of the 49 raised).

### Debt / dead / doc held
- dead: `this.orderSeq` (sim.js:129) written once, read nowhere. `_nearDef(i, x, y, el)` (776) never uses `i`.
- dead?: `this.virt` (105, 123, 362): filled for every cell on each _syncWalls and passed in navOrc; grep finds no reader. TO CONFIRM in flow.js.
- debt: the wire path cost. sim.js:35 exports WIRE_COST = 70, used at 718; lashed.js:304 and warlord.js:760 repeat the literal 70 in a copy of the same cost loop (716-718). Import the constant (or share the loop).
- debt: the defender grid size. sim.js:26 `DCS = 8`; engines.js:17 and company.js:32 redefine it "(must match sim.js)", lashed.js:276 uses the literal 8. Export it next to FINE_CELL / LOSS_CELL.
- debt: lashed.js:135 `st !== 1 && st !== 5` and 326 `=== 6 /* S_CLIMB */` use raw numbers for the states sim.js:33 exports.
- debt: posts.js:23 `FULL = 4` "(as for the attackers)" repeats sim.js:28 CAP.
- debt: `_clearOb` (411-418) does not set gateDirty; gateDir (the ram's path, 726) prices an obstacle at 150 and is only re-solved after a breach, so a cleared obstacle stays priced.
- doc: config.js:26 says a man "cuts 1 a tick"; sim.js:562 `_cut` gives 1 on two ticks in five (engine-redesign.md:209 records the change).

## Ruled out (with reason)
- MAX_UNITS: peak n in the reference battle 7153 of 65536. spawn returns -1 at the cap; _spawnGroup breaks, tower spill and ram check j >= 0. _towerUnload (1226-1228) decrements count before a spawn that could fail, only reachable at the cap: not reported.
- Slot reuse: kill pushes the slot at once, spawn pops it (LIFO); 49 same-tick reuses seen, all attacker to attacker. Every stored reference is either generation-checked (crewOf/crewGen, lashMate/lashGen, platoon parties, main.js groups) or re-validated by alive + team/type/state (target, target2, ladderAt). The 5-tick-old lists (engines, hvt, heavy, caches, cmds) are read with alive and type checks; no path found where a reused slot does harm.
- kill bookkeeping: probes every 5-7 ticks through the whole battle: gAlive per group, defCombat, count[ORC] (alive + aboard + reserve), seg.ladders and seg.claimed against a recount: 0 mismatches, no negatives. ladderAt/lad stale entries: 0.
- NaN / out of bounds positions: 0 in the battle. Grid loops clamp; _flow's c + GW + 1 is inside for ix <= GW - 2, iy <= GH - 2.
- _alertT map: 30 keys at the end, bounded by the key set.
- step() order: _buildAux before _buildGrids on tick % 5 === 1, timed events run after projectiles and may push new ones onto the fresh array; nothing wrong found.
- segSector vs sectorAt: 2 of 38 stretches disagree at a boundary; alert naming only, not reported.
- Hedgehog count 32 asked, 31 laid in garrison: positions short, not a duplicate cell.

## Open leads (next)
1. flow.js: does the solver read nav.virt?
2. platoon.js:271 reads tx/ty of an idle defender; spawn() does not reset tx/ty: stale values from the slot's last occupant?
3. Direct test per stretch: raise a ladder, put men at its foot, see whether any climb (to confirm F3 without a whole battle).
4. Count ladders raised onto an already laddered stretch (F7).
5. sim.js 1820-2111 skim for callers of my area (orders, _checkEnd).

## Update 2
- Read src/sim/flow.js whole. `virt` IS read (flow.js:86 `else if (virt && virt[u]) st += virt[u]`): the "virt dead?" lead is dropped, not a finding. flow.js:85 `if (ladder && ladder[u]) st += 45` applies only where the ladder cell u is a wall cell and n a ground cell: a ladder registered on a ground cell (F3) gives the path field nothing either.
- F3 confirmed by a direct test (rev1/q6.mjs): per valid stretch, a hand-built Sim with one raised ladder set exactly as sim.js:1062-1071 sets it and 12 Uruk-hai at its foot, 60 s. Stretches 7, 10, 23: 0 climbs started. Every other stretch: 9-20 started. Landings off the walk (climb wasted, man back on the valley floor): stretch 2: 2 of 12, 4: 3 of 10, 15: 1, 16: 5 of 17, 17: 8 of 20, 18: 3, 26: 6 of 18, 28: 7 of 18, 32: 4 of 15, 34: 4 of 14. (My first version of this script looped forever because step() returns at once when sim.result is set; guard loops with `!sim.result`.)
- Read platoon.js 226-292. platoon.js:271 treats an idle defender with `(tx - x)^2 + (ty - y)^2 > 100` as "stopped short of his place". spawn() (sim.js:222-248) does not set tx/ty: a fresh slot has 0,0 and a reused slot has the last occupant's (an attacker's ladder head or catapult target). _assignSlots with `now` (the opening deployment) does not set them either. So every defender who has never been ordered counts as stopped short; it only acts when 5 of a platoon are idle in one 2 m square after the platoon has moved. Latent; fix is `this.tx[i] = x; this.ty[i] = y;` in spawn(). Next: run the reference battle with that patch to see whether the hash moves.
- Next after that: count ladders raised onto an already laddered stretch (F7); skim sim.js 1820-2111.
