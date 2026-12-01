# verify-renderer notes (skeptic pass over the renderer reviewer's 14 findings)

Step 1: got report via findings.js renderer (14 findings: render-hdr-fallback-throws, render-no-context-loss-handling, render-thumb-horde-torchlight, render-torch-cap-shares-dot-counter, render-low-quality-keeps-post-targets, perf-frame-time-clamped, render-lights-newest-not-brightest, assets-props-textures-not-awaited, assets-orphan-jsdoc, render-dead-fields, readme-file-models-and-dots-stale, camera-zoom-anchor-near-horizon, camera-cache-key-incomplete, render-fx-shared-magic-numbers).
Next: read renderer.js 60-210, 620-680, 850-1060, 1210-1240; then perf.js, assets.js, camera.js, main.js zoomAt/frame.

## render-hdr-fallback-throws -> CONFIRMED (high)
Read renderer.js 634-670. p built at 643 without bloom; 664 sets this.post = p (hdr:true, no bloom) and recurses; recursion sees post.hdr !== hdr, enters cleanup 637-641, `for (const b of p.bloom)` throws TypeError. this.post stays the half-built p, so every later frame throws at the same line (hdrOK already false).
Ran scratchpad/vr/hdr.mjs: Renderer.prototype._ensurePost against a Proxy GL whose checkFramebufferStatus fails for RGBA16F: "p.bloom is not iterable" on every call. With `bloom: []` patched in: returns hdr:false post with 2 bloom targets, half-built targets deleted (5 delete calls), second frame hits cache. Fix correct and complete.
main.js frame() has no try/catch round renderer.render (line 1420), and requestAnimationFrame(frame) is at the top of frame, so the loop keeps running: sim steps, but overlay/HUD/minimap after render never run. Not battle-changing.
0x0 canvas side claim: resize() uses innerWidth/innerHeight with no floor (main.js 125-129); zero-size attachments are incomplete per GL spec, so plausible but not shown in a browser. Optional guard is harmless.

## perf-frame-time-clamped -> CONFIRMED (low)
main.js 1293 `const rdt = Math.min(0.1, (now - last) / 1000)`, 1424 `perf.frame(rdt, simMs)`; perf.js 34 doc says "real frame interval". Recorded frame times cap at 100 ms. Note frameStats p99 over 240 frames skips the top 2 samples, so the overlay "worst" seldom shows one hitch anyway; in bench (90 frames) index 89 = max, so the cap matters there, and mean/fps in both.
Fix: keep raw interval in frame() and pass it to perf.frame. perf.frame also uses rdt for its 0.25 s refresh timer: raw is fine.

## assets-orphan-jsdoc -> CONFIRMED (doc, low). assets.js 23-26 block sits above parseProp's own doc at 27; loadUnitPacks at 40 undocumented.
Next: assets await (shots.js), dead fields grep, torch cap, thumb torch, low-quality targets, lights, README, camera.

## render-dead-fields -> CONFIRMED (dead, low)
grep over src, tools, index.html, docs, README: heroZoom only at renderer.js:627 (plus old review notes under docs/review); camF only 201/859; stats.parts 199/950 and stats.dots 199/1133 never read (perf.js snapshot/text read units, tris, draws, tier, cpu, gpu, gpuOk; tools/shots.js:132 reads units, tris, draws, lodBias; uicheck does not read stats); asset `height` (269) never read (no `.height` on assets in renderer; no other file touches renderer.assets/unitAsset). Line 905 resets m.n, 910 resets lists: nothing between uses m.n, safe to fold. (asset `name` at 269 is also never read; debugClip.name is another object.)

## render-torch-cap-shares-dot-counter -> CONFIRMED (bug, low)
renderer.js 1018 `dots < 9000`; dots is also the far-view dot cursor (1045). Present since first commit 9f2f504 (same shape), no doc says it is intended; roadmap 261 says "the torch-bearers in view are splatted".
Ran scratchpad/vr/torch.mjs (Renderer.prototype._fillUnits with stub this/sim, 1920x1080, high): 30000 uruks in dots view (zoom 0.8): torch lights 498 of 1877 bearers; 12000: 498 of 753; 9000: 498 of 561. At zoom 3.2 (not dots): 1641 lights (rest off screen; _nHT<2000 cap not hit).
Fix: separate counter torchN (count sprites), condition `torchN < 9000 && dots + 2 <= this.partMax`; keep 1035 guard. Dots + torches for 30k = ~33.7k < 40000. Note _nHT < 2000 still caps ground lights at 2000 bearers (32000 units): fine.

## camera-zoom-anchor-near-horizon -> CONFIRMED (bug, low)
main.js 118-124 zoomAt, wheel handler 634. Ran scratchpad/vr/zoom.mjs with camera.js: 1920x1080 tilt -0.2 zoom 20 cursor 30 px under horizon, one notch in: correction 2743 m (pixel is ground before, sky after: horizon moves 89 -> 140 px); out: 883 m. zoom 44, 5 px under: 394/453 m. 300 px under: 2 m. tilt 0 or zoom 8: horizon off screen. Needs PageDown tilt.
Fix: cap the correction length (continuous) rather than switching anchor mode: after computing dx,dy, `const cap = camState(app.cam, vw, vh).dist; if (hypot > cap) scale`. Reviewer's "3x dist else center" also works but switches behavior at a threshold.

## camera-cache-key-incomplete -> CONFIRMED (debt, low, latent)
camera.js 40/45 key lacks dpr and ground; 48 and 55-58 use them. Ran: dpr 1->2 on same object: cached pitch 0.419, fresh 0.576; ground added later: ez 41.3 cached vs 101.1 fresh. No live path today: main.js 1419 builds a new rcam each frame, app.cam (main.js 59) has no dpr/ground.

