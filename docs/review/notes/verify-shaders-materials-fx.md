# Verify notes: shaders-materials-fx (independent skeptic, read-only)

## Step 1: got the reviewer's report (prose notes only, no final report). My ids for its defects:
- A  fx.js:295 defender bodies thrown by a blast vanish (body: d.team, DEF = 0 falsy) [bug]
- B  fx.js:302 fallen models keep death z, float after wall breach [bug]
- C  fx.js:310 warg branch unreachable in death(); troll path skips FALLEN_MAX trim; trim stamps wrong sprite for troll [dead/debt]
- D1 fx.js:22 this.live counted, never read [dead]
- D2 fx.js:110 c.lift never set [dead]
- D3 fx.js:148 `ad !== 0 && ad !== 1` dead test [dead]
- D4 renderer.js:949 4th arg to fx.fill unused [dead]
- D5 fxqueue.js:15 dropped counted never read [dead]
- D6 shaders.js:17 rockFace never called [dead]
- D7 audio.js:27 'incoming' sound never played [dead]
- D8 materials.js FN[6] gravel layer generated, unused [dead]
- D9 materials.js:305 res returned unused; LAYERS/TILE exports file-local [dead]
- D10 fx.js:346 magic 12 == PLATEAU_Z [debt]
- D11 renderer.js:866 comment "brightest" vs newest six [doc]
- D12 shaders.js:71 divide by r*r with r=0; :69 pow negative base [debt]
- D13 fx.js:289 bx === bx NaN test (lint lead), cleanup only [debt]
- D14 tools/shots.js:150 comment vs __fx.reset() clearing fallen [doc]
- D15 shared magic numbers that must agree (note) [debt]
Next: read fx.js in full, then each call site.

## A: CONFIRMED (read fx.js 1-413 in full; config.js:10 DEF = 0; scratch vsmf/a.mjs)
- fx.js:295 `{ body: d.team, ... }`; :113 `!c.body` and :114 `if (c.body)` are truthiness tests; DEF is 0. Only death() sets body (grep `\.body\b` in src -> fx.js 113/114/116 only).
- Scratch run: rifle/mg killed with bx=5: chunk body 0, bounced 1, removed after 107 frames with ZERO decals. uruk/warg: body 1, no bounce, corpseOrc decal. So defender thrown bodies bounce like rubble then disappear leaving no corpse.
- Reachable: sim.js:1761 explode() sets _bx for the damage loop; damage->kill->sim.js:351 fx.death(..., _bx,_by,_bp). Defenders die in explode() when team===ORC (catapult rock) or ff (sapper charge sim.js:343, own artillery ff).
- Fix: fx.js:113 `!c.body` -> `c.body == null`; fx.js:114 `if (c.body)` -> `if (c.body != null)`. Render only (Fx is not in the sim; headless uses NOFX/FxQueue). No golden change. Confidence high.
Next: B (fallen z after breach).

## B: CONFIRMED (fx.js 302/313, renderer.js 1180-1196, sim.js 276-286 unitZ, 357-371 _syncWalls, 1356-1372 breachSeg, 1446-1449 surfZ, main.js 277/1364-1365; scratch vsmf/bc.mjs)
- fallen entries store z = sim.unitZ at death (segTop when el=1 on a standing section). Only writers of fallen: fx.js 16/33/302/303/313; renderer.js:1193 draws at c.z. Nothing lowers it.
- breachSeg: _syncWalls clears elev for the section -> surfZ = ground; structures.js:173/713 replace the section by brokenWall + rubble. So a model that fell on the walk stays at walk height over the gap. Scratch: rifle fallen z 12, after breach + 10 s z still 12 with groundFn 0.
- Models with a 'die' clip (parsed the packs in assets/game with parsePack): all infantry (rifle mg marksman grenadier at cmd mortar), uruk archer berserker chief sapper warg troll. So this is the live path when assets are loaded.
- main.js:1361-1365: sim.step() then fxq.replay(fx); fx.groundFn = app.sim.surfZ (live sim) so at replay time groundFn is post-breach. Docs (README, engine-redesign, roadmap:302) say nothing that makes floating intended.
- Fix (fx.js breach(), render only, no golden change): before the chunk loop:
  `const reach = s.len / 2 + s.half + 2; for (const c of this.fallen) { if (Math.abs(c.x - s.x) > reach || Math.abs(c.y - s.y) > reach) continue; const g = this.groundFn(c.x, c.y); if (g < c.z) c.z = g; }`
  (box is only a superset; the min with groundFn is what decides: a body on a neighboring standing section has groundFn == its z, so untouched. Simpler and exact for the Hornburg ring's arc sections, where the reviewer's oriented-box test with tx/ty is approximate.) The body drops instantly (no fall animation): acceptable, it is hidden by the breach dust.
