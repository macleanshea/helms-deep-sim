# Part 6 review: findings

Written by the review run (see `docs/worklog.md`, part 6). One section per area reviewed; each finding was then checked by a second,
independent reviewer. The evidence, the fix and the checker's notes for each are in `part6-findings.json`, under the same id.

## structures-mesh-atlas

Review: done (reported in prose; see notes). Check: done.



| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| F1 | `src/render/structures.js:615` | bug | medium | confirmed | Braziers on the wall walk stay floating at wall height after their section is breached |
| F4 | `src/render/structures.js:480` | bug | low | confirmed | Angle passed in lathe's `part` slot: the built-in horn tower is never turned, so its loop slits are buried in the shaft |
| F5 | `src/render/mesh.js:68` | bug | low | confirmed | MeshBuilder._n transforms normals by the matrix itself, wrong under non-uniform scale (hall rock lumps) |
| F2 | `src/render/atlas.js:104` | dead | low | confirmed | Most of the sprite atlas is drawn at startup and never sampled (unit, siege, aircraft, projectile and icon cells and their helpers) |
| F3 | `src/render/mesh.js:218` | doc | low | confirmed | loft() doc comment names the partial-sweep options n0 / n1; the code reads a0 / a1 |
| D1 | `src/render/structures.js:619` | debt | low | confirmed | torchSites tests the cliff cell type as the literal 1, and tests it twice |
| D2 | `src/render/structures.js:516` | debt | low | confirmed | hallArcade's scan for the buried arc does not close a run still open at 360 degrees nor join one that wraps through 0 |
| D3a | `src/render/mesh.js:361` | debt | low | confirmed | build() copies an index array that is already Uint16 |
| D3b | `src/render/structures.js:580` | debt | low | confirmed | hallArcade defines HR, a duplicate of HR0 |
| D3c | `src/render/structures.js:572` | debt | low | confirmed | Leftover arithmetic `H - 6.6 - 1.0 + 1.0` in the hall's lower arcade |
| D3d | `src/render/structures.js:712` | debt | low | confirmed | ramp() takes `base` and `rail` parameters that are always -3 and true |
| D4 | `src/config.js:87` | dead | low | confirmed | config.js `spr: N` on every unit row has no reader |
| L1 | `src/render/atlas.js:3` | debt | low | confirmed | Exports used only inside their own file: ringY (mesh.js), ATLAS_SIZE and CELLPX (atlas.js) |

## sim-def-fire

Review: done (carried on with Opus 5.5). Check: done (carried on with Opus 5.5).

The defenders' fire and orders code (sim.js 1373-2111) is mostly sound: a battle cannot end twice, attackers still in reserve are counted, and damage() checks the unit is alive. I found six real defects. (1) The keep-sector path fields are built once and never rebuilt after a wall breach, so during a retreat men are left on the wall. (2) Any active focus order, wherever it is, lifts every defender's fire mode. (3) A fire mission refused as out of range still overwrites the batteries' orders. (4) Issuing a fire mission again cuts the reload each time. (5) A manual move that falls back to a block move leaves the platoon's auto task in place. (6) Counter-battery fire treats catapults placed before the battle as having just fired. Notes: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/notes/find-sim-def-fire.md; test scripts are in scratchpad/rev/t1-t6.mjs.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| keep-sectors-stale | `src/sim/sim.js:1955` | bug | high | confirmed | Keep-sector path fields are cached forever but solved on navDef, which changes with each breach |
| focus-lifts-hold-everywhere | `src/sim/sim.js:1446` | bug | high | confirmed | Any active focus order cancels every defender's fire mode, even far out of range of the circle |
| arty-refused-mission-overwrites | `src/sim/sim.js:2060` | bug | medium | confirmed | A fire mission refused as out of range still sets 'target' mode and resets reloads, taking batteries off Hold |
| arty-reissue-reload-cut | `src/sim/sim.js:2062` | bug | medium | confirmed | Issuing the same fire mission again resets the guns' reload each time, multiplying the rate of fire |
| ordermove-blockmove-keeps-task | `src/sim/sim.js:1889` | bug | medium | confirmed | A manual move that falls back to _blockMove leaves the platoon's auto task and home in place |
| counterbattery-unfired-catapults | `src/sim/sim.js:1702` | bug | low | confirmed | Counter-battery fire treats catapults placed before the battle as having just fired, during the first 15 s |
| hash-coverage-doc | `src/sim/sim.js:2101` | doc | low | confirmed | hash() is described as a fingerprint of the whole battle state but covers only living units' position and hp |

## main-1

Review: done (carried on with Opus 5.5). Check: done.

I read src/main.js lines 1-750 in full, picking up the earlier thread's leads (the suggested-garrison renumbering and the gap between the placement check and the sim's spawn rule) and checking them with scratch scripts. The real defects are in the setup editor and in drag handling. Counts edited in the inspector or roster are not checked against the room the formation has, so requisition is charged for men who never spawn. Releasing a placement or support drag after its tool was canceled throws. Attackers can be placed on ground the sim refuses to spawn them on. 'Load suggested garrison' moves the garrison off the layout the challenge was measured with. The Fall Back button does not do what its tooltip says. Stale caches (rangeCache, mmBase), localStorage reads and the keyboard and input-focus guards in this range are sound. None of the fixes touch src/sim or the other golden-pinned files, so the golden hashes would not move.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| edit-count-unclamped | `src/main.js:215` | bug | medium | confirmed | Editing a formation's count is not clamped to its room, so requisition is charged for men who never spawn |
| drag-tool-canceled-throws | `src/main.js:585` | bug | medium | confirmed | Releasing a place or tool drag after the tool was canceled mid-drag throws a TypeError |
| orc-place-nonstrict | `src/main.js:588` | bug | medium | confirmed | Sandbox placement accepts attackers on ground the sim will not spawn them on |
| suggested-renumber | `src/main.js:209` | bug | low | confirmed | 'Load suggested garrison' renumbers group ids, which moves the layout off the one the challenge was measured with |
| fallback-button-tooltip | `src/ui/ui.js:325` | bug | low | confirmed | Fall Back button always sends everyone, but its tooltip and hotkey say a selection retreats alone |
| no-pointercancel | `src/main.js:570` | bug | low | confirmed | No pointercancel/lostpointercapture handling: a canceled pointer leaves app.drag (and mmDown) set |
| preview-rebuild-mode-guard | `src/main.js:1342` | debt | low | confirmed | Preview rebuild is not limited to setup mode, and startBattle does not clear previewDirty |
| wall-range-bonus-dup | `src/main.js:725` | debt | low | confirmed | Wall range bonus (1.2 / 1.12 above or below 15 m) is copied from the sim as magic numbers |

## xcut-determinism

Review: done (reported in prose; see notes). Check: done.



| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| F1 | `src/sim/support.js:86` | bug | medium | confirmed | Support calls are accepted at any coordinates: an off-map Resupply spawns crates outside the world and corrupts defBox; an off-map Reinforce is charged for nothing |
| F2 | `src/sim/support.js:25` | bug | low | confirmed | Stale `caches` list plus slot reuse: _supply drains and can silently kill a soldier standing in a dead cache's slot (same pattern in _catTarget, _autoThink and the `heavy` cover loop) |
| F3 | `src/sim/sim.js:1246` | bug | low | confirmed | _pickLadderSeg samples section indices up to map.GATE (57), not N_WALL (38): a third of its tries are thrown away |
| F4 | `src/sim/warlord.js:757` | debt | low | confirmed | Path-cost numbers that must match are repeated as literals (door 310, wire 70, the per-cell cost expression three times) |
| F5 | `src/sim/company.js:32` | debt | low | confirmed | Grid cell sizes redefined in five files with 'must match sim.js' comments |
| F6 | `src/sim/company.js:314` | debt | low | confirmed | Unit-state numbers and field-slot numbers written as literals or defined twice |
| F7 | `src/sim/sim.js:1138` | dead | low | confirmed | Branches for siege engines without a crew can never run |
| F8 | `src/sim/warlord.js:34` | dead | low | confirmed | Dead code: warlord.js travel(), `tot`, company.js `tg`, a dead store in the archer case, an unused sixth argument to _ringLadder |
| F9 | `src/sim/sim.js:1797` | bug | low | confirmed | Grid chains read without an alive or team test after a slot changed hands in the same tick (claymores, troll sweep, _defNear) |
| F10 | `src/sim/sim.js:222` | debt | low | confirmed | spawn() does not reset tx/ty, and _captain uses tx === 0 as 'not yet set' |
| F11 | `src/sim/sim.js:1223` | debt | low | confirmed | _towerUnload creates its company without a type (gType stays 0 = rifleman), unlike _towerSpill |
| X1 | `src/sim/sim.js:157` | dead | low | confirmed | The long sector names ('the wall by the keep', ...) are read nowhere |
| X2 | `src/layout.js:97` | doc | low | confirmed | layout.js documents the key as `center` but the key is `centre` |
| X3 | `src/scenarios.js:106` | doc | low | confirmed | Misplaced doc comments: groupPositions' block sits above obstacleRow's, and `ring` in layout.js has two consecutive doc blocks |
| X4 | `src/scenarios.js:46` | debt | low | confirmed | Literals that must agree with a named constant: 3.3 for STEP, the shield-wall pace 3.3 / 3.36, PLATEAU = 12 |
| X5 | `src/sim/director.js:12` | dead | low | confirmed | Static leads confirmed: unused import, write-only fields, an unused exported helper, exports used only in their own file |
| X6 | `README.md:326` | doc | low | uncertain | Note: golden hashes are a V8 fingerprint; transcendental Math functions are not guaranteed bit-identical across JS engines |

