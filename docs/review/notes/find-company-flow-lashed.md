# Review notes: src/sim/company.js, flow.js, lashed.js (+ call sites in sim.js)

Read-only review. Repo HEAD 4ecbb1b. Nothing in the repo modified.

## Entry 1 - coverage so far

Read in full, line by line:
- src/sim/company.js 1-548
- src/sim/flow.js 1-109
- src/sim/lashed.js 1-380
- src/sim/engines.js 1-206 (crew, _throwCheck: callers of lashed state)
Read in part:
- src/sim/sim.js 96-389 (ctor nav setup, _spawnGroup, spawn, kill, _syncWalls, canEnter start), 520-620 (_move tail, _flow), 690-1133 (_nav, step, _startClimb, _climb, _unlink, _orc archer/melee/ladder cases)
- src/sim/warlord.js 1-175 (constants, forces, _wlField, _objOf), 640-806 (_forming, _fieldFor, _fieldWatch, _fieldSolve)
Grepped all call sites of company/lashed/flow symbols across src and tools.

## Findings held so far (all still to be re-checked before the final report)

F1 debt, confident. Path-cost literals duplicated.
 - sim.js:35 `export const WIRE_COST = 70`, sim.js:29 `DOOR_COST = 310`, used in _nav (sim.js:715,718).
 - lashed.js:304 `if (o) v += (o & OB.WIRE ? 70 : 0) + (o & OB.AV ? 6 : 0);` and warlord.js:757 `? 310 : 0`, :760 `? 70 : 0` repeat them as literals.
   The whole per-cell terrain cost expression (`t === T.GROUND ? 10 : t === T.WATER ? 13 : ...`) is written three times (sim.js:716, warlord.js:758, lashed.js:302).
 - Fix: import WIRE_COST in lashed.js (it already imports from sim.js) and warlord.js; export DOOR_COST; ideally one helper `_terrainCost(c)`. No change to battles if values kept.

F2 debt, confident. Field-slot constants defined twice: lashed.js:364 `export const F_RING = 7, F_POSTG = 6;` and warlord.js:26-27 `const F_POST = 5, F_POSTG = 6; const F_RING = 7;`. warlord.js does not import from lashed.js. sim.js:989 also has literal `this.gField[g] >= 6` (= F_POST + 1). Fix: one definition, imported. No change to battles.

F3 dead, confident. company.js:345 `tg = this.gType[g]` is never used; company.js:363 `void tg;` only silences the linter. Fix: delete both. No change.

F4 dead, confident. sim.js:1095 `this._ringLadder(i, d, k, speed, crewed, g)` passes six arguments; lashed.js:180 `_ringLadder(i, d, k, speed, crewed)` takes five. Fix: drop `g`. No change.

F5 dead, confident. lashed.js:73 `this.mseg[c] === k && this.map.seg[c] === k`: sim.js:51 sets `this.mseg = map.seg`, the same array, so the second test repeats the first. Fix: drop one. No change.

F6 debt, confident. Mode/state literals that must match named constants in other files:
 - company.js:28 exports F_NONE/F_MARCH/F_LOOSE/F_STAND; nobody imports them. sim.js:923 `this.gForm[g] === 2`, :928 `fm === 1`, :934 and :953 `this.gForm[g] !== 3` / `=== 3` use the raw numbers.
 - company.js:314 `(this.state[e] !== 2 && this.state[e] !== 3)` = S_ACT, S_DONE (sim.js:33); lashed.js:326 `this.state[i] === 6 /* S_CLIMB */` though lashed.js:20 already imports S_DONE, S_ACT from sim.js.
 - Fix: import the names. No change.

F7 debt, confident. Defender-grid size repeated: company.js:32 and engines.js:17 `const DCS = 8, DW = ..., DH = ...; // (must match sim.js)`, sim.js:26; lashed.js:276 `const cx = (hx / 8) | 0, cy = (hy / 8) | 0, DW = WORLD_W / 8;`. lashed.js:278 guards `xx < 0 || yy < 0 || xx >= DW` but not `yy >= DH` (harmless today: dcHead[out of range] is undefined and `undefined >= 0` is false). Fix: export DCS/DW/DH once from sim.js; add the yy bound. No change.

