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

## Entry 4 - L7 settled: men climb the Hornburg's rock on foot (battle 1 rerun with unit histories)

Script: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/rev-cfl/battle2.mjs (same battle, hash 5ac373ab again, so the probes do not disturb it).
Also read: sim.js 463-522 (_move: terrain, canEnter test at :500, slide, corner step :516-519), docs/engine-redesign.md 310-395 (section 9, lashed ladders), every write to a unit position (grep: sim.js:549 _move, :842/:851/:855 _climb, :1066 raise, engines.js:118 crew slot, platoon.js:240).
Note: docs/review/part6-findings.{md,json} and docs/review/notes/ in the repo are snapshots of this review round made by the coordinator (my own notes entries 1-2 are copied there). Another reviewer's finding `sim-move-enters-refused-cells` (src/sim/sim.js:536, high) already covers the root: _move can end in a cell canEnter refused (crowd slide :536-539, corner step :516-519, float32 rounding). `sim-startclimb-ignores-lashed-collapse` (sim.js:820) already covers _lashedLoad's unread result. Do not duplicate those; cross-reference.

Measured near the Hornburg (within 110 m of KEEP center), battle 1:
- Entries into CLIFF cells: 741 by men walking (state S_MOVE, not in a crew, from the valley floor, cz +4.2..4.8 m in one step), 29 by crew members (slot positions, engines.js:118), 14 from the ledge, 1 off a climb. Up to 224 men stood in CLIFF cells at once.
- Entries onto the ledge (GROUND cells at cz 12 between the rock face and the ring wall, not walkable from anywhere: entry 3): 275 from a CLIFF cell, 5 straight from the floor. Up to 77 men on the ledge at once, 69 still there when the battle ended, longest stay 76 s (cut short by the end).
- All 11 far climbs: an Uruk who went floor -> CLIFF cell -> ledge (e.g. "CLIFF@730.6 from floor(cz 1.1) dz 4.8 -> LEDGE@731.4 from cliff dz 6.1"), then pressed the ring wall's head cell and was put back at the ladder's foot 10-13.5 m away.