## support-engines-misc

Review: done. Check: running or queued.

Area read in full (support.js, engines.js, fxqueue.js, rng.js, score.js, plus callers in sim.js, director.js, platoon.js, ui.js, main.js). The accounting is sound: in an instrumented siege-train battle (seed 1, stand-in commander, hash unchanged) the attacker and defender counts, tower passengers, command points, wall-section counters and aircraft list held every tick, with no NaN and no aircraft left over; rng.js and fxqueue.js are clean apart from an unread counter. The real defects are at the edges: Reinforce and Resupply accept targets nobody can use and charge for them, ladder carriers are pulled into wall cells, the crew draft reaches 16 to 32 m and not its stated 45 m, and a few numbers shown to the player disagree. Overlap: other reviewers' notes in docs/review already hold three of these (crew-into-wall, stale cache slot, off-map supply); I re-confirmed each with my own scripts and say so in the evidence. Nothing from memory was needed. Running notes: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/notes/find-support-engines-misc.md; scratch scripts in /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/fsem/.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| reinforce-unlandable-target-charged | `src/sim/support.js:87` | bug | medium | not yet checked | Reinforce aimed at ground nobody can stand on is charged in full and lands nobody |
| crew-pulled-into-wall-cells | `src/sim/engines.js:118` | bug | medium | not yet checked | Ladder carriers are moved into standing-wall cells and come out on the wall walk without climbing |
| drops-spawn-at-untested-point | `src/sim/support.js:213` | bug | medium | not yet checked | A crate with no placeable spot is spawned at the last tried point, in the world or outside it |
| supply-stale-cache-slot | `src/sim/support.js:26` | bug | low | not yet checked | _supply treats whatever now occupies a dead cache's slot as the cache |
| draft-radius-never-applied | `src/sim/engines.js:58` | bug | medium | not yet checked | The crew draft reaches 16 to 32 m depending on where the engine stands in its cell, not the 45 m of DRAFT_R2 |
| bounty-at-cap-reported-in-full | `src/sim/sim.js:318` | bug | low | not yet checked | A bounty earned with the pool full is counted and shown in full though nothing is received |
| score-sections-breached-counts-gate | `src/score.js:32` | bug | low | not yet checked | 'N sections breached' under Wall held counts the gate, postern and wall door too |
| hud-strength-ignores-reinforcements | `src/ui/ui.js:422` | bug | low | not yet checked | HUD and report divide by the opening garrison, leaving out reinforcements the score counts |
| tower-falling-with-breach-pays-bounty | `src/sim/sim.js:1367` | bug | low | not yet checked | A docked siege tower brought down by the horde's own breach pays the player a bounty |
| support-dead-fields | `src/sim/support.js:157` | dead | low | not yet checked | Fields written and never read: transport `until`, cpStats.calls, support.max, FxQueue.dropped, score `win` |
| stats-reinforced-uninitialised | `src/sim/support.js:185` | debt | low | not yet checked | stats.reinforced is created on first use, so every reader needs `// 0` |
| fxqueue-score-unneeded-exports | `src/sim/fxqueue.js:10` | dead | low | not yet checked | FX_CALLS and MEDALS are exported but used only in their own files |
| engines-support-magic-numbers | `src/sim/engines.js:47` | debt | low | not yet checked | Literals that must match values elsewhere: 3.36, the 1200 s night, the defender grid |

## platoon-posts-morale

Review: done. Check: running or queued.

posts.js is clean and morale.js has only an unbounded-cap edge; the real defects are in platoon.js auto mode, where the state an auto platoon keeps (task, remembered post, ladder parties) is not released or is released wrongly. Seven behavior bugs were confirmed with scratch scripts or instrumented battles (re-arming with no way out, the post forgotten when a move does not start, a retreat or rout undone by a stale post or party, merged platoons left exempt, wall platoons that never return, a post stored as a centroid that falls off a bowed wall); every one of those fixes changes battles, so golden hashes will move. Not repeated here: `ordermove-blockmove-keeps-task` (sim.js:1889), already in docs/review/part6-findings.md. Running notes are at /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/notes/find-platoon-posts-morale.md, scratch scripts in /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/ppm; nothing from memory was used.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| rearm-no-exit | `src/sim/platoon.js:379` | bug | high | not yet checked | A platoon that goes back for ammo stays in the re-arming task for good if the cache runs dry first |
| home-cleared-move-failed | `src/sim/platoon.js:380` | bug | medium | not yet checked | The remembered post is cleared even when the move back to it did not start |
| retreat-keeps-task-home | `src/sim/sim.js:1944` | bug | medium | not yet checked | A fall-back or a rout leaves the platoon's auto task and remembered post set, so it walks back out |
| party-recall-stale | `src/sim/platoon.js:305` | bug | medium | not yet checked | A ladder party is sent back to its old post even after its platoon was ordered elsewhere, retreated or routed |
| merged-platoon-exempt | `src/sim/platoon.js:99` | bug | medium | not yet checked | A platoon joined from small formations keeps the first formation's exempt flag: no morale, no pinning, no auto, not selected as one |
| wall-never-returns | `src/sim/platoon.js:414` | bug | medium | not yet checked | A wall platoon that has shifted along its wall never goes back to its post |
| post-is-centroid | `src/sim/platoon.js:388` | bug | medium | not yet checked | The post an auto platoon remembers is its centroid, which falls off the walk for a platoon along a bowed wall |
| morale-cap-unbounded | `src/sim/morale.js:97` | bug | low | not yet checked | A defending platoon's morale cap has no floor: five breaks make it break every 40 s for good, six store negative morale |
| party-picks-mortars | `src/sim/platoon.js:324` | bug | low | not yet checked | The nearest-man search for a ladder party can pick a mortar battery, which then yields no party at all |
| rout-bastion-mismatch | `src/sim/morale.js:137` | debt | low | not yet checked | The rout and the ordered fall-back disagree on who is already in the Hornburg |
| remnant-ignores-court | `src/sim/platoon.js:363` | debt | low | not yet checked | A remnant can join a platoon in another court; the opening join requires the same court |
| def-gstate-dead | `src/sim/platoon.js:266` | dead | low | not yet checked | Tests for a routed defender group can never be true; one fallback value is unreachable |
| isplatoon-unused | `src/sim/platoon.js:482` | dead | low | not yet checked | `isPlatoon` is exported for the UI and never imported; main.js repeats its test inline |
| grid-consts-duplicated | `src/sim/platoon.js:32` | debt | low | not yet checked | MAXG and the grid cell sizes are redeclared in each sim file and must match by hand |
| platoon-comments | `src/sim/platoon.js:252` | doc | low | not yet checked | Three comments in platoon.js disagree with the code beside them |

## data-tables

Review: done. Check: running or queued.

The data tables are internally consistent: every unit, weapon and wave key resolves, and the scenario briefs, README table, costs, budgets, dawn times and support descriptions agree with the data and with src/sim/support.js. Two real defects, both silent loss of attackers in the sandbox (confirmed with scratch scripts, no repo files touched): the horde generator fans sappers and captains off the map in a one-wave horde, and setup accepts attacker formations the battle then refuses to spawn. The rest is leftover fields and parameters with no reader, a few duplicated magic numbers, and three comments or docs that disagree with the code. Running notes are at /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/notes/find-data-tables.md; nothing from memory was needed beyond the conventions already in CLAUDE.md.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| horde-singles-fan-off-map | `src/scenarios.js:311` | bug | medium | not yet checked | One-wave hordes lose sappers and captains: the single-figure fans run off the map |
| setup-placement-not-strict | `src/main.js:588` | bug | medium | not yet checked | Setup accepts and draws attacker formations that the battle will not spawn |
| units-spr-turret-dead | `src/config.js:87` | dead | low | not yet checked | Unit fields `spr` and `turret` are sprite-atlas indexes nothing reads |
| crewed-armor-and-wood-column-dead | `src/config.js:138` | dead | low | not yet checked | `armor` on the four crewed engines, and the WOOD column of ARMOR_MULT, are never used |
| dead-group-options | `src/scenarios.js:297` | dead | low | not yet checked | Leftover options: `layout: true`, `g.spread`, alongRing's `r` |
| map-return-dead-fields | `src/map.js:429` | dead | low | not yet checked | buildMap() returns `posternHead` and `rampZ`, which nothing reads |
| support-drag-dead | `src/config.js:173` | dead | low | not yet checked | SUPPORT.air `drag: true` is never read |
| magic-numbers-duplicated | `src/scenarios.js:46` | debt | low | not yet checked | Cell size, step height and plateau height are repeated as literals that must match config.js |
| court-flood-seed-fragile | `src/map.js:363` | debt | low | not yet checked | The reachable-court flood starts from whichever outer-court cell comes first in scan order |
| orphaned-grouppositions-doc | `src/scenarios.js:106` | debt | low | not yet checked | groupPositions' doc comment sits above obstacleRow |
| wire-cut-comment | `src/config.js:26` | doc | low | not yet checked | Comment gives a man's wire-cutting rate as 1 a tick; the code cuts on two ticks in five and not while pinned |
| layout-centre-key-doc | `src/layout.js:92` | doc | low | not yet checked | The approach's key list documents `center`; the key is `centre`, and `alertX` is not listed |
| readme-omits-layout | `README.md:319` | doc | low | not yet checked | README's file guide does not mention src/layout.js |

## sim-setup-move

Review: done. Check: done.

