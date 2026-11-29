# Review notes: src/render/structures.js, src/render/mesh.js, src/render/atlas.js

Scope: read-only review (bug / dead / debt / doc). No repo files modified. Scratch scripts go in the scratchpad only.

## Progress so far

### Read in full: src/render/mesh.js (lines 1-364)
- MeshBuilder: transform stack, _tri emitter, hard shapes (frameBox, box, cbox, beam, prism, extrude*), smooth shapes (loft, path, tube, sphere, lathe), old helpers (cyl, wheel, ball), build() with weld.
- build() (329-363): idx is Uint32Array when n > 65535 else Uint16Array; out.index = uniq > 65535 ? idx : new Uint16Array(idx). When n > 65535 and uniq <= 65535 the Uint32 idx is narrowed by copy: correct. When n <= 65535 idx is already Uint16 and gets copied again (harmless extra copy). Index type must be matched by the caller's drawElements type: TO CHECK in renderer.js / structures.js (UNSIGNED_SHORT vs UNSIGNED_INT chosen by index instanceof?).
- build(): hash table cap = 1 << ceil(log2(2n+1)); for n >= 2^30 would overflow, not reachable.
- build(): normals packed as Math.round(n*127) into Int8: fine for unit normals. Color clamped. part and material written raw to u8.
- build(): bbox has x0,x1,y0,y1,z1 only (no z0); with n === 0 bbox is [1e9,-1e9,1e9,-1e9,-1e9]: TO CHECK whether any caller uses bbox of an empty mesh.
- _tri (72-86): flat normal skipped when degenerate (l < 1e-12 returns, no NaN). With supplied normals no degenerate check, but normals come from unit().
- unit() guards zero length with `|| 1` (returns zero vector, not NaN).
- wall() (108-115): l guarded with `|| 1`. With batter, n = unit([...]) fine.
- beam() (178-186): L guarded; ul < 1e-4 fallback. OK.
- path() (280-290): if two consecutive pts coincide at the ends, d = unit(0) = [0,0,0]; then u stays, v = cross(0,u) = 0 -> degenerate ring (zero v). Only matters if a caller passes duplicate points: TO CHECK callers.
- loft(): doc comment says options "n0 / n1" for a partial sweep, code reads o.a0 / o.a1 (line 218 vs 222). Candidate doc finding: confirm no caller passes n0/n1.
- Lead: `ringY` exported, used inside mesh.js by lathe() (line 309), so the export keyword is unneeded only if no other file imports it: TO CHECK with grep.

### Read in full: src/render/atlas.js (lines 1-294)
- ATLAS_SIZE 2048, CELLPX 128, COLS 16 -> 256 cells; highest SPR index 65, plus literal cells 13,14,15,26,27,28,29,30. All in bounds.
- cell(): clip rect 124 px centered, so drawing cannot bleed to neighbors.
- Literal cell indexes 13,14,15,26-30 are not in SPR: TO CHECK who refers to them (magic numbers that must match elsewhere, e.g. ui/portraits or config icon ids).
- Module-level `seed` reset to 7 in drawAtlas(): deterministic.
- Lead: ATLAS_SIZE, CELLPX exported and used locally; check for outside importers.
- Line 285 `c.fillStyle = '#fff'` before blob() which sets fillStyle itself: redundant, trivial.
- Line 281 flash: `c.fillStyle = g; poly(c, ..., g)` sets fill twice: trivial.

## Next
1. Read src/render/structures.js lines 1-720 in full.
2. grep callers: build(), .index, drawElements type, bbox use, SPR literal cells, ringY/ATLAS_SIZE/CELLPX importers, loft n0/n1.
3. Check breach / restart rebuild paths for cached structure pieces.

### Read in full: src/render/structures.js (lines 1-720)
Suspicions raised (not yet settled):
- S1 (likely bug, visual): lathe(profile, n, col, part = 0, at, axis, o) is called with an angle in the `part` slot:
  structures.js:480, :501, :503 pass `Math.PI / 8`; :684 (brazier flame) passes `0.4`. The value lands in the per-vertex
  part id (mesh.js build(): `u8[b + 15] = v[o + 9]` truncates 0.39 -> 0) so nothing visibly breaks, but the evident intent
  (turn the 8-sided horn tower by 22.5 deg so loops sit on faces and belfry piers on corners; loops at k*45deg use the
  apothem `rr * cos(PI/8)`, piers at k*45+22.5) is not applied. TO CHECK: git history of lathe signature; whether hornTower
  is reachable (only when props.horn is missing); whether part ids are read as float anywhere (shader).
