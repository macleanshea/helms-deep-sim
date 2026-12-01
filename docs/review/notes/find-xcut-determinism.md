# Review notes: cross-cutting determinism / numeric robustness (src/sim, config, scenarios, map, rng)

Read-only review. Scratch scripts: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/t/ (a.mjs, b.mjs). Nothing in the repo was touched.

## Coverage so far (all read in full, line by line)
- src/rng.js, src/sim/fxqueue.js, src/sim/flow.js, src/layout.js, src/score.js, src/config.js
- src/sim/sim.js 1-2111, company.js 1-548, morale.js, director.js, engines.js, posts.js, lashed.js, platoon.js 1-482, support.js, warlord.js 1-806
- src/scenarios.js 1-532, src/map.js 1-447
- src/main.js only in parts: 255-284 (startBattle), 415-444 (fireTool), 500-531 (pointer handling), 588-602, 1340-1401 (frame loop)
- tools/headless.js 1-80, package.json

## Searches run
- Math.random / Date / performance / localStorage / window / document in src/sim, config, scenarios, map, rng, layout, score: NO hits. The sim is clean of wall-clock and unseeded randomness.
- rand / rand2 / mulberry outside src/sim: only scenarios.js:149 (formation jitter seeded by group id). Renderer/UI never consume the sim's RNG.
- writes to sim fields from src/main.js, src/ui, src/render: only `sim.events.length = 0` (main.js:1393, render/perf.js:109). All other contact is through order methods (orderMove, callSupport, setFocus, setStance, setAuto, orderRetreat, setArtyTarget, setArtyMode, stop, clearFocus) and read-only queries (unitZ, surfZ, waveInfo, updateArtillery, maxAmmo, ammoLevel, groupUnits, onField, affordSupport, _climbTime).
- every .sort( in the area, every Map/Set, every for..in.

## Ruled out (with reason)
- sort(): 10 call sites. All have comparators. Six carry an explicit `|| a - b` index tiebreak; the four without (director.js:106, platoon.js:201, platoon.js:336, sim.js:1921) rely on Array.prototype.sort being stable (ES2019; true in Node >= 11 and all current browsers), so ties resolve by insertion order, which is itself deterministic. No comparator can see NaN.
- Map/Set iteration: _assignAims `by` (inserted in ascending group id), platoon `_members()` (ascending unit index), `parties` (deleted from while iterating, legal), `cells` (ascending unit index). `_alertT`, `wl.byKey`, `_claims`, `names`, `seen`: get/set only or deterministic insertion. for..in over SUPPORT, BOUNTY, WEAPONS, `n` in horde(): string keys, insertion order is specified. All deterministic.
- UI feedback into the sim: effects go through FxQueue (plain data, `breach` copies the segment), so the renderer cannot write back. performance.now() in main.js only decides how many steps a frame runs. `updateArtillery()` (called by the UI a few times a second) writes only a.n/a.cx/a.cy/a.ammo/mode on `sim.arty`; the one sim reader is setArtyTarget's `if (!a.n) continue`, which cannot change an outcome (a battery with no guns has nobody to consume rand or fire).
- Setup objects are not mutated by a battle (_spawnGroup, _wlEscorts, _wlAdapt all copy with {...g}), so restarting from the same setup + seed repeats.
- Module state: scenarios.js `nextId` (reset by buildPreset), sim.js `sharedSolver` (scratch, `solver.dist` read straight after solve), map.way / map._walkable (pure caches). No leak between battles found by reading; to be confirmed with headless --verify.
- Divisions by a length/count: checked every `/ l`, `/ rl`, `/ dist`, `/ cnt`, `/ n` in the area. All are guarded by an earlier return (l < 2.5, l < 3, l < 5.5, l < 6, rl < 30, d2 < 1), by `|| 1`, or by a count test, except the two noted under open leads.
- FlowSolver bucket count 8192 vs largest step: worst (22+70+6+100)*1.4142 + virt 4000 = about 4280 < 8192. OK.
- Float32 time stamps (aux, linkT, gWaitT...) against the Float64 clock: consistent, deterministic; float32 ulp at 1200 s is 1.2e-4 s.
- Slot reuse: spawn() resets nearly every per-unit array; gen/crewGen/lashGen checks cover crew and lashed pairs; parties carry [unit, gen]. Exceptions are in the findings below.

## Findings held so far

### F1 (bug, confirmed by script) Support calls are accepted at any coordinates; a resupply aimed off the map spawns crates outside the world and poisons defBox
- src/sim/support.js:86 `callSupport(kind, x, y, x2 = x, y2 = y) { if (!this.canSupport(kind)) return false;` no bounds check on x,y.
- src/sim/support.js:213-214 `for (let a = 0; a < 12 && !canPlace(this.map, UNITS[U.crate], x, y); a++) { x = dr.x + Math.cos(a) * (6 + a * 2); ... } this.spawn(U.crate, x, y, ...)` : after 12 failed tries the crate is spawned at the last tried point unchecked (also true in-world: a drop on cliff puts a crate on cliff).
- Script a.mjs (first-night): `callSupport('supply', -120, 480)` returned true, cost 4 CP, crates spawned at (-128.9, 451.5) and (-110.9, 456.5). `sim.defBox[0]` went 884 -> -129 and `sim.dir.contact` flipped false -> true.
- Consequences: sim.js:626 `f = ((yi / FINE) | 0) * FW + ((xi / FINE) | 0)` with negative x indexes a cell in the row above at the far east edge (unit linked into the wrong grid cell; with negative y the typed-array write is dropped). defBox[0] negative disables every "horde still out of reach" early-out that reads it: sim.js:592 (_flow march bias), :952 (archers scan for targets every 12 ticks from anywhere), :966 (melee scan every 4 ticks), :1266/:1296 (catapults), director.js:78 `d.contact`, director.js:107 contactT (HUD ETA), company.js:180. So it changes the horde's movement and costs CPU, and the player has paid for crates nobody can reach.
- `callSupport('reinforce', 700, -60)`: accepted, 4 CP spent, 0 men landed (canPlace fails for all 90 tries), no refund.
- Fix: in callSupport, reject (return false before charging) when x,y is outside [4, WORLD_W-4] x [4, WORLD_H-4] for 'supply' and 'reinforce' (air and gunship off-map are harmless); in _drops, if no placeable spot is found after the tries, do not spawn (or clamp to the last placeable point). Changes battles: no for any in-bounds order (golden unaffected unless a golden battle's autopilot drops off-map, which it does not).
- Open: whether the browser UI can actually produce off-world coordinates (pickAt on the 256 m rendered margin). To check in src/main.js / render/camera.js.
- Confidence: high for the sim defect; reachability from the UI not yet checked.

### F2 (bug, confirmed by script) Stale `caches` list + slot reuse: _supply drains (and can silently kill) a soldier standing in a dead cache's slot
- sim.js:737 `if (this.tick % 5 === 1) this._buildAux();` rebuilds hvt/caches/heavy/engines/cmds every 5 ticks; sim.js:352 `this.free.push(i)` and :224 `this.free.pop()` hand a dead unit's slot to the next spawn at once (LIFO).
- support.js:25-26 `for (const ci of this.caches) { if (!this.alive[ci] || this.ammo[ci] <= 0) continue;` checks alive and ammo but not that the slot still holds a cache; :41 `this.ammo[ci] -= d.supply || 1`; :46-48 `if (this.ammo[ci] <= 0) { this.kill(ci, null, true); this._alert('cacheDry', ...'Ammo cache empty'...) }`.
- Script b.mjs: cache in slot 74 killed at tick 1 (after _buildAux), a rifleman spawned into slot 74 (ammo 60), 51 men nearby low on ammo; after tick 3's _supply the rifleman's ammo was 2 (58 rounds handed out as if he were the cache). With a few more takers he is killed silently and "Ammo cache empty" is shown.
- In play: a cache destroyed (catapults hunt them: sim.js:1276) in a tick = 1 or 2 mod 10 while a Reinforce helicopter is unloading (support.js:178, a spawn every second tick) and no other unit dies in between (LIFO). Rare.
- Same stale list is read at sim.js:1279 (_catTarget aims at the slot's new occupant) and platoon.js:385 (auto platoon walks to a "cache" that is a man). `this.heavy` (sim.js:649) has the same pattern (a foot soldier in a dead ram's slot gives "moving engine" cover for up to 4 ticks). sim.js:660 already has the guard for `engines` ("the list is a few ticks old: a slot may have changed hands").
- Fix: in _supply, _catTarget's cache loop and _autoThink's cache loop add `UNITS[this.type[ci]].cls !== C.CACHE` to the skip test (or `!UNITS[this.type[ci]].pool`); in _buildGrids' heavy loop add `UNITS[this.type[i]].sz !== 2`. Changes battles: only in the rare tick where the stale read happens; golden very unlikely to move.
- Confidence: high (reproduced), low frequency.

### F3 (bug/debt, by reading) _pickLadderSeg samples indices up to map.GATE, not N_WALL
- sim.js:1246 and :1254 `const k = (this.rand() * this.map.GATE) | 0;` then `if (!s || s.kind !== 'wall' ...) continue;`
- map.js:123 `const GATE = N_WALL + GATE_K` = 38 + 19 = 57. Indices 38..56 are ring sections, always rejected, so about a third of the 6 (or 8) tries are thrown away. Looks like a leftover from when the gate was the first ring section (GATE === N_WALL).
- Fix: `(this.rand() * N_WALL) | 0` (N_WALL is already imported in sim.js). Changes battles: YES (different segment draws; golden must be re-recorded). Confidence: high that the bound is wrong, medium that the owner wants the behavior changed.

### F4 (debt) Path-cost numbers that must match are repeated as literals
- sim.js:29 `DOOR_COST = 310`, :35 `export const WIRE_COST = 70`, used in _nav (:715, :718).
- warlord.js:757 `cost[c] = this.orcBlock[c] && t === T.DOOR ? 310 : 0; // (as in _nav)` and :760 `(o & OB.WIRE ? 70 : 0)`; lashed.js:304 `(o & OB.WIRE ? 70 : 0)`. WIRE_COST is exported and imported nowhere.
- The whole per-cell cost expression (`t === T.GROUND ? 10 : t === T.WATER ? 13 : ...`) is written three times: sim.js:716, warlord.js:758, lashed.js:302.
- Fix: one helper `_orcBaseCost(c)` on Sim (or import WIRE_COST and an exported DOOR_COST in warlord.js and lashed.js). No change to battles.

### F5 (debt) Grid constants duplicated with "must match sim.js" comments
- `const DCS = 8, DW = WORLD_W / DCS, DH = ...` in company.js:32, engines.js:17, platoon.js:44, support.js:8; platoon.js:45 OCS; lashed.js:276 `(hx / 8) | 0 ... DW = WORLD_W / 8`; director.js:151 `cw = WORLD_W / 16, ch = WORLD_H / 16` and `* 16`. sim.js already exports FINE_CELL/LOSS_CELL etc. but not the defender grid.
- Fix: export `DEF_CELL, DEF_W, DEF_H` from sim.js beside LOSS_CELL and import them. No change to battles.

### F6 (debt) Unit-state and field-slot numbers written as literals / defined twice
- company.js:314 `this.state[e] !== 2 && this.state[e] !== 3`, company.js:378 `this.state[e] !== 1`, lashed.js:135 `st !== 1 && st !== 5`, lashed.js:326 `=== 6 /* S_CLIMB */`, warlord.js:463 `this.state[e] !== 1 && this.state[e] !== 5` where sim.js:33 exports S_MOVE, S_ACT, S_DONE, S_WAIT, S_CLIMB.
- warlord.js:26-27 `const F_POST = 5, F_POSTG = 6; const F_RING = 7;` and lashed.js:364 `export const F_RING = 7, F_POSTG = 6;` (the export is imported nowhere).
- lashed.js:119 and :131 `const min = 2` duplicates UNITS ladder crew.min (config.js:139).
- Fix: import the named constants. No change to battles.

### F7 (dead) Branches for engines without a crew can never run
- config.js: ladder, ram, catapult, tower all define `crew`, so `crewed` (sim.js:867) is always truthy in their cases. Dead: sim.js:1138 `(!crewed && this.time - this.linkT[i] > 12)`, :1139 `if (!crewed) for (let k = 0; k < 8; k++) { ...spawn(U.uruk...) }`, the `: 9` at :1124, the `: 2.5` at :1149, the `: 1` at :1197, and every `crewed &&` test in those cases.
- Fix: drop the `!crewed` alternatives. No change to battles.

### F8 (dead, static leads confirmed by reading)
- warlord.js:34 `function travel` never called; warlord.js:657/661 `tot` written, never read; company.js:345/363 `tg` assigned then `void tg`; sim.js:948 `this.target[i] = t = -1` the `t =` is overwritten before any read; lashed.js:180 `_ringLadder(i, d, k, speed, crewed)` is called with a sixth argument `g` (sim.js:1095) that it does not take.
- To confirm by grep: director.js import `C`, wl.gdef fields, platoon.js isPlatoon, fxqueue FX_CALLS export, score MEDALS export.

### F9 (bug, low; by reading) Grid chains read without an alive/team check after a slot changed hands in the same tick
- _buildGrids runs once at the start of a tick; kills and spawns during the tick leave ocHead/dcHead chains pointing at dead units or at a new unit of the other side.
- sim.js:1797-1803 _claymores trigger loop has no `alive` test (the damage loop at :1809 has): men killed earlier in the same tick still count toward the 7 that set a claymore off. sim.js:1808-1814 damage loop has no team test: a crate or reinforcement spawned by _drops/_aircraft (which run before _claymores in step()) into a slot that was an attacker at grid-build time is hit if it stands in the cone.
- sim.js:1234-1237 _meleeSweep: `if (j === skip || !this.alive[j]) continue; ... this.damage(j, ...)` no team test: an Uruk unloaded from a tower (in the unit loop) into a slot freed by a defender killed earlier that tick can be hit by a troll's sweep.
- platoon.js:466 _defNear counts dead men (no alive test).
- Fix: add `!this.alive[j] ||` to the claymore trigger loop, `this.team[j] !== ORC` to its damage loop, `this.team[j] !== DEF` to _meleeSweep, `this.alive[j] &&` to _defNear. Changes battles: the claymore trigger test can (it fires in ordinary play when a shell lands in front of a claymore the same tick), so treat as golden-moving. Confidence: medium (logic certain, impact small).

### F10 (debt, low) spawn() does not reset tx/ty, and _captain uses tx === 0 as "not yet set"
- sim.js:222-248 spawn resets most arrays but not tx/ty. warlord.js:654 `if ((this.tick + i) % 10 === 0 || this.tx[i] === 0)`. A captain of a later wave spawned into a reused slot walks toward the previous occupant's tx,ty for up to 9 ticks. platoon.js:271 uses `(tx - x)^2 + (ty - y)^2 > 100` on idle men as "stopped short of his place": true for every man never ordered (tx = ty = 0) and for reused slots.
- Fix: in spawn(), `this.tx[i] = x; this.ty[i] = y;` and make _captain's sentinel explicit. Changes battles: yes, slightly (captains' first second). Low priority.

### F11 (debt, low) _towerUnload makes its company without a type
- sim.js:1223 `if (this.target[i] < 0) this.target[i] = this.newGroup(ORC);` vs engines.js:133 `{ this.target[i] = this.newGroup(ORC); this.gType[this.target[i]] = U.uruk; }`. gType stays 0 (= rifle). Read by warlord.js:508 (shields) and :274; no visible effect today because those men are on the wall.
- Fix: set gType in _towerUnload too (changes nothing observable now).

## Determinism across engines (note, not a defect)
- Math.sin/cos/atan2/hypot/pow are used throughout the sim and feed positions and branches (e.g. sim.js:336, :1468, :1473 hypot for flight time, :1399, company.js:218 sort key by hypot, :426, director.js:42 `** 1.3`, morale.js:15-16 `0.5 ** x`). Results are not guaranteed bit-identical between V8, SpiderMonkey and JavaScriptCore (or across V8 versions for hypot), so docs/baseline/golden.json is a V8/Node fingerprint: a battle replays exactly on one engine, not necessarily across browsers. Nothing to change; worth one sentence in the README where golden is described. Where hypot is on a hot decision path, `Math.sqrt(dx*dx+dy*dy)` (exact under IEEE 754) is the version-proof form, but do not replace wholesale.

## Open leads (next steps, in order)
1. Can the UI produce off-world targets for F1? Read heightAt and pick() in src/main.js / src/render/camera.js; check camera clamps.
2. ammoMult = 0: support.js:76 `Math.min(1, this.ammo[i] / mx)` gives NaN when maxAmmo is 0 (ammoLevel feeds the HUD and headless). Check what values the UI/tools allow for ammoMult.
3. Confirm the static leads in my area by grep (director.js `C`, wl.gdef, isPlatoon, GZ_H, MEDALS, FX_CALLS, WAVE_KINDS, SANDBOX_OPTIONS).
4. newGroup (morale.js:40) hands out slot MAXG-1 again and again past 4095 groups, resetting its morale state while it holds live men: check whether any scenario can get near 4096 groups.
5. Run `node tools/headless.js --preset first-night --max 150 --verify --quiet` once to confirm same-process repeatability.

## Update 2: open leads settled

Read in addition: src/main.js:77 (heightAt), :86 (pickAt), :112-118 (clampCam); src/render/camera.js:101-122 (pick); tools/headless.js:130-150; tools/autopilot.js support calls (grep). Scripts: c.mjs (group counts per preset).

- Lead 1 (F1 reachable from the UI?): YES. main.js:116 `c.x = Math.max(-120, Math.min(WORLD_W + 120, c.x))` lets the view center sit 120 m outside the world; main.js:77 heightAt returns 0 outside the world and camera.js pick() returns whatever ground point the ray meets (falls back to toGround at z 0), with no clamp; main.js:438 `sim.callSupport(k, x0, y0, x1, y1)` passes it straight through. So a Resupply or Reinforce click on the rendered margin beyond the map edge is accepted and charged. F1 stands as a player-reachable bug, confidence high. tools/autopilot.js only calls support at in-world points, so golden is not affected by the fix.
- Lead 2 (ammoMult = 0 -> NaN in ammoLevel, support.js:76): NOT reachable in play. ui.js:279 offers 0.5, 1, 1.5, 2, 99 only. Reachable only with `--opt ammoMult=0` in the headless tool. Dropped (could add `mx ? ... : 1` as a one-token guard; not worth a finding).
- Lead 3 (static leads): confirmed by grep. director.js:12 imports `C` and never uses it. warlord.js:34 `travel` has no caller. wl.gdef (warlord.js:72) stores type, x, y, delay; only `.delay` is read (warlord.js:233). platoon.js:482 `isPlatoon` ("Exported for the UI") is imported nowhere. Exports only used inside their own file (the `export` keyword is the only thing to drop): map.js GZ_H, score.js MEDALS, fxqueue.js FX_CALLS, scenarios.js WAVE_KINDS and SANDBOX_OPTIONS, company.js F_NONE (and F_MARCH/F_LOOSE/F_STAND), morale.js G_OK, lashed.js LASHED_COST, sim.js WIRE_COST (see F4: it should be imported, not un-exported). lashed.js:364 F_RING/F_POSTG are exported and imported nowhere, while warlord.js:26-27 defines its own copies.
  New dead field: sim.js:157 the long sector names (`name`: 'the wall by the keep', 'the center of the wall', ...) are read nowhere in src or tools; only `short`, `x`, `y` are used.
- Lead 4 (group slots): ruled out. c.mjs: the largest preset (benchmark, sandbox, 31,021 units) uses 551 groups at the start and the challenge form 149 + about 505 still to come, against MAXG 4096. Unit count stays under MAX_UNITS 65,536.
- Lead 5 (repeatability): `node tools/headless.js --preset first-night --max 240 --policy auto --verify --quiet` printed "deterministic: hash 4e82012d reproduced" (two battles in one process, 10 s). No module state leaks between battles.
- F3 history check: `git show 3bc5f55:src/map.js` line 89 has `const GATE = N_WALL, POSTERN = N_WALL + 17;`; commit 9f2f504 changed it to `N_WALL + GATE_K`. So `this.rand() * this.map.GATE` in _pickLadderSeg was written when GATE equaled N_WALL and was not updated. Confidence in F3 raised to high.

## Extra small items found while settling the leads
- F4 addition (literals that must match a named constant): scenarios.js:46 `dz > 3.3` and map.js:390 `cz[c] > 3.3` are config.js STEP (3.3); sim.js:918 and company.js:454 both write the shield-wall pace cap `3.3` (and engines.js:47 `3.36` "0.7 of an Uruk's pace" = 0.7 * 4.8); layout.js:15 `const PLATEAU = 12` with the comment "config.js PLATEAU_Z must agree".
- doc: layout.js:92 documents the key as `center` ("center    the valley's middle, where alerts with no better place are pinned") but the key is `centre` (layout.js:97, read as AP.centre in director.js:96,108 and warlord.js:292,304,320). CLAUDE.md asks for American English. Fix: rename the key to `center` in layout.js and its five readers. No change to battles.
- doc: scenarios.js:106-109 is groupPositions' doc comment, but obstacleRow's comment and function (110-133) sit between it and groupPositions (135). Move it down. layout.js:33-38 has two consecutive doc blocks on `ring` (the first describes fields, the second starts with `bastions`): merge.

## State
All files of the area read in full; all leads closed. Final report follows from F1-F11 plus the items above. Nothing left open.