- Not in the report, seen in passing: a unit killed in S_CLIMB gets z mid-ladder (unitZ sim.js:278-281) so its fallen model lies in mid-air beside the wall. Same family; not verified further.

## C: CONFIRMED (fx.js 290-316; config.js:129 warg has no `big` -> sz 0 at config.js:166; scratch vsmf/bc.mjs)
- warg (team ORC, sz 0) matches :290 and returns at :307, so `|| d.key === 'warg'` (:310), `: SPR.corpseOrc`, `: 0.8` (:314) and `if (d.role === R.TROLL)` (:315) are dead. Same commit (9f2f504) introduced both, never live.
- Troll path :313 pushes without the FALLEN_MAX trim: scratch: 2500 fallen + 3 troll deaths -> 2503 (excess = troll deaths in the battle; small). When the infantry path :303 later shifts a troll out it stamps corpseOrc at size 7.74 (8.6*0.9) instead of corpseTroll at 8.17 as :314 does (scratch confirmed).
- Fix: helper `_fall(type, x, y, z, rot, v, s) { this.fallen.push({ type, x, y, z, rot, t: this.now, v, s }); if (this.fallen.length > FALLEN_MAX) { const c = this.fallen.shift(), cd = UNITS[c.type], troll = cd.role === R.TROLL, v2 = troll ? 255 : c.v; this.decal(troll ? SPR.corpseTroll : cd.team === ORC ? SPR.corpseOrc : SPR.corpseMan, c.x, c.y, cd.size * (troll ? 0.95 : 0.9), c.rot, v2, v2, v2, 255); } }`; :302-303 -> `this._fall(type, x, y, z, rot, v, 0.96 + this.rnd() * 0.08);`; :310 -> `if (d.role === R.TROLL) {`; :313 -> `this._fall(type, x, y, z, rot, 200, 1);`; :314 -> `else this.decal(SPR.corpseTroll, x, y, d.size * 0.95, a, 255, 255, 255, 255);`; :315 -> unconditional shake + thud. Render only.
Next: D items (dead/debt list).

