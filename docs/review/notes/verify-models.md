# verify-models: skeptic pass over src/render/models findings
Started. 12 findings to verify. Read-only. Plan: read models/*.js, renderer.js relevant lines, shaders.js part logic; build models headless to check numbers.

## Step 1 (done): read models/index.js, legacy.js, horde.js, figure.js, siege.js, aircraft.js, props.js in full; shaders.js VS_UNIT 319-360; renderer.js 46-48 (MESH_OF), 240-340, 771-799 (_geo/_drawMeshes), 900-940, 975-1200 (_fillUnits/_fillDynamic).
Scratch script: scratchpad/vm/a.mjs (imports buildModels, wraps legacy builders, decodes vertex data: pos f32x3, part u8 @15, rgb @16..18).
Headless results:
- legacy builders never called by buildModels: rifle,mg,marksman,grenadier,at,cmd,uruk,archer,berserker,sapper,chief (11) -> finding legacy-figure-builders-dead numbers hold.
- 0 names legacy-only. Every legacy name has a hero entry (index.js:49 legacy branch never taken).
- cargo mid: 96 welded part-6 verts x 5.35..5.45, y +-13.1 (reviewer said 144 = unwelded count; same thing). cargo full: 0 parted verts. cargo anim = ANIM.default so uPivot2.y = 0 -> orbit about model origin. CONFIRMED geometry.
- boxLod tall flags: crate tall=1 (top 1.24), warg tall=1, mortar tall=1, hedgehog tall=1 (prop, never drawn at lod), urukB tall=0 (top 3.71, lod slab 1.15x0.5x3.71). CONFIRMED numbers.
- warg full: 99 welded verts in [0.72,0.56,0.44] on parts 0 and 3, z 1.38..1.81; 0 in SKIN. uruk: 0 flesh, 145 SKIN. CONFIRMED.
- troll weapon parts y: full -1.22..-0.34, mid 0.69..1.32. warg: full -0.38..-0.18, mid 0.27..0.33. CONFIRMED.
Renderer facts: _geo(): tier 0 shadow -> mid||full; tier 1 or big -> mid||full; tier 2 -> lod. _fillDynamic runs with _tier = 0 (renderer.js:915), so built-in aircraft are full + mid as shadow. Packs exist in assets/game for cargo, warg, troll, berserker, uruk, mortar, ladder, ram etc. No pack for crate, cache.
Next: check which ANIM rows are read; ladder/ram crew; bolt; minor dead items; british ids; berserker elbow math.

## Step 2 (done): reachability checks
- fx.js:286-334 death(): chunk(d.key,...) used only for ORC sz 0 / DEF infantry (thrown bodies, fx.js:295) and DEF VEH/GUN wrecks (fx.js:327). ladder is big (sz 1), ram heavy (sz 2) (config.js:166) -> they go to "siege engines come apart" (planks). So M.ladder / M.ram are not reached via fx.chunks either.
- No writer of `.crew` anywhere (grep src, tools). renderer.js:1049-1051: ladder -> ladderBare (not done) / ladderUp (done) / ladderLashed; ram -> ramBare. => VERDICT models-crewed-ladder-ram-dead CONFIRMED. tris: ladder full 1504 + ram 2328 = 3832; mid 456 + 380 = 836.
  Fix additions: after deleting crewman, siege.js no longer uses `figure` (import) or SKIN const; header comment line 1-2 and line 86 mention crews. Mesh iteration order changes (harmless: opaque depth-tested; shadow blend ONE,ONE_MINUS_SRC_ALPHA with black is commutative).
- bolt: grep 'bolt' whole repo: only props.js:29, legacy.js:186 define it; renderer.js:1153 never selects it; fx chunk names are unit keys, 'cube', 'plank'; no unit key 'bolt'. => VERDICT models-bolt-never-drawn CONFIRMED.
- ANIM table: names with module anim: rifle,mg,marksman,grenadier,at,cmd,uruk,urukB,urukC,archer,archerB,berserker,berserkerB,sapper,chief,warg,troll,ladder,ram,ramBare,catapult,tower,helo,transport. index.js ANIM has 19 named rows (not 18) + default; dead: uruk,archer,berserker,chief,sapper,warg,troll,ladder,ram,ramBare,catapult,tower,helo,transport (14). Live: default, ladderBare (all zero, inert: ladderBare has no parted verts), tankTurret, ifvTurret, howitzer, mortar. => VERDICT models-anim-table-shadowed CONFIRMED (count is 14 of 19).
- legacy figure builders: never called (script). legacy imported only by index.js (+ C by model modules). C.white used only at legacy.js:29,68,76 (all dead). => CONFIRMED.
- minor dead: record name/bbox not read outside index.js (grep bbox, .name); blockFigure tall never passed; inHand yaw / blade col / cap col / hatch col never passed; o.legs / o.sleeves never set (and `arms` is ignored anyway since bareArms: true -> c.skin); MAT.ROCK = 3 truthy; C.water / C.earth 0 uses; loops break at k === 1. => CONFIRMED.
- shader math for berserker: part 10 turns about (anim[7], anim[8]) = (0.2, 1.2) by -atk*swing*0.45 before shoulder turn; berserker elbows at z 1.52 -> elbow end of forearm moves 2*0.32*sin(e/2): 0.107 m at atk .5, 0.212 m at atk 1 (swing 1.5). => CONFIRMED.
Next: british ids; index header doc; boxLod reachability (L.box vs dots), crate unit; write verdicts.

## Step 3 (done): final verdicts (all 12 CONFIRMED, none change battles: src/sim imports nothing from render/models)
1 models-legacy-cargo-props-orbit CONFIRMED low. legacy.js:167 part 6; cargo anim = default so rotor pivot x = 0; mid is the tier-0 shadow geometry (renderer.js:773, _tier = 0 at :915). Fix: drop `, 6`. Not viewed in a browser.
2 models-boxlod-tall-misfires CONFIRMED low. crate (no pack, unit, non-big -> lod at box tier) gets the two-box "man"; urukB slab 1.15x0.5x3.71; warg, mortar "man". hedgehog also tall=1 but props never use lod. Box tier at default heroScale 0.3 is 1.42..1.90 px/m, so small on screen. Fix as proposed (flag + cap) is sound; cap also shortens berserker lod 2.62 -> 2.1.
3 models-warg-rider-human-skin CONFIRMED low. figure.js:54 uses c.skin when bareArms; horde.js:222 gives arms only. Fix: `skin: SKIN` in col (neck ring picks it up too).
4 models-troll-warg-standin-mirrored CONFIRMED low. y ranges measured. Fix: mirror legacy.js:82, 88-89.
5 models-berserker-elbow-pivot CONFIRMED low. gap 0.107/0.212 m (scratchpad/vm/b.mjs). Fix: ANIM(swing, recoil = 0, elbowZ = 1.2), berserker/berserkerB ANIM(1.5, 0, 1.52).
6 models-crewed-ladder-ram-dead CONFIRMED medium. Extra: drop `figure` import and SKIN const in siege.js, fix comments at siege.js:1-2, :86.
7 models-legacy-figure-builders-dead CONFIRMED medium.
8 models-anim-table-shadowed CONFIRMED medium (14 of 19 named rows, reviewer said 18).
9 models-bolt-never-drawn CONFIRMED low.
10 models-minor-dead-params-fields CONFIRMED low. Only the loop-bound rewrite (k < 2) is behavior-preserving; changing the cargo blade step to 1.5708 changes the look, leave.
11 models-british-identifiers CONFIRMED low (rule text names comments/docs/strings; identifiers by extension; same files already use `armor`, `tire`).
12 models-index-header-doc CONFIRMED low.
Memory: nothing from the stored notes bore on this step; none used.
