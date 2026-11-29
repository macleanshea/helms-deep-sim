# Review of the render fixes for regressions (worktree /home/user/hd-wt/render, branch part6-render, base cb4870cf)

Task: read every commit cb4870cf..HEAD, try to show each broke something. Change nothing in the worktree.

## Step 1 (started)
- git log --stat read. Next: read each commit's diff, newest area first (models, structures-mesh-atlas, shaders-materials-fx, renderer), with the code round it.
- All 51 diffs read once. Doubts to settle (in order):
  1. models: build every model at base and HEAD in node, diff full/mid/lod/anim/big per model; only the intended ones may differ.
  2. 2dfd866 (ladder/ram by name): is d.crew always set? any other user of meshes.ladder / meshes.ram / models 'ladder','ram' (ui, tools, asset manifest)? ramBare anim change vs shader.
  3. a3a2ba2: figure() other uses of col.arms. bdb1029: col.arms/legs/sleeves removal in uruk().
  4. 1e7d080: how chunk() sets body (default undefined or 0?), renderer's use of c.body.
  5. c84a0af: groundFn, s.len/s.half on FxQueue copies. 0a988c4: warg sz===0? other fallen.push sites.
  6. 0001944: add[] values only 0/1? c.lift / live users.
  7. 3575dab: buildMaterials with FN[6] missing; any use of layer 6. 3dc1feb/a851d05 exports grep.
  8. 74fdba9: _bakeHordeTorches side effects in terrainThumb. 10f2101: dots vs partMax. 363db44/022f29e: _ensurePost.
  9. c3406bb: perf.frame(real): does the governor use it? d500335: cam.ground identity per frame. ca9256b: camState import, NaN.
  10. fee40c0: ui.banner signature, string conventions. e265eea: callers of loadUnitPacks.
  11. f11bf9d: SPR names used anywhere vs kept; atlas pixels base vs HEAD in the browser.
  12. 4f05ba9: renderer handling of the fires piece key; glow sprites at brazier sites. 7d58142/cf05af1: golden --quick lines.

## Settled so far (no regression found)
- Models (script rr-scripts/models-diff.mjs base vs HEAD, base extracted to scratchpad/rr-base): only intended differences. full: warg only (rider arm color). mid: cargo, troll, warg. lod: berserker(B), chief, cmd, urukB (man, held to 2.1 m), crate, hedgehog, mortar, warg (no longer two-box), troll (follows its mirrored mid). anim: berserker(B) [8] 1.2->1.52, ramBare. Removed: ladder, ram, bolt. Keys name,bbox dropped: no reader (grep). So cf05af1 (normals) and bdb1029/b59e277/11886e6 change no unit model, as they say.
- 2dfd866: ladder and ram both carry crew in config (static), MESH_OF now names ladderBare/ramBare; no other user of meshes.ladder/ram; asset packs ladder/ram go by unit key (unitAsset), untouched.
- 1e7d080: chunk() sets body only from death() ({body: d.team}); rubble has body undefined -> still bounces. OK.
- c84a0af: all segments have len/half; _syncWalls runs before fx.breach; only lowers (g < c.z). OK.
- 0a988c4: warg sz === 0 (not big/heavy) so it is in the first branch; only fallen.push is in _fall. OK.
- 0001944: add is 0/1 at all 36 p() calls (rr-scripts/padd.mjs). live/lift/dropped/heroZoom/camF/stats.parts/dots: no readers.
- 3575dab: FN_PLAIN fallback in buildMaterials; shaders sample layers 3,4,5 and vertex ids; no MAT.GRAVEL user. 3dc1feb/a851d05: no importer of LAYERS/TILE/ATLAS_SIZE/CELLPX/res.
Next: renderer items 8-12 of the list above.
- golden --quick at HEAD (a7a094f): map lines same; fortress mesh 147090 403a8ef8a4ba8348 and breached 151596 087fff598f12025f, both the values 7d58142 + cf05af1 say they produce. rr-scripts/pieces-diff.mjs: of 80/84 pieces only `ward` differs from base (and `fires` when a brazier section 1/5/9 is breached: 3 braziers fewer); torch site list identical (42), fires piece rebuilt only when a brazier section falls. rr-scripts/ward-diff.mjs: 528 vertices moved, all inside the horn tower's box; 3532 normal-only changes, all material ROCK (lumps), none flipped against the winding, no zero normal. Horn tower's loops (apothem at 45k deg), belfry piers (corner radius at 22.5+45k) and haunches all agree with the turned shaft and cap.
- 0396a09: idx is a fresh typed array of exactly n entries; no aliasing.
- 74fdba9: _bakeHordeTorches early-outs unless n or _htDirty; blank then restore is consistent. 10f2101: torch write guarded by dots + 2 <= partMax; dot write already guarded.
- 022f29e/363db44: fallback path re-enters with hdr false, frees the half-built set; _freePost before bindFramebuffer. OK by reading; exercised in the browser next.
- c3406bb: Perf.frame only records and throttles the overlay text; no governor reads it. d500335: cam.ground is set once (map.terrZ). ca9256b: camState imported in main.js.
- e265eea: only waiter on the promise is tools/shots.js; each extra has its own catch.
- 2dfd866 ramBare anim: ramBody/legacy ramBare have only part ARM; shader uses uPivot.x/uPivot2.x/uLegX for legs and kneel only. No visible change.
- f11bf9d: the 14 SPR names used in src are exactly the 14 kept; no sprite by bare number.
Next: browser script rr-scripts/page.cjs on port 5310 (atlas pixels base vs HEAD, quality switch, breach with a body on the walk, defender blast chunk, context loss), then smoke (assets and assets=0) and uicheck.
