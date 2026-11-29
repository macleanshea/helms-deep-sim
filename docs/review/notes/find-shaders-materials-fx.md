# Review notes: src/render/shaders.js, materials.js, fx.js, src/sim/fxqueue.js (read-only review)

## Covered so far (first read, in full)
- src/sim/fxqueue.js 1-30: FX_CALLS = tracer, muzzle, explosion, melee, death, dust, breach, spark, pickup, trail, claymore, sound. Queue records up to 8 args; LIMIT 60000; breach copies its first arg ({...a}).
- src/render/fx.js 1-413: all 12 FX_CALLS names have a method on Fx. Pool MAXP=30000, decals 16384*7 floats, lights capped ~25, chunks capped 520.
- src/render/shaders.js 1-559, src/render/materials.js 1-306: read; not yet cross-checked against renderer.js uniform setting / vertex layouts.

## Suspicions to settle (not yet confirmed)
1. fx.js:289 `const blast = bx === bx; // not NaN` - intended NaN test; need to see what the sim passes for "no blast" (NaN vs undefined). If undefined is passed, undefined===undefined is true -> every death counts as blast.
2. fx.js:40 p(): probes only 8 slots then overwrites a live particle; fine by design? check.
3. fx.js:57 lights: `> 24` then shift -> max 25 lights; shader has uLPos[6]; check how renderer picks 6.
4. fx.js:50 decal cap 16384: after cap decals silently dropped; check whether renderer drains decalCount (stamps into ground texture and resets).
5. fx.js:159 _write: t = 1 - life/max; max 0 -> NaN? p() sets max=life; life>0 required to be drawn.
6. fx.js:411 sound(): uses v.cy, v.sy on this.view - constructor's view has no cy/sy -> NaN || 0 guard present. check renderer sets them.
7. fx.js explosion kinds 0..4: check what the sim passes (kind values) and whether any kind is unhandled.
8. fx.js:116 body decal r,g,b same expression thrice (taste only).
9. fx.js death(): `d.sz === 0` field; check UNITS has sz.
10. shaders: uTorch2Size divide; uHaze.w divide; uMatMean divide (guarded by max(0.08)); uLPos[i].w r*r divide -> if unused light slots have w=0 -> 0/0 NaN. Check renderer fills unused with nonzero radius.
11. VS_UNIT uses uSun.xy/uSun.z in shadow pass - sun z zero?
12. FS_PART uTint, VS_PART uMinPx/uCols/uZoom/uK: check all set.
13. materials.js: LAYERS export unused elsewhere? uMatScale[16]/uMatMean[16] must match LAYERS=16; MAT ids 16/17 handled in shader.

## Next
- Read renderer.js (uniform setting, particle instance layout 13 floats, decal stamping, lights), mesh.js layouts, sim call sites of fx.* (grep), main.js use of Fx/FxQueue.

## Progress 2 (after reading renderer.js 1-310, 585-1230; main.js fx use; sim fx call sites; audio.js DEFS)

### FINDING A (bug, CONFIRMED by scratch run) - defender bodies thrown by a blast vanish
- src/render/fx.js:295 `this.chunk(d.key, ..., { body: d.team, tilt: 0.4, ... })` stores the team as the "is a body" flag. config.js:10 `export const DEF = 0;` so for a defender body === 0 (falsy).
- src/render/fx.js:113 `if (!c.bounced && c.vz < -6 && !c.body) {...bounce}` and :114 `if (c.body) { this.decal(c.body === ORC ? SPR.corpseOrc : SPR.corpseMan, ...` -> for DEF the body branch is never taken: the thrown defender bounces like rubble, then at :118 `c.resting = 1; ... if (c.rest <= 0) this.chunks.splice(k, 1)` (rest is 0) is removed with NO corpse decal. The `c.body === ORC ? corpseOrc : corpseMan` on :116 shows corpseMan was intended to be reachable.
- When: any defender infantry killed by an explosion in view with <260 chunks (catapult rock, sapper blast charge ff, air strike ff): sim.js:1761 sets _bx, sim.js:351 passes it to fx.death.
- Scratch test (scratchpad/t/body.mjs): rifle -> body field 0, bounced 1, corpse decals 0; uruk -> body 1, bounced 0, corpse decals 1.
- Fix: fx.js:295 `body: d.team + 1` is fragile; better keep `body: d.team` and test `c.body != null` at :113 (`c.body == null`) and :114 (`c.body != null`). Render only; golden unaffected. Confidence: high.