- S2: 'fires' piece key is '' and torchSites() (604-624) does not look at `breached`; a brazier at wall section k (k=1,5,9..)
  stays at z=WALL_H after that section is breached unless `valid` flips on breach. TO CHECK map.js `valid`, renderer use of torchSites.
- S3: ring piece key = breached + leaves. ringSection for kind 'ring' has no breached variant; check whether plain ring sections can be breached in the sim (then only rubble appears).
- S4: wall piece key `${down(k)}${down(k-1)}${down(k+1)}` vs wallSection inputs (s.breached, prevDown, nextDown, capA, capB): consistent, incl. k = N_WALL-1 where segs[N_WALL] is a ring seg (capB true via kind !== 'wall', down(N_WALL) = 0). capA does not test kind but k-1 is always a wall seg or undefined. OK.
- S5: hallArcade (516-519) scans k=0..720 for the longest buried arc but never closes a run still open at k=720 and does not join a run that wraps through angle 0. TO CHECK with the real map where the buried arc lies.
- S6: ramp() line 155 `L = Math.hypot(dx, dy)` unguarded (ox = -dy / L). Only NaN if two successive edge points coincide. TO CHECK quickly with real map (scan built vertex data for NaN).
- S7: ramp() params `base` and `rail` are always -3 and true (line 712): constant params. Minor.
- S8: hallArcade: `HR` (580) duplicates `HR0` (530); `H - 6.6 - 1.0 + 1.0` (572). Minor.
- S9: cache lifetime: check renderer for where the cache Map lives, whether it is cleared when map changes / on restart, and how the GPU buffer is (re)allocated when count grows (rubble adds vertices).
- S10: buildStructures concatenates unindexed pieces: no 16-bit index concern here.

## Next
grep renderer.js for buildStructures/torchSites/cache; map.js for `valid`, `breached`; sim for which segment kinds can breach; git log -S for lathe signature; run a node scratch script to build structures and scan for NaN / degenerate normals and count vertices.

## Settled (scratch script scr/s1.mjs in the scratchpad; builds map + structures headless)
Facts: N_WALL 38, N_RING 36, WALL_H 12, RING_TOP 21, CULVERT seg 19, GATE 57, POSTERN 72, DOOR 66. Tower r 7.5.
Whole fortress = 147,090 verts (2.94 MB, unindexed); everything breached = 241,110 verts. No non-finite positions and no
zero normals in any piece in either state -> S6 (ramp NaN) dismissed on the real map; degenerate geometry: none found.
tools/golden.js hashes buildStructures(map, segs) whole and with culvert-1..+1 and gate breached, WITHOUT props and without
`leaves` -> any geometry change in structures.js (or mesh.js emit order) moves "fortress mesh" / "fortress mesh, breached"
in npm run golden (also in --quick). Battle hashes are not affected by render code.

