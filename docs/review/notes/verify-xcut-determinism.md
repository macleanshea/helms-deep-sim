# Verify notes: xcut-determinism (independent skeptic)

Step 1: read the reviewer's report (prose notes, F1-F11 plus extras). Ids I use: F1..F11 as in the notes, plus
X1 (dead `name` field in sector table sim.js:157), X2 (layout.js `centre` key vs doc `center`), X3 (misplaced doc comments scenarios.js:106 / layout.js:33),
X4 (literals 3.3 / PLATEAU duplicated; folded under F4 in the notes), X5 (static dead leads: director C import, gdef fields, isPlatoon, export keywords).
Scratch dir: .../scratchpad/vx. Repo is not touched.
Next: read support.js (F1, F2), sim.js spawn/kill/_buildAux.

## Read so far
- src/sim/support.js 1-221 (all), src/config.js 1-196 (all), src/sim/sim.js 1-380, 580-780, 856-1314, tools/golden.js, tools/headless.js.
- Scratch copies of src+tools: vx/base, vx/f3, vx/safe, vx/f9, vx/f10. vx/run.sh DIR PRESET POLICY SEED MAX prints hash line.
- Baseline in vx/base: first-night none seed 1 -> loss at 546.5 s 0/91 v 2431/4165 (matches golden 1ebc117a), 24 s wall.

## F3 verdict: CONFIRMED (code as quoted; fix moves golden and balance)
- sim.js:1246 and :1254 `(this.rand() * this.map.GATE) | 0`. map.js:123 GATE = N_WALL + GATE_K = 38 + 19 = 57 (node: N_WALL 38, ring.gate 19).
- History: `git log -S"this.rand() * this.map.GATE"` -> written in first commit 3bc5f55 when GATE = N_WALL; 9f2f504 (2nd era, of 154 commits) made GATE = N_WALL + GATE_K. So 1/3 of tries are discarded since then; all tuning since has been with that.
- Tried fix in vx/f3 (both lines -> `(this.rand() * N_WALL) | 0`, N_WALL already imported sim.js:9): first-night none seed 1 = 6270d2d4 loss at 596 s, 0/91 v 2614/4165 (was 1ebc117a loss at 546.5 s, 2431 left). GOLDEN MOVES, and the outcome shifts by 50 s (garrison lasts nearly to dawn at 600). This is a rules/balance change, not a neutral cleanup.
- Fix plan: either (a) keep behavior and note in a comment that only 38 of the 57 indices are wall sections, or (b) change to N_WALL, re-record golden, re-run checks + matrix. Owner decision. changesBattles: yes for (b).

## F7 (dead !crewed branches) partial
- config.js: ladder :139, ram :143, catapult :150, tower :154 all have `crew`. `crewed = d.crew` (sim.js:867) is used for all roles; in cases LADDER/TOWER/RAM/CATAPULT it is always truthy. Dead: sim.js:1138 `(!crewed && ...)`, :1139 whole line's `if (!crewed) for...`, :1124 `: 9`, :1149 `: 2.5`, :1197 `: 1`, and `crewed &&` in :1058 :1108 :1112 :1125 :1148 :1156 :1195 :1208, lashed.js:196 :203 (param always truthy).
- Lines 870, 885, 901, 904 are live (d may be a foot soldier there). Do not touch.
- docs: no mention of crewless engines as an intended option (grep). README:397 mention is a test description.
Next: F8/F9 code (claymores sim.js ~1790), F10 warlord _captain, F11, then F1/F2 scripts.

## F9 (grid chains read without alive/team test) - in progress
- Code as quoted: sim.js:1797-1803 claymore trigger loop has no alive test (damage loop :1809 has alive only); sim.js:1235 _meleeSweep `j === skip || !alive` no team test; platoon.js:466 _defNear no alive test.
- Order in step(): unit loop, _projectiles, timed, _aircraft, _drops, _supply, _claymores (tick%3), ..., _platoons. Grids built at top of tick. So men killed earlier in the tick are still in ocHead/dcHead chains with their death position; a slot reused in the tick appears in the old team's chain at the new unit's position.
- Reachable: (a) trigger counting men killed this tick: ordinary play. (b) DEF in ORC chain: reinforcement/crate spawned (LIFO free list) into a slot of an orc killed that tick, standing in a claymore cone within 42 m: rare. (c) ORC in DEF chain: uruk from _towerUnload into a slot of a defender killed that tick, within a troll's sweep radius (2D distance, no level test): very rare. (d) _defNear: dead man counted for the rest of the tick.
- Scratch vx/f9: added `!alive || team !== ORC` to both claymore loops, `team !== DEF` to _meleeSweep, `alive && team === DEF` to _defNear (DEF, ORC already imported in both files).
  first-night none seed 1: 1ebc117a loss at 546.5 (SAME as golden). first-night auto seed 1: a2c92072 win at 600 (SAME). first-night has 6 claymores (scenarios.js:403). garrison auto running (fieldWorks has 10 claymores).