F8 suspicion (low). lashed.js:275 `if ((hx - x) ** 2 + (hy - y) ** 2 > bd + 400) continue;` adds 400 to a squared distance: for range 150 m this is a 1.3 m margin, not the 10-20 m the number suggests (defenders counted are within 10 m of the head). Effect: only that the prefilter is tighter than meant. Fix would be `> (Math.sqrt(bd) + 10) ** 2`; changes battles slightly. Not sure it is worth reporting.

F9 bug, medium confidence, to verify. Aim slots go stale for companies that are loose when aims are shared out.
 - company.js:206 `_assignAims` skips companies that are not F_MARCH/F_STAND and leaves their gAimU as it was.
 - aimDirty is set only in _formCompany (company.js:143) and _wlField (warlord.js:95).
 - company.js:291 re-forms a loose company (`this.gForm[g] = F_MARCH; this._reanchor(g);`) without setting aimDirty.
 - Path: a force breaks ranks near the wall, is pulled back (gOrder BACK), is sent to another sector while loose (_wlField -> aimDirty -> _assignAims skips it), re-forms: it marches on the u it had in the old sector, or 0.5 if never set (company.js:236), while the others were spread without counting it. Result: two companies on one stretch.
 - Fix: `this.aimDirty = true` at company.js:291. Changes battles (golden moves).

F10 dead, small, confident:
 - company.js:109 `Math.min(max, 110)`: max is 110 or 45, so this is `max`.
 - company.js:539 `&& ((ox * ox + oy * oy) > 0)`: the cell blk itself has wire and was skipped at :532, always true.
 - company.js:57-60 `_trailAt`: with a trail and b <= 0, hx/hy are assigned then overwritten by the `b <= s0` branch; `|| b <= 0` does nothing.
 - company.js:541/546 `_gapSeek` returns true/false, lashed.js:333/335 `_lashedLoad` returns true/false: neither caller reads it (company.js:519, sim.js:820).
 - company.js:190 `_ndx/_ndy` "result point": readers still to be checked.

F11 debt, confident. `this.navGround || (this.navGround = { ...this.navOrc, ladder: null, jump: null })` written twice (lashed.js:308, warlord.js:800); correct only because navOrc.jump is set in _initLashed before either runs. Fix: build it once in _initLashed. No change.

## Ruled out so far
- flow.js bucket count: largest single step = diagonal door cost round(310*1.4142)=438 + virt 4000 = 4438 < B = 8192. Jump step = cost + 160. OK.
- flow.js edge-list capacity n*8+4096: each cell is pushed at most once per neighbor that settles, sources are pushed once and never again. OK.
- Trail ring buffer (company.js:54-93): TR = 128 power of two, masks right; oldest index (H-n+1)&127; interpolation uses j <= n-2 so k1 is valid; trail cleared on re-form, re-anchor and about-face.
- Rank/file sign conventions: right vector (-hy, hx) is used the same way in _formCompany, _formDir, _formStep, _companyWidth and the sidle at company.js:467.
- Ladder pairing: kill() unpairs (sim.js:299); spawn() resets (_lashReset, sim.js:240); _mateOk checks alive, type, generation and the back pointer; claimed/ladders counters balanced on every path read (raise, breach while raising, thrown, collapsed, killed carried/raising/up, release, plan change, taken as mate).
- Lashed ladder death -> jumpDirty -> _rebuildJumps at next step start; footAt and this.lashed are re-checked for alive/state/isLashed by their readers (_footClimb, _fieldSolve).
- _rebuildJumps direction index matches DX/DY order.

## Open leads (next)
L1 Do two ring stretches share a foot cell (footAt holds one ladder per cell, lashed.js:355)? Script over ringFoot.
L2 Climbing from the wrong side: flow.js:85 lets any ground neighbor of a `ladder` cell climb, and sim.js:1032 starts a climb for anyone blocked by a lad cell; the climber is then moved to the ladder's foot (sim.js:826). Can a man inside (the Deep, the court) be taken to the foot outside? Script: neighbors of head cells; maybe one instrumented battle.
L3 flow.js with a source whose cost is 0 (step cost 0 -> same bucket while it is being drained). Which callers can pass one?
L4 company.js:471 anchor halted by a CLIFF cell: can a company freeze?
L5 canEnter (sim.js:373-400) against the rules in flow.js header.
L6 Types: gen / lashGen (Uint16) / crewGen; UNITS.ladder.crew.min vs `const min = 2` (lashed.js:119,131); gOpen and gShield both set (company.js:339 vs :438 precedence); WORLD_W vs _walkLine's 400-sample cap; MAXG overflow slot in newGroup; breach -> flow re-solve path (sim.js ~1340-1365); docs (engine-redesign.md, README) on companies/lashed ladders.

