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
