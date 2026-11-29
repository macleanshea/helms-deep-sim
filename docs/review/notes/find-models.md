# find-models notes (area: src/render/models/*.js)
Step 1: starting. Plan: read index.js, figure.js, infantry.js, horde.js, vehicles.js, siege.js, aircraft.js, props.js, legacy.js in full; then callers (renderer lookups, config unit keys, vertex shader part ids).

## Step 2: read all of src/render/models/*.js in full (index 1-62, figure 1-79, infantry 1-137, horde 1-260, vehicles 1-193, siege 1-205, aircraft 1-123, props 1-71, legacy 1-199) and src/render/mesh.js 1-364.
Facts gathered:
- PART ids (mesh.js:10): NONE 0, LEG_L 1, LEG_R 2, ARM 3, ARM_FREE 4, BANNER 5, ROTOR 6, SHIN_L 7, SHIN_R 8, TAIL_ROTOR 9, FOREARM 10.
- anim array (index.js:17-21, 56): 10 floats: [0 hip z, 1 shoulder x, 2 shoulder z, 3 swing, 4 recoil, 5 knee z, 6 main rotor x, 7 elbow/tail rotor x, 8 elbow/tail rotor z, 9 quadruped fore/aft].
- index.js: anim = h.anim || ANIM[name] || ANIM.default. Every hero model in horde/infantry/siege(ladder, ram, ramBare, catapult, tower)/aircraft(helo, transport) carries its own anim, so many ANIM table rows look dead. To verify by script.
- hero keys with no legacy pair: urukB, urukC, archerB, berserkerB (horde), ladderLashed (siege; has explicit mid). urukB/urukC/archerB/berserkerB have explicit mid. To verify every hero has mid or legacy.
Suspicions to settle:
 S1 index.js ANIM table rows dead (uruk, archer, berserker, chief, sapper, warg, troll, ladder, ram, ramBare, catapult, tower, helo, transport) since module anim wins.
 S2 siege.js:148 `MAT.ROCK || MAT.PLAIN` - MAT.ROCK exists? (props.js:28 uses MAT.ROCK bare).
 S3 legacy part ids are bare numbers (1,2,3,5,6) rather than PART.*.
 S4 legacy warg/ladder mids: leg parts with a model whose anim[9] != 0 (quadruped fore/aft) - check shader for how legs away from x=0 pivot.
 S5 legacy troll mid arm on +y (left) side with part 3 while the full model's club arm is on -y; legacy uruk sword on +y but hero sword on -y (cosmetic LOD pop).
 S6 legacy cargo propellers use part 6 (ROTOR: spins about a vertical mast at anim[6] x) - on a cargo plane propeller disc faces +x; would spin about z axis through x=anim[6]=0 -> props sweep around the plane center? cargo has a hero (no anim -> ANIM.cargo undefined -> default). legacy cargo is its mid. Check shader ROTOR handling.
 S7 renderer lookups by name vs registry keys; config unit keys.
Next: shaders.js (part animation), renderer.js (model lookups), config.js keys.

## Step 3: callers read. shaders.js 316-362 (VS_UNIT part animation), renderer.js 1-80, 150-340, 770-800, 880-1200 (MESH_OF, _geo, _drawMeshes, _fillUnits, _fillDynamic), assets.js 1-63, config.js 85-167, assets/game/manifest.json.
Context that sets severity: the built-in models are the FALLBACK. assets/game/manifest.json has packs for every unit and aircraft (uruk archer berserker chief sapper troll rifle mg marksman grenadier at cmd mortar warg tank ifv howitzer catapult ram tower jet cargo helo transport ladder); renderer.addUnitAsset replaces them once loaded (renderer.js:1075 unitAsset, :1162 assets[a.kind]). Built-in unit/aircraft models show only until the packs arrive, with ?assets=0, or when a pack fails to load. Always built-in: cache, crate, ladderLashed, chute, ordnance (shell/round/rocket/bombm/rockm), props (wire/hedgehog/mine/claymore), debris (cube/plank), and turrets only in fallback.
_geo (renderer.js:771-776): tier 0 colour = full; tier 0 shadow = mid||full; tier 1 or big = mid||full; else lod. _fillDynamic puts everything at tier 0, so aircraft/ordnance draw `full` in colour and `mid` in the shadow pass.
Shader parts (shaders.js:333-349): 1/2 thigh, 7/8 shin (pivot hip z a[0], knee z a[5], leg pivot x = uLegX*sign(aPos.x), a[9]); 3 arm and 10 forearm (pivot a[1],a[2], swing a[3], recoil a[4], elbow a[7],a[8]); 4 free arm (pivot z a[2] only, x pivot 0); 5 banner; 6 rotor about vertical axis at x=a[6]; else (9) tail rotor about y axis at (a[7], a[8]). All PART ids 1..10 used by models are handled. No model uses an id the shader lacks.