## Entry 2 - leads L1, L2, L3, L5, part of L6 settled

Also read: sim.js 36-95 (array types), 389-462 (canEnter end, _move head), 1318-1370 (damageSeg, breachSeg), 1826-1840 (_orderField), 1940-1973; warlord.js 496-516 (_wlShields); morale.js 36-46 (newGroup); support.js 196-216 (_drops); tools/headless.js 1-140; tools/checks.js 360-392 (the 'keep' check: garrison preset, sim.orderRetreat() at t>1, policy auto: this is the scenario that raises lashed ladders).
Scratch scripts (outside the repo): /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/rev-cfl/geom.mjs, geom2.mjs, flow0.mjs.

Ruled out:
- L1: 19 ring stretches have a foot (12 valley side, 7 in the Deep); no two share a foot cell and no two share a head cell (geom.mjs). footAt one-per-cell is safe on this map.
- L2: no Deeping Wall stretch has a ground cell on the inner side next to its ladder-head cell (0 of 35). The 23 walkable non-wall neighbors of ring head cells are all outside the ring (type GROUND, tier 0, the rock ledge at cz 12 between wall and foot), none in the court. So nobody inside can start a climb and be moved to the foot outside.
- L5: canEnter (sim.js:373-392) and flow.js agree: same-level rule, step, WAY_STEP, portal bit of the cell being left in the direction of travel. Differences are deliberate and commented (wire and the wall door are a price in the field, a bar in canEnter; ladder/virt/jump are field-only).
- gen, lashGen, crewGen are all Uint16Array (sim.js:70,74; lashed.js:39): the comparison in _mateOk is sound.
- UNITS.ladder.crew.min is 2 (config.js:139), equal to `const min = 2` at lashed.js:119 and :131 (so: a duplicated literal, see F12, not a mismatch).
- gOpen and gShield are never both set (warlord.js:508-509: shields need d < at or seen < at-30, open order needs d >= at and seen >= at-30), so the differing precedence at company.js:339 and :438 cannot show.
- _walkLine sample cap (company.js:164): world is 1440 x 960 m, CELL 4; 400 samples keep the step under one cell for any line up to 1600 m.
- WORLD_W/8 = 180 and WORLD_H/8 = 120 are integers (DW, DH).
- N_WALL = 38 (not a multiple of 3): _companyAim's segment index (company.js:237) stays inside the sector that segSector() gives for u in 0.06..0.94 (sectors are segs 0-12, 13-25, 26-37).
- breachSeg (sim.js:1356-1370) bumps structVersion, sets navDirty/gateDirty, takes down raised ladders (with _unlink, so jumpDirty for a lashed one); carried ladders bound for it drop their claim at sim.js:1080. Ring stretches have maxHp 1e9 and cannot be breached.
- _ndx/_ndy (company.js:190): written, read nowhere in src or tools -> dead (add to F10).

New findings:

F12 debt, confident. lashed.js:119 and :131 `const min = 2;` ("a ladder crew's least") repeat UNITS[U.ladder].crew.min (config.js:139 `crew: { need: 6, min: 2, ...`), which sim.js:1086 and company.js:376 read from the table. Fix: `UNITS[this.type[i]].crew.min`. No change to battles while the value is 2.

