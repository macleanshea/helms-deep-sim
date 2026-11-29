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
