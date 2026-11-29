# verify-site notes (skeptic pass over the "site" reviewer's 13 findings)
Step 1: fetched report via findings.js site. 13 findings: sw-prune-drops-props-textures, sw-param-does-not-disable-installed-worker, sw-cache-errors-not-contained, sw-old-caches-never-deleted, sw-absolute-dir-subpath, server-no-csp-parity, vercelignore-ships-unused-art, assets-support-unreferenced, package-json-missing-basics, gitignore-readme-out-dir, index-title-em-dash, manifest-bytes-never-read, server-comment-overstates-scope.
Next: read sw.js, server.js, vercel.json, package.json, .gitignore, .vercelignore, index.html head, manifest.json, src/render/assets.js, main.js ~1482.

## Read: sw.js (1-44), server.js (1-32), vercel.json, package.json, .gitignore, .vercelignore, index.html 1-30, src/render/assets.js 1-63, src/main.js 1470-1490
All quoted code in the 13 findings matches the files as they stand.

### V1 sw-prune-drops-props-textures (sw.js:16) -> CONFIRMED
Ran the prune logic in node against real manifest + assets/game listing: 54 hashed files, dropped = gatehorse-prop.b8c6ad7564.bin, hallfront-prop.6d8c88527b.bin, horn-prop.2114dc0cab.bin, patina.10c7066e40.webp. manifest has sections units(25, keys pack/texture), props(3, key file), textures(1, key file). assets.js:45-49 fetches props/textures from the same dir; main.js:1484 passes onProp and onTexture, so the path is live. sw.js last touched ef14e9f (2026-11-27); props arrived in d4cc28e/9c22199, patina 94ce792 (later commits).
Both proposed fixes (walk every string; or add props/textures .file) leave 0 dropped and name no file missing on disk. Prefer the walk (future sections covered). No battle change. Confidence high.
Nuance: on a returning online visit the cached copy is usually served first and then deleted; the following visit re-downloads and re-caches after prune has finished; so the cache lacks the 4 files after roughly every other online visit. Offline load after such a visit -> built-in horn/hall/gate pieces, no patina.
Next: finding 2 (sw=0) - try Playwright; then greps for 7, 8, 12; package.json claims; gitignore claims.

### V8 assets-support-unreferenced -> CONFIRMED (dead, low)
git grep for air.webp|gunship.webp|reinforce.webp|supply.webp|assets/support|support/ over src, tools, css, index.html, README, docs (excluding docs/review notes) returns nothing. Files arrived in merge 23818da (PR #10). portraits.py packs only PORTRAIT_KEYS from assets/units. 1.1 MB tracked. Fix = owner's call: .vercelignore line `assets/support` (do not delete art without the owner). No battle change.
Also confirmed for V7: assets/splash/loading-source.webp (440 KB) has no reference anywhere (index.html uses loading-phone/tall/wide only); the page loads only assets/units/atlas.webp (portraits.js:20); the other 26 files in assets/units (7.8 MB) are read only by tools/portraits.py and tools/assets/generate.js:69 + recipes ("portrait": ...). tools/ is already in .vercelignore, so the deployed site never needs them.

### V12 manifest-bytes-never-read -> CONFIRMED (dead, low; fix optional)
grep "bytes" over src, sw.js, tools: writers are tools/assets/build.js:432, prop.js:69, patina.py:49; no reader (glbinfo.js/import.js "bytes" are unrelated locals). assets.js reads u.pack, u.texture, p.file, t.file only. README/docs do not describe the field. Harmless; dropping needs 3 writer edits + stripping the field from manifest.json by script (assets-src is not in the repo, so no rebuild). Leaving it is defensible (shows size in manifest diffs).
Next: package.json claims (golden --quick? maplint? playwright), gitignore claims (README 381-382, lab.js:351, plot.js:86), title, server probe, Playwright SW test.

## Playwright run 1 (scratch dir vsite.bQyu/sw-test.mjs; real server.js on port 5347, headless Chromium, ?q=low)
- visits 1-4 plain: controller=true; at 2.5 s after assetsReady the cache holds all 4 prop/patina files each time (54-55 entries). So in this browser prune does not leave them missing at the end of a visit; suspicion: prune deletes first, the page's request then misses and re-fetches + re-caches (to be measured with a logging server next). Impact of V1 is therefore: 4 files re-fetched every online visit (and lost from the cache whenever the page's cache.match beats the delete), not "always missing".
- visit 5 with ?sw=0: navigator.serviceWorker.controller = true, registrations = 1, and the 4 prop responses report fromServiceWorker() = true. V2 CONFIRMED as fact: ?sw=0 does not take an installed worker out of the path.
- ?assets=0: app.assetsReady undefined (my test waited on it; test bug, not a finding).
Next: logging scratch server (counts /assets/game/ hits per visit), CSP headers from vercel.json applied, patched sw.js variant, /sub/ prefix.

## Playwright run 2 (vsite.bQyu/t2.mjs + server2.mjs: scratch server rooted at the repo, logs /assets/game/ hits)
- current sw.js, 4 visits: server hits visit 1 = 55 (manifest 1, props 4, units 50); visits 2-4 = 5 each (manifest 1, props 4, units 0). So the 4 prop/patina files are deleted by prune and re-downloaded on EVERY visit; unit files are served from the cache. V1 CONFIRMED by measurement. (Server sends no-cache; on Vercel the immutable header lets the HTTP cache absorb the refetch, so the user-visible cost is small: severity low-to-medium.)
- patched worker (vsite.bQyu/sw-patched.js: walk-all-strings keep set, DIR from registration.scope, caches cleanup on activate, contained cache errors, status===200 puts under waitUntil) + vercel.json headers on every response: visits 2-4 = 1 hit each (manifest only), props 0. No securitypolicyviolation events, no console warnings/errors, page.addStyleTag (as tools/shots.js:119 does) still applies, page.evaluate/waitForFunction work. So V1 fix verified; V6 fix (CSP parity in server.js) does not break the page or the Playwright tools.
Next: /sub/ prefix runs for V5.

