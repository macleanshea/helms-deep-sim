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

## Step 4: checks by script (scratch check2.mjs, check3.mjs beside survey.mjs)

### FINDING F4 (dead, high confidence): eleven legacy builders and their two helpers are never called
index.js:51 `const mid = h && h.mid ? make(h.mid) : h && legacy[name] ? make(legacy[name]) : null;` Every infantry.js and horde.js entry that has a legacy namesake carries an explicit `mid` (blockFigure). Instrumented run (wrap each legacy[k], call buildModels): never called = rifle mg marksman grenadier at cmd uruk archer berserker sapper chief. So legacy.js:12-21 `soldier`, :22-31 `orcBody`, :34-39 and :68-77 are dead (about 30 lines); C.white is then used only by them (check before removing).
Fix: delete those entries and the two helpers. buildModels output is unchanged (name set is the union and the hero modules have the names). No battle change.

### FINDING F5 (dead, high): 14 of the 18 named rows of index.js ANIM are shadowed by the modules' own `anim`
index.js:53 `const anim = (h && h.anim) || ANIM[name] || ANIM.default;`. Modules give anim for uruk, archer, berserker, chief, sapper (horde.js ANIM()), warg (horde.js:200), troll (:232), ladder (siege.js:80), ram (:123), ramBare (:129), catapult (:132), tower (:160), helo (aircraft.js:45), transport (:68). Live rows: default, tankTurret, ifvTurret, howitzer, mortar, ladderBare (survey: animSrc=table/default). The dead rows disagree with the live values (catapult swing -1.5 vs 1.35, tower pivot 2.5/-1.5708 vs 2.72/+1.5708, warg hip 0.6 vs 0.86, helo/transport tail rotor 0,0 vs -7.6,1.5 / -9.6,2.3), so anyone tuning there changes nothing.
Fix: delete index.js:24 (uruk..sapper), the warg/troll/ladder/ram/ramBare/catapult entries of :25, tower of :26, and :27; or move the four live rows into vehicles.js as `anim` on tankTurret/ifvTurret/howitzer/mortar and keep only `default`. No battle change.