F14 bug, high confidence on the facts (measured), fix in sim.js (overlaps the move reviewer's area).
 Chain: (1) a man gets into a CLIFF cell (mostly through _move's leaks = finding sim-move-enters-refused-cells; also crew slots and falls, which that finding's fix does not stop). (2) Inside a CLIFF cell he moves freely (a step that stays in the cell is never tested, sim.js:497 `if (c1 !== c0)`), and sim.js:500 `if (!this.canEnter(c0, c1, sz, orc) && !(t0 === T.CLIFF && this.mtype[c1] !== T.CLIFF && !this.elev[c1]))` lets him step from it onto ANY non-cliff ground cell with no height test: the comment says "may always step off it onto open ground", but the ledge 6-10 m above is also "not cliff, not wall". (3) On the ledge he cannot get down (ledge -> CLIFF refused, ledge -> floor is over STEP), so he stands under the ring wall for the rest of the battle, unless a lashed ladder's head is in the next cell: lashed.js:215 `this.ladderAt[cw] = L; this.lad[cw] = 1;` makes sim.js:961 / :1032 (`if (this.lad[blk] ...) this._startClimb(i, blk)`) start a climb, which moves him to the foot on the valley floor in one tick (sim.js:826), and flow.js:85 (`if (ladder && ladder[u]) st += 45`) gives every ledge cell beside a head a cheap "climb" edge that the horde's fields then follow.
 Player sees: Uruks standing on the Hornburg's rock face and on the shelf under the ring wall, out of the fight; now and then one snaps 10-13 m down to a ladder's foot.
 Minimal fix: sim.js:500 add a height test to the exception, e.g. `&& this.cz[c1] <= this.cz[c0] + STEP` (step off the rock only downward or level). Optional, lashed.js:215: do not set `this.lad[cw]` for a lashed ladder (keep ladderAt, which _startClimb and _unlink use; the jump link already carries the path), so a head cell is never a climb for whoever stands beside it. Both change battles (golden moves).

## Next
- Battle 2: garrison, seed 1, holding the wall, same probes (battle.mjs ... hold): F9 (stale aim slots on re-form) and the counters on the throw-down path.
- sim.js 1133-1260; README on companies/lashed ladders.

## Entry 5 - trail spacing measured (new finding F15); sim.js 1133-1260 and README read

Read: sim.js 1133-1260 (ram, sapper, catapult cases, _towerUnload, _pickLadderSeg: plain uses of _flow, nothing found), README.md 88-100 and 288-300, docs/engine-redesign.md lines on the trail and column (96-105). README/docs statements on companies and lashed ladders agree with the code except as in F15.

F15 bug, high confidence on the arithmetic (measured), medium on how much it matters in play.
 company.js:84-93 `_trailPush` drops a point when the distance walked since the last point reaches TS, at the anchor's CURRENT position, then `this.gTrS[g] = 0`: the overshoot is thrown away, so points lie TS..TS+step apart (step = v * DT, up to 0.48 m for an Uruk). company.js:68 `_trailAt` turns distance into an index with `const q = (b - s0) / TS`, i.e. assumes exactly TS = 1.5 m between points (its doc: "Where the front rank was `b` meters of marching ago"; engine-redesign.md:96 "a point every 1.5 m").
 Measured with the two methods on a stub, straight march (trail.mjs): the place asked for 20 m back is really 20.0 m back at 2.5 m/s, 22.2 m at 3.36 m/s (shield-wall pace), 23.5 m at 3.57, 25.2 m at 4.8 m/s (an Uruk's pace), 25.6 m at 6.5; 80 m -> 102 m at 4.8 m/s. So a marching company is 11-28% deeper than gDepth says, and the factor jumps with small changes of pace (2.5 -> 1.00, 3.36 -> 1.11, 3.57 -> 1.19).
 What it touches: every user of gDepth as the real depth: station-keeping `const gap = al - this.gDepth[h]; // from my front rank to its rear rank` (company.js:357: the follower closes to 4-10 m of a rear rank that is really up to 28% of the depth further back, ~5 m for a 20 m box, ~17 m for a 60 m column), and the rear ranks' places slide as the pace changes.
 Fix (changes battles, golden moves): in _trailPush keep the overshoot and put the point where the anchor was TS after the last one:
   const over = this.gTrN[g] ? this.gTrS[g] - TS : 0; ... T[k] = this.gAx[g] - this.gHx[g] * over; T[k + 1] = this.gAy[g] - this.gHy[g] * over; ... this.gTrS[g] = over;
 (step is always < TS: the fastest formable unit, the warg, walks 1.05 m a tick.)

Other small items added:
- company.js:27, morale.js:13, platoon.js:32 each `const MAXG = 4096` (group arrays allocated in three files must be the same length): add to F7.
- sim.js:948 `this.target[i] = t = -1;`: the value put in `t` is overwritten at :953 before any read (static-analysis lead confirmed; harmless).
- company.js:17-18 header "3 standing (halted in ranks at a stand-off: crossbows at volley range)": F_STAND is also the halt at the forming-up line (company.js:300-303, :328, with gHold). Doc nit.
- Leads from the static scan in this area: director.js etc. not mine. company.js F_NONE is used inside the file (:124); F_MARCH/F_LOOSE/F_STAND, flow.js DX/DY, lashed.js LASHED_COST are used only inside their files: `export` can go (or, for F_*, be imported by sim.js: F6).

## Next
- Read the result of battle 2 (hold the wall), running in the background: .../rev-cfl/battle-hold.out

## Entry 6 - battles 2 and 3 (garrison, seed 1, holding the wall, autopilot 'auto'; hash 22e10e92, won at dawn 1200 s)

Scripts: .../rev-cfl/battle.mjs (arg `hold`), .../rev-cfl/battle3.mjs. Output of battle 2 in .../rev-cfl/battle-hold.out.
- Counters and pairing clean again (35 ladders up, 2 thrown down, 11 breaches; claimed/ladders recount equal every second tick). No climb started more than 6.2 m from a ladder's foot (so F14's jump is a lashed-ladder matter). No NaN, no cost-0 source, no long halt at a CLIFF cell.
- F9 measured (battle3.mjs repeats _assignAims' arithmetic for the re-forming company with it counted in): 51 re-forms (F_LOOSE -> F_MARCH), all in forces bound for a wall sector. 6 kept a slot handed out while the force had another sector (e.g. "t=855 company 412 (archer, 90 men) sector 2: keeps u=0.280 (handed out for sector 0)"). 14 of 51 kept a slot more than 20 m along the wall from what a fresh share-out gives, the worst 56 m (a sector is 127 m; with two companies to a line the slots are u = 0.28 and 0.72, 56 m apart). Median 0 m. So F9 is real and small: the company makes for the wrong half of its sector. Severity low. (My first probe's "same slot as another company" count, 44, is NOT evidence: companies in different lines share u by design.)
- New observation O1 (to settle): re-formed companies do not stay formed. 51 re-forms against 52 dissolves by the stall rule (company.js:461, lag > 4 m for 15 s). 8 companies re-formed 3 or more times; company 324 (berserkers, 44 men) re-formed 11 times between 531 s and 784 s at 25-29 s intervals (8 s loose at company.js:285, then 15 s halted in ranks, then loose again): 4 minutes of stop-go. A halt record from battle 2: "g=266 t=983 lag 48.9 pace 1.00 dress 0.73 spd 0.00".
  Possible causes to tell apart: (a) the men cannot reach their old places in 15 s (pinned, wire, strung out); (b) company.js:461 gStallT is not cleared by _reanchor or when a company leaves F_MARCH by another road, so a stale start time dissolves it at once (the 25-29 s rhythm speaks against this being the main cause); (c) _reanchor's box (anchor = centroid + heading * depth/2, old fu/fv) does not fit where the men are.
  Next: battle 4, same battle, sampling for 15 s after each re-form: all-ranks lag, front-rank lag, men in ranks, pin state, box, gStallT at re-form, time to the next dissolve.

## Entry 7 - O1 settled: one straggler halts a whole company (battle 4 and a trace run)

Scripts: .../rev-cfl/battle4.mjs (samples after each re-form), .../rev-cfl/straggler.mjs (same battle to 640 s, traces one man). Hash unchanged (22e10e92), so probes are passive.
- gStallT was never stale at a re-form (0 of 51): cause (b) of entry 6 is ruled out in this battle (the field is still not cleared by _reanchor; latent only).
- Of 51 re-forms: 26 still formed 20 s later, 17 went loose again after the full stall time (16.2-17.7 s), 7 at other times.
- Company 324 (berserkers, 44 men, wave 2) is the clear case. Samples after a re-form: "+5s lag all 5.8 front -0.6 ... +14s lag all 6.7 front -0.1 (in ranks 44, front 13) spd 0.0 pin 0; mean distance from place 8.1 m, 1 over 25 m, furthest behind 298 m". At later re-forms the furthest-behind figure is 343, 390, 433, 474, 514, 550 m while everyone else is at his place. So ONE man hundreds of meters back supplies the whole average: 298 m / 44 = 6.8 m.
- The man: unit 7932, standing at (11.6, 133.0) on flat open ground at the valley mouth from t=470 to at least t=640, state S_MOVE, in ranks. Each tick `_move(dir 0.98,0.21, speed 7.81)` returns -1 (not blocked) and he moves 0.000 m, `stuck` stays 0: his drive is cancelled by separation (sim.js:483-489), i.e. he is pressed against something that pushes back as hard (to be named in the next run). That part is _move's (other reviewer's area).

