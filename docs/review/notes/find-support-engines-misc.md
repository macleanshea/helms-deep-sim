# Review notes: support.js, engines.js, fxqueue.js, rng.js, score.js
Step 1: starting. Read-only review. Will read each file in full, then callers.

## Pass 1 done: read in full support.js (1-221), engines.js (1-206), fxqueue.js (1-30), rng.js (1-6), score.js (1-47); sim.js 1-360 (ctor, spawn, kill), 640-930 (_buildAux, step, _orc head).
Leads to settle (not yet verified):
- L1 support.js:25 _supply iterates this.caches, rebuilt only every 5 ticks (_buildAux tick%5==1; _supply tick%10==3): a cache slot killed + reused within 2 ticks would be treated as a cache (no type check). Same pattern noted in sim.js:660 comment for engines.
- L2 support.js:76 ammoLevel / :37 _supply with ammoMult=0 -> maxAmmo 0 -> NaN / endless drain. Need: can ammoMult be 0?
- L3 support.js:157 a.until = time + 5 for transport never read (dead).
- L4 support.js:185 stats.reinforced not initialised in sim.js:139 stats (uses ||0 in two places).
- L5 sim.js:168 startOrc counted before reserve waves spawn -> bountyUnit (sim.js:176-180) may divide the pool over first-wave only. Check director.
- L6 sim.js:318 bounty at cap: cpStats.earned/bounty count full amt though cp clipped; 'cp' event shows full amt.
- L7 score.js:32 `${st.breaches} sections breached`: does stats.breaches count gate/door too?
- L8 score.js:37-38 dawn=0 scenario -> line 'Horde routed before dawn' 0 'dawn came first'.
- L9 score.js:41 initial[ORC] vs reserves/tower passengers.
- L10 engines.js:58 _draft scans +-1 cell of 16 m but DRAFT_R2=45^2: reach 16..32 m by position in cell.
- L11 support.js:213 _drops spawns the crate even if no placeable spot after 12 tries (off-map?).
- L12 non-sandbox: opt.support counts ignored (left unused)? check UI.
- L13 newGroup(DEF) per reinforce call: capacity of group arrays?
- L14 fxqueue FX_CALLS vs methods of render/fx.js sim-facing API and calls this.fx.* in sim (any missing name -> throws when FxQueue used).
- L15 fxqueue.replay passes 8 args; any fx call with more?
Next: config.js, director.js (_initDirector), sim.js _checkEnd/_launch/explode/_randOrcNear/_towerUnload, platoon.js newGroup/_deploy, scenarios.canPlace, map.airFloor, ui.js + main.js usage of support/cpStats/score.

