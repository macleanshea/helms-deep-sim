# verify-tools-assets: skeptic notes

Step 1: fetched reviewer's report (12 findings): build-all-skips-aircraft-prop-flag, sw-prune-drops-props-textures,
build-manifest-stale-on-failure, build-wrap-uv-one, assets-ready-excludes-props, legacy-unpainted-texture-path,
asset-tools-unread-values, rigid-duplicated-skirt-block, generate-key-on-command-line, prop-comment-names-wrong-key,
readme-unit-models-stale, assets-orphaned-jsdoc. Next: read tools/assets/build.js fully, then each finding in order.

## build-all-skips-aircraft-prop-flag -> CONFIRMED (high confidence)
Read tools/assets/build.js 1-441, generate.js 1-145, prop.js 1-71, import.js, every units/*.json key set.
- build.js:436-437 filter drops any recipe with truthy `prop`. helo.json, jet.json, cargo.json have "prop": true (commit 2bbb777);
  transport.json does not. Computed: build-all list lacks exactly jet, cargo, helo of manifest.units; nothing else missing.
- Only readers of recipe.prop: build.js:437 and prop.js:46 (.centre). import.js and generate.js do not read it. No doc mentions it as intended.
- generate.js:111 (rigid/quadruped branch) runs build.js <unit> unless --no-build; all prop and gear recipes are rigid, so
  generate.js horn / gear-sword without --no-build would write a unit pack + manifest.units entry. :143 is the humanoid branch,
  never reached for a prop/gear recipe, so only :111 needs the guard (reviewer's ":143" is not needed).
- Fix: remove "prop": true from helo/jet/cargo recipes; guard generate.js:111 with !recipe.prop. No output changes until rebuild. No battle change.
Next: sw.js prune.

## sw-prune-drops-props-textures -> CONFIRMED (high)
Read sw.js 1-44, src/render/assets.js 1-63, main.js:1480-1482 (registers sw.js unless ?sw=0). Ran sw.js's own prune() (extracted verbatim)
against a mock cache holding every file of assets/game and the real manifest: it deletes exactly gatehorse-prop.b8c6ad7564.bin,
hallfront-prop.6d8c88527b.bin, horn-prop.2114dc0cab.bin, patina.10c7066e40.webp. All four match HASHED, none is in `keep` (only
manifest.units pack/texture are). Prune runs on every successful manifest fetch (sw.js:35), so they are re-downloaded each online visit and can be
missing offline. Fix as proposed: add manifest.props[*].file and manifest.textures[*].file to keep. Not battle code.
(Side note, not a finding of this report: DIR is the absolute '/assets/game/', so the worker does nothing if the site is served from a sub-path; vercel.json serves at root, README:26 says any static host works.)

## build-manifest-stale-on-failure -> CONFIRMED (high), with corrected reachability
build.js:408 unlinks `${name}.*` before texture pack (:416) and pack write (:430); manifest written once at :441 after the loop (:440).
Throws inside buildUnit for the failing unit are at :121,:165,:175,:222,:302,:353,:377 and rebake.js:136/138 (called :360) and texture.py raw (:355): all BEFORE :408,
so a single-unit build only loses files if texture.py pack (:416, e.g. Pillow without WebP) or a write fails. python3 missing fails at :355, before the unlink (reviewer's
"python3 missing" at :416 is slightly off). The real path is the multi-unit one: units 1..N-1 already replaced under new hashed names, unit N throws (or Ctrl-C), manifest never written.
Fix: delete :408; after the pack write (:430) unlink `${name}.` files other than packFile/texFile; write manifest inside the loop at :440. Dev tool only; no battle change.
Next: build-wrap-uv-one (read rebake.js, source.js; measure mg source).

## build-wrap-uv-one -> CONFIRMED (high), low severity
Read rebake.js 1-267 (nearest() seam repair :259-264 works on fr(uv) with a 0.5 threshold), build.js:104-105 (rider) and :318-319,:330 (gear join).
Measured every source in tools/assets/src (script /tmp/tmp.w33xNXUyKW/uv.mjs): u === 1 exactly only in mg (vertex 17455; triangle 9296 raw u 0.99849/1/0.99998,
area 2.58e-5 m2) and sapper (2 verts, triangle 3759). mg has gear (kind mg, gear-mg source exists) so it goes through the join: u' = wrap(u)*1/2 = 0.4992/0/0.49999;
0.4992 < 0.5 so the repair at rebake.js:262 does not fire and texels whose nearest triangle is 9296 read across the whole body half. sapper's recipe has gear: [] so no join,
rebake's own repair handles it. warg (rider path) has no u===1. No gear source has u===1 (gear-tube only v===1; v is not rescaled so the repair handles v).
No source has uv outside [0,1]. So one triangle of ~0.26 cm2 on the machine gunner today; latent for future sources.
Fix as proposed is right: wrap = (q) => (q > 0 && q === Math.floor(q) ? 0.9999 : q - Math.floor(q)) at :104 and :318 (the :318 helper is also the one used for gear at :330, so gear is covered).
Output changes only when mg is rebuilt (texture hash, and pack hash through header.texture). Not battle code.
Next: assets-ready-excludes-props (main.js ~1484, tools/shots.js:105).

## assets-ready-excludes-props -> CONFIRMED (code facts certain; the race itself not observed)
assets.js:45-50 start texture and prop fetches without keeping the promises; only the unit map is awaited (:51). main.js:1484 is the only caller and passes progress = null,
so `if (progress) progress(++done, ...)` (:60) never increments: the promise always resolves 0 (nobody reads the value). tools/shots.js:105 awaits app.assetsReady
"before the first picture" and its header promises pixel-for-pixel repeatability; nothing else waits for props/patina (later waits are frame counts only).
renderer.addProp (:547) sets structVersion = -1, so a late prop changes the picture. Fix: push the texture/prop promise chains (each already ends in .catch) into an array and
await Promise.all([...extra, ...unit promises]); :60 -> `done++; if (progress) progress(done, names.length);`. Game behavior unchanged (assetsReady is only awaited by shots.js).

## legacy-unpainted-texture-path -> CONFIRMED (high) for the dead code; one part of the proposed fix is optional
build.js:352-361: paint = rebake(...) whenever colour is truthy (rebake returns an object or throws; colour is last reassigned at :338). :410 `if (colour)` then :413 `if (paint)`
is always true, so the else at :419 and `tmp` (:411) are dead. texture.py callers in the whole repo: build.js:355 raw, :416 pack, :419 (dead), prop.js:26 raw -> texture.py:36-62
(default mode, incl. the overwritten assignment :54-55) is dead. All 37 dirs in tools/assets/src have colour.jpg. renderer.js:268 addUnitAsset returns on !image.
`strip`/`vScale` (:179) and the swatchUV fallback (:363) are reachable only for a source with no colour.jpg (none exists); they describe a swatch strip nothing produces any more.
Comment :177-178 stale (swatches are the 2x2 block in swRect now). Fix: delete :419 else + tmp, texture.py:36-62 (+docstring), strip/vScale; correct comments.
Throwing on a source with no color texture (which lets :370-375 and the fallback go too) is a behavior change of the tool, optional.

## asset-tools-unread-values -> CONFIRMED (high), all four
build.js:220 meshed=false: every branch assigns (:231,:240,:247,:254,:273,:287) or throws (:302). quadruped.js:58 up=-1: only assigned :66, read :68 in the same block.
build.js:114 saddleTop: grep finds no other use anywhere (`top` itself is used at :100). glb.js:68-69,:73 `parents` returned by skinnedMesh: only caller is import.js (:49,:54),
which reads pos.., skin.joints/ibm/names, baseColorImage; sampleClip builds its own parents (:88). Doc :50 lists `nodes` (not returned), omits skin.names.

## rigid-duplicated-skirt-block -> CONFIRMED (high)
rigid.js:131-142 and :144-153 are the same statements. Conditions `part && !opts.turret` and `opts.turret` are exclusive and their union is exactly names.length > 1
(names pushed at :58 and :91 under those same conditions). Deck code (:154-174) uses none of the block's locals (copy, extra, idx, n2, grow). Fix as proposed is equivalent.
Cannot be exercised here: the generator's .glb files (assets-src/) are not committed; test with a synthetic g = { gltf, accessor } before/after.

## generate-key-on-command-line -> CONFIRMED (low)
generate.js:72 as quoted; key in curl's argv for up to 400 s. Tested the proposed form against a local listener (curl 8.5.0): `-H @-` with the header on stdin plus -F/--form-string
delivers Authorization and the multipart body. Fix: '-H', '@-' and execFileSync(..., { input: `Authorization: Bearer ${key}\n` }). Not testable against the real service (no external calls).
Next: prop-comment-names-wrong-key, readme-unit-models-stale, assets-orphaned-jsdoc.

## prop-comment-names-wrong-key -> CONFIRMED (high); prefer the comment fix
prop.js:42 comment says "center", :46 reads recipe.prop.centre; hallfront.json and gatehorse.json say "centre". Commit 3039aae (American English) says keys in code were left
as they were, so the comment quoting the key is what went wrong: restore `"centre"` in the comment (no recipe/code change) rather than renaming the key.
prop.js:44 threshold 0.6 = top two fifths, comment :41 says "top fifth". texture.py:2,4,13,50 "colour(s)" and patina.py:8-9 "levelled", "mid grey" are British prose in comments
(CLAUDE.md: American English in comments too). If texture.py:36-62 is deleted (legacy finding) only :2-13 remain to fix there.

## readme-unit-models-stale -> CONFIRMED (high)
README.md:278-285 says only the Uruk-hai come from files. manifest: 25 unit packs, 3 props, 1 texture. Computed from src/config.js UNITS: without a pack only
cache, wire, hedgehog, mine, claymore, crate; packs that are no UNIT: jet, cargo, helo, transport. docs/roadmap.md already describes prop.js/patina.py/generate.js.

## assets-orphaned-jsdoc -> CONFIRMED (high)
assets.js:23-26 JSDoc for loadUnitPacks sits above parseProp's own comment (:27) and function (:28); loadUnitPacks (:40) has none; onProp/onTexture undocumented.

All 12 verdicts reached: 12 confirmed, 0 refuted, 0 uncertain. None touches src/sim; no golden change.