Bookkeeping in sim.js 1-863 is sound where I could measure it: over a whole three-hundred battle, segment ladder/claim counts, group counts, defCombat, count[ORC] and lad/ladderAt never drifted, no NaN or out-of-bounds position appeared, and MAX_UNITS was never approached (peak 7,153 slots). The real defects are in collision and ladder geometry: _move lets men into cells canEnter refused by three separate paths (204 times in that battle, 117 of them straight onto the wall walk), carriers are dragged through the wall face, and three stretches of the Deeping Wall have a ladder head that lies outside the wall's cells, so ladders raised there are never climbed. All figures come from read-only probes run outside the repository (scratchpad rev1/probe*.mjs, q*.mjs), which wrap or patch copies of the methods; the fixes for the first and third findings were checked that way and bring the counts to zero. The ladder-head, prop and _unlink fixes are proposed but were not run. Nothing in the repository was touched, and no memory notes were used.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| sim-move-enters-refused-cells | `src/sim/sim.js:536` | bug | high | confirmed | _move puts units into cells canEnter refused: crowd slide, corner step and float32 rounding |
| sim-ladder-head-outside-wall-cells | `src/sim/sim.js:1068` | bug | medium | confirmed | Ladder head point falls outside the wall's cells on stretches 7, 10 and 23: ladders raised there cannot be climbed |
| engines-crew-snap-through-wall | `src/sim/engines.js:118` | bug | medium | confirmed | Carriers are pulled into wall cells and stand on the wall walk when their ladder goes up |
| sim-propat-shared-by-wire-and-obstacle | `src/sim/sim.js:398` | bug | medium | confirmed | One propAt slot per cell: wire and an anti-vehicle obstacle in the same cell retire each other's prop |
| sim-mine-props-never-retired | `src/sim/sim.js:524` | bug | low | confirmed | A mine that has gone off stays drawn for the rest of the battle |
| sim-unlink-leaves-second-ladder-unregistered | `src/sim/sim.js:861` | bug | low | confirmed | ladderAt holds one ladder per head cell: extra ladders on a stretch are inert, and stay unregistered if the registered one goes first |
| sim-slot-reused-in-tick-of-death | `src/sim/sim.js:352` | debt | low | confirmed | A freed slot can be reused in the tick it died, while still linked in that tick's grids |
| sim-grid-constants-copied-across-modules | `src/sim/sim.js:35` | debt | low | confirmed | Grid sizes, the wire path cost and state numbers are repeated as literals in other modules |
| sim-startclimb-ignores-lashed-collapse | `src/sim/sim.js:820` | dead | low | confirmed | _lashedLoad's result is never read: a man starts up a lashed ladder that has just collapsed |
| sim-dead-orderseq-and-neardef-param | `src/sim/sim.js:129` | dead | low | confirmed | orderSeq is never read; _nearDef's first parameter is unused |
| config-wire-cut-rate-comment-stale | `src/config.js:26` | doc | low | confirmed | WIRE_HP comment gives the old cutting rate for a man on foot |

## sim-orc

Review: done. Check: done.

The attackers' state machine in src/sim/sim.js:864-1372 is mostly sound: across four instrumented headless battles (flood, siege-train, three-hundred seed 2, plus micro-checks) the claimed/ladders counters never drifted, nothing went NaN, and no unit stuck in S_ACT. The real defects are in ladder placement: a section's second and third ladder are raised on the exact spot of the first and share one head cell, so they are useless (7 of 29 raised ladders in flood, 4 of 23 in three-hundred), and the section picker still draws from a stale index range that wastes a third of its tries and feeds that fallback. The rest is smaller: a destroyed or stuck tower's survivors land in the morale-exempt misc group, a narrow tower hole at the wall foot, and leftovers from before engines were crewed. Nothing from memory was used.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| sim-ladder-stacked-head-cell | `src/sim/sim.js:1071` | bug | medium | confirmed | Second and third ladder (or tower) on a wall section are raised on the same spot and share one ladderAt cell: only the last is usable, and its loss orphans the others |
| sim-pickladderseg-stale-gate-bound | `src/sim/sim.js:1246` | bug | low | confirmed | _pickLadderSeg draws from [0, map.GATE) but the gate is no longer the first ring section: a third of the tries hit ring sections and are thrown away |
| sim-tower-survivors-exempt-group | `src/sim/sim.js:1129` | bug | low | confirmed | A stuck or destroyed tower's company is spawned into the exempt misc group (never pinned, never routs); three places that create 'the tower's company' disagree |
| sim-tower-foot-no-spill | `src/sim/sim.js:1108` | bug | low | confirmed | A tower that loses its crew within 2.5 m of its docking point never lets its company out |
| sim-orc-uncrewed-engine-remnants | `src/sim/sim.js:1138` | dead | low | confirmed | The `!crewed` arms of the ram, tower and catapult code can never run: every engine in config has a crew |
| sim-ladder-foot-gshield-never-true | `src/sim/sim.js:1108` | dead | low | confirmed | `// this.gShield[g]` in the ladder/tower foot check can never be true |
| sim-orc-small-dead-bits | `src/sim/sim.js:948` | dead | low | confirmed | Three small leftovers in _orc: a dead store, an unreachable guard, an argument the callee does not take |
| sim-ladder-sec-ring-magic | `src/sim/sim.js:1083` | debt | low | confirmed | The ring objective is tested as a bare 5 (and the gate as 3) where warlord.js names it SEC_RING |
| sim-tower-stuck-alert-wording | `src/sim/sim.js:1127` | debt | low | confirmed | 'Siege tower stuck · its troops are dismounting' does not follow the alert form in CLAUDE.md |

## warlord-director

Review: done. Check: running or queued.

The horde's plan (src/sim/warlord.js) and wave pacing (src/sim/director.js) hold up in the shipped scenarios, but I confirmed four defects with small scripted runs: a wave planned while the wall was given up still goes for the Hornburg after the wall is manned again, a horde with no line troops never attacks, a formation of several captains is passed back and forth between forces every 31 s, and the captain of a wiped-out force stands idle for the rest of the battle. The rest is smaller: a plan slip with a ram, two HUD and alert slips, leftovers of the old per-formation step-off timing, and a few fields written and never read. The repro scripts are outside the repo in /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/wl/ (t1 to t9 .mjs); nothing in the repository was changed, and no memory notes were used.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| wl-plan-stale-after-wall-retaken | `src/sim/warlord.js:91` | bug | medium | not yet checked | A wave planned while the wall was given up still goes for the Hornburg after the wall is manned again |
| wl-no-line-troops-never-attacks | `src/sim/warlord.js:286` | bug | medium | not yet checked | A horde with only warg riders never attacks, and wargs loosed to hunt halt at the forming-up line for good |
| wl-captain-group-ping-pong | `src/sim/warlord.js:375` | bug | medium | not yet checked | A formation of two or more captains is handed back and forth between forces every 31 s |
| wl-captain-of-dead-force-idle | `src/sim/warlord.js:375` | bug | medium | not yet checked | The captain of a wiped-out force stands idle for the rest of the battle while the force beside him has none |
| wl-plan-ram-center-one-force | `src/sim/warlord.js:128` | bug | low | not yet checked | With a ram and the center as main effort, half the plans put one force on the main sector, not two |
| wl-waiting-note-while-hunting | `src/sim/warlord.js:317` | bug | low | not yet checked | 'Warg riders waiting for a breach' is announced while they are out hunting |
| dir-next-wave-after-rout | `src/sim/director.js:176` | bug | low | not yet checked | During a rout the HUD still counts down to a wave that has melted away |
| wl-late-wheel-marked-before-check | `src/sim/warlord.js:525` | debt | low | not yet checked | The late wheel marks the whole wave as done before checking that the force looking is on the main effort |
| wl-stepoff-leftovers | `src/sim/warlord.js:34` | dead | low | not yet checked | Leftovers of per-formation step-off timing: travel(), wl.gdef and the wait loop in _wlStart |
| dir-dead-fields-and-import | `src/sim/director.js:42` | dead | low | not yet checked | Director state written and never read: wave.left, wave.depth, dir.aimY in practice, the import of C |
| wl-captain-tot-plan-kind | `src/sim/warlord.js:657` | dead | low | not yet checked | `tot` in _captain and `kind` in a wave's plan are written and never read |
| dir-weaksector-magic-16 | `src/sim/director.js:151` | debt | low | not yet checked | _weakSector hard-codes the loss grid's cell size, and the plan's sector codes are bare numbers in four files |
| wl-comments-out-of-step | `src/sim/warlord.js:538` | doc | low | not yet checked | Comments that disagree with the code: the surge's 'two looks running', and waveInfo's result shape |

## company-flow-lashed

Review: done (reported in prose; see notes). Check: done.



| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| cfl-f16 | `src/sim/company.js:491` | bug | medium | confirmed | One or two stragglers halt a whole company: the roll-call is a plain mean with no limit on one man's share |
| cfl-f14 | `src/sim/sim.js:500` | bug | medium | confirmed | A man in a rock cell may step off it onto ground of any height: Uruks climb the Hornburg's rock to the shelf under the ring wall |
| cfl-f15 | `src/sim/company.js:84` | bug | medium | confirmed | Trail points lie up to a step further apart than the 1.5 m _trailAt assumes: a marching company is 11 to 28% deeper than gDepth |
| cfl-f9 | `src/sim/company.js:291` | bug | low | confirmed | A company that re-forms keeps an aim slot from a share-out it took no part in |
| cfl-g1 | `src/sim/company.js:461` | bug | low | confirmed | The stall clock gStallT survives a halt and dissolves the company the tick it steps off |
| cfl-f13 | `src/sim/flow.js:56` | debt | low | confirmed | FlowSolver seeds a source on a cost-0 (impassable) cell; its neighbors get distance 0 and everything beyond is 8192 too far |
| cfl-f8 | `src/sim/lashed.js:275` | bug | low | confirmed | _headTarget prefilter adds 400 to a squared distance: a margin of about 2 m, not the 10 m the head test allows |
| cfl-f1 | `src/sim/lashed.js:304` | debt | low | confirmed | Path-cost numbers repeated as literals (wire 70, door 310) beside the named constants |
| cfl-f2 | `src/sim/lashed.js:364` | debt | low | confirmed | Field-slot constants F_RING and F_POSTG defined in both lashed.js and warlord.js |
| cfl-f3 | `src/sim/company.js:345` | dead | low | confirmed | Unused local tg in _companyThink, kept quiet with `void tg;` |
| cfl-f4 | `src/sim/sim.js:1095` | dead | low | confirmed | _ringLadder is called with a sixth argument it does not take |
| cfl-f5 | `src/sim/lashed.js:73` | dead | low | confirmed | _ringHeadAt tests the same array twice (this.mseg is map.seg) |
| cfl-f6 | `src/sim/sim.js:923` | debt | low | confirmed | Company modes and unit states compared as raw numbers where named constants exist |
| cfl-f7 | `src/sim/company.js:32` | debt | low | confirmed | Defender-grid size and MAXG redefined per file; lashed.js writes the 8 m cell as a literal and omits the lower bound test |
| cfl-f10 | `src/sim/company.js:109` | dead | low | confirmed | Small dead code in company.js: no-op min, always-true test, no-op branch, unread results |
| cfl-f11 | `src/sim/lashed.js:308` | debt | low | confirmed | navGround is built lazily by the same expression in two files |
| cfl-f12 | `src/sim/lashed.js:119` | debt | low | confirmed | A ladder crew's least (2) written as a literal twice in lashed.js |
| cfl-s1 | `src/sim/sim.js:948` | dead | low | confirmed | `this.target[i] = t = -1`: the value put in t is never read |
| cfl-x1 | `src/sim/flow.js:17` | dead | low | confirmed | Exports used only inside their own file: F_MARCH, F_LOOSE, F_STAND, F_NONE, DX, DY, LASHED_COST |
| cfl-f17 | `src/sim/lashed.js:25` | doc | low | confirmed | MATE_WAIT comment and the design doc say a ladder waits 45 s at its foot for a mate that is not closing; the code counts from when the pair was made |
| cfl-d1 | `src/sim/company.js:17` | doc | low | confirmed | Mode 3 (standing) is described as crossbows at volley range only; it is also the halt at the forming-up line |
| cfl-d2 | `src/sim/company.js:533` | doc | low | confirmed | _gapSeek comment says a gap has wire on both sides along the belt; the code takes any open cell with one wire neighbor |

## main-2

Review: done. Check: done.