- F9 garrison auto seed 1 in vx/f9: 22e10e92 win at 1200 s 220/497 v 5427/18106 = SAME as golden. So the four guards moved none of the 3 golden battles tried (first-night none/auto, garrison auto). Other 4 untested.
## F9 verdict: CONFIRMED (low). Fix: sim.js:1798 add `if (!this.alive[j] || this.team[j] !== ORC) continue;` as first line of trigger loop body; sim.js:1809 `if (!this.alive[j] || this.team[j] !== ORC) continue;`; sim.js:1235 `if (j === skip || !this.alive[j] || this.team[j] !== DEF) continue;`; platoon.js:466 `if (this.alive[j] && this.team[j] === DEF && this.el[j] === lv && ...`. Can change a battle in principle; golden did not move in 3 of 7 tried. Run npm run golden after.

## F1 verdict: CONFIRMED (my script vx/f1.mjs against the checkout)
- support.js:86-91 no bounds test; cost charged at :89. support.js:213-214 crate spawned at last tried point even when canPlace failed 12 times.
- Results: supply(-120,480): accepted, 4 CP spent, crates at (-128.9,453) (-110.9,456.8), defBox[0] 884 -> -129, dir.contact false -> true. supply(700,-60): crates at y -87/-83, defBox[1] -> -87, contact true. supply(1540,480): crates at x 1531/1549. reinforce(700,-60) and (-100,480): accepted, 4 CP spent, 0 landed.
- UI reach: main.js:86 pickAt -> camera.js:101 pick() no clamp (heightAt returns 0 off-world, main.js:77); main.js:116 clampCam lets the view center sit 120 m outside; main.js:600 fireTool(d.x0, d.y0, ...) -> :438 callSupport unclamped. When callSupport returns false fireTool plays 'deny' and keeps the tool armed (returns before `app.tool = null`), so rejecting is a sane UX.
- Callers: main.js:438, tools/autopilot.js:13 (targets are unit positions / LAYOUT.posts.court: in-world), tools/checks.js:235 (air only).
- Fix tried in vx/safe: (1) support.js after canSupport line: `if ((kind === 'supply' || kind === 'reinforce') && (x < 4 || y < 4 || x > WORLD_W - 4 || y > WORLD_H - 4)) return false;` (same margin as canPlace, scenarios.js:18); (2) support.js before the crate spawn: clamp x,y to [4, WORLD_W-4] x [4, WORLD_H-4] (no-op for any in-world point, so golden cannot move; needed because drop points are x +-9, y +-7 from the click and the 12 tries reach 28 m). With it all five off-map calls return false, nothing charged.
- Not covered by the fix: an in-world Reinforce on ground nobody can stand on (cliff) still charges 4 CP for 0 men, and a crate can still land on cliff in-world. Separate UX question.

## F2 verdict: CONFIRMED (my script vx/f2.mjs, garrison preset)
- tick 1 (after _buildAux), kill(cache 392, null, true), spawn rifleman -> slot 392 (LIFO free list sim.js:224/352), 145 men within 55 m set to ammo 1. After tick 3: rifleman dead, ammo 0, event 'Ammo cache empty'. He was drained as a cache and killed silently (support.js:25-48).
- Natural path: cache destroyed in tick = 1 or 2 (mod 10) by a rock (_projectiles) or melee, then the Reinforce helicopter's spawn at tick 2 (support.js:178 even ticks) pops that slot, then _supply at tick 3. Needs no other death between. Rare but real. Orc spawns in the window have ammo 0 (uruk) so are skipped; towers (carry 50) only spawn from the director at tick%5==4.
- Other stale-list readers checked: engines readers all test type (company.js:314 isLadder, :378, lashed.js:133/244/268, platoon.js:313, sim.js:660/1702, warlord.js:463); hvt readers test hvt flag/crewOf; cmds is filtered on death (morale.js:149). Unguarded: caches (support.js:26, sim.js:1279, platoon.js:385) and heavy (sim.js:649-650).
- Fix tried in vx/safe: add `UNITS[this.type[ci]].cls !== C.CACHE` to the skip test at the three cache loops and `UNITS[this.type[i]].sz !== 2` at sim.js:650. Script then: rifleman alive, ammo 60, no event.

