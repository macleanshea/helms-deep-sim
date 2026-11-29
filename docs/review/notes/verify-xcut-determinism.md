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
