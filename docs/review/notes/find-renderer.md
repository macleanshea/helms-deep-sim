# find-renderer: review notes (area: src/render/renderer.js, camera.js, perf.js, assets.js)
READ-ONLY review. Scratch scripts: /tmp/claude-0/-home-user-helms-deep-sim/1c15f35f-ac51-5be0-924d-0d69082c7305/scratchpad/rv/ (packs.mjs, models.mjs, post.mjs, cam.mjs).

## Covered so far (read in full, line by line)
- src/render/renderer.js 1-1230 (all)
- src/render/camera.js 1-148 (all)
- src/render/perf.js 1-135 (all)
- src/render/assets.js 1-63 (all)
- Callers read: src/main.js 24-131 (boot, camera helpers, zoomAt, resize), 1228-1263 (minimap), 1290-1506 (frame loop, quality settings, boot of assets and perf)
- README.md 228-317 (settings, performance, LOD table, unit models from files)
- Headless checks run: every pack in assets/game parses (25 units incl. 4 aircraft, 3 props, 1 texture); buildModels() gives all 48 names renderer.js refers to; LOD table computed.

## FINDINGS HELD (full)

### F1 BUG (confirmed by script post.mjs) renderer.js:634-670 `_ensurePost` HDR fallback throws every frame
Evidence:
  637: if (this.post) { const p = this.post; gl.deleteFramebuffer(p.msFbo); ... 640: for (const b of p.bloom) { ... } }
  664: if (!ok) { this.hdrOK = false; this.post = p; return this._ensurePost(w, h, want); }
  667: p.bloom = [target(bw, bh), target(bw, bh)];   // assigned only AFTER the fallback return
Path: EXT_color_buffer_float is present (hdrOK true) but the RGBA16F multisampled framebuffer (or the RGBA16F resolve target) is not FRAMEBUFFER_COMPLETE. Line 664 stores the half-built `p` (no `bloom`) in this.post and recurses; the recursion's cleanup at 640 iterates `p.bloom` (undefined) -> TypeError "p.bloom is not iterable". this.post stays the bloom-less object and hdrOK is now false, so p.hdr(true) !== hdr(false) on every later frame -> same throw each frame. render() dies at line 878 before drawing: black/frozen picture at Medium/High/Ultra/Auto, and main.js frame() stops after renderer.render (no overlay, HUD, minimap). The comment says the intent is "fall back to the 8-bit picture for good".
Second trigger (less certain): a canvas with a zero dimension (window/viewport height 0) makes the attachments zero-sized -> incomplete -> same path, on any HDR-capable machine; after a fix it would still switch HDR off "for good" for a transient zero size.
Script result: "float incomplete, frame 1: THROWS TypeError: p.bloom is not iterable; hdrOK=false" (and frames 2, 3 likewise).
Fix: give the half-built object an empty list before the check: at line 643 `const p = { w, h, want, hdr, bloom: [] };` (or `for (const b of p.bloom || [])` at 640). Optionally Renderer.resize: clamp w,h to >= 1.
Golden: no. Confidence: high on the throw (reproduced with a stand-in GL); medium on how common such hardware is (the code comment says it exists: "a card that says it can and cannot").

### F2 BUG/leak (low severity) renderer.js:877-878 post-processing targets kept allocated at quality 'low'
Evidence: 878: const post = q === 'low' ? null : this._ensurePost(vw, vh, q === 'high' ? 4 : 2);  -- this.post is never freed when q becomes 'low'; _ensurePost frees the old set only when it builds a new one.
Path: Auto quality steps medium -> low on a struggling machine (main.js:1313 applyQuality). The medium set (2x MSAA color RGBA16F + depth24 at 1.5x DPR, resolve RGBA16F texture, two bloom targets) stays in GPU memory for as long as the game stays on Low: for 1920x1080 CSS at dpr 1.5 about 2880x1620 x (2 samples x (8+4) bytes) = ~112 MB + ~37 MB resolve. It is the machine that is short of GPU that keeps it.
Fix: factor the delete block (637-641) into `_freePost()`; in render: `if (q === 'low' && this.post) { this._freePost(); this.post = null; }`.
Golden: no. Confidence: high that it is retained; it is not an unbounded leak.