## D items (greps over src, tools, index.html, docs)
- D1 CONFIRMED dead: `.live` only at fx.js 22/89/92/101 (grep `\.live\b` minus `alive`). Remove the four pieces. Render only.
- D2 CONFIRMED dead: `lift` on a chunk is never set (chunk() extras are {body,tilt,vtilt,yaw}, {flat}, {resting,yaw,vyaw,vtilt,tilt}); other `lift` hits are env.lift. fx.js:110 -> `const gnd = this.groundFn(c.x, c.y);`.
- D3 CONFIRMED dead: every p() call in fx.js passes add 0 or 1; no caller of fx.p outside fx.js; `add` is only written at fx.js:43. Delete fx.js:148.
- D4 CONFIRMED: renderer.js:949 `fx.fill(this.partF, this.partU, this.partMax, sim)`; fill(F, U, max). Drop `, sim`.
- D5 CONFIRMED dead: FxQueue.dropped written at fxqueue.js 15/20/22/26, read nowhere (other `dropped` hits are sim stats / aircraft). Removal optional (a diagnostic counter); harmless either way. The sim never sees it: no battle change.
- D6 CONFIRMED dead: `rockFace` only defined (shaders.js:17-29). NOISE is used only by FS_BAKE (:187); voro/fbm3/fbm are still used there, so delete only the comment + function (lines 17-29).
- D7 CONFIRMED dead: 'incoming' appears only at audio.js:27; computed sound names are w.snd (config: autocannon cannon mg mortar rifle rocket sniper thump) and fx.js literals. One data line; removal optional.
- D8 CONFIRMED dead: MAT.GRAVEL never referenced (grep MAT.[A-Z_]* over src+tools: no GRAVEL, FLAG, GRASS, DIRT by name); layers reachable in shaders: vertex ids (0,1,3,7,8,9,10,11,12,13,14,15), 2 (flat tops of ASHLAR, shaders.js:263), 3/4/5 (terrain :137-151), 7 (TIMBER_V). Layer 6 is generated (one program + two 512^2 draws) and never sampled. Fix: delete FN[6] (materials.js:140-148) so layer 6 falls to FN_PLAIN; keep the id 6 slot in MAT/TILE/BUMP (positional).
- D9 CONFIRMED: buildMaterials' `res` in the return is unread (renderer uses mats.a/b/scale/mean only); LAYERS and TILE have no importer (all importers take MAT or buildMaterials). Fix: drop `res,` from the return; drop `export` from LAYERS and TILE.
- D10 CONFIRMED debt: fx.js:346 `gate ? 12 : 0`; gate/postern/door are Hornburg ring sections (map.js:126) on the plateau, config.js:18 PLATEAU_Z = 12. Fix: import PLATEAU_Z in fx.js:6 and use it.
- D11 CONFIRMED doc: renderer.js:865 comment "brightest few flashes become real lights"; loop :869 walks fx.lights from the end (newest first, fx.js:58 pushes) and takes six. Reword: "the newest six flashes become real lights".
- D12a (shaders.js:71 divide by r*r, r = 0 in unused slots) UNCERTAIN as a defect: code is as quoted (renderer.js:866 fills lpos with 0). All fragment shaders are `precision highp float`; under GLSL ES 3.00 highp, non-zero/0 is signed Inf as far as I recall the spec (not re-read here), giving att 0 -> skipped, and lcol is 0 anyway. Cannot run WebGL here. Optional hardening: renderer.js after `this.lpos.fill(0)` set `for (let k = 0; k < 6; k++) this.lpos[k * 4 + 3] = 1;` (color stays 0). No need shown.
- D12b (shaders.js:69 pow of possibly negative base) CONFIRMED as hazard, low: `pow(1.-max(dot(n,uView),0.), 3.)`; scratch: float32 dot of a unit vector with itself > 1 for 24% of random unit vectors (excess up to 4.8e-7), so the base can be about -1e-7 where n is parallel to the view; GLSL pow is undefined for x < 0 (NaN on some drivers, and the picture is HDR/post-processed). Fix: `float fz = 1. - clamp(dot(n,uView), 0., 1.); s += uAmb*spec*gl*0.35*fz*fz*fz;`. Not shown to occur on screen (no browser here).
- D13 CONFIRMED cleanup: fx.js:289 `bx === bx` is the NaN test; callers pass NaN for "no blast" (sim.js:150, :1782, :1128), FxQueue passes values through. `!Number.isNaN(bx)` is equivalent for every value (undefined included: both true). Not a bug.
- D14 CONFIRMED doc (tools/shots.js:150-154): comment says the ground keeps the dead; fx.reset() (fx.js:33) clears `fallen` (models of up to the newest 2500 dead) and decals not yet stamped. Could not run the tool (needs a browser). Minimal fix: correct the comments; fuller fix keeps the fallen: `const f = window.__fx, lie = f.fallen.slice(); f.reset(); f.fallen.push(...lie);` (changes battle screenshots vs older reference images).
- D15 CONFIRMED as a note: the numbers agree today (fx.js:23/:50 16384 == renderer.js:124; fx.js:163 13 == renderer.js:24 PF; shaders.js:46 [6] == renderer.js:198 24/18 and :869 k<6; shaders.js:104 [16] == materials.js:15 LAYERS). No defect. Optional: name the decal cap once (export from fx.js).
Next: final cross-check of the lint leads in my area (fx.js:289 done), then hand back.

## Fix check (scratch copy vsmf/fx_fixed.mjs with the A, B, C fixes applied by string replacement; repo untouched)
- A: rifle/mg thrown bodies: no bounce, corpseMan decal on landing (uruk/warg unchanged: corpseOrc).
- B: fallen z 12 -> 0 after breach with groundFn 0.
- C: fallen stays 2500 after troll deaths; a troll trimmed out stamps corpseTroll@8.17; no-model paths unchanged.
## Final verdicts
A confirmed (medium), B confirmed (medium), C confirmed (low), D1-D11, D12b, D13-D15 confirmed (low), D12a uncertain (low). None changes battle outcomes (all render/tools; fxqueue `dropped` is never read by the sim).
Done: handing back.