F13 debt (missing guard), confident about the behavior, low about reachability. flow.js:54-57 seeds a source without looking at its cost. The doc says cost 0 = impassable. A source on a cost-0 cell is then expanded with step cost 0: its neighbors get dist 0 and are put in bucket 0 while bucket 0 is being drained (bhead[0] was already cleared), so they are not expanded until `cur` comes round to 8192. Test (flow0.mjs, 40x5 grid, all cost 10): source cost 10 -> dist 50 40 30 20 10 0 10 20...; source cost 0 -> 8232 8222 8212 8202 0 0 0 8202 ...; with a second, normal source 30 cells away every cell beyond the first source's 8 neighbors heads for the far one. So such a source is all but ignored.
 Callers: warlord.js:796 filters (`if (cost[src[q]]) src[ok++] = src[q]`), sim.js:1835 checks the single-point case; sim.js:705-722 (_nav: every defender's cell), sim.js:1834 (list form) and :1969 do not. In _nav cost is 0 only on CLIFF (sim.js:715), so it needs a garrison unit standing in a CLIFF cell; the one way found is an ammo crate after 12 failed canPlace tries (support.js:212-213). None at the start of the garrison preset.
 Fix: in flow.js:56 `if (cost[s] !== 0 && dist[s] !== 0)`. No change to battles unless such a unit exists.

## Next
- One instrumented battle (garrison preset, retreat at t>1, policy auto, as in the 'keep' check) with per-tick invariants: seg.claimed/ladders against a recount of ladders and towers; lashMate symmetry; a climb started more than 10 m from the ladder's foot; companies re-formed (F_LOOSE -> F_MARCH) with a stale gAimU (F9); companies in F_MARCH stopped by the CLIFF test at company.js:471 for long (L4); NaN in anchors; cost-0 sources passed to the solver.
- Then: sim.js 1133-1260 (rest of the engine cases that use _flow), docs/engine-redesign.md and README on companies and lashed ladders (doc findings).

## Entry 3 - instrumented battle 1 (garrison, seed 1, garrison ordered into the Hornburg at 1 s, autopilot 'auto')

Script: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/rev-cfl/battle.mjs (probes only read; hash 5ac373ab, defeat at 837 s, 88 s CPU).
Battle: 17 lashed ladders up, 2 thrown down, 12 collapsed, 302 lashed climbs, 124 arrived, 6 fell; 43 ordinary ladders up; 7 breaches; 448 groups.

Settled:
- Counters: seg.claimed and seg.ladders equal a recount of alive ladders/towers by aux2 and state on every second tick, never negative. lashMate always symmetric, mate alive, exactly one of a pair holding a stretch. -> pairing/release bookkeeping is clean (ruled out as a bug area).
- No NaN in any company anchor/heading/box or unit position.
- No cost-0 source reached the solver in 1062 solves (F13 stays a missing guard, not seen in play).
- L4 ruled out: longest halt of a marching company against the CLIFF test (company.js:471) 3.4 s; longest halt of any kind 14.6 s (lag 10.6 -> the 15 s stall rule at company.js:461 then dissolves it).
- gHold never left set on a marching company.
- F9 not exercised here: 38 re-forms (F_LOOSE -> F_MARCH), none in a force bound for sectors 0-2 with a missing/stale/duplicate slot (forces go for the keep, where gAimU is not used). Needs a hold-the-wall battle.

New lead L7 (observed): 11 of the 302 lashed climbs started with the climber 10-13.5 m from the ladder's foot (max 13.54 m); all other 884 climbs started within 10 m. A climb moves the man to the foot at once (sim.js:826 `this.bx[i] = this.x[L]`, then _climb interpolates from bx), so these men jump up to 13.5 m in one tick.
 Facts so far: the only cells from which a head cell can be pressed are the 23 "ledge" cells found in entry 2 (GROUND, cz 12, outside the ring, 8.4-13 m from the foot: matches 13.5). Flood fill with canEnter (orc, foot, raw) from the valley floor reaches none of them, even with every Deeping Wall stretch breached (ledge.mjs, ledge2.mjs, ledge3.mjs). Rock profile foot -> head, seg 58: 0.2 0.2 | 2.1 CLIFF | 7.8 CLIFF | 12.0 ledge | wall.
 So the men got onto the ledge without walking. Suspects: (a) sim.js:500 `!(t0 === T.CLIFF && this.mtype[c1] !== T.CLIFF && !this.elev[c1])`: a man standing in a CLIFF cell may step to ANY non-cliff ground cell, with no height test, so from the rock face up onto the ledge; (b) men get into CLIFF cells by being placed, not walked: crew slots (engines.js:118 writes x,y with no canEnter), a fall (sim.js:842 bx +/- 1.5 m). Then lashed.js:215 `this.lad[cw] = 1` on the head cell makes sim.js:961/1032 start a climb for anyone pressed against it, and flow.js:85 gives the ledge a +45 "climb" edge.
 Next: rerun battle 1 with a per-unit history near the Hornburg (entry into CLIFF and ledge cells, previous cell and state, crew membership) to name the mechanism, and count men stranded on the ledge.