### Settled / ruled out
- fx.js:289 `bx === bx`: intended NaN test and correct: sim.js:150/1782 set `_bx = NaN`, sim.js:1128 passes literal NaN; FxQueue keeps NaN. Cleanup only: `!Number.isNaN(bx)` (lint lead). Not a bug.
- All 12 FX_CALLS have Fx methods; sim calls only those 12 (grep `fx\.(\w+)\(` in src/sim). NOFX in sim.js:39 is a Proxy (any name). No missing/extra handler. FX_CALLS export is file-local use only (fine).
- All sound names used by sim/fx exist in audio.js DEFS (breach thud pop boom blast clash crack gatebreak collapse autocannon cargo catapult fuse helo horn jet ladder ram rocket + weapon snd rifle mg sniper thump mortar cannon).
- Explosion kinds: config fxk in {0,1,2,3,4}; fx.explosion handles all.
- Particle instance layout: fx._write 13 floats (pos3, w,h,rot,spr, color u32, pass, mode, axis3) == renderer.js:120 attribs (loc1 @0, loc2 @12, loc3 ubyte4 @28, loc4 @32, loc5 @40, PSTRIDE 52) == VS_PART locations 1..5. OK.
- Decal: fx.decals 7 floats -> renderer._flushDecals 24-byte stamp (aPSR @0, aSprite @16, color @20) == VS_STAMP. rgb packed as float < 2^24 exact. Cap 16384 == stampData 16384*24. Flushed every battle frame. OK.
- partMax 40000 > MAXP 30000: fill never truncates. dots capped at partMax (renderer.js:1035), torches at 9000.
- Uniforms: every uniform declared in shaders.js programs is set in renderer (_common, _scene, _drawMeshes, _drawParticles, _flushDecals, _pass, sky block, _setHDR). Still to check: pBake (uHM,uRect), _drawSkinned (uTex,uBones,uLift,uShadowPass), torch bakes.
- Light slots: unused uLPos slots are all-zero -> shader computes dot(d,d)/(r*r) with r=0 (shaders.js:71) = +inf on IEEE GPUs -> att 0 -> skipped. Division by zero is "unspecified" in GLSL ES; candidate debt (low).
- renderer.js:866 comment "brightest few flashes become real lights" but code takes the 6 NEWEST of fx.lights (loop from end). Comment/code mismatch (debt/doc, low).

### Candidates still open
- fx.js:110 `c.lift || 0`: no caller sets `lift` -> dead field.
- fx.js:148 `if (ad !== 0 && ad !== 1) continue;` add is always 0/1 -> dead test. renderer.js:949 passes a 4th arg `sim` to fx.fill(F,U,max) -> unused.
- fx.js:313 beast path pushes to `fallen` without the FALLEN_MAX trim done at :303; and :303 trims with corpseOrc/corpseMan + cd.size*0.9 even for a troll (vs corpseTroll*0.95 at :314). Need to check whether any troll/warg asset has a `die` clip.
- FxQueue.dropped: written, never read.
- shaders.js:69 pow(1.-max(dot(n,uView),0.), 3.) base can be -epsilon -> pow of negative undefined (low).

### Next
- renderer.js 300-585 (skinned draw, bakes, _put, structures update), mesh.js vertex layout, structures.js vertex layout vs VS_STRUCT, assets.js / tools/assets/build.js layout vs skinVS, atlas.js SPR/COLS vs uCols, materials.js vs MAT ids used by mesh/structures (id range 0..17).

## Progress 3 (renderer.js fully read; mesh.js build() 326-362; atlas.js SPR; assets.js parsePack; config UNITS table; asset packs' clip lists)

### FINDING B (bug, confirmed by reading + scratch t/fallen.mjs) - fallen models hang in the air after the wall under them is breached
- fx.js:302/313 store the body's height once: `this.fallen.push({ type, x, y, z, rot, t: this.now, ... })` (z = sim.unitZ at death, e.g. 12 on the Deeping Wall walk). renderer.js:1193 draws at that stored `c.z` forever. Nothing else writes fallen[].z (grep `fallen` -> only fx.js 16/33/302/303/313 and renderer 1181-1193).
- sim.js:1356-1363 breachSeg -> _syncWalls sets elev 0 for the section (surfZ now = ground) and calls fx.breach(s); living units on it get el=0 and drop; fx.breach (fx.js:342-362) only spawns rubble/dust.
- Scratch: rifleman dies at z 12, section breached, 10 s later fallen z still 12 while groundFn = 0.
- Player sees (zoomed in to model range): corpses of men/orcs who died on a wall section floating at walk height over the rubble once sappers blow it (3 sections per charge) or a gate/section falls. Up to FALLEN_MAX bodies persist.
- Fix (fx.js breach, render only): before the chunk loop, `for (const c of this.fallen) { const dx = c.x - s.x, dy = c.y - s.y; if (Math.abs(dx * s.tx + dy * s.ty) <= s.len / 2 + 1 && Math.abs(dx * s.nx + dy * s.ny) <= s.half + 1) c.z = Math.min(c.z, this.groundFn(c.x, c.y)); }` (groundFn = sim.surfZ, already post-breach when the queue is replayed). Golden unaffected. Confidence: high on mechanism, medium on how often noticed.