## F11 (tower unload group has no gType) - checking
- sim.js:1223 newGroup(ORC) without gType; engines.js:133 sets it. newGroup (morale.js:39-46) does not reset gType, so it is 0 (= U.rifle). Group is not exempt, so _wlShields (warlord.js:504-508) evaluates it: `on = gType === uruk && outside && ... ((d > 45 && d < at) || seen...)`. With the fix the company could lock shields if its center is outside the wall and 45 m+ from the works: not obviously "nothing observable". Testing in vx/safe with garrison auto (towers dock there).
- Running: safe first-night auto, safe garrison auto, f10 first-night none, f10 garrison none -> vx/safe-f10.out

## Golden runs of the "safe" set (F1 bounds+clamp, F2 cache/heavy guards, F11 gType) in vx/safe
- first-night auto seed 1: a2c92072 win at 600 s 64/91 v 1537/4165 = SAME as golden.
- garrison auto seed 1: 22e10e92 win at 1200 s 220/497 v 5427/18106 = SAME as golden.
=> F1, F2, F11 fixes: changesBattles no (in-bounds play); 2 of 7 golden battles checked, both with the autopilot calling support.

## F10 verdict: CONFIRMED (low), fix MOVES golden
- sim.js:222-248 spawn() resets nearly everything but not tx/ty (declared :66). Readers of a possibly stale value: warlord.js:654 `|| this.tx[i] === 0` (captain: stale target for up to 9 ticks in a reused slot) and platoon.js:271 (needs gMoveT > 0 and 5 idle men in one 2 m cell: practically unreachable, CAP is 4 a cell). All other readers set tx/ty first (sim.js:1068, 1275-1314, 1468, 1694-1723, 1907, 1944, posts.js:115, platoon.js:243, lashed.js:212).
- Tried in vx/f10: `this.tx[i] = 0; this.ty[i] = 0;` in spawn after the rot line (a reused slot then behaves like a fresh one; the `tx === 0` sentinel keeps its meaning). first-night none seed 1: a130c448 loss at 543 s, 0/91 v 2452/4165 (golden 1ebc117a loss at 546.5 s). GOLDEN MOVES, so later-wave captains do land in reused slots in ordinary battles.
- The reviewer's variant (tx = x, ty = y plus a new sentinel) is more invasive; the zero reset is the minimal one. Either needs golden re-recorded.