F16 bug, high confidence (measured). The roll-call that makes a company wait is a plain mean with no limit on one man's share.
 company.js:490-491 (`_formDir`) `const along = ex * hx + ey * hy; this.fAcc[g] += along; this.fN[g]++;` and :509-510 (the wire-gap case) add each man's distance behind his place; company.js:410 `gLag[g] = fr > all ? fr : all` (means); company.js:459 `if (lag > 1.5) v *= lag > 6 ? 0 : 1 - (lag - 1.5) / 4.5;` halts the anchor and :461 dissolves the ranks after 15 s over 4 m; company.js:285-291 re-forms it 8 s later round the same men, straggler included.
 Path: one man of a company is left behind and cannot come up (here pressed against an obstacle at the valley mouth; any man stuck in terrain or a crush will do). Once he is (6 m x company strength) behind, 264 m for 44 men, the company stops dead; from (4 m x strength) it cannot hold its ranks. Company 324 then went: 8 s loose, 15-17 s halted in ranks, loose again, 11 times between 531 s and 784 s, covering about 40 m per 25 s (1.6 m/s for troops that run 6.4 m/s). 8 companies re-formed 3 or more times in this battle; 52 stall dissolves against 51 re-forms.
 The header (company.js:12-13) says a company "waits for men who are held up (at wire, in a defile)": waiting for one man a quarter of a kilometer back is not that.
 Minimal fix (changes battles): bound one man's share of the roll, e.g. in _formDir and _formStep `this.fAcc[g] += along > 20 ? 20 : along` (same for fAccF), or better leave a man more than ~40 m behind his place off the roll and out of the ranks for that tick (he goes by the path field like a loose man until he has caught up).