## assets-props-textures-not-awaited -> CONFIRMED (debt, low)
assets.js 45-50 loose chains; 51 awaits unit packs only. Only consumer of the promise: tools/shots.js:105. Manifest has 3 props (horn, hallfront, gatehorse) + patina texture. Game itself does not wait on it. Fix as proposed; chains already end in .catch so Promise.all cannot reject.

## readme-file-models-and-dots-stale -> CONFIRMED (doc, low)
README 280-283 says only Uruk-hai from file; manifest has 25 packs (units without pack: cache wire hedgehog mine claymore crate; jet cargo helo transport are packs that are no unit). README 273-274 "far end ... boxes and dots" vs renderer 989 dotsNow whole-view at zDot*1.3, 1012 tier 3 -> 2. Table figures recomputed from lod(): Low 1.41/3.57/9.0, Medium 1.22/2.54/5.25, High 1.10/1.90/3.3, Ultra 0.95/1.53/2.48: match. st.tier (908) uses L.dot unscaled so overlay can say boxes while dots drawn (zc in [L.dot, 1.3*L.dot*bias)).
Next: fx.js magic numbers, lights newest vs brightest, low-quality targets, context loss, thumb torchlight (browser check if cheap).

## render-fx-shared-magic-numbers -> CONFIRMED (debt, low)
renderer.js 124 `16384 * 24` vs fx.js 23 `7 * 16384` and fx.js 50 cap; renderer PF = 13 (24) vs fx.js 163 `k * 13`; renderer 151 `Float32Array(6000)` vs 1021 `_nHT < 2000`. All as quoted. fx.js imports only config.js and atlas.js, so renderer.js can import constants from it without a cycle.

## render-lights-newest-not-brightest -> CONFIRMED (debt, low)
renderer.js 866 comment vs 870 loop from the end of fx.lights (fx.js 57-58: push in time order, oldest shifted out past 25). Sources: fx.js 134 fires (rad 22-30, 0.25 s, ~6/s each), 213 big muzzle (0.12 s), 226 explosions, 274 big blast rad 150 life 0.9, 369, 390. So newest six, not brightest.

## render-low-quality-keeps-post-targets -> CONFIRMED (debt, low)
renderer.js 878 skips _ensurePost at low; 625 setQuality only sets the field; deletes only at 637-641. this.post stays allocated at Low. Size estimate checked: 2560x1440 x 2 samples RGBA16F = 59 MB + depth 29 MB + resolve 29 MB.
Fix: _freePost() helper used by _ensurePost and by render() when q === 'low' && this.post. Combine with the bloom: [] fix.

## render-no-context-loss-handling -> CONFIRMED absent (grep contextlost/contextrestored/isContextLost over repo: none). _time 808-809 would pass createQuery()'s null to beginQuery (TypeError) with the perf overlay on.
Next: browser check of terrainThumb torchlight via Playwright (global install exists at /opt/node22/lib/node_modules), then final output.

## Browser run (scratchpad/vr/browser.mjs; Playwright from /opt/node22/lib/node_modules, swiftshader, 960x540, ?q=medium&sw=0, garrison battle stepped to 300 s)
- render-thumb-horde-torchlight -> CONFIRMED (bug, low; effect is faint). env.lift 0.26, 129 torch-bearers in view at zoom 4. terrainThumb(240,160) with the live torch map vs with the map blanked: 574 of 38400 px differ by > 2/255, max 20/255, mean red +8.6, blue +1.5 (orange pools). Code path: terrainThumb 1221-1223 -> _scene -> _common 709 binds torch2Tex; shaders.js 82-86 adds it ungated.
  Fix CORRECTED: blank and then RESTORE. Units are drawn (927-929) before the per-frame bake (931), so they use the map left by the last bake; if terrainThumb leaves it blank, the frame after a breach draws units without horde torchlight for one frame. So: `const nHT = this._nHT; this._nHT = 0; this._bakeHordeTorches();` at the top and `this._nHT = nHT; this._bakeHordeTorches();` before return (_HT still holds the positions).
- render-hdr-fallback-throws, in the real page: gl.checkFramebufferStatus forced to 0 while hdrOK, post.w = -1 to force a rebuild: 10 page errors in 10 frames "TypeError: p.bloom is not iterable", hdrOK false, post half-built.
- context loss: WEBGL_lose_context.loseContext(): still lost after 1.5 s, no restored event (that run's error count was polluted by the HDR fault injected before; rerunning clean).

## Context loss, clean page (scratchpad/vr/lost.mjs)
loseContext(): isContextLost true after 1.5 s, no webglcontextrestored, app.clock keeps running, 0 page errors (perf off and on; swiftshader has no timer-query extension so the beginQuery(null) sub-claim was NOT exercised, read only), terrainThumb returns all zeros (a breach after the loss would blank the minimap base). render-no-context-loss-handling CONFIRMED (debt, medium as reported; in practice rare).
Fix plan: constructor: `this.lost = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; if (this.onLost) this.onLost(); }); canvas.addEventListener('webglcontextrestored', () => location.reload());` render() and terrainThumb callers skip while lost; main.js sets renderer.onLost to pause and show a notice (ui.banner, ui.js 399, text per CLAUDE.md conventions, e.g. 'Graphics lost · reload the page').

## Final verdicts: all 14 confirmed. Corrections to fixes: thumb torchlight (restore the map after the snapshot), zoom anchor (cap the shift rather than switch anchor), lights (code change is optional; comment fix is the minimum). None changes battles (no src/sim, config, scenarios or map touched).
DONE.