## F4 verdict: CONFIRMED (debt). sim.js:29 DOOR_COST=310 (not exported), :35 WIRE_COST=70 (exported, imported nowhere: grep). Literals: warlord.js:757 `310`, :760 `70`, lashed.js:304 `70`. Base cost expression identical at sim.js:716, warlord.js:758, lashed.js:302. NOTE lashed.js:301 gives a door cost 0 (closed to the ground field), unlike _nav/_fieldSolve (310): a shared helper must keep that. warlord.js:15 and lashed.js:20 already import from './sim.js' (cycle is fine: used only inside methods). Fix: export DOOR_COST; import { WIRE_COST, DOOR_COST } in warlord.js, { WIRE_COST } in lashed.js; replace the literals. No battle change.
## F5 verdict: CONFIRMED (debt). DCS=8 redefined company.js:32, engines.js:17, platoon.js:44, support.js:8; platoon.js:45 OCS=16 (sim.js already exports LOSS_CELL/LOSS_W/LOSS_H); lashed.js:276 literal 8; director.js:151-157 literal 16. Fix: sim.js `export const DEF_CELL = DCS, DEF_W = DW, DEF_H = DH;` and import with aliases as engines.js:13 already does for LOSS_*/FINE_*. Risk: these files are evaluated before sim.js's body (import cycle), so the imported names must not be used in top-level expressions (TDZ). No battle change.
## F6 verdict: CONFIRMED (debt). Literal states: company.js:314 (2,3), :378 (1), lashed.js:135 (1,5), :326 (6), warlord.js:463 (1,5). warlord.js:26-27 F_POST/F_POSTG/F_RING vs lashed.js:364 exported F_RING/F_POSTG (imported nowhere). lashed.js:119, :131 `const min = 2` = UNITS[U.ladder].crew.min (config.js:139). No battle change.
## F8 verdict: CONFIRMED (dead). warlord.js:34 travel(): no caller in src/tools. warlord.js:657/661 tot: written only. company.js:345 tg + :363 `void tg`. sim.js:948 `t =` dead store. sim.js:1095 passes 6th arg g to lashed.js:180 _ringLadder(i,d,k,speed,crewed).
## X5 (static leads) CONFIRMED: director.js:12 imports C, no `C.` use in the file. wl.gdef (warlord.js:72) stores type,x,y,delay; only .delay read (:233). platoon.js:482 isPlatoon: no importer anywhere. File-local exports (grep -w over src, tools, index.html): map.js GZ_H, score.js MEDALS, fxqueue.js FX_CALLS, scenarios.js WAVE_KINDS, SANDBOX_OPTIONS, company.js F_NONE/F_MARCH/F_LOOSE/F_STAND, morale.js G_OK (G_ROUT is imported by director.js: keep its export), lashed.js LASHED_COST.
## X1 (sector `name`) CONFIRMED dead: sim.js:157-160; readers of sector objects use .short/.x/.y only (grep `sectors`; UI gets the object via waveInfo, main.js:1270 reads .y).
## X2 (centre) CONFIRMED, reviewer's reader list INCOMPLETE: key at layout.js:97, doc says `center` at layout.js:92. Readers: director.js:96, :108, warlord.js:292, :304, :320, :597, :637 (seven, not five). Missing two would put NaN/undefined into alert positions.
## X3 (doc comments) CONFIRMED: scenarios.js:106-109 groupPositions' doc sits above obstacleRow's doc (function at :135); layout.js:33 and :34-38 two doc blocks on `ring`.
## X4 (literals) CONFIRMED: scenarios.js:46 `dz > 3.3` and map.js:390 `cz[c] > 3.3` = STEP (map.js imports STEP; scenarios.js imports WAY_STEP but not STEP). sim.js:918 / company.js:454 pace cap 3.3 (a speed, not STEP), engines.js:47 3.36. layout.js:15 PLATEAU=12 vs config.js:18 PLATEAU_Z.
Next: confirm towers dock in garrison (F11 exercised), F7 final, README determinism note, then write verdicts.

## More runs
- vx/safe garrison none seed 1: bb9e5886 loss at 1073.5 s 0/497 v 7585/18106 = SAME as golden; laddersUp 29, towersUp 1/3, so _towerUnload's group (F11) was exercised and the hash held.
- vx/f1b.mjs: off-map air strikes and gunships (4 cases): accepted, no throw, no NaN, defBox unchanged. Harmless as the report said; the bounds test is needed for supply and reinforce only.
## F11 verdict: CONFIRMED (debt, low). sim.js:1223 vs engines.js:133. gType 0 = U.rifle for the tower's company. Fix `{ this.target[i] = this.newGroup(ORC); this.gType[this.target[i]] = U.uruk; }`. With it _wlShields (warlord.js:508) could in principle lock that company's shields when its center is outside the wall and 45 m+ from the works; not seen: 3 golden battles unchanged, one with a tower docked.
## F7 verdict: CONFIRMED (dead). Nothing in src/tools writes or deletes `.crew` (grep). Fix lines listed above.
## X6 (cross-engine float note): UNCERTAIN / no action. README.md:326 says a battle "always plays out the same way" in the headless (Node) section; 210 lines in src/sim use Math.sin/cos/atan2/hypot/**. Cross-engine equality cannot be tested here (Node only). Optional README clause; not a defect.

## State: all findings have a verdict. Checkout untouched (git status clean apart from other reviewers' work). Final answer = StructuredOutput with F1-F11, X1-X6.