## Next
- Short run to 600 s: what unit 7932 is pressed against; how many attackers stand still like him. Then final report.

## Entry 8 - the straggler named; last checks; review complete

Script: .../rev-cfl/straggler2.mjs (battle 2 to 600 s).
- Unit 7932 (berserker of company 324, wave 2) stands at (11.58, 133.02) inside the block of the warg reserve (groups 331 and 252, some 30 wargs within 8 m, all with v = 0: held in reserve where they came on at the valley mouth). His separation term (sep -0.659, 0.286) cancels his drive exactly; _move returns "not blocked", `stuck` stays 0. So: a foot soldier boxed in by standing cavalry never gets out. That is _move/separation (other reviewer's area); it is the trigger seen for F16, not part of it.
- sim.lad readers: sim.js:961, :1032 (start a climb), flow via navOrc.ladder, tools/plot.js:56 (colors the cell). STEP = 3.3 m (config.js:20). For F14 the test at sim.js:500 is better `this.cz[c1] <= this.cz[c0]` (down or level only): ledge entries were seen with dz 1.5-2.3 from the upper rock row as well as 6-7 m from the lower.
- Latent, not seen: company.js:461 gStallT is cleared only by the stall rule itself or by lag <= 4 while marching; _reanchor (company.js:154) and _formCompany do not clear it. A company that leaves F_MARCH with the clock running and re-forms later would dissolve on its first tick over 4 m. 0 of 51 re-forms in battle 2 had it set. Fix: `this.gStallT[g] = -1` in _reanchor.
- F17 doc/low: lashed.js:25 `MATE_WAIT = 45; // seconds a ladder at its foot waits for a mate that is not closing` and engine-redesign.md ("a mate that is not closing is given up after 45 s"), against lashed.js:194 `if (m >= 0 && !near && this.time - this.lashT[i] > MATE_WAIT)`: lashT[i] is when the pair was made (set in _findMate, lashed.js:129/149), usually at the moment the stretch is claimed (sim.js:1087), far from the foot. A lead that needs more than 45 s to reach its foot (175 m at 3.9 m/s) gives up any mate not within 8 m the tick it arrives; "closing" is not looked at. The same call then re-pairs with the nearest ladder with hands within 90 m (often the same one, clock restarted), so the effect is small. By reading only, not measured.
- F8 kept as a low-confidence nit (lashed.js:275, `bd + 400`).

Final list for the report, in order: F16 (straggler halts company), F14 (men climb the rock, ledge, jump to the foot), F15 (trail spacing), F9 (stale aim slot on re-form), F13 (cost-0 source), then dead: F3 F4 F5 F10 (+ sim.js:948), debt: F1 F2 F6 F7 F11 F12 gStallT, doc: F17, company.js header modes, _gapSeek comment, F8.
Battles run in total: 3 full (1 fall-back twice with different probes, hold three times) - actually: battle.mjs retreat, battle2.mjs retreat, battle.mjs hold, battle3.mjs hold, battle4.mjs hold, plus two partial holds (640 s, 600 s). All one at a time. Hashes 5ac373ab (fall back) and 22e10e92 (hold) reproduced under every probe.
Repo untouched (git status clean).