- FINDING F1 (bug, high confidence): floating braziers. torchSites(map) (structures.js:604-624) takes no segs; line 615
  `for (let k = 1; k < N_WALL; k += 4) { const sg = segs[k]; if (sg.valid) out.push({... z: WALL_H }) }` and the piece is
  cached with a constant key: `piece('fires', '', ...)` (line 709). Script confirms: with wall sections breached, brazier
  vertices remain at walk height (z >= 12) over sections 1,5,9,13,17,21,25,29,33 (2646 verts total), while brokenWall leaves
  0.8-2.4 m of footing mid-section. The banner on the same walk is built inside the wall piece ("it falls with its section",
  line 182). Renderer._bakeTorches() (renderer.js:421, called once at :150) also keeps the firelight there.
  The culvert blast (segs 18,19,20) does not hit a brazier section, so golden's breached mesh would not change if the fix only
  drops braziers of breached sections... (it would not: 18,19,20 are not in the list; GATE has none).
  Fix: tag wall-walk sites with their section (`seg: k`), and in buildStructures build the fires piece from
  `torchSites(map).filter((t) => t.seg == null || !segs[t.seg].breached)` with key = the breached brazier sections joined
  (e.g. `[1,5,...].filter(k => segs[k].breached).join()`). Optionally rebake the torch map in _updateStructures.
  Does not change sim outcomes. Golden "fortress mesh" hashes unchanged (extra field is not hashed; no brazier section in golden's breach set).
- S3 dismissed: plain 'ring' sections have maxHp 1e9 and sim.js damage path returns early (`s.maxHp > 1e8`), so they never breach.
- S5 dismissed: hall buried arc on the real map is one run 44.5..136 deg, not wrapping through 0; map is frozen and golden-hashed. Fragility only.
- S9: renderer.js:551 `gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.DYNAMIC_DRAW)` reallocates each rebuild; count set from mesh.count; drawArrays. No growth bug.
  Rebuild trigger renderer.js:853/1207 `sim.structVersion !== this.structVersion`; Sim starts at 1 and ++ per breach (sim.js:116, :1362). A restart is seen
  as a version change (N+1 -> 1) unless the old sim had no breach (then nothing to rebuild). Cache keys cover breached->intact. OK.
  Sim sets segs[DOOR].leaves = true in its constructor (sim.js:101) before first render, so key 'L' is stable.
- S1 history: lathe(profile, n, col, part = 0, at, axis, o) has had `part` in that slot since it was introduced (dbdd2cb);
  hornTower passed Math.PI / 8 there from its first commit (21e15fb). So the rotation never applied. Still to quantify.

## Next
- index type handling for MeshBuilder.build(true) in renderer (UNSIGNED_SHORT vs INT), bbox of empty mesh.
- quantify S1 (are tower loops buried?), check whether props.horn asset ships.
- atlas: who uses literal cells 13,14,15,26-30; importers of ATLAS_SIZE/CELLPX/ringY; loft doc n0/n1.

## Settled (continued)
- Index handling: MeshBuilder.build(true) -> out.index is Uint16Array unless uniq > 65535 (then Uint32Array); renderer.js:251 picks
  `geo.index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT` and draws with geo.itype (:795). Consistent; no 16-bit overflow.
  (mesh.js:361 `new Uint16Array(idx)` re-copies an array that is already Uint16 when n <= 65535: harmless.) Structures use build(false) + drawArrays.
- Atlas grid: shader maps cell UV as (col,row + 0.5 + corner*0.96)/uCols (shaders.js:465, :497 uses 0.97) = 122.9 / 124.2 px of a 128 px cell;
  cell() clips to 124 px. 0.97 * 128 = 124.16 > 124 clip but still inside the 128 cell (transparent margin). No bleed. COLS imported by renderer (uCols). OK.
- FINDING F2 (dead, high confidence): most of atlas.js is never read. The atlas canvas goes only to Renderer (main.js:34,38) as the
  particle/decal texture (renderer.js:138-141). Every sprite reference in src is SPR.<name> with one of 14 names:
  glow, smoke, streak, ring, spark, flash, corpseOrc, corpseMan, scorch, blood, crater, corpseTroll, dot, splinter (grep over src and tools).
  Nothing reads UNITS[].spr (config.js `spr: N` fields have no reader), and no code passes a numeric cell. So the unit, siege,
  aircraft and projectile cells (SPR 0-41), the literal icon cells 13,14,15,26-30 (atlas.js:207-224), and debris, wreck, rubble, arrow
  are drawn at startup and never sampled: atlas.js lines 104-270, 280, 288, 289, 291 and helpers soldier, rifleW, orc, blade, vehicleHull,
  crateBox, ladder. Leftover of the 2D renderer replaced in 9f2f504; UI portraits come from assets/units/atlas.webp (ui/portraits.js).
  Caveat for the fix: the module rnd() stream is shared; the dead cells draw rnd() before smoke/scorch/blood/crater, so deleting them
  changes those four sprites' random shapes unless the seed is re-set (e.g. `seed = <n>` before the effects block) - visual only.
  No sim change, no golden change.
- Leads: ATLAS_SIZE, CELLPX: used only inside atlas.js (export unneeded, harmless). ringY: used only by lathe() inside mesh.js (export unneeded, harmless; sibling of ringZ/ringX).
- loft() doc (mesh.js:218-219) says options "n0 / n1 to skin only part of the way round"; code reads o.a0 / o.a1 (line 222), callers pass a0/a1
  (horde.js:187, infantry.js:96). Doc finding F3.

## Next
- quantify S1 with numbers; check whether the horn prop ships (assets) so hornTower is fallback only.
- mesh.js _n(): normals transformed by M (not inverse transpose) - check non-uniform scale users.
- scan unit models built with MeshBuilder for zero normals / NaN (mesh.js robustness).

- FINDING F4 (bug, fallback path only; high confidence on mechanism): S1 confirmed by scr/s2.mjs. In the 'ward' piece built without props
  (the built-in tower), all 324 vertices of the 9 loop slits (3 of them lit, MAT.EMIT) lie inside the octagonal shaft (best case 4 cm
  below the face); if the shaft is turned PI/8 they all stand outside, up to 0.31 m proud. So the `Math.PI / 8` passed as lathe's 4th
  argument (structures.js:480, :501, :503) was meant as a turn; it is `part`, truncated to 0 in build(). Loops (a = k*45deg, apothem
  rr*cos(PI/8)), belfry piers (k*45+22.5) and haunches (k*45, rp*cos(PI/8)) all assume octagon corners at 22.5+k*45.
  Same slip at :684 brazier flame `..., [1.0, 0.56, 0.16], 0.4, [t.x, t.y, t.z], ...` (0.4 as part; no visible effect on a 6-sided flame).
  Reach: assets/game ships horn-prop, hallfront-prop, gatehorse-prop, so hornTower() shows only until the prop loads or when its fetch fails
  (assets.js warns "the built-in one stays"), and in tools/golden.js (no props) -> "fortress mesh" hashes include it.
  Fix: pass 0 as part and turn through loft's own options: `{ capA: false, a0: Math.PI / 8, a1: TAU + Math.PI / 8 }` (loft treats
  a1 - a0 == TAU as closed, mesh.js:222) on the three tower lathes; brazier: replace 0.4 with 0 (byte-identical) or likewise a0/a1.
  Golden: the tower turn moves "fortress mesh" and "fortress mesh, breached" (not battle hashes); replacing 0.4 by 0 moves nothing.