## Playwright runs 3-4
- /sub/ prefix, current sw.js: controller=true but cache stays at 0 entries and all 55 files are fetched from the server on each of 4 visits. V5 CONFIRMED (worker inert under a sub-path). Patched worker (DIR = new URL('assets/game/', self.registration.scope).pathname) under /sub/: visits 2-4 fetch the manifest only. Fix verified.
- V2 fix (scratch server rewriting main.js:1482 to unregister on ?sw=0 via navigator.serviceWorker.getRegistration()): plain,plain -> controller true; first ?sw=0 load: still controlled (registrations 0); second ?sw=0 load: controller=false, 55 server hits (worker out of the path), cache left intact; plain again: re-registers, controller true. Fix works; note that the first ?sw=0 load is still controlled. Use getRegistration() (this page's scope) rather than getRegistrations() (every registration on the origin, which on localhost:5173 can belong to other projects).
Next: V7 gitignore/Vercel CLI claim, V9 golden --quick + maplint timing, V10 README lines, V11 title readers, V13 probe.

## Remaining checks (all settled)
### V3 sw-cache-errors-not-contained (sw.js:24) -> CONFIRMED (debt, low)
vsite.bQyu/sw-mock.mjs loads sw.js in node:vm with a mock scope. Current worker: caches.open rejecting -> respondWith rejects (page gets a network error though fetch would have returned 200); cache.put rejecting (quota) -> unhandled rejection; 206 -> unhandled TypeError from put. Patched worker (sw-patched.js): 200 served in all cases, no unhandled rejections. Reviewer's fix is right for the hashed branch; the manifest branch needs the same containment of caches.open (it is also opened before the try), not only the put. No Range requests are sent by the game today, so (3) is latent.
### V4 sw-old-caches-never-deleted (sw.js:12) -> CONFIRMED (debt, low, latent)
grep "caches\." over the repo: only sw.js:24 and :32 (caches.open). No keys()/delete(). Only bites if CACHE is ever renamed. Fix as proposed (filter on the 'unit-models-' prefix so other caches on the origin are untouched); ran in the patched worker in Chromium without error.
### V6 server-no-csp-parity (server.js:13) -> CONFIRMED (debt, low)
server.js sends 3 headers, none of vercel.json's five. Scratch server with vercel.json's '/(.*)' headers: page loads, 4 visits, UI click, no securitypolicyviolation, no console errors, addStyleTag works. Risk to note: frame-ancestors 'self' + X-Frame-Options would block editor preview panes that frame localhost from another origin; copy only Content-Security-Policy, or strip frame-ancestors locally. roadmap.md:308 plans a sim worker "no header or CSP change" - parity would catch a slip there.
### V7 vercelignore-ships-unused-art (.vercelignore:2) -> CONFIRMED in substance (debt, low)
Site image refs (grep webp|png|jpg in src, css, index.html): assets/units/atlas.webp and three assets/splash/loading-{phone,tall,wide}.webp only. So 26 paintings (7.8 MB), loading-source.webp (440 KB), assets/support (1.1 MB) deploy unused. Vercel docs (vercel-ignore page via doc search) confirm "!" negation works; they did not settle whether the CLI reads .gitignore; README:26 says deployment is by importing the repo (git integration), where untracked dirs never upload, so that part is moot. Do not add package.json to .vercelignore (no gain, and Vercel reads it for project settings).
### V9 package-json-missing-basics (package.json:7) -> CONFIRMED in part (debt, low)
No test script, no engines: true. `node tools/golden.js --quick` = 0.9 s, 6/6 same, read-only (writes only under --update); `node tools/maplint.js` = 1.2 s, 8 of 8 passed, no writes. So the proposed test script works. engines: nothing tested below Node 22.23 here; feature grep found nothing newer than top-level await / node: / worker_threads. Vercel reads engines.node; skip or pin deliberately. Do not add playwright as a dependency (README:13 "no dependencies"; would create node_modules + lockfile). Script aliases for lab/plot/assets are taste.
### V10 gitignore-readme-out-dir (.gitignore:4) -> CONFIRMED (debt, low)
README.md:381-382 use `--plot out` / `--out out`; lab.js:351 and plot.js:86 mkdir that dir; `git check-ignore out .env .vercel` prints nothing (not ignored). Fix: add `out/` (and `.env*`, `.vercel/` as cheap insurance).
### V11 index-title-em-dash (index.html:5) -> CONFIRMED (debt, low)
Title as quoted; CLAUDE.md separator rule; no tool or code reads the title (grep "Modern Defense Simulator|document.title|.title()" in src, tools: only index.html:5/20/128 and ui.js:599 markup). sw.js does not cache index.html. Fix as proposed.
### V13 server-comment-overstates-scope (server.js:2) -> CONFIRMED (doc, low)
Ran server.js on 5361: /server.js, /tools/golden.js, /package.json, /vercel.json 200; /README.md, /CLAUDE.md, /docs/roadmap.md 200 as application/octet-stream; /.git/config, /.gitignore, /.vercelignore 404. Reword the comment. MIME additions optional (175 jpg, 57 txt, 40 md tracked, none loaded by the site).
### Repo state: no file in the repository was created or changed by this pass (scratch in scratchpad/vsite.bQyu).
All 13 verdicts: 13 confirmed (V2 with corrected fix: getRegistration() not getRegistrations(); V3 with manifest-branch addition; V6 with frame-ancestors caveat; V7 without package.json; V9 test script only).