I read all of src/main.js, because the orders, hotkeys and control groups named in the brief sit at lines 264-687, not inside 750-1506. The frame loop's time stepping is sound; the defects are in the state around it: Auto quality reads a stale sim cost and has a dead gap guard, a pending setup rebuild can replace a running battle, and the artillery figures are only refreshed as a side effect of drawing overlays. Three findings were confirmed in headless Chromium and two with a replica of the Auto state machine (scratch scripts outside the repo, nothing in the checkout touched); none of the fixes changes battle outcomes.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| main-auto-stale-simms | `/home/user/helms-deep-sim/src/main.js:1366` | bug | medium | confirmed | Auto quality reads a stale app.simMs whenever the battle is not stepping, so it goes blind to slow frames and steps up |
| main-preview-rebuild-in-battle | `/home/user/helms-deep-sim/src/main.js:1342` | bug | medium | confirmed | A pending preview rebuild replaces the running battle's sim (startBattle does not clear previewDirty, and frame() rebuilds in any mode) |
| main-arty-cache-stale | `/home/user/helms-deep-sim/src/main.js:770` | bug | medium | confirmed | Artillery panel, the T button's state and "No artillery left" read a cache that is only refreshed while an overlay happens to be drawn |
| main-auto-gap-guard-dead | `/home/user/helms-deep-sim/src/main.js:1301` | bug | low | confirmed | The Auto switcher's long-gap guard can never be false, and time spent hidden is credited as clean running |
| main-losses-legend-zero | `/home/user/helms-deep-sim/src/main.js:1032` | bug | low | confirmed | Losses overlay shows "Defenders lost 0" once reinforcements outnumber the dead |
| main-tool-drag-null | `/home/user/helms-deep-sim/src/main.js:600` | bug | low | confirmed | pointerup throws when the tool was cleared during the drag (Esc, the tool's own hotkey, or the battle ending) |
| main-selection-slot-reuse | `/home/user/helms-deep-sim/src/main.js:1422` | bug | low | confirmed | The selection keeps a unit id whose slot was refilled by another defender in the same frame's ticks |
| ui-fallback-button-everyone | `/home/user/helms-deep-sim/src/ui/ui.js:325` | bug | low | confirmed | The Fall Back button sends the whole garrison back even with troops selected, against its own tooltip |
| main-end-report-reopens | `/home/user/helms-deep-sim/src/main.js:1390` | bug | low | confirmed | The delayed battle report reopens after the player has already seen and closed it |
| main-rain-reads-flash | `/home/user/helms-deep-sim/src/main.js:1214` | bug | low | confirmed | Rain is computed from the lit ambient including the lightning flash, so it blinks out during every bolt; the same formula is written three times |
| main-focus-ring-nan | `/home/user/helms-deep-sim/src/main.js:1194` | bug | low | confirmed | Focus Fire cursor ring gets a NaN radius while panning or rotating with the tool armed |
| main-alert-hint-stuck | `/home/user/helms-deep-sim/src/main.js:419` | bug | low | confirmed | G with a tool armed overwrites the tool's hint with the alert text and never restores it |
| main-auto-30hz-start | `/home/user/helms-deep-sim/src/main.js:1451` | doc | low | confirmed | On a display or power mode capped at 30 fps, Auto steps down once at every start, against README's "a 30 Hz screen is not taken for a slow machine" |
| main-dialog-clocks | `/home/user/helms-deep-sim/src/main.js:1042` | debt | low | confirmed | Map markers, slow motion and rain keep their own clocks and run on while a dialog holds the battle |
| main-dead-leftovers | `/home/user/helms-deep-sim/src/main.js:813` | dead | low | confirmed | Unused locals and fields in the overlay and loop (static-analysis leads confirmed, plus a few more) |
| main-wall-reach-duplicated | `/home/user/helms-deep-sim/src/main.js:779` | debt | low | confirmed | The wall's range bonus (x1.12, x1.2 above 15 m) is hard-coded in three places that must agree |
| main-toast-separators | `/home/user/helms-deep-sim/src/main.js:369` | doc | low | confirmed | A few toasts and map labels do not use the " · " separator CLAUDE.md prescribes |

## models

Review: done. Check: done.

The registry is sound: every name the renderer looks up exists, every model has a stand-in, the shader handles every part id the models use, and no model has NaN vertices. The built-in unit and aircraft models are now only the fallback (assets/game/manifest.json has packs for all 25), so the five visual bugs found are low severity; only the crate's far-view box and the always-built-in props are live in normal play. The main cleanup is dead code: the crewed ladder and ram models, the bolt model, eleven legacy builders with their two helpers, and 14 of 18 rows of the index.js ANIM table can never be used. Not repeated here: README.md:280 on file models is stale but already recorded; outside my area, shaders.js:359 flattens aircraft shadows onto the aircraft's own altitude. Notes: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/notes/find-models.md; scratch scripts in /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/models/. Nothing from memory was used.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| models-legacy-cargo-props-orbit | `src/render/models/legacy.js:167` | bug | low | confirmed | Legacy cargo stand-in tags its propellers as main rotor, so they orbit the aircraft |
| models-boxlod-tall-misfires | `src/render/models/index.js:37` | bug | low | confirmed | boxLod's standing-figure test misclassifies urukB, crate, warg and mortar |
| models-warg-rider-human-skin | `src/render/models/horde.js:222` | bug | low | confirmed | Warg rider's bare arms are drawn in human flesh color: figure() ignores col.arms when bareArms is set |
| models-troll-warg-standin-mirrored | `src/render/models/legacy.js:88` | bug | low | confirmed | Troll and warg stand-ins hold the weapon in the opposite hand from the full model |
| models-berserker-elbow-pivot | `src/render/models/horde.js:22` | bug | low | confirmed | Berserker forearms pivot 0.32 m below their elbows, so they slide off the upper arms on each strike |
| models-crewed-ladder-ram-dead | `src/render/models/siege.js:78` | dead | medium | confirmed | Crewed `ladder` and `ram` models (and crewman) are built at start-up but can never be drawn |
| models-legacy-figure-builders-dead | `src/render/models/legacy.js:12` | dead | medium | confirmed | Eleven legacy figure builders and their helpers soldier() and orcBody() are never called |
| models-anim-table-shadowed | `src/render/models/index.js:24` | dead | medium | confirmed | 14 of the 18 named rows in index.js ANIM are shadowed by the modules' own anim, and hold different values |
| models-bolt-never-drawn | `src/render/models/props.js:29` | dead | low | confirmed | `bolt` model is built but nothing draws it |
| models-minor-dead-params-fields | `src/render/models/index.js:55` | dead | low | confirmed | Unused record fields, builder options and unreachable loop iterations across the model files |
| models-british-identifiers | `src/render/models/horde.js:52` | debt | low | confirmed | British spellings in identifiers against the house rule: `armour`, `tyre` |
| models-index-header-doc | `src/render/models/index.js:5` | doc | low | confirmed | index.js header omits the `big` field and describes a fallback that no model uses |

## ui

Review: done. Check: done.

Area: /home/user/helms-deep-sim/src/ui/ui.js, src/ui/portraits.js, src/loading.js, src/audio.js (read in full, plus src/score.js and the callers in src/main.js). No HTML is built from user input or unvalidated storage, no listeners or timers pile up, and portraits.js and loading.js are clean (atlas is 768x640 = 6x5 tiles of 128, matching the 26 keys; tools/portraits.py reads PORTRAIT_KEYS by regex, so its `export` and the one on `reachOf` are unneeded but harmless). The real defects are in the artillery panel (rows bound to the previous battle's objects, and a summary nothing refreshes; both confirmed with a headless run), the Fall Back button contradicting its own tooltip, and several counts/labels that disagree between two places (report "Wall breaches", roster total vs top bar); the rest is small text-convention and dead-code cleanup. None of the fixes touches simulation outcomes. Text findings rest on the conventions in CLAUDE.md (the stored memory note on UI text says the same; nothing in memory asked for any action).

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| ui-arty-rows-stale-across-battles | `src/ui/ui.js:363` | bug | medium | confirmed | Artillery panel rows stay bound to the previous battle's battery objects |
| ui-fallback-button-ignores-selection | `src/ui/ui.js:325` | bug | medium | confirmed | Fall Back button always sends the whole garrison, against its own tooltip |
| ui-arty-panel-summary-not-refreshed | `src/ui/ui.js:361` | bug | medium | confirmed | Artillery panel and the Target Artillery button read a summary nothing refreshes |
| report-wall-breaches-counts-gate | `src/ui/ui.js:710` | bug | low | confirmed | "Wall breaches" and "N sections breached" count the gate, postern and wall door too |
| ui-roster-total-counts-caches | `src/ui/ui.js:203` | bug | low | confirmed | Roster's Defenders total includes ammo caches; the top bar's does not |
| ui-raise-box-stale | `src/ui/ui.js:157` | bug | low | confirmed | "Raise a horde" box keeps the old horde size after the roster changes it |
| ui-roster-count-unclamped | `src/ui/ui.js:228` | bug | low | confirmed | Roster count input is not clamped to its own max and wraps at 2^31 |
| audio-horn-no-running-check | `src/audio.js:105` | bug | low | refuted | horn() schedules onto a suspended context; play() guards against it |
| ui-orcforce-title-stale-in-setup | `src/ui/ui.js:419` | bug | low | confirmed | Attackers bar keeps its battle tooltip after returning to setup |
| ui-best-score-not-fmt | `src/ui/ui.js:97` | debt | low | confirmed | Best score in the top bar is not formatted with fmt(); the report's is |
| score-mmss-unpadded | `src/score.js:31` | debt | low | confirmed | Score detail formats the clock as m:ss; the report beside it uses mm:ss |
| ui-text-vocabulary | `src/ui/ui.js:522` | debt | low | confirmed | Help and report strings that break the CLAUDE.md vocabulary |
| ui-help-hardcoded-supply-radius | `src/ui/ui.js:561` | debt | low | confirmed | Help hard-codes "60 m" although SUPPLY_R is imported in the same file |
| ui-arty-range-rule-duplicated | `src/ui/ui.js:371` | debt | low | confirmed | Artillery row decides "map-wide" by unit key; reachOf decides it by range |
| ui-strength-duplicate-and-stale-comment | `src/ui/ui.js:39` | debt | low | confirmed | `strength` is a third copy of the sim's strength rule, under a comment naming a switch that no longer exists |
| ui-addcmd-title-param-redundant | `src/ui/ui.js:306` | dead | low | confirmed | addCmd's `title` parameter always equals `name` |
| audio-incoming-def-unused | `src/audio.js:27` | dead | low | confirmed | Sound definition `incoming` is never played |

## html-css

Review: done. Check: done.

index.html and css/style.css are structurally sound: no duplicate ids, every id the JS looks up exists (in the HTML or created by ui.js/perf.js), every class used in HTML or JS has a rule, no later rule cancels an earlier identical selector, and nothing in the page would be blocked by the CSP in vercel.json (no inline script, same-origin assets, the data: favicon is covered by img-src). The real defects are in behavior around the static markup, and I confirmed them in headless Chrome against the running game (/usr/bin/google-chrome with swiftshader, driven over CDP from the scratchpad, no Playwright needed): top-bar buttons that keep focus so Enter fires twice, a stale tooltip, a header total that disagrees with the top bar, and a cascade collision that dims the unit names on the palette cards. The rest is a small amount of dead CSS and ids, unlabeled form controls, and a few strings that break the CLAUDE.md text conventions (the stored memory note on UI text principles agrees with CLAUDE.md and added nothing beyond it).

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| ui-topbar-button-keeps-focus-enter-fires-twice | `src/ui/ui.js:123` | bug | medium | confirmed | Sound and Help buttons keep focus, so Enter begins the battle and also re-clicks them |
| ui-rout-tooltip-stale-in-setup | `src/ui/ui.js:419` | bug | low | confirmed | Attackers tooltip about the white rout mark survives into setup, where the mark is hidden |
| ui-roster-total-counts-ammo-caches | `src/ui/ui.js:203` | bug | low | confirmed | Forces panel counts Ammo Caches as defenders; the top bar beside it does not |
| css-card-span-dims-unit-name | `css/style.css:155` | bug | low | confirmed | .card span (meant for the description) also restyles the unit name, making .card b's 13px dead |
| ui-info-tip-mouse-only | `src/ui/ui.js:60` | bug | low | confirmed | The inspector's focusable '?' shows its tooltip on hover only |
| css-html-dead-rules-and-ids | `css/style.css:92` | dead | low | confirmed | Dead CSS rules and unused ids left from removed features |
| main-unused-locals-and-export | `src/main.js:907` | dead | low | confirmed | Static-analysis leads confirmed: unused locals in main.js, needless export in ui.js |
| a11y-unlabeled-controls | `index.html:30` | debt | low | confirmed | No input or select has an accessible name; alerts are not announced |
| css-loading-screen-never-leaves | `css/style.css:342` | debt | low | confirmed | The dismissed loading screen stays in the page as an invisible full-screen layer |
| layout-magic-numbers-js-css | `src/main.js:87` | debt | low | confirmed | Panel sizes are repeated as bare numbers in main.js and several CSS rules |
| css-stale-comments | `css/style.css:403` | doc | low | confirmed | CSS comments describe a developer menu and an 'Advanced' button that no longer exist |
| text-conventions-breaks | `src/ui/ui.js:522` | doc | low | confirmed | Player-facing strings that break the CLAUDE.md vocabulary and format rules |

## renderer

Review: done. Check: done.

The four files are in good shape overall: the level-of-detail ladder matches README's table to the decimal, instance, particle and decal buffers are all bounded, asset-pack failures (404, corrupt pack, ?assets=0) fall back cleanly, and the timer-query bookkeeping is sound. The one serious defect is the HDR fallback in _ensurePost, which throws on every frame on exactly the hardware it was written for (reproduced against a stand-in GL context). The rest is missing context-loss handling, a few small rendering and measurement slips, some dead fields and stale README text. No finding touches the simulation, so no golden hash would move. Nothing here came from memory.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| render-hdr-fallback-throws | `src/render/renderer.js:664` | bug | high | confirmed | HDR fallback in _ensurePost throws on every frame instead of falling back to 8-bit |
| render-no-context-loss-handling | `src/render/renderer.js:73` | debt | medium | confirmed | No webglcontextlost / webglcontextrestored handling anywhere |
| render-thumb-horde-torchlight | `src/render/renderer.js:1223` | bug | low | confirmed | Minimap terrain snapshot is lit by the horde's torch map of the moment |
| render-torch-cap-shares-dot-counter | `src/render/renderer.js:1018` | bug | low | confirmed | Torch cap counts unit dots, so in the far view most of a large horde loses its torches |
| render-low-quality-keeps-post-targets | `src/render/renderer.js:878` | debt | low | confirmed | Dropping to Low quality keeps the previous level's MSAA/HDR render targets allocated |
| perf-frame-time-clamped | `src/render/perf.js:35` | bug | low | confirmed | Perf overlay and benchmark never see a frame longer than 100 ms |
| render-lights-newest-not-brightest | `src/render/renderer.js:866` | debt | low | confirmed | Comment says the brightest flashes become lights; the code takes the six newest |
| assets-props-textures-not-awaited | `src/render/assets.js:45` | debt | low | confirmed | loadUnitPacks resolves before fortress props and the patina texture have loaded |
| assets-orphan-jsdoc | `src/render/assets.js:23` | doc | low | confirmed | loadUnitPacks' JSDoc sits above parseProp and omits two parameters |
| render-dead-fields | `src/render/renderer.js:627` | dead | low | confirmed | Unused method and write-only fields in the renderer |
| readme-file-models-and-dots-stale | `README.md:280` | doc | low | confirmed | README is out of date on file models and on when units become dots |
| camera-zoom-anchor-near-horizon | `src/main.js:118` | bug | low | confirmed | Wheel zoom with the cursor just below the horizon throws the camera across the map |
| camera-cache-key-incomplete | `src/render/camera.js:40` | debt | low | confirmed | camState's cache key leaves out cam.dpr and cam.ground, which change its result |
| render-fx-shared-magic-numbers | `src/render/renderer.js:124` | debt | low | confirmed | Decal and particle layouts are repeated as bare numbers in renderer.js and fx.js |

## tools-sim

Review: done. Check: done.

The tools are mostly sound: every wrapper in checks.js and headless.js now passes its arguments and return values through, the stand-in commander calls the sim's API correctly (stale hvt slots are filtered by type, the danger map is read as built), and an instrumented checks battle reproduces the golden hashes (a2c92072, 22e10e92), so the instruments do not disturb play. The real defects are in measurement and plumbing: the stuck check samples only 96 of 240 ten-second marks because it tests accumulated float time, golden --update will record a crashed battle as the reference, headless and matrix argument parsing turn typos into silently different runs, and two hand-built check scenarios play differently depending on which checks ran before them. No fix proposed here touches src/ or changes what the autopilot does, so no golden hash should move. Leads dismissed: headless.js:139 'stats' is a deliberate rest-omit, and the runBattle export is harmless (the file has a main guard so it can be imported).

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| checks-stuck-sample-float-time | `tools/checks.js:125` | bug | medium | confirmed | Stuck check samples on accumulated float time and skips 60% of its ten-second marks |
| golden-update-records-errors | `tools/golden.js:63` | bug | medium | confirmed | golden --update records a crashed battle as the reference and exits 0 |
| headless-args-nan-and-missing | `tools/headless.js:108` | bug | medium | confirmed | headless turns bad or missing numeric arguments into a silently different run |
| headless-garrison-opt-unvalidated | `tools/headless.js:119` | bug | medium | confirmed | --garrison and --opt accept any spelling, so a typo plays a different battle without a word |
| matrix-args-silently-ignored | `tools/matrix.js:10` | bug | medium | confirmed | matrix ignores unknown flags, runs zero jobs on a bad --seeds, drops --horde, and always exits 0 |
| checks-tanks-layout-depend-on-order | `tools/checks.js:325` | bug | medium | confirmed | The tanks and layout checks play a different battle depending on which checks ran before them |
| checks-silence-index-past-log | `tools/checks.js:295` | bug | low | confirmed | Silence check throws when a surge is called in the last half-second of a battle |
| checks-hunter-air-count | `tools/checks.js:243` | bug | low | confirmed | The captains check reports the stand-in's air strikes, not the hunter's |
| checks-rifles-killed-target-counted-open | `tools/checks.js:75` | bug | low | confirmed | A rifle shot that kills a shielded target is filed as fired at an exposed one |
| headless-captains-in-reserve-not-counted | `tools/headless.js:81` | bug | low | confirmed | "captains alive n/m" counts captains still waiting in reserve as dead |
| checks-dead-bits | `tools/checks.js:103` | dead | low | confirmed | A field written and never read, a condition that is always true, an unused parameter |
| checks-keep-replays-shared-battles | `tools/checks.js:362` | debt | low | confirmed | The keep check replays seven battles the shared set already holds, and is replayed whole by `deep keep` |
| checks-stated-limits-differ | `tools/checks.js:342` | debt | low | confirmed | Two verdicts print a limit stricter than the one tested |
| golden-stale-keys-never-reported | `tools/golden.js:80` | debt | low | confirmed | A battle removed or renamed in BATTLES stays in golden.json and is never compared or reported |
| headless-error-path-drops-stack | `tools/headless.js:133` | debt | low | confirmed | Any exception inside a battle is reduced to its message, so a sim crash under golden or matrix has no location |
| tools-magic-numbers-match-sim | `tools/checks.js:168` | debt | low | confirmed | Grid sizes and a state code written as literals where the sim's constants are exported |
| golden-header-each-challenge | `tools/golden.js:9` | doc | low | confirmed | Header says each challenge is hashed; only three of the six are |
| checks-comment-three-or-four-battles | `tools/checks.js:179` | doc | low | confirmed | Comment says three or four shared battles; there are seven, and the recorded baseline predates that |
| matrix-header-example-recon | `tools/matrix.js:4` | doc | low | confirmed | Usage example names a preset that does not exist, and the default list is a hand copy of PRESETS |
| headless-header-omits-garrison | `tools/headless.js:6` | doc | low | confirmed | Flag list in the header leaves out --garrison |

## xcut-sim-contract

Review: done. Check: done.

The names line up: every sim field, method, constant, event type, alert class, fx call and sound key a consumer uses exists with that meaning today, and every DOM id and HUD css class resolves. The defects are in when and how consumers read sim state: the artillery panel (two bugs), the losses overlay, the report's breach count, mine props, and the start-of-battle check, plus a float-time bug that blinds the "stuck" check for most of a battle. The first eight findings were reproduced by running the page in headless Chromium or small node battles from scratch scripts outside the repo; none of the fixes moves a golden hash. Running notes are in /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/notes/find-xcut-sim-contract.md; no memory notes were used.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| arty-panel-rows-bound-to-old-sim | `src/ui/ui.js:363` | bug | high | confirmed | Artillery panel rows stay bound to the previous battle's battery objects |
| arty-summary-never-refreshed | `src/ui/ui.js:361` | bug | medium | confirmed | Artillery panel, T button state and 'No artillery left' read a summary that is only refreshed while an overlay is drawn |
| losses-overlay-zero-after-reinforce | `src/main.js:1032` | bug | medium | confirmed | Losses overlay shows 'Defenders lost 0' once reinforcements outnumber the dead |
| mine-props-never-removed | `src/sim/sim.js:524` | bug | medium | confirmed | A mine that has gone off stays drawn for the rest of the battle |
| checks-stuck-float-modulo | `tools/checks.js:125` | bug | medium | confirmed | The 'stuck' check samples on accumulated float time and skips 60% of its ten-second marks |
| report-breaches-count-gates | `src/ui/ui.js:710` | bug | low | confirmed | 'Wall breaches' and 'N sections breached' count the gate, postern and wall door too |
| start-check-ignores-strength | `src/main.js:267` | bug | low | confirmed | A battle can start with nothing that counts as a defender or an attacker, and ends at 0.5 s |
| rout-hud-next-wave | `src/sim/director.js:195` | bug | low | refuted | During a rout the HUD still counts down to a wave that has melted away |
| selection-no-generation | `src/main.js:1422` | bug | low | confirmed | The selection is pruned by alive and team only; a reused slot keeps a stranger selected |
| fx-death-warg-branch-dead | `src/render/fx.js:310` | dead | low | confirmed | The warg half of the beast branch in Fx.death can never run |
| audio-incoming-unused | `src/audio.js:27` | dead | low | confirmed | Sound definition `incoming` is never played |
| waveinfo-unread-fields | `src/sim/director.js:193` | dead | low | confirmed | waveInfo() returns fields no consumer reads, and its doc comment lists a different shape |
| sim-fields-for-consumers-unread | `src/sim/sim.js:139` | dead | low | confirmed | Stats and support fields kept for consumers that nothing reads |
| main-unused-locals | `src/main.js:907` | dead | low | confirmed | Unused locals in main.js (lint leads confirmed), one a wasted call per formation per frame |
| tools-unused-imports | `tools/lab.js:22` | dead | low | confirmed | Unused imports and locals in the tools (lint leads confirmed; one dismissed) |
| tools-enum-literals | `tools/autopilot.js:62` | debt | low | confirmed | Tools test sim states and roles by bare number where the sim exports the name |
| wall-reach-factor-duplicated | `src/main.js:779` | debt | low | confirmed | The wall's range bonus (1.2 / 1.12) is written out in three places |
| fx-nan-test-and-extra-arg | `src/render/fx.js:289` | debt | low | confirmed | NaN is tested by self-comparison, and the renderer passes fx.fill an argument it does not take |
| report-rounds-fired-vocabulary | `src/ui/ui.js:710` | debt | low | confirmed | Battle report label 'Rounds fired' uses a word the UI vocabulary rules out |
| lab-base-garrison-cost-doc | `tools/lab.js:212` | doc | low | confirmed | The lab's base garrison is called 1,470 pts in a comment and 1,510 pt in the report; it costs 1,430 |
| matrix-usage-unknown-preset | `tools/matrix.js:4` | doc | low | confirmed | Usage example names a preset that does not exist |

## tools-lab-misc

Review: done. Check: done.

The five tools work on the happy path (maplint 8 of 8, a small lab run and plot runs completed), but their failure and edge paths are weak: shots.js --compare passes when nothing was compared, both browser tools leave server.js running if Chromium fails to launch (reproduced with a stub Playwright; the two leftover servers were stopped), and lab.js has one inexact statistic, a misleading filtered table, a stale cost label and several unguarded arguments. The rest is small: five unused names, a dead option, constants copied from the sim, and header comments that lag the code. Nothing here touches simulation outcomes; the checkout was left unmodified, and no stored memory notes were used.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| shots-compare-vacuous-pass | `tools/shots.js:175` | bug | medium | confirmed | --compare reports "identical" and exits 0 when the reference set is missing |
| shots-server-orphaned-on-launch-failure | `tools/shots.js:95` | bug | medium | confirmed | server.js is left running when Chromium fails to launch, and the next run then fails on the port |
| uicheck-server-orphan-and-unverified | `tools/uicheck.js:18` | bug | medium | confirmed | uicheck leaves its server running on launch failure and never checks that the server it talks to is its own |
| shots-compare-stale-files | `tools/shots.js:173` | bug | low | confirmed | --compare compares every image already in the output directory, not the views shot in this run |
| lab-worth-uses-nominal-points | `tools/lab.js:200` | bug | low | confirmed | "Threat points stopped per requisition point" is computed from nominal sizes, not from what was fielded |
| lab-marginal-change-without-base | `tools/lab.js:214` | bug | low | confirmed | Marginal table shows a change against zero when the base rows were filtered out |
| lab-unguarded-arguments | `tools/lab.js:362` | bug | low | confirmed | A filter or set that matches nothing overwrites lab-out/<tag>.json with []; --jobs with a non-number hangs; --list with --search prints { undefined: n } |
| lab-worker-failures | `tools/lab.js:368` | debt | low | confirmed | Workers have no 'error' or 'exit' handler, and a run with failed experiments still exits 0 |
| tools-preset-not-validated | `tools/plot.js:83` | debt | low | confirmed | An unknown --preset silently plots First Night under the mistyped name; lab --search accepts non-Build presets |
| lab-plot-unused-names | `tools/lab.js:22` | dead | low | confirmed | Unused imports, helper and parameter in lab.js and plot.js (lint leads confirmed) |
| maplint-dead-layout-option | `tools/maplint.js:48` | dead | low | confirmed | `layout: true` passed to horde() is read by nothing |
| maplint-build-garrisons-unchecked | `tools/maplint.js:31` | debt | low | confirmed | "Every preset stands all its groups" never stands the Build challenges' suggested garrisons |
| tools-copied-constants | `tools/lab.js:292` | debt | low | confirmed | Numbers copied from the sim, the config and the layout that must stay in step with them |
| plot-node-version | `tools/plot.js:26` | debt | low | confirmed | png() needs zlib.crc32, which older Node 20 and 22 releases lack, and the repository states no minimum |
| lab-base-garrison-cost-label | `tools/lab.js:212` | doc | low | confirmed | The balanced garrison is labeled 1,470 pts in a comment and 1,510 pts in the report; it costs 1,430 |
| lab-header-stale | `tools/lab.js:18` | doc | low | confirmed | Header says scale runs against "six times their number" and omits --search, --n, --jobs, --every, --box and --by |
| shots-baseline-dir-missing | `tools/shots.js:4` | doc | low | confirmed | docs/baseline/shots is cited as the reference set but has never been in the repository, and .gitignore's `shots/` would ignore it |
| plot-shots-maplint-headers | `tools/plot.js:8` | doc | low | confirmed | Header comments of plot.js, shots.js and maplint.js lag the code |

## tools-assets

Review: done. Check: done.

The pack and prop formats agree end to end: I parsed all 25 unit packs and 3 props with the game's own parsePack/parseProp (offsets, alignment, index ranges, bone indices, weight sums, clip ranges, byte counts) and found no mismatch. The manifest matches assets/game exactly, with no orphaned files and no missing entries. No secret is committed: tools/assets/generate.js reads MESHY_API_KEY and OPENAI_API_KEY from the environment with dummy placeholders, calls api.openai.com directly and Meshy through `npm exec meshy-cli@0.4.0`; no external API was called in this review. The defects are at the edges: the overloaded `prop` recipe flag makes a full build skip three aircraft, the service worker (sw.js, outside the listed area but the manifest's other reader) prunes props and the patina, build.js can leave the manifest pointing at deleted files, and a pre-rebake texture path survives as dead code. Leads: build.js:220 and quadruped.js:58 are confirmed as trivial; the unused exports in this area (parsePack, parseProp, trs, glbInfo, BONES, staticMesh) are used inside their own files and are harmless, and PORTRAIT_KEYS must keep its shape because tools/portraits.py reads it by regex. Nothing here came from memory, and no finding moves the golden hashes.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| build-all-skips-aircraft-prop-flag | `tools/assets/build.js:437` | bug | medium | confirmed | A full build skips helo, jet and cargo: their recipes carry the `prop` flag that build.js uses to exclude non-units |
| sw-prune-drops-props-textures | `sw.js:16` | bug | medium | confirmed | The service worker's prune keeps only manifest.units, so cached props and the patina texture are deleted on every fresh manifest |
| build-manifest-stale-on-failure | `tools/assets/build.js:408` | bug | medium | confirmed | build.js deletes a unit's old files before the new ones exist and writes the manifest only after every unit, so a failure leaves the manifest naming deleted files |
| build-wrap-uv-one | `tools/assets/build.js:318` | bug | low | confirmed | wrap() turns a texture coordinate of exactly 1 into 0, so a triangle on a figure with fitted gear reads across the whole body picture |
| assets-ready-excludes-props | `src/render/assets.js:45` | bug | low | confirmed | loadUnitPacks' promise does not cover props or textures, though tools/shots.js waits on it before the first picture; its `done` count only advances when a progress callback is passed, and none ever is |
| legacy-unpainted-texture-path | `tools/assets/build.js:419` | dead | medium | confirmed | The pre-rebake texture path is unreachable: build.js's else branch, texture.py's default mode and the swatch-strip constants |
| asset-tools-unread-values | `tools/assets/build.js:220` | dead | low | confirmed | Values written and never read in the asset tools (the two lint leads confirmed, plus two more) |
| rigid-duplicated-skirt-block | `tools/assets/rigid.js:131` | debt | low | confirmed | The block that hands straddling triangles to the moving part is duplicated verbatim for parts and turrets |
| generate-key-on-command-line | `tools/assets/generate.js:72` | debt | low | confirmed | The image-service key is passed to curl as a command-line argument |
| prop-comment-names-wrong-key | `tools/assets/prop.js:42` | doc | low | confirmed | prop.js's comment names the recipe key `center`, the code reads `centre`; the same comment says 'top fifth' for a 40% band |
| readme-unit-models-stale | `README.md:280` | doc | medium | confirmed | README's 'Unit models from files' still says only the Uruk-hai come from files |
| assets-orphaned-jsdoc | `src/render/assets.js:23` | doc | low | confirmed | loadUnitPacks' doc comment is stranded above parseProp and omits two of its four parameters |

## docs

Review: done. Check: done (carried on with Opus 5.5).

README.md is accurate on almost everything checkable: every hotkey, support cost and duration, the scenario table, the URL parameters, the npm scripts and tool flags, the level-of-detail table (recomputed from renderer.js) and the numbers in "Rules worth knowing" all match the code. It is behind in two passages ("Falling back at once" and "Unit models from files") and names a screenshot baseline, docs/baseline/shots, that has never been in the repository. Checking the docs against the code also turned up three real defects outside the docs: the Fall Back button ignores the selection its tooltip promises to respect, sw.js prunes the fortress props and patina texture on every visit, and tools/shots.js reports "identical" when the reference folder is missing. CLAUDE.md's two session-continuity sections conflict on where the log lives and what a new session reads first. Nothing came from memory, no fix here would move the golden hashes, and the shots.js finding is from reading the code only (Playwright was not run).

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| ui-fallback-button-ignores-selection | `src/ui/ui.js:325` | bug | medium | confirmed | Fall Back button always sends the whole garrison, though its tooltip says a selection limits it |
| sw-prune-drops-props-and-textures | `sw.js:16` | bug | medium | confirmed | Service worker deletes cached fortress props and the patina texture every time a fresh manifest arrives |
| shots-compare-vacuous-pass | `tools/shots.js:175` | bug | medium | confirmed | shots --compare reports 'identical' and exits 0 when the reference folder is missing, and the README's example folder does not exist |
| readme-fallback-paragraph-stale | `README.md:363` | doc | medium | confirmed | 'Falling back at once' describes the keep check and its results as they were before lashed ladders and the reworked check |
| readme-unit-models-stale | `README.md:280` | doc | medium | confirmed | 'Unit models from files' says only the Uruk-hai come from files; the manifest ships 25 units, 3 props and a texture |
| claude-md-duplicate-session-sections | `CLAUDE.md:3` | debt | medium | confirmed | Two session-continuity sections give conflicting instructions on where the log lives and what a new session reads first |
| golden-skips-build-challenges | `tools/golden.js:23` | debt | medium | confirmed | Golden hashes cover none of the three Build challenges, though the header says 'each challenge' |
| ui-strings-against-vocabulary | `src/ui/ui.js:573` | doc | low | confirmed | A few player-facing strings break CLAUDE.md's vocabulary, separator and clock rules |
| claude-md-where-text-lives-gaps | `CLAUDE.md:88` | doc | low | confirmed | 'Where the text lives' omits player text that lives in sim.js, main.js and perf.js |
| tool-headers-stale | `tools/matrix.js:4` | doc | low | confirmed | Tool header comments name a preset and an option that do not exist, and omit --garrison |
| lab-stale-numbers | `tools/lab.js:58` | debt | low | confirmed | The lab's base garrison is labeled 1,470 pts in a comment and 1,510 pt in the generated report; it costs 1,430 |
| tools-unused-imports | `tools/lab.js:22` | dead | low | confirmed | Static-analysis leads confirmed: unused imports and helpers in lab.js and plot.js, and a leftover in warlord.js |
| sim-sector-name-unused | `src/sim/sim.js:157` | dead | low | confirmed | The sectors' long names are built and never read |
| assets-unreferenced-images | `.vercelignore:1` | dead | low | confirmed | About 1.5 MB of images in the served tree are referenced by nothing |
| british-spellings-prose | `tools/assets/texture.py:2` | doc | low | confirmed | British spellings in prose: two Python tool docstrings and the concept prompt files |
| roadmap-stale-references | `docs/roadmap.md:5` | doc | low | confirmed | The roadmap names a branch, a folder and a file that do not exist, and its status table lags its own text |
| orphaned-jsdoc-blocks | `src/scenarios.js:106` | debt | low | confirmed | Two doc comments are stranded above the wrong function |
| readme-how-it-works-gaps | `README.md:289` | doc | low | confirmed | 'How it works' omits current modules and one guard-rail script, and two passages are garbled |

## xcut-uitext

Review: done (reported in prose; see notes). Check: done.



| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| UT-01 | `index.html:5` | doc | low | confirmed | Page title uses an em dash as a separator |
| UT-02 | `src/scenarios.js:481` | doc | low | refuted | Hidden benchmark preset is named 'vs. the Host' |
| UT-03 | `src/config.js:173` | doc | low | refuted | Small counts spelled out in unit and support descriptions (Two jets, Three attack helicopters, two ammo crates, Six/Eight Uruk-hai, Two lashed together) |
| UT-06 | `index.html:63` | doc | low | confirmed | Top-bar button 'Report' does not start with a verb |
| UT-07 | `src/sim/sim.js:2089` | doc | low | confirmed | Banner 'The horde is routing' is a full sentence |
| UT-08 | `src/sim/warlord.js:292` | doc | low | confirmed | Banner 'The whole horde is attacking' is a full sentence |
| UT-09 | `src/sim/sim.js:1127` | doc | low | confirmed | Alert 'Siege tower stuck · its troops are dismounting' has a clause as its second part |
| UT-10 | `src/sim/sim.js:157` | dead | low | confirmed | Sector long names ('the wall by the keep', ...) are never read |
| UT-11 | `src/ui/ui.js:522` | doc | low | confirmed | Help > Basics > Victory says the horde 'flees' |
| UT-12 | `src/ui/ui.js:564` | doc | low | confirmed | Help tip 'The postern' says 'If the Deeping Wall falls' |
| UT-13 | `src/ui/ui.js:565` | doc | low | confirmed | Help tip 'The wall door' says attackers 'can break it down' |
| UT-14 | `src/ui/ui.js:710` | doc | low | confirmed | Battle report row 'Rounds fired' |
| UT-15 | `src/ui/ui.js:573` | doc | low | uncertain | Help tab is labeled 'Enemy' where the side's label is 'Attackers' |
| UT-16 | `src/ui/ui.js:532` | doc | low | confirmed | Help > Controls rows made of sentences have no final period |
| UT-17 | `src/ui/ui.js:562` | doc | low | refuted | Small counts spelled out in help tips ('two ranks ... three', 'two ladders') |
| UT-18 | `src/config.js:173` | doc | low | confirmed | Air Strike tooltip is three sentences (and Target Artillery's is three) |
| UT-19 | `src/ui/ui.js:91` | doc | low | confirmed | Native tooltips that are sentences lack the final period |
| UT-20 | `src/ui/ui.js:285` | debt | low | confirmed | Command-points sentence written out three times; two wordings of the over-budget message |
| UT-21 | `src/config.js:175` | debt | low | confirmed | Numbers typed into text instead of read from the constants (60 m, 110 m, 40 s, 30 s, 150 m, 75 m) |
| UT-22 | `src/score.js:31` | doc | low | confirmed | Score line 'given up at 7:05' does not pad minutes like every other clock |
| UT-23 | `src/main.js:304` | doc | low | confirmed | Toasts use a colon between parts ('Air Strike: none left', 'Fire mode: hold fire') |
| UT-24 | `src/main.js:358` | doc | low | confirmed | Toast 'Everyone is already in the Hornburg' is a full sentence |
| UT-25 | `src/main.js:589` | doc | low | confirmed | Placement toast and map label word one message two ways |
| UT-26 | `src/main.js:191` | doc | low | refuted | Placing hint ends 'right-click to finish', not 'right-click to cancel' |
| UT-27 | `src/main.js:983` | doc | low | confirmed | Placement ghost label uses double-spaced separators |

## site

Review: done. Check: done.

The serving and deploy layer is in good shape: server.js withstood every traversal probe I ran against it on a spare port (raw and encoded ../, %2e%2e, %5c, double-encoding, NUL, malformed escapes, absolute-URI and "//" request lines, dotfiles all return 404; non-GET returns 405; the server stayed up). Its MIME table covers every file kind the site serves, and the CSP in vercel.json matches what the page does today (no inline handlers, blobs, data: fetches, wasm, or workers other than same-origin sw.js). The one real defect is in sw.js: its prune step predates the manifest's "props" and "textures" sections and deletes those four files from the cache on every online visit. The rest is low-severity debt: ?sw=0 does not switch off an installed worker, cache errors are not contained, the local server sends no CSP, unused art ships to Vercel, and package.json and .gitignore have small gaps. None of the fixes touch the simulation, and nothing from stored memory was used.

| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| sw-prune-drops-props-textures | `sw.js:16` | bug | medium | confirmed | Service worker prune deletes the fortress props and the patina texture on every online visit |
| sw-param-does-not-disable-installed-worker | `src/main.js:1482` | bug | low | confirmed | ?sw=0 (and ?assets=0) only skip registration; an already-installed worker keeps controlling the page |
| sw-cache-errors-not-contained | `sw.js:24` | debt | low | confirmed | A Cache Storage failure fails the model request instead of falling through to the network; cache.put rejections are unhandled |
| sw-old-caches-never-deleted | `sw.js:12` | debt | low | confirmed | The cache name carries a version that nothing bumps and nothing cleans up after |
| sw-absolute-dir-subpath | `sw.js:9` | debt | low | confirmed | The worker hard-codes the site at the origin root; under a sub-path it silently does nothing |
| server-no-csp-parity | `server.js:13` | debt | low | confirmed | The local server sends none of vercel.json's Content-Security-Policy, so a CSP break first shows in production |
| vercelignore-ships-unused-art | `.vercelignore:2` | debt | low | confirmed | .vercelignore lets about 9 MB of art the site never loads, and package.json, onto the deployment |
| assets-support-unreferenced | `assets/support/air.webp:1` | dead | low | confirmed | assets/support/ (four paintings, 1.1 MB) is referenced by no code, tool or doc |
| package-json-missing-basics | `package.json:7` | debt | low | confirmed | package.json has no test script and no engines field; two scripts need an undeclared Playwright |
| gitignore-readme-out-dir | `.gitignore:4` | debt | low | confirmed | .gitignore misses the output directory the README's own examples write to, and local env files |
| index-title-em-dash | `index.html:5` | debt | low | confirmed | The page title breaks the repo's own UI text rule on separators |
| manifest-bytes-never-read | `assets/game/manifest.json:6` | dead | low | confirmed | Every manifest entry carries a "bytes" field that nothing reads |
| server-comment-overstates-scope | `server.js:2` | doc | low | confirmed | Header comment says the server "serves only the site itself"; it serves the whole repository except dotfiles |

## shaders-materials-fx

Review: done (reported in prose; see notes). Check: done.



| id | where | kind | severity | check | finding |
| --- | --- | --- | --- | --- | --- |
| A | `src/render/fx.js:295` | bug | medium | confirmed | Defender bodies thrown by a blast bounce like rubble and vanish with no corpse (body flag is the team id, DEF = 0 is falsy) |
| B | `src/render/fx.js:302` | bug | medium | confirmed | Fallen models keep the height they died at and hang in the air after the wall section under them is breached |
| C | `src/render/fx.js:310` | dead | low | confirmed | death(): the warg test in the beast branch is unreachable; the troll path skips the fallen cap, and a troll trimmed by the infantry path is stamped as an oversized orc corpse |
| D1 | `src/render/fx.js:22` | dead | low | confirmed | Fx.live is counted every update and never read |
| D2 | `src/render/fx.js:110` | dead | low | confirmed | Chunk field `lift` is read but never set |
| D3 | `src/render/fx.js:148` | dead | low | confirmed | fill(): `if (ad !== 0 && ad !== 1) continue;` can never be true |
| D4 | `src/render/renderer.js:949` | dead | low | confirmed | Renderer passes a fourth argument to fx.fill, which takes three |
| D5 | `src/sim/fxqueue.js:15` | dead | low | confirmed | FxQueue.dropped is counted and reset but never read |
| D6 | `src/render/shaders.js:17` | dead | low | confirmed | GLSL function rockFace is defined and never called |
| D7 | `src/audio.js:27` | dead | low | confirmed | Sound definition 'incoming' is never played |
| D8 | `src/render/materials.js:140` | dead | low | confirmed | Material layer 6 (gravel) is generated at start-up and never sampled |
| D9 | `src/render/materials.js:305` | dead | low | confirmed | buildMaterials returns an unused `res`; LAYERS and TILE are exported but used only in materials.js |
| D10 | `src/render/fx.js:346` | debt | low | confirmed | breach(): the literal 12 is config's PLATEAU_Z |
| D11 | `src/render/renderer.js:865` | doc | low | confirmed | Comment says the brightest flashes become lights; the code takes the newest six |
| D12a | `src/render/shaders.js:71` | debt | low | uncertain | Flash-light loop divides by r*r with r = 0 for unused light slots |
| D12b | `src/render/shaders.js:69` | debt | low | confirmed | shade(): pow() of a base that float rounding can make slightly negative |
| D13 | `src/render/fx.js:289` | debt | low | confirmed | `bx === bx` is an intended NaN test (lint: self-compare); cleanup only |
| D14 | `tools/shots.js:150` | doc | low | confirmed | tools/shots.js comment says the ground keeps the dead, but fx.reset() then clears the fallen models and unstamped marks |
| D15 | `src/render/fx.js:23` | debt | low | confirmed | Sizes that must agree between fx.js, renderer.js, shaders.js and materials.js are repeated as literals |