- Part ids in the whole fortress mesh: only 0 (script) - the fractional parts all truncate to 0.
- _n() (mesh.js:68) transforms normals with M's linear part, right for rotations/mirrors/uniform scale; wrong for non-uniform scale.
  Only non-uniform user: structures.js:587 hall rock lumps `.scale(sz*(0.8..1.3), sz*(0.65..1.05), sz*(0.9..1.6))` on m.sphere (smooth normals).
  Candidate F5 (bug, low severity): shading on those lumps tilts toward the long axis instead of away. Fix = inverse-transpose in _n
  (cofactor matrix, sign by determinant); moves fortress mesh hashes.

## Settled (final round)
- F5 confirmed (scr/s4.mjs): sphere under scale(1.3, 0.65, 1.6): stored vertex normal vs its own face normal mean 37 deg / worst 60 deg,
  against 25 / 29 deg unscaled (the low-poly smoothing baseline). Mirror scale(1,-1,1) is exact. Only caller with non-uniform scale: structures.js:587.
- Unit models (scr/s3.mjs, buildModels()): 50 models, 58,343 welded verts, largest 4,364; no NaN, no zero or non-unit normals, indexes in range.
  build() edge cases: 66,000 unique verts -> Uint32Array; 66,000 welded to 3 -> Uint16Array; empty mesh -> index null. No overflow.
- torchSites magic number: `map.type[...] !== 1` at structures.js:619 and :623 is T.CLIFF (config.js:14 T = { GROUND: 0, CLIFF: 1, ... }); the :619 test is repeated by the :623 filter. Debt.
- Arc stairs carry x, y, dx, dy (map.js:175), so torchSites line 622 is fine for them.
- Restart: main.js makes a fresh Sim for setup (:136) and for battle (:276), each structVersion 1; renderer compares versions only (renderer.js:853, :1207),
  props compare sim identity too (:854). No failing path found (a new sim is always drawn at version 1 before it can breach), fragile only. Not in my files.
- README/docs statements about the three files checked (README.md:305-313, roadmap 247-285): accurate.
- Small nits: mesh.js:361 re-copies a Uint16 idx; structures.js:580 `HR` duplicates `HR0` (:530); :572 `H - 6.6 - 1.0 + 1.0`; ramp() `base`/`rail` always -3/true (:712).
- config.js `spr: N` on every unit has no reader (cross-area, for the config reviewer).

## Final list
F1 bug  floating braziers over breached wall sections (structures.js:615, :709; renderer.js:150/421 light bake)   high
F4 bug  angle passed as lathe `part` (structures.js:480, :501, :503, :684): fallback tower loops buried              high (fallback path)
F5 bug  _n() wrong under non-uniform scale (mesh.js:68; structures.js:587)                                           high, low severity
F2 dead ~45 atlas cells and their helpers never sampled (atlas.js:104-270, 280, 288, 289, 291)                        high
debt    T.CLIFF literal + repeated test (structures.js:619, :623); hallArcade scan no wrap (:516-519); nits above
F3 doc  loft options named n0/n1 in the comment, a0/a1 in code (mesh.js:218-219 vs :222)
Leads dismissed: ringY, ATLAS_SIZE, CELLPX exports are used inside their own files.
Status: review complete; handing back.