Survey script (scratch, outside repo): /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/models/survey.mjs builds every model with MeshBuilder in Node and prints parts/materials/anim source/mid source. Results: no NaN in any model; every hero has a mid (explicit or legacy); every legacy name has a hero (so the "falls back to its original blocky definition" branch `legacy[name]` as full is never taken today).

### FINDING F1 (bug, low-medium; fallback path + shadows): legacy cargo stand-in's propellers are tagged part 6 (main rotor)
legacy.js:167 `m.box(5.4, y, 1.3, 0.1, 4.2, 0.3, C.gun, 6)` for y in ±5.5, ±11. cargo has no anim (aircraft.js:88 has none, index.js ANIM has no cargo row) -> ANIM.default -> a[6] = 0. Shader part 6: `p.x -= uPivot2.y; p.xy = rot(p.xy, uTime*27.)` = spin about the vertical axis through the model origin. So the four propeller bars orbit the aircraft's centre at radius 7.7 m and 12.3 m, 4.3 turns a second. Seen wherever cargo.mid is drawn: the cargo plane's shadow silhouette (always mid: _geo tier 0 shadow) when the cargo pack is not loaded (?assets=0, before packs arrive, load failure). Colour pass uses full (tier 0), which has static props (aircraft.js:98, no part). Confirmed by survey: cargo mid parts {0:396, 6:144}, part-6 extents x 5.35..5.45, y ±13.1.
Fix: drop the `, 6` from legacy.js:167 (static bars, as the full model's). Does not change battles. Confidence high on mechanism; visible effect limited to fallback shadow.

### FINDING F2 (dead): crewed `ladder` and `ram` models are built but can never be drawn
renderer.js:1051 `if (d.crew) { if (d.role === R.LADDER && st !== S_DONE) m = ladderBare || m; else if (d.role === R.RAM) m = ramBare || m; }` and config.js:139,143 give ladder and ram a static `crew`, with no option that removes it (grep: no writer of .crew). So meshes.ladder / meshes.ram (siege.js:78-85, 121-128; legacy.js:91-95, 106-113), siege.js `crewman` (16-27, only used by those two), ANIM rows, and the anim[9] carrier offsets (3.6, 1.55) are dead; ramBare's anim (siege.js:129) carries hip/knee/legX values that no vertex of it uses (only recoil -1.3 matters). Cost: ~3800 full + ~840 mid triangles built and uploaded at startup, 6 VAOs.
Fix: delete siege.ladder, siege.ram, crewman, legacy.ladder, legacy.ram; MESH_OF ladder -> ['ladderBare'], ram -> ['ramBare'] and drop renderer.js:1051 and the ladderBare/ramBare locals at :977 (or rename the bare ones to ladder/ram). ramBare anim -> [0,0,0,0,-1.3]. No battle change. Confidence high that it is unreachable.
  (Side note if kept: legacy.ladder's centre carriers at x=0 would tear, because uLegX*sign(aPos.x) puts the two faces of each leg box on pivots 7.2 m apart; and its outer carriers stand at x=±4 while the pivot is ±3.6.)

### FINDING F3 (dead): `bolt` model never drawn
props.js:29-35 and legacy.js:186. renderer.js:1153 maps projectile vis to rocket/rockm/bombm/round/shell only (sim.js:1729 vis 0..6 has no bolt; crossbows are tracers, config.js:71 TR.ARROW). No other reference to meshes.bolt / 'bolt'. Fix: delete both entries. No battle change. High.
