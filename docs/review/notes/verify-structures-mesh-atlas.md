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