### F3 BUG (edge, needs main.js fix) camera.js:90-98 toGround + main.js:118-124 zoomAt: wheel zoom with the pointer near the horizon flings the camera
Evidence: camera.js 86-88 doc: "A pixel above the horizon ... gets the point on that bearing at the limit of the view, so a drag or a zoom toward the sky still behaves." main.js zoomAt: g0 = toGround(before); zoom *= f; g1 = toGround(after); cam.x += x0 - g1[0].
The pitch follows the zoom (pitchFor), so one wheel notch moves the horizon row; a pixel just below the horizon maps to ground ~2 km away before and to the 4.2 km reach limit (or a very different far point) after.
Script cam.mjs (1920x1080, one wheel notch of 100): zoom 20, tilt -0.2 (the clamp's lower limit; PageDown or tilt drag): horizon at row 89; pointer at row 119 -> camera shift 2737 m; row 200 -> 187 m. zoom 44, tilt -0.2: horizon row 212; pointer row 217 -> 430 m, row 242 -> 61 m. At tilt 0 the horizon is off screen and shifts are <= 34 m.
What the player sees: with the view laid low, rolling the wheel with the pointer on far ground snaps the view to the map edge (clampCam limits x,y to -120..WORLD+120).
Fix (main.js:118-124, minimal): cap the correction, e.g. `const q = camState(app.cam, vw, vh), mx = x0 - g1[0], my = y0 - g1[1], m = Math.hypot(mx, my), k = m > q.dist ? q.dist / m : 1; app.cam.x += mx * k; app.cam.y += my * k;` (the boom length is the natural scale: an honest anchor never moves the center further than that in one notch).
Golden: no. Confidence: high on the numbers; medium that players meet it (needs tilt below 0 and zoom above ~15).

### F4 DOC README.md:258-276 says dots are chosen per unit; code chooses dots once per view, at 1.3x the table's zoom
Evidence: README 273-274 "The scale is measured where each unit stands, so ... the far end of the same host is boxes and dots"; table column "Dots below 1.4 / 1.2 / 1.1 / 0.9".
renderer.js:987-989: "Dots or figures is likewise one choice for the whole view, by the zoom" ; `const dotsNow = cam.zoom * dprI < zDot * 1.3;` and 1012 `this._tier = tier === 3 ? 2 : tier;` (a unit below the dot scale in a view that is not all dots is a box).
So dots take over at 1.8 / 1.6 / 1.4 / 1.2 px per meter at the middle of the view (times lodBias), for the whole view. The other two columns match the code (checked: low 3.57/9.0, medium 2.54/5.25, high 1.90/3.3, ultra 1.53/2.48).
Fix: README wording + column. Golden: no. Confidence: high.

### F5 DOC README.md:278-285 "Unit models from files" is out of date
Evidence: "The Uruk-hai are drawn from a model made outside the game ... Everything else still uses the built-in models". assets/game/manifest.json has 25 packs: every soldier and horde kind, tank, ifv, howitzer, catapult, ram, tower, ladder, and the four aircraft (jet, cargo, helo, transport); plus 3 fortress props and the patina texture. Also README 260 "full models (about a thousand triangles for a soldier ...)" describes the built-in models; file models are ~4000/900/250/60.
Fix: rewrite the paragraph. Confidence: high.

### F6 DEBT perf overlay level label disagrees with what is drawn. renderer.js:908-909 vs 989
  908: const tier = zc < L.dot ? 3 : zc < L.box ? 2 : zc < L.hero ? 1 : 0;  st.tier = tier;   (no lodBias, no 1.3)
  989: const dotsNow = cam.zoom * dprI < zDot * 1.3;   (zDot = L.dot * bias)
Between L.dot and 1.3*L.dot*bias the overlay and the benchmark's "detail" column say "boxes" while every soldier is a dot; the same `tier` picks the props' geometry (927). Fix: compute `dotsNow` once in render and use it for st.tier (and apply lodBias to the label). Confidence: high, low importance.

### F7 DEBT no handling of WebGL context loss anywhere (grep for contextlost/contextrestored/isContextLost: none)
After a GPU reset or the browser dropping the context the canvas stays blank with no message while the sim, overlay and HUD run on; with the perf overlay up, _time pushes six {name, q:null} a frame that _collectTimes can never retire (821: getQueryParameter returns null -> break), so _queries grows without bound. Fix (minimal): main.js: on 'webglcontextlost' preventDefault and pause with a toast; on 'webglcontextrestored' reload; renderer: skip _time when gl.isContextLost() or cap _queries (e.g. drop the oldest past 64). Confidence: medium (not reproduced; from reading).

### F8 DEAD / small
- renderer.js:819 `this._queries[0].q !== this._query`: _collectTimes runs at the top of render after `_time(null)` cleared _query, so the test is always true.
- renderer.js:949 `fx.fill(this.partF, this.partU, this.partMax, sim)`: fx.js:139 fill(F, U, max) takes three; `sim` is ignored.
- assets.js:23-26: the JSDoc for loadUnitPacks (@param onUnit, progress) sits above parseProp (line 27-28), and onProp/onTexture are undocumented. The only caller passes progress = null (main.js:1484).
- camera.js:18,19,25 PITCH_FAR, PITCH_NEAR, pitchFor exported, used only in camera.js. assets.js parsePack/parseProp likewise only used in-file.
(To check still: this.camF, stats.parts, stats.dots, a.height, a.name never read.)

### F9 DEBT camera.js:40 camState's cache key leaves out cam.dpr and cam.ground
Script: same camera object, dpr 1 -> 2: cached pitch 0.4186 kept, fresh value 0.5758. Not reachable today: main.js builds a new rcam each frame (1419) and app.cam has no dpr. Because rcam is new each frame the cache never hits for the renderer and a `_q` object + defineProperty is allocated per frame. Fix: add `q.kdpr === (cam.dpr || 1)` to the key; optionally keep one rcam in main.js. Low.

## Ruled out (and why)
- Instance buffer capacity: _put doubles the CPU list (330-334); GPU store is re-specified each frame at gcap >= m.n (920-921) and m.n equals the sum of its lists. No overflow.
- Particle buffer: dots guarded by partMax (1035), torches by `dots < 9000` (1018) with at most 2 per unit; _HT 6000 floats guarded by `_nHT < 2000`. Stamp buffer 16384 matches fx.js decal cap 16384 (fx.js:50).
- Skinned index type: UNSIGNED_SHORT hard-coded (322); all packs have <= 12265 vertices and parsePack reads Uint16.
- Asset failure paths: manifest 404 / bad JSON -> returns 0; pack 404, bad magic, truncated data (RangeError) -> caught per unit, built-in model stays; texture 404 -> same; pack without texture -> addUnitAsset returns early. ?assets=0 -> props undefined (buildStructures defaults null), patina placeholder made in _scene (751-755).
- Clip lookups in _fillUnits with the shipped packs: every branch finds a clip (defenders have aim, attackers idle, machines idle/turret, ladder up/idle).
- PROP_MESH covers all four prop kinds the sim creates (wire, av, mine, claymore).
- Texture-unit hygiene: composite pass leaves TEXTURE1 active (966) but every later bind sets its unit explicitly.
- terrainThumb / _bakeTerrain temporaries are deleted. _ensurePost frees the previous set on resize/quality change (apart from F1, F2).
- README LOD table columns "boxes below" and "stand-ins below" match lod() for all four levels.
- Shadowing of `L` and `st` inside _fillUnits is block-local and harmless.

## Open leads (next)
1. sim.addProp (sim.js ~395-408) does not bump propVersion: are props ever added to a running sim (renderer would not show them)?
2. `mseg[((yi / 4) | 0) * (WORLD_W / 4) ...]` (renderer 1004): magic 4 must equal CELL; S_CLIMB height duplicated from Sim.unitZ: compare.
3. Fields written and never read: camF, stats.parts, stats.dots, asset.height, asset.name.
4. app.assetsReady consumers; loadUnitPacks with a manifest that is valid JSON but not an object.
5. main.js rpan drag (508, 536-552) near the horizon: same class as F3?
6. MAX_UNITS vs partMax 40000; shader attribute layout vs _put bytes (pose/wash in byte 31).
7. tools/shots.js use of renderer API.

## Update 2: open leads settled (all seven)
Read in addition: src/sim/sim.js 276-286 (unitZ), 388-408 (_addWork), 812 (_climbTime); src/main.js 534-552 (drag pan); tools/shots.js 98-108, 172-186; src/render/shaders.js 320-335, 399-416 (instance attributes).

1. Props added mid-battle: RULED OUT. Sim._addWork (sim.js:395) is called only from deployment (sim.js:189); propVersion is bumped on removals (416, 1817) and the renderer also rebuilds when the sim object changes (renderer.js:854).
2. renderer.js:1004 `mseg[((yi / 4) | 0) * (WORLD_W / 4) + ((xi / 4) | 0)]`: 4 is config.js CELL and WORLD_W/4 is GW; renderer.js:913, 1157, 1182 use 0.1 for DT. S_CLIMB height (995-1003) repeats Sim.unitZ (sim.js:276-282) and agrees with it. DEBT, low: import CELL/GW/DT instead of literals. No golden change.
3. CONFIRMED DEAD: renderer.js:201/859 `this.camF` (written, never read anywhere); stats.parts (199, 950) and stats.dots (199, 1133) never read (perf.js and tools/shots.js read units, tris, draws, tier, cpu, gpu, gpuOk only); asset fields `name` and `height` (269) never read; renderer.js:627 `heroZoom()` has no caller in src, tools or docs. `debugClip` (1099-1100) is a documented debugging hook: keep.
4. app.assetsReady: read only by tools/shots.js:105 ("unit models from files, if any, are in before the first picture").
   NEW F10 DEBT assets.js:45-50: the fetches for fortress props and the patina texture are not awaited, so the promise loadUnitPacks returns resolves while they may still be loading; shots.js then takes and pixel-compares pictures (176-186) of a fortress that may or may not have its sculpted pieces (addProp rebuilds the fortress when one lands) and patina. Fix: collect those promise chains in an array and `await Promise.all([...extras, ...units])`. Also the return value `done` counts failed packs too and nobody reads the number. Confidence: medium (race read from the code, not reproduced).
5. Drag pan near the horizon (main.js:537-545): pitch and zoom do not change during the drag, so the grabbed point stays under the pointer as intended; NaN guarded at 545. RULED OUT.
6. MAX_UNITS is 65536 > partMax 40000: guarded at renderer.js:1035. Instance bytes agree with the shaders: location 7 iAnim = (walk, atk, tilt, pose) for VS_UNIT; the skinned shader takes the wash from the same fourth byte. RULED OUT.
   NEW F11 BUG (tiny) renderer.js:1084, 1092, 1097: a looping clip's frame is `start + fr` with fr < cl.frames in double precision, but it is stored in a Float32 (f[o + 5], line 336) and the shader takes int(iSP.y) (shaders.js:409). Within half a float step below the clip's end it rounds up to the first row of the NEXT clip (checked: Math.fround(500 + 29.99999) === 530), or past the texture's last row when the clip is the pack's last (defenders' `run`; Math.fround(803 - 1e-5) === 803). About 1 in 10^6 unit-frames: one soldier in a wrong pose, or collapsed to a point, for one frame. Fix: clamp once where the frame is queued, e.g. in the three looping branches `fr = Math.min(fr, cl.frames - 0.01)`. Confidence: high on the arithmetic, low on anyone noticing.
7. tools/shots.js uses __renderer.stats (units, tris, draws) and lodBias only. Nothing stale.

Extra trigger for F1: per the WebGL spec checkFramebufferStatus returns FRAMEBUFFER_UNSUPPORTED on a lost context, so a resize or quality change while the context is lost also enters the fallback path.

## Status: review complete. Final findings in order: F1, F3, F2, F11 (bugs); F8+lead 3 (dead); F7, F10, F6, F9, lead 2 (debt); F4, F5 (doc).
No file in the repository was modified.