### FINDING F6 (bug, low; cosmetic): figure() ignores `col.arms` when `bareArms` is set, so the warg rider's arms are human flesh colour
figure.js:54 `ac = o.bareArms ? c.skin : c.arms` and :33 default `skin: [0.72, 0.56, 0.44]`. horde.js:222 (warg rider) `col: { legs: C.iron, torso: C.iron, arms: SKIN, boots: [...] }, ..., bareArms: true` gives arms but no skin; same in siege.js:22 crewman (dead model). Script: warg full mesh has 270 vertices coloured exactly [0.72,0.56,0.44] (240 on MAT.SKIN arms, 30 at the torso's neck ring) and 0 in the Uruk SKIN colour; uruk has 0 pink / 408 SKIN.
Fix: horde.js:222 add `skin: SKIN` (and siege.js:22 if crewman is kept); `arms: SKIN` there can go. Seen only when the warg pack is not loaded and the full model shows. No battle change. High confidence on mechanism.

### FINDING F7 (bug, low): boxLod's "standing figure" test misclassifies four models
index.js:37 `tall = b[4] > 1.2 && b[4] < 3.2 && b[1] - b[0] < 3` on the stand-in's bbox. check2.mjs:
 - urukB (pike; `big: false` at horde.js:120 so that it does reduce to a box): mid bbox top 3.71 -> tall=false -> ONE box 1.15 x 0.5 x 3.71 m. uruk/urukC get the two-box figure 0.32 x 0.45 x 2.07. A third of the Uruk-hai (MESH_OF variants uruk/urukB/urukC) stand as 3.7 m slabs at box tier.
 - crate (legacy crate top 1.24 > 1.2, length 1.84 < 3): tall=true -> two-box "man" 0.56 x 0.8 x 1.24 with a head, for a 1.8 x 1.4 x 1.2 crate. The crate has no file pack, so this is the live path at box tier.
 - warg (mid 2.68 long, 2.02 high): tall=true -> a 0.32 x 0.45 x 2.02 standing figure for a three-metre mount.
 - mortar (mid 2.0 long, 1.4 high): tall=true -> a single standing man for the team.
 (hedgehog also tests tall, but props never draw `lod`: _geo props branch.)
urukB/warg/mortar only on the built-in fallback (packs replace them); crate always.
Fix: do not infer it. Let the module say so: e.g. `man: true` on the infantry.js / horde.js entries whose mid is blockFigure, and in index.js `boxLod(ref, h && h.man)` with `tall = man` and the body height `Math.min(b[4], 2.1)`; everything else takes the single box. No battle change. Confidence high on the numbers, medium on how visible (box tier is a few pixels a metre).

### Minor dead items (to fold into one finding)
- index.js:55 record fields `name` and `bbox`: no reader outside index.js (grep `.bbox` / `.name` on mesh records: none in renderer.js).
- figure.js:71 blockFigure `tall` option: no caller passes it.
- horde.js:34 inHand `yaw` param: no caller passes it. horde.js:26 blade `col`, :49 cap `col`, vehicles.js:20 hatch `col`: never passed.
- horde.js:88 uruk options `o.legs`, `o.sleeves`: never passed.
- siege.js:148 `MAT.ROCK || MAT.PLAIN`: MAT.ROCK is 3 (materials.js), the fallback never applies.
- legacy.js:9 C.water, C.earth: unused anywhere in src/render.
- siege.js:32 and aircraft.js:98: `for (let k = 0; k < 4; k++) { ...; if (k === 1) break; }` runs only k = 0, 1.
- lod geometry is built and uploaded for every model, but only unit models that are not `big` can ever be queued at tier 2 (aircraft, ordnance, props, debris, lashed ladder never).

## Step 5: remaining suspicions settled

### FINDING F8 (bug, low; fallback only): troll and warg stand-ins carry the weapon in the other hand from the full model
legacy.js:88-89 troll: `m.box(0.3, 1.0, 2.1, 0.5, 0.45, 1.5, C.troll, 3); ... m.beam([0.5, 1.0, 1.5], [1.6, 1.0, 3.3], 0.3, C.woodDk, 3); m.ball(1.65, 1.0, 3.4, ...3)` = club arm at y=+1.0 (left). horde.js:237 hero troll: `elbowR: [0.55, -0.86, 2.2], handR: [1.0, -0.8, 2.05]` with the club in handR (y<0). legacy.js:82 warg: blade `m.beam([0.1, 0.3, 1.4], [0.7, 0.3, 2.0], ..., 3)` at y=+0.3; horde.js:221 rider `handR: [0.32, -0.3, 1.68]`. Survey: troll full part 3/10 y in [-1.22,-0.34], mid part 3 y in [0.69,1.31]; warg full part 3 y [-0.38,-0.18], mid [0.27,0.33]. The stand-in is also the shadow at full detail (_geo tier 0 shadow), so a troll drawn in full casts a shadow with the club on the opposite side, and the club changes hands as the level of detail changes. Only when troll/warg packs are not loaded.
Fix: negate y on legacy.js:88-89 (swap the two arm boxes' y and put the club beam/ball at y=-1.0) and legacy.js:82 (blade y -0.3). No battle change. High on the facts.

### FINDING F9 (bug, low; fallback only): berserker's forearm pivot is at the sword-arm elbow, not at its raised elbows
horde.js:22 `const ANIM = (swing, recoil = 0) => [0.9, 0.06, 1.45, swing, recoil, 0.5, 0, 0.2, 1.2];` (elbow x 0.2, z 1.2 = SWORD_ARM elbowR [0.2,-0.36,1.2]). berserker / berserkerB (horde.js:153,161) pose `elbowR: [0.2, -0.38, 1.52], elbowL: [0.2, 0.38, 1.52]` with foreL/foreR and the blade on part FOREARM. Shader part 10 turns the forearm about (a[7], a[8]) by atk*swing*0.45 before the shoulder turn (shaders.js:342). check4.mjs: gap between upper arm and forearm at the elbow = 0.107 m at atk 0.5, 0.212 m at atk 1 (x1.4 drawing scale). Fix: give ANIM a third argument for elbow z (default 1.2) and pass 1.52 for the two berserkers. No battle change. High on mechanism.

### Dismissed / not reported
- Part ids vs shader: all ids 1..10 used by models are handled (shaders.js:333-349); VS_UNIT header comment matches. No finding.
- Registry vs renderer lookups: MESH_OF names (renderer.js:46-48), PROP_MESH, _fillDynamic names (rocket rockm bombm round shell chute jet cargo helo transport), fx chunk names (cube, plank), tankTurret/ifvTurret, ladderUp/ladderBare/ramBare/ladderLashed all exist in buildModels(). Config unit keys with no MESH_OF entry (wire, hedgehog, mine, claymore) never become sim units (sim.js:189 lays them as works), so unitMesh null is not dereferenced. No finding.
- Every hero has a stand-in (explicit or legacy); none has mid null.
- cmd is `big` (aerial 3.3 m in its mid) so it never drops to a box: left alone, plausibly wanted (the pennant marks the team).
- No NaN vertices in any model (survey).
- Siege tower banner (siege.js:201-202) hangs at x -3.85..-2.35; the shader's banner weight clamp(-p.x-0.2,0,1) (shaders.js:346) assumes a pole at a figure's back, so the hoist edge swings 0.16 m off the pole. Cosmetic, fallback only: not reported.
- README.md:280-285 ("The Uruk-hai are drawn from a model made outside the game ... Everything else still uses the built-in models") is stale (manifest has 25 units), but docs/review/part6-findings.json already holds it three times (readme-unit-models-stale): not repeated.
- Renderer quirk outside my area, noted for whoever has renderer.js/shaders.js: the unit shadow pass flattens each instance onto its own base height (shaders.js:359 `w.z = iPosYaw.z + 0.07`), so aircraft "shadows" are drawn in the air at the aircraft's altitude, not on the ground.
- House rule (CLAUDE.md: American English in code comments and docs): identifiers `armour` (horde.js:52, 93) and `tyre` (vehicles.js:14, 16) are British; comments beside them say "armor"/"tire". Low, reported as debt.
- Doc: index.js:5 says modules export `{ build, mid?, anim? }`; `big?` is also read (index.js:58, horde.js:120). index.js:5-6 "Anything without a detailed model yet falls back to its original blocky definition": no such model exists now (every legacy name has a hero).

DONE: all nine model files read in full; findings F1-F9 plus the minor dead bundle, spelling and doc items go to the structured report.