## Pass 2: callers read. sim.js 420-570 (_move), 640-930, 1030-1230 (ladder/tower/ram/catapult cases, _towerUnload), 1318-1367, 2070-2111; config.js all; director.js all; morale.js newGroup; platoon.js 28-292, 346-372; scenarios.canPlace; map.airFloor/cellOf/groundZ (all clamp); main.js armSupport/fireTool; ui.js updateHud support part + showEnd.
Also found: docs/review/notes/*.md + docs/review/part6-findings.md hold OTHER reviewers' findings from this same review (committed snapshots). My area's file there is an empty stub. Overlaps with my area already written up by others:
 - xcut-determinism F1: callSupport accepts off-map x,y (crates spawned off-world poison defBox; reinforce off-map lands nobody, no refund). Confirmed by their script. UI reachability left open by them -> I checked: main.js:116 clampCam lets the camera sit 120 m outside the world and fireTool (main.js:424-438) passes m.wx/m.wy from toGround unclamped, so a click on the rendered margin reaches callSupport. REACHABLE.
 - xcut-determinism F2: stale caches list in _supply (support.js:25) -> same as my L1. Confirmed by their script.
 - sim-setup-move F2: engines.js:113-119 carriers lerped into wall cells with no canEnter, then el=1 when released (27 carriers from 13 ladders in the reference battle). To re-check myself.
 - xcut F7 (crewed always truthy), F11 (_towerUnload gType) are sim.js, not mine.
Settled so far:
 - L5 RULED OUT: director.js:52 adds reserve groups to stats.startOrc before bountyUnit is computed (sim.js:171 _initDirector precedes :176). Bounty pool covers all waves.
 - L8 RULED OUT (not reachable in play): dawn=0 only in sandbox (scenarios.js:532), and sandbox is never scored (main.js:1383, headless.js:75).
 - L9 RULED OUT: initial[ORC] = count[1] after _initDirector includes reserves and tower passengers; _arrive adjusts initial for groups that found no room. Loss line consistent with main.js:1031.
 - L2: ammoMult=0 not selectable in UI (ui.js:279 offers 0.5..99); only via headless --opt. Not reporting (or lowest).
 - L13 RULED OUT: newGroup clamps at MAXG-1 (morale.js:40).
 - L14/L15 RULED OUT: FX_CALLS covers all 12 fx methods the sim calls (grep this.fx.* in src/sim); max 8 args (death) = replay's 8.
 - engine stuck[] is only the "among shields" flag for engines: _move increments stuck only for sz==0 foot (sim.js:529-540). OK.
 - _crewTick with stale/missing engines entries: at most 1 tick missed for wave engines (director tick%5==4, _buildAux tick%5==1), harmless. _draft double count of haveAcc lasts one non-draft tick. Harmless.
 - mulberry in rng.js matches the reference mulberry32. Clean.
Still open: L3 L4 L6 L7 L10 L12 + report "Defenders lost / initial[0]" vs reinforced; cpStats.calls never read; FxQueue.dropped never read; support[k].max read?; _randOrcNear/_launch/explode semantics for helo and bombs.

## Pass 3: scripts (scratchpad/fsem/a.mjs, b.mjs), sim.js 1586-1800 (_randOrcNear, _launch, _projectiles, explode), headless.js 75-155, README scoring, warlord wallGivenT.
### FINDING S1 (bug, medium, CONFIRMED by script a.mjs) Reinforce on ground nobody can stand on is charged in full and lands nobody
- support.js:87-90 charges before anything is checked; :185 `if (canPlace(this.map, d, ux, uy, null)) {...}` skips unplaceable spots; :187 ends at `a.tries >= 90`. canPlace (scenarios.js:17-20) is false on CLIFF/STAIR/DOOR and outside the 4 m border.
- Measured: 40.4% of the map's nav cells are cliff. Sampling in-map click points on an 8 m grid (21,004 points): 34.3% give 0 men landed, a further 4.1% fewer than 30. Real call on first-night at (306,10): callSupport returned true, cpStats.spent 4, 60 s cooldown started, stats.reinforced undefined (nobody), helicopter flew in and out.
- Player sees: a misclick on the mountainside costs 4 CP and the cooldown; "Reinforcements inbound", a helicopter, no troops, no message. main.js:438 only plays 'deny' when callSupport returns false.
- Fix: in callSupport, before charging, for kind 'reinforce' return false unless the landing point can take troops (e.g. at least one of the first spiral spots passes canPlace; or simply canPlace(map, UNITS[U.rifle], x, y)); same guard covers off-map points (xcut F1). Changes battles: no (autopilot lands at LAYOUT.posts.court; golden unaffected). Confidence high.
### FINDING S2 (bug, low-medium, CONFIRMED) _drops spawns the crate at the last tried point when none passes canPlace (support.js:213-214)
- In-world case measured: supply aimed at the inner court centre KEEP.t1 (968,724): both crates land 26-27 m from the aim at points where canPlace(crate) is false (tier 1). So the "not on the inner courts" rule moves the crate 26 m and then is ignored. Off-world case (xcut F1): crate spawned outside the world, defBox poisoned.
- Fix: keep the last point that passed; if none passed, use the drop point clamped into the world (or do not spawn). Plus bounds check in callSupport for supply. Changes battles: no for golden (autopilot drops at placeable spots - to be safe treat as "no unless a golden drop falls on unplaceable ground").
### FINDING E1 (bug, medium, CONFIRMED geometrically by b.mjs; measured in battle by sim-setup-move reviewer) engines.js:113-119 carriers pulled into standing-wall cells
- b.mjs: for a ladder standing at (s.ox,s.oy) facing the wall, on 26 of 38 wall stretches at least one carrier slot (47 slots in all) lies in a cell with elev set. _crewStep moves him there with no canEnter (line 118) and forces el=0 (line 111); on release (ladder S_DONE) sim.js:879-880 sets el=1.
- Fix: in the d2<20 branch move only if the new cell has no standing wall (or canEnter passes); still count crewAcc. CHANGES BATTLES.
### Overlap noted, already written by the UI reviewer: report-wall-breaches-counts-gate (score.js:32 uses stats.breaches which counts gate/postern/door), main-losses-legend-zero. I will report the score.js:32 side briefly.
### Ruled out
- helo/jet/cargo/transport lifecycles: all four kinds leave the list (jet/cargo by life, helo/transport by x > WORLD_W+300 after st 2); fly() cannot divide by zero; a.z is set before first use in st 1; airFloor/groundZ/cellOf clamp off-map coordinates.
- unit cap: spawn() -1 is handled at every call in my area (support.js:185 tries cap, :214 ignored, engines.js:141).
- _throwCheck seg accounting vs kill(): thrown ladder s.ladders--, s.claimed++, aux2 kept; kill() does claimed-- for non-DONE: consistent. Lashed: aux2=-1 before kill so no double decrement.
- tower aboard count: spawn +50 via _per, _towerUnload -1 per man, _towerSpill -aboard then spawn; kill -aboard then spawn out. Consistent.
Next: L10 (draft reach), L6 (bounty at cap), dead fields (support.max, cpStats.calls, a.until for transport, FxQueue.dropped, stats.reinforced init), HUD/report denominators with reinforcements, an instrumented partial battle to check count/cp invariants and engine list staleness.

## Pass 4: instrumented battles (scratchpad/fsem/c.mjs, d.mjs; siege-train seed 1, policy auto, hash d8972b60 unchanged by instrumentation, 25 s each)
- Invariants held every tick for the whole battle: count[ORC] == alive non-engine orcs + men aboard towers + reserveN; count[DEF]; defCombat; cp within [0, cap]; no NaN in units or aircraft; seg.ladders/claimed never negative; aircraft list empty at the end (max 5 at once). => call/aircraft/tower-count accounting is sound. RULED OUT as bug sources.
- crewOf pointing at a dead/reused engine: 70 units, never longer than 1 tick (released by _crewStep next tick). RULED OUT.
- engines alive but not yet in this.engines: 54 tick-samples (wave arrivals, 1-2 ticks). Harmless (see pass 2).
- this.caches held a live non-cache slot on 2 tick-samples in this battle; _supply (900 calls) never ran on one. So xcut F2 / my L1 is real but rare; keep as low.
- carriers standing inside standing-wall cells while crewing: 5 distinct men (13 ladders raised). E1 confirmed in battle as well.
- score for that battle: lines add up; "Wall held 0 · 1 section breached" (stats.breaches 1 = 1 wall section here).
- Report vs overlay: sum of stats.kills 5216 vs initial-count-fled 5197, both labelled "Attackers killed" (ui.js:703, main.js:1031). Not my files; mention only.
### FINDING E2 (bug/debt, medium-low, CONFIRMED by measurement) engines.js:18 DRAFT_R2 = 45*45 against a scan of +-1 cell of 16 m (engines.js:55,58)
- `const cx = (x / OCS) | 0, cy = (y / OCS) | 0;` `for (yy = max(0, cy - 1); yy <= min(OH - 1, cy + 1) ...) for (xx = cx - 1 .. cx + 1)`: reach along each axis is 16 m + offset in cell one way and 32 m - offset the other: 16 to 32 m, never 45 except toward a corner. `if (d2 > DRAFT_R2) continue;` hardly ever rejects.
- Measured (d.mjs): of 2,932 draft calls, 905 had eligible hands within 45 m that the scan could not see; in 145 the scan found too few to shift the engine (line 75 return) though enough stood within 45 m.
- Fix A (makes the constant true; CHANGES BATTLES, needs the lab): scan Math.ceil(45 / OCS) = 3 cells each way. Fix B (no battle change): keep the scan, delete DRAFT_R2 and say in the comment that hands are drawn from the 3x3 block of 16 m cells. Confidence: high on the fact, medium on which the owner wants.

## Pass 5: script e.mjs (no battle) + last reads (golden.js compares state hash + result line only, so cpStats/score text fixes cannot move golden; main.js pointer coords m.wx/m.wy are not clamped: line 506, 529, 600)
### FINDING L1 -> S3 (bug, low, CONFIRMED by my own script e.mjs) support.js:25-26 stale caches list
- e.mjs: garrison preset, cache slot 392 killed just after _buildAux, a rifleman spawned next took slot 392 (free is LIFO, sim.js:224/352); two steps later _supply treated him as the cache: ammo 60 -> 0, killed silently, alert "Ammo cache empty". In the instrumented siege-train battle the list held a non-cache live slot on 2 tick-samples, never on a _supply tick: rare.
- Fix: support.js:26 `if (!this.alive[ci] || UNITS[this.type[ci]].cls !== C.CACHE || this.ammo[ci] <= 0) continue;`. Battles: unchanged unless the case occurs.
### FINDING L6 -> C1 (bug, low, CONFIRMED e.mjs) sim.js:318 bounty at the cap
- With cp = cpCap, killing a troll: cp stays 20, cpStats.bounty += 0.073, cpStats.earned += 0.073, event {type:'cp', amt:0.073} pushed (main.js:1380 draws "+N CP" for amt >= 0.15, e.g. a captain's 0.29 on garrison). headless `cp.earned`/`cp.bounty` overstate what was received.
- Fix: `const got = Math.min(amt, this.opt.cpCap - this.cp); this.cp += got; cpStats.bounty += got; cpStats.earned += got; if (got > 0) this.events.push({ type: 'cp', amt: got, x, y });`. No battle change.
### FINDING H1 (bug, low, CONFIRMED e.mjs) reinforcements missing from the strength the HUD and report divide by
- first-night, one Reinforce: 30 landed, defCombat 121, initial[0] 91 -> ui.js:422 shows "121 / 91", :424 bar > 100% (clipped), :705 "Defenders lost N / 91" can exceed its total. score.js:22 already uses initial[0] + stats.reinforced.
- Fix: use `sim.initial[0] + (sim.stats.reinforced || 0)` in ui.js:422, 424, 705 (or a sim getter shared with score.js). No battle change.
### Other verdicts
- score.js:32 "N sections breached" uses stats.breaches which breachSeg (sim.js:1362) bumps for gate/postern/door too. Fix: count wall segs. (UI reviewer has the ui.js:710 side.) No battle change. High confidence by reading.
- Dead: support.js:157 `: 5` (transport's `until` never read, line 187 tests dropped/tries); support.js:90 cpStats.calls never read; sim.js:143 support[k].max never read and `?? SUPPORT[k].def` unreachable (opt.support always holds the four keys from DEFAULT_OPTIONS); fxqueue.js:15,20,22,26 `dropped` counted, never read; score.js:46 `win` returned, never read. Exports FX_CALLS (fxqueue.js:10) and MEDALS (score.js:5) used only in their own file.
- Debt: support.js:185 stats.reinforced not in the stats literal (sim.js:139-140), hence `|| 0` in support.js:185 and score.js:22. engines.js:47 literal 3.36 = uruk speed 4.8 x 0.7 (sim.js:917). score.js:20 / sim.js:179 / director.js:38 each spell "no dawn -> 1200". support.js:8, engines.js:17 redeclare DCS/DW/DH "must match sim.js" while sim.js exports the other two grids.
- Bounty when the horde brings down its own docked tower: sim.js:1367 `this.kill(i, null)` (not silent) inside breachSeg -> BOUNTY.tower paid, stats.kills.other += men lost. Path certain by reading; did not occur in my run (no tower docked). Intent is a judgment call: low.
- rng.js, fxqueue.js replay/record: clean.
DONE reading. Final answer follows from the findings above.
