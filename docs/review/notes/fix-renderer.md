# fix-renderer: running notes (worktree /home/user/hd-wt/render, branch part6-render, base cb4870c)

Step 1. Read `git log cb4870c..HEAD`: empty, no earlier fix commits in this worktree. Printed the list
(14 findings) to scratchpad/fixlist-renderer.txt. Order planned: hdr-fallback, low-quality-keeps-post
(same code), dead-fields, torch-cap, thumb-torchlight, lights comment, magic numbers, camera cache key,
assets awaited, assets jsdoc, then the ones that need files outside src/render (context loss -> main.js,
perf clamp -> main.js, zoom anchor -> main.js, README).

## render-hdr-fallback-throws: fixed, commit 022f29e
Code as described (_ensurePost built p without bloom, fallback stored it in this.post and recursed into the cleanup loop).
Changed renderer.js _ensurePost: `const p = { w, h, want, hdr, bloom: [] }`; render(): post is null also when vw or vh is 0.
Check: scratchpad/fr/hdr.mjs (the checker's stand-in GL, pointed at the worktree): with checkFramebufferStatus failing for
RGBA16F, frame 0..2 all return hdr=false bloom 2, 5 deletes of the half-built set, no throw. Browser fault injection still to do (end).

## render-low-quality-keeps-post-targets: fixed, commit after 022f29e ("Dropping to Low gives back...")
Added Renderer._freePost() (deletes + this.post = null), _ensurePost calls it, render() calls it when q === 'low' && this.post.
No other reader of renderer.post in src/tools. Same stand-in test still passes. Browser check to do: set quality low, see post null, back to medium, post rebuilt, no errors.

Next: render-dead-fields, torch cap, thumb torchlight, lights comment, magic numbers, camera key, assets x2, then main.js ones, README.

## render-dead-fields: fixed (commit "Renderer: remove heroZoom ...")
Grepped src, tools, index.html, css, README.md, docs for heroZoom, camF, stats.parts/dots, st.parts/dots, asset .height: only the
writes in renderer.js (and old notes under docs/review). fx.js reads model3d[type].clip only. Removed all as the checker's plan;
folded the two mesh reset loops. node --check passes. Left asset `name` (debug label, checker said harmless).

## render-torch-cap-shares-dot-counter: fixed (commit "The torch cap counts torch sprites ...")
_fillUnits: new `torchN` beside `dots`; condition `torchN < 9000 && dots + 2 <= this.partMax`; torchN++ at both sprite writes.
Check scratchpad/fr/torch.mjs (stub renderer, block of Uruk-hai, 1920x1080 High): dots view 30,000 units: torch lights 498 -> 1877
of 1877 bearers (sprites 30996 -> 33754, under partMax 40000); 9,000: 498 -> 561 of 561; 12,000: 498 -> 753 of 753; zoom 3.2
(not dots) unchanged at 1641.

## render-thumb-horde-torchlight: fixed (commit "The minimap's ground snapshot ...")
terrainThumb: saves _nHT, sets 0 and bakes (blank map), draws, then restores _nHT and bakes again (checker's plan: units are
drawn before the per-frame bake, so the map must be put back). Browser check to do at the end: thumb with torches in view must
equal thumb with a blanked map (0 differing pixels; was 574 of 38,400), and r._nHT unchanged after the call.

## render-lights-newest-not-brightest: fixed with the checker's preferred change (own commit, "The six scene lights are the strongest ...")
render(): one pass over fx.lights (newest first, so the newer of two equals wins) keeping the six largest rad * life/max in
reused scratch (this._ltop, this._ltopS, made in the constructor); lpos/lcol written as before. No per-frame allocation.
Check scratchpad/fr/lights.mjs (block extracted from the source and run on stubs): a blast (rad 150, 2/3 of life left) followed
by 7 fire lights keeps slot 0; 8 equal lights -> the six newest; 25 mixed -> the six largest radii; scratch cleared.
This alters battle lighting (visual only). If the owner prefers the old picture, revert this one commit and change the comment
to "the newest few flashes become real lights". Browser look to do at the end.

## render-fx-shared-magic-numbers: fixed (commit "The decal queue's length ...")
fx.js exports DECAL_MAX = 16384 and PART_FLOATS = 13 and uses them (decals array, decal cap, _write offset); renderer.js imports
them (PF = PART_FLOATS, PSTRIDE = PF * 4, stampData = DECAL_MAX * 24) and has TORCH_MAX = 2000 for _HT (TORCH_MAX * 3) and the
_nHT cap. Values unchanged. Check: both modules import in Node (no cycle), torch.mjs gives the same counts. Page load at the end.

## camera-cache-key-incomplete: fixed, commit d500335
camera.js camState: dpr = cam.dpr || 1 in the const; key test and store gain kdpr and kground; pitchFor uses dpr.
Check in Node: same camera object, dpr 1 -> 2: pitch 0.711 -> 0.877, equal to a fresh camera (was the stale cached value);
cache still hits when nothing changes (ground fn not called again). uicheck at the end covers pick/project.

## assets-props-textures-not-awaited: fixed (commit "loadUnitPacks waits for the fortress pieces ...")
assets.js loadUnitPacks: prop and texture chains pushed into `extras`, awaited in the same Promise.all as the unit packs.
Check scratchpad/fr/assets.mjs <root> (stand-in fetch with 50 ms delay, one good prop, one 404 prop, one texture): before,
"resolved with 0 | delivered by then: (nothing)" and the warning after; after, prop horn, the 404 warning and texture patina
are all delivered before it resolves, return value still 0 (unit packs attempted), no rejection.

## assets-orphan-jsdoc: fixed (commit "assets.js: loadUnitPacks' doc comment ...")
Moved the block above loadUnitPacks, added onProp, onTexture, @returns; header says the manifest also lists fortress pieces and a texture.

Next: the findings that need files outside src/render: context loss (renderer.js + main.js), perf clamp (main.js),
zoom anchor (main.js), README. main.js and README belong to other teams: keep those edits minimal.

## render-no-context-loss-handling: fixed (commit "A lost WebGL context is handled ..."), browser test still to run
renderer.js constructor: this.lost, this.onLost, listeners for webglcontextlost (preventDefault, lost = true, onLost()) and
webglcontextrestored (location.reload()); render() returns at once while lost.
main.js (other team's file, minimal): drawMinimap rebuilds the base only if !renderer.lost (unless there is none yet);
after fitCamera() at boot: renderer.onLost = pause + ui.updateHud() + ui.banner('Graphics lost · reload the page', 'bad'),
and it is called at once if the context was already lost during boot (ui did not exist then).
String follows CLAUDE.md: fragment, past participle, " · ", no end punctuation; "Graphics" as in the "Graphics quality" setting.
Note: the banner fades after 4.2 s (css animation); the pause stays. A lasting notice would need ui/css (app team's files).
To test: WEBGL_lose_context.loseContext() -> paused, banner text, no page errors; restoreContext() -> page reloads.

## perf-frame-time-clamped: fixed, commit c3406bb (src/main.js only: the caller is where the clamp is)
frame(): `const real = (now - last) / 1000, rdt = Math.min(0.1, real);` and `perf.frame(real, simMs)`. Auto quality reads rdt,
not perf's record, so it is unaffected. (Seen in passing, not on my list: Auto's test `rdt < 0.25` is always true since rdt
is clamped to 0.1; it was probably meant for the raw interval. Left alone: changing it alters when Auto steps.)

## camera-zoom-anchor-near-horizon: fixed (commit "Wheel zoom with the cursor just under the horizon ...", src/main.js zoomAt)
Checker's plan: shift capped at camState(c, vw, vh).dist. Check scratchpad/fr/zoom.mjs (camera.js in Node, 1920x1080):
zoom 20 tilt -0.2, 30 px under the horizon: 2743 m -> 88 m in, 883 -> 117 m out; zoom 44, 5 px under: 394 -> 40, 453 -> 53;
300 px under: 2 m both. Ordinary views (tilt >= 0, every screen position, zooms 0.9..90): the cap is never reached for a
wheel notch (f = e^+-0.14); for a threefold notch in one event (f 1.52) it is reached only in the closest views (zoom 44+,
tilt 0) with the cursor in the top rows, where the uncapped shift was up to 2 camera distances.
Browser check to do: real wheel events in a lowered view.

Next: README (tools team's file; the finding is README text), then browser tests: fr/browser.mjs to write (hdr fault injection,
low frees post, thumb, lights, context loss, wheel zoom, perf real dt), smoke x2, uicheck.

## readme-file-models-and-dots-stale: fixed, two commits (6e3453d README.md; ee3caa1 renderer.js st.tier)
README (tools team's file, but the finding is its text): "Unit models from files" now says most units and the four aircraft
come from packs (25 in assets/game/manifest.json, each 4 LODs and a texture: checked by parsing every pack) and that the Ammo
Cache, ammo crate and field works are built in (config.js UNITS without a pack: cache wire hedgehog mine claymore crate).
The level-of-detail paragraph says dots are one choice for the whole view at 1.3 times the Dots figure, except the large units
(_fillUnits: dotsNow && d.size < 7; sizes >= 7 are howitzer ifv tank troll ladder ram catapult tower).
renderer.js: st.tier = 3 when zc < L.dot * lodBias * 1.3 (the checker's optional change), so the overlay's detail label and
the benchmark's detail column say dots when dots are drawn. st.tier is read only by perf.js.

All 14 findings handled in code. Next: browser tests (scratchpad/fr/browser.mjs), smoke x2, uicheck, golden --quick.

## Browser checks (scratchpad/fr/browser.mjs <root> <port> <out>; 960x540, swiftshader, ?q=medium&sw=0, garrison battle stepped to 300 s)
Logs: scratchpad/fr/before.log (base checkout /home/user/helms-deep-sim) and scratchpad/fr/after.log (worktree); screenshots in fr/before, fr/after.
                                   before                                   after
thumb vs blanked torch map         574 of 38,400 px differ, max 20/255      0 differ; _nHT 129 kept, map left lit
six lights (blast + 8 newer)       radii 25 x6, blast not lit               150,25,25,25,25,25
perf record after a stall          longest 100.0 ms                         2733 ms (real intervals)
detail label at 1.15 x Dots        tier 2 (boxes) while dots drawn          tier 3 (dots)
wheel, zoom 20, 30 px under hor.   in 1032 m, out 150 m (dist 51 m)         in 44 m, out 58 m
wheel, zoom 44, 5 px under         101 m (dist 23 m)                        20 m
wheel, 250 px under                0 m                                      0 m
post targets at Low                kept                                     freed; rebuilt (2 bloom) back at Medium
HDR fallback fault injection       10 page errors in 10 frames (p.bloom)    0 errors, hdrOK false, 8-bit post, 2 bloom, glError 0
context lost                       not paused, no notice, never restored    renderer.lost, paused, banner "Graphics lost · reload the page" (bad), 0 errors
context restored                   (no event)                               page reloaded, fresh context
Next: look at the screenshots, smoke x2, uicheck.

Screenshots looked at (fr/after 1..6): night battle sane, blast light shows, 8-bit fallback picture matches the HDR one,
"GRAPHICS LOST · RELOAD THE PAGE" banner on one line, welcome screen after the reload.
golden --quick: all 6 identical (no fix touched structures/mesh/map/layout; none touched src/sim, so the full golden is not required).
smoke (assets on): {"started":true,"t":120.2,"def":501,"orc":16766}, no page errors; 3-battle.png matches the base run's picture.
smoke assets=0: queued behind other teams on /tmp/hd-browser.lock (background task); then uicheck.

## Final checks at HEAD ee3caa1 (worktree clean, 15 commits on cb4870c, nothing pushed)
smoke assets=0: {"started":true,"t":120.3,"def":501,"orc":16763}, no page errors; screenshots sane (built-in models and fortress).
uicheck: 9 of 9 PASS (worst pick error 0.102 m; "no errors on the page: none").
golden --quick: all 6 identical. Full golden not needed (no commit touches src/sim, config, scenarios, score, rng).
DONE: all 14 findings fixed, none skipped. Visual-only changes for the owner to look at: lights selection (211d050), torch
cap in the far view of a very large horde (10f2101). Player-facing string added: "Graphics lost · reload the page".