### FINDING C (dead + debt) - fx.js death(): warg branch unreachable; beast path skips the fallen cap
- config: warg has sz 0 (printed UNITS table), so fx.js:290 `d.team === ORC && d.sz === 0` takes wargs down the infantry path and returns at :307. At :310 `d.role === R.TROLL || d.key === 'warg'` the warg half never holds; so `: SPR.corpseOrc`, `: 0.8` (:314) and `if (d.role === R.TROLL)` (:315) are dead. Scratch: 2600 warg deaths -> fallen.length 2500 (capped = infantry path).
- :313 troll path pushes to fallen without the FALLEN_MAX trim of :303 (scratch: 2501 after a troll death and stays above the cap); and when :303 later trims a troll it stamps `cd.team === ORC ? SPR.corpseOrc : ...` at cd.size*0.9 (an orc corpse 7.7 m long) instead of SPR.corpseTroll*0.95 used at :314.
- Fix: one helper `_fall(type,x,y,z,rot,v,s)` that pushes and trims, choosing the sprite by `cd.role === R.TROLL`; drop the warg test. Render only. Confidence high.

### Settled
- Mesh vertex layout mesh.js:330-336 (pos f32x3 @0, normal i8x3 @12, part u8 @15, rgb u8x3 @16, material u8 @19) == renderer._meshAttribs == VS_UNIT/VS_STRUCT locations 0-3. Instance layout _put (4 floats, 2 floats, 4 bytes color/flash, 4 bytes walk/atk/tilt/pose) == _instAttribs == VS_UNIT/skinVS locations 4-7. Skinned 28-byte layout (renderer.js:288-292) == skinVS locations 0,1,2,3,8 and assets.js `l.vertices * 28`. Terrain 24-byte (pos, normal floats) == VS_TERRAIN.
- Texture units: albedo 0, decal 1, shadow 2 (sampler2DShadow, compare mode set), HM 3, matA 4, matB 5, bones 6, torch 7, torch2 8, patina 10: no two sampler types share a unit in any program. torch2Tex always exists (constructor calls _bakeHordeTorches) so uTorch2Size is always set (no divide by zero).
- All SPR names used by fx/renderer exist in atlas.js; max index 65 < 256 (Uint8 spr); COLS 16 == uCols.
- materials.js: 16 programs, TILE/BUMP have 16 entries, uMatScale[16]/uMatMean[16] in shaders.js:104, mean clamped >= 0.08 (no divide by zero in matA). MAT ids 16/17 handled in FS_STRUCT/FS_UNIT.
- uHaze.w >= 90 in render, 1 in terrainThumb: no divide by zero. uSun.z = 0.77 const.
- README/roadmap statements on fx/materials/shaders: nothing wrong found.
- Thrown bodies / wrecks use built-in meshes by `d.key`: every such key has a mesh of the same name (MESH_OF, legacy.js/props.js have cube and plank).

### Smaller items confirmed (dead/debt)
- fx.js:22/92/101 `this.live` counted every update, never read (renderer uses its own st.parts).
- fx.js:110 `c.lift || 0`: no chunk is ever given `lift`.
- fx.js:148 `if (ad !== 0 && ad !== 1) continue;` add is only ever 0 or 1.
- renderer.js:949 passes 4 args to fx.fill(F, U, max).
- fxqueue.js:15/20/22/26 `dropped` counted, never read.
- shaders.js:17-29 `rockFace` never called (compiled into FS_BAKE only).
- audio.js:27 `incoming` sound never played.
- materials.js FN[6] (GRAVEL layer): generated, no vertex or shader uses layer 6.
- materials.js:305 `res` returned, unused. LAYERS/TILE exports only used in the file.
- fx.js:346 `base = gate ? 12 : 0`: 12 is config PLATEAU_Z (fx.js already imports config).
- renderer.js:866 comment "brightest few flashes" vs loop taking the newest six.
- shaders.js:71 divide by r*r with r = 0 for unused light slots (unspecified in GLSL ES; +inf in practice). shaders.js:69 pow of a possibly -epsilon base.

### Next
- Final sanity on anything unread in my area (none: fx.js, shaders.js, materials.js, fxqueue.js read in full). Hand back.

## Progress 4 (final)
- tools/shots.js:150-156 (outside my area, note only): comment says "the ground keeps the dead and the craters of the battle so far" but `window.__fx.reset()` at :154 clears `fallen` (the newest 2500 bodies) and any decals not yet flushed by a rendered frame.
- Shared magic numbers that must agree: decal cap 16384 (fx.js:23, :50, renderer.js:124), particle instance 13 floats (fx.js:163 `k * 13`, renderer.js:24 PF), uLPos[6]/uLCol[6] (shaders.js:46,70) vs renderer.js:198 (24/18 floats) and :870 `k < 6`, uMatScale[16] (shaders.js:104) vs materials.js LAYERS.
- Review complete. Order of findings for the handback: A (defender thrown bodies vanish), B (fallen float after breach), C (warg branch dead + troll cap), then dead items, then debt items. No src/sim change proposed; no golden movement from any fix.
