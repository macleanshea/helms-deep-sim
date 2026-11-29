# Verify notes: structures-mesh-atlas (independent skeptic)

Step 1: got reviewer's notes (prose only, no final report). Findings to verify, with my ids:
- F1 bug: floating braziers over breached wall sections (structures.js:615, :709)
- F4 bug: angle passed as lathe `part` (structures.js:480, :501, :503, :684)
- F5 bug: _n() wrong under non-uniform scale (mesh.js:68; structures.js:587)
- F2 dead: atlas cells never sampled (atlas.js:104-270, ...)
- F3 doc: loft doc n0/n1 vs a0/a1 (mesh.js:218-222)
- D1 debt: T.CLIFF literal 1 + repeated test (structures.js:619, :623)
- D2 debt: hallArcade scan no wrap / unclosed run (structures.js:516-519)
- D3 debt: nits: mesh.js:361 re-copy; HR dup HR0 (:580/:530); `H - 6.6 - 1.0 + 1.0` (:572); ramp() const params (:712)
- D4 dead: config.js `spr: N` no reader (cross-area)
- L1 leads: ringY, ATLAS_SIZE, CELLPX exports only used locally
Next: read structures.js, mesh.js, atlas.js myself.

## Read: mesh.js 1-364, structures.js 1-200 and 440-720, atlas.js 1-294, renderer.js 130-182/415-440/540-560, golden.js 35-55
- Code is as the reviewer quoted for F1 (structures.js:615, :709), F4 (:480, :501, :503, :684; lathe sig mesh.js:308), F5 (mesh.js:68, structures.js:587), F3 (mesh.js:218 vs :222).
- torchSites used only by structures.js:709 and renderer.js:423 (_bakeTorches, called once :150). No sim use.
- Wall sections: map.js:119 maxHp 9000, kind 'wall'; sim.js:1335 damage path breaches any wall section; so brazier sections 1,5,9,.. can breach. F1 reachable.
- F2 grep: every sprite reference outside atlas.js is SPR.<name> with names: blood corpseMan corpseOrc corpseTroll crater dot flash glow ring scorch smoke spark splinter streak (14). All fx.p()/decal() first args are SPR.<name> or a ternary of SPR names. No `.spr` reader of UNITS (only fx's own particle array this.spr). F2 holds so far; still to check main.js/ui use of the atlas canvas.
Next: scripts for F1 (floating verts), F4 (loops inside shaft), F5 (normal error), golden hash before/after in a scratch copy.

## F1 floating braziers: CONFIRMED (script vsma/f1.mjs)
- Breach wall section 5, rebuild with the same cache: cache 'fires' piece is the same object (key '' never changes); 294 brazier verts stay at z 12.00..14.50 over the section; the ruin 'w5' reaches only z 5.84 within 3 m (8.88 anywhere, at the torn ends); ground 0.99. Brazier sections: 1 5 9 13 17 21 25 29 33 (37 invalid). CULVERT 19, GATE 57: golden's breach set (18,19,20,57) has no brazier section.
- F2 dead atlas cells: CONFIRMED by grep (see above); atlas canvas goes only main.js:34 -> Renderer (renderer.js:140 texture; bound at :611 decals and :837 particles). Sprite slot writers: fx.js:52/:164 (from p()/decal()), renderer.js:1023/1028/1037 (SPR.glow, SPR.dot).
- Baseline hash script vsma/hash.mjs reproduces golden.json: "fortress mesh" 147090 c83bccd85d791b21, "breached" 151596 168614bc5fdaf186.
Next: apply F1, F4, F5 fixes one at a time in scratch copy vsma/repo and re-hash.

## F1 fix tried in scratch copy
- torchSites :615 adds `seg: k`; buildStructures :709 filters breached brazier sections. Golden lines UNCHANGED (147090 c83bccd85d791b21 / 151596 168614bc5fdaf186), fires piece byte-identical when no brazier section is down; 294 verts go per fallen brazier section.
- Key must be the list of fallen brazier sections (not their count: 5-down and 9-down would share a key). Plan uses `gone.join()`; '' when none (same as today).
- Light: renderer.js _bakeTorches (:421, once at :150) keeps the firelight of the fallen brazier; it also bakes occlusion in the same pass, so a rebake on breach is a renderer change (optional follow-up, not needed for the geometry fix).

## F4 angle passed as lathe part: CONFIRMED (script vsma/f4.mjs)
- Repo as is: built shaft corners at 0,45,..; all 324 loop-slit verts lie inside the shaft (-0.328 .. -0.043 m). With a0 = PI/8 turn: corners at 22.5+k*45, slits 0.151 .. 0.309 m proud. Part ids in 'ward' are all 0 (the PI/8 truncates in build(): u8[b+15] = v[o+9]).
- Fix tried: TURN = { capA: false, a0: PI/8, a1: TAU + PI/8 } on the three lathes (:480, :501, :503) with part 0. Only the 'ward' piece changes; golden lines MOVE: fortress mesh 147090 006c096ce80b8ba1, breached 151596 55fa6027d31eea47 (counts unchanged). Battle hashes untouched (render only).
- :684 brazier flame 0.4 -> 0: byte-identical (checked by hash below).
- Reach: hornTower only when props.horn absent (structures.js:423-424): before the horn prop arrives / if its fetch fails (assets.js:49), and in tools/golden.js (no props).

## F5 _n() under non-uniform scale: CONFIRMED (scripts vsma/f5.mjs, vsma/cmp.mjs)
- Unit sphere under scale(1.3,0.65,1.6): stored normals vs the true ellipsoid normal: mean 28.0 deg, worst 44.3 deg off. Same shape via sphere radii [1.3,0.65,1.6]: 0.0.
- Callers: the only non-uniform scale on the builder with supplied normals is structures.js:587 (hall rock lumps; drawn with or without the hallfront prop, :580-593 is outside the if/else). siege.js:83/:126 scale(1, +-1, 1) and mesh.js:64 are mirrors (exact). frame() axes in structures.js are unit (boxes there are flat shaded anyway).
- Two fixes tried in scratch copies: A = inverse transpose (cofactors, sign of det) in _n; B = lump passes radii to sphere instead of scale. A and B give byte-identical fortress meshes; either changes only 'ward' (3532 of 40212 verts, normals only, positions identical); all 50 unit models x 3 levels byte-identical under A. Golden lines MOVE: with F5 alone 147090 5f6e81c5714144bf / 151596 e5eb61d7735dc6d4. Prefer A (cures the trap at its source, no other bytes move).

## F2 dead atlas cells: CONFIRMED, fix built and checked (vsma/at/run.mjs, trimmed file vsma/at/trim.js)
- Original draws 59 cells; 14 are sampled. Trimmed atlas.js = 62 lines (from 294): drop lines 30-34 (sheen), 36 (OUT), 37-50 (soldier, rifleW), 52-70 (orc, blade), 72-88 (vehicleHull), 103-271 (defender/attacker/icon/aircraft/projectile cells, crateBox, ladder), 280 (debris), 288 (wreck), 289 (rubble), 291 (arrow); SPR keeps glow 48, smoke 49, streak 50, ring 51, spark 52, flash 54, corpseOrc 55, corpseMan 56, scorch 57, blood 58, crater 59, corpseTroll 60, dot 63, splinter 65 (same numbers).
- rnd stream: dead cells consume rnd before smoke; seed on entering the smoke cell is 1987576641. With `seed = 1987576641` in drawAtlas (in place of `seed = 7`) all 14 kept cells issue identical canvas calls (recording stub). Render-only; golden untouched (atlas is not hashed, needs a DOM).

## F3 doc: CONFIRMED. mesh.js:218 says "n0 / n1", code :222 reads o.a0 / o.a1; callers horde.js:187, infantry.js:96 pass a0/a1; nobody passes n0/n1.
## D1 T.CLIFF literal: CONFIRMED. structures.js:619 and :623 test `!== 1` (config.js:14 T.CLIFF = 1); :619's test is repeated by the :623 filter. Fix (import T, drop the :619 test, T.CLIFF at :623) is byte-neutral (hash unchanged).
## D2 hallArcade scan: CONFIRMED as fragility only. Real map: one buried run 44.5..136 deg, nothing open at 360, not buried at 0. No effect today.
## D3 nits: all CONFIRMED and byte-neutral together (scratch repoD: golden lines unchanged, 50 models unchanged): mesh.js:361 re-copy of a Uint16 idx; structures.js:580 HR == HR0 (:530), used only at :595; :572 `H - 6.6 - 1.0 + 1.0` === `H - 6.6` (6.4, checked); ramp() base/rail always -3/true (:133, :154, :712).
## D4 config `spr:` (27 unit rows) has no reader: CONFIRMED by grep over src, tools, index.html (only fx.js's own particle field `this.spr`). Cross-area (config.js).
## L1 exports: ringY (mesh.js:28), ATLAS_SIZE, CELLPX (atlas.js:3-4) used only in their own files: CONFIRMED; harmless.

## Golden summary (fortress mesh / breached), battles never affected (render code):
- baseline            147090 c83bccd85d791b21 / 151596 168614bc5fdaf186
- F1 only             unchanged
- F4 only (+F1)       147090 006c096ce80b8ba1 / 151596 55fa6027d31eea47
- F5 only             147090 5f6e81c5714144bf / 151596 e5eb61d7735dc6d4
- F1+F4+F5 together   147090 403a8ef8a4ba8348 / 151596 087fff598f12025f
- F2, F3, D1, D3, L1  unchanged
Repo untouched (git status clean of my doing). Status: verification complete.
