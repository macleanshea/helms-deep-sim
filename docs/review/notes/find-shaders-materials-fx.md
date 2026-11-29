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
