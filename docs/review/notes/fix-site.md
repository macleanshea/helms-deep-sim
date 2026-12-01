# fix-site: running notes (worktree /home/user/hd-wt/tools, branch part6-tools)

## Start
- Read `git log cb4870c..HEAD`: earlier stages already committed 38f1dd3 (sw.js prune keeps props + patina: the narrower form of sw-prune-drops-props-textures),
  a49a266 (README lab/plot examples write under shots/: half of gitignore-readme-out-dir), c9e5205 (engines node >=22.2 in package.json: part of package-json-missing-basics).
- List: 13 findings (fixlist.js site). Order planned: sw.js four (prune already done, cache errors, old caches, sub-path DIR), main.js ?sw=0 (outside team set: smallest change),
  server.js CSP parity + comment, .vercelignore (+ assets-support), package.json test script, .gitignore, index.html title (outside team set), manifest bytes.

## sw-prune-drops-props-textures: already fixed (38f1dd3, earlier stage), no further change
- sw.js prune() now has a second loop over manifest.props and manifest.textures (key `file`): the reviewer's narrower alternative, not the checker's walk.
- Re-ran the keep-set logic of the present sw.js in node against assets/game/manifest.json and the directory: sections units/props/textures, 54 hashed, 54 kept, 0 dropped, 0 named but missing.
- Left as it is (defect gone; a second rewrite of the same two lines would be churn). Browser hit count to be measured at the end with the other sw.js fixes.

## sw-cache-errors-not-contained: in hand
- Baseline for the mock: node $S/vsite.bQyu/sw-mock.mjs sw.js (before the change), see below.
- Found as described: both branches did caches.open(CACHE).then(...) so an open/match failure rejected respondWith; cache.put un-awaited, uncaught; res.ok lets 206 through.
- Changed sw.js fetch handler to the checker's text (open() that resolves null on failure; match guarded; put only on status 200, under e.waitUntil with .catch; manifest put + prune under one waitUntil).
- Check: mock scope script $S/fix-site/sw-mock2.mjs (16 cases, both branches + activate). Before: open/match rejects -> NETWORK ERROR in both branches; put rejects and 206 -> unhandled rejection.
  After: 200 served in every case with a network, 0 unhandled; offline with cached manifest -> 200; offline without -> the fetch's own TypeError; prune drops only the unnamed hashed file.
- Commit: see git log (message starts "The service worker treats its cache as optional").

## sw-old-caches-never-deleted: in hand
- Found as described: activate only claimed clients; no caches.keys()/caches.delete() anywhere (grep "caches\." over the worktree: sw.js only).
- Changed sw.js activate listener to the checker's text (delete every 'unit-models-*' cache but CACHE, .catch, then claim).
- Check: sw-mock2.mjs activate cases: caches left = unit-models-v1,other (v0 deleted, the unrelated cache kept), claimed=true; with storage blocked still claimed=true, no unhandled rejection.
- Commit: message starts "The service worker deletes caches left under an earlier version".

## sw-absolute-dir-subpath: in hand
- Found as described: DIR = '/assets/game/' while the page registers 'sw.js' and fetches 'assets/game/' relatively.
- Changed sw.js: DIR = new URL('assets/game/', self.registration.scope).pathname; header comment says "assets/game/ under the site".
- Check: sw-mock2.mjs with scope http://h/ : output identical to before this change (same 16 lines); with scope http://h/sub/ : the old worker handles nothing
  ("not handled (goes to the network)"), the new one caches and prunes as at the root. Real-browser run under /sub/ is in the final browser pass.
- Commit: message starts "The service worker takes the models' directory from its own scope".

## sw-param-does-not-disable-installed-worker: in hand (src/main.js is the app team's file: one line only; docs/roadmap.md line is ours)
- (sw-param: a "before" browser run of $S/fix-site/swvisits.mjs with SW=$S/fix-site/sw-before.js is waiting on /tmp/hd-browser.lock in the background; src/main.js is NOT edited until it has finished.
  Scripts: $S/fix-site/logserver.mjs (scratch server rooted at the worktree, logs assets/game hits, also serves /sub/, env SW/MAIN override files), $S/fix-site/swvisits.mjs <root/> <port> <label> [prefix].)

## server-comment-overstates-scope: done
- Probed `node server.js 5382` in the worktree: /server.js, /tools/golden.js, /package.json, /README.md 200; /.git/config, /.gitignore, /.vercelignore 404. So the comment was wrong, as found.
- Changed server.js header lines 2-3 to the checker's wording. The optional MIME types (.md, .txt, .jpg) are left out: not a defect, nothing the site loads.
- Commit: message starts "server.js's header says what it serves".

## server-no-csp-parity: in hand
- Found as described: server.js sent cache-control, x-content-type-options, referrer-policy only; vercel.json's '/(.*)' entry has five headers.
- Changed server.js: import readFileSync; after `headers`, a try block copies every '/(.*)' header from vercel.json except X-Frame-Options, with `frame-ancestors` cut out of the policy
  (the checker's "correction worth considering": framing rules add nothing locally and would blank a preview pane that frames localhost). On a missing or malformed vercel.json it warns on stderr and serves as before.
- Check (node only so far): curl -D - on / and on a 404 shows content-security-policy (without frame-ancestors), permissions-policy, referrer-policy strict-origin-when-cross-origin, no x-frame-options.
  A copy of server.js in a directory without vercel.json prints the warning and serves with the old three headers. tools/browser.js serve() waits for "http://" on stdout/stderr: the warning has none.
- STILL TO DO in the final browser pass: load the page from the real server.js with a securitypolicyviolation listener, smoke.js and uicheck (both use server.js). If any violation or page error shows, take the commit out.
- Commit: message starts "The local server sends the deployed site's headers".

## vercelignore-ships-unused-art + assets-support-unreferenced: in hand
- Found as described: grep over src, index.html, css (this worktree and, read-only, the app/render/sim worktrees) finds only assets/units/atlas.webp and assets/splash/loading-{phone,tall,wide}.webp.
  The 26 paintings are read by tools/portraits.py and tools/assets (generate.js:69, recipes); loading-source.webp and assets/support/* by nothing.
- Changed .vercelignore: appended a comment and four patterns (assets/units/*, !assets/units/atlas.webp, assets/splash/loading-source.webp, assets/support). package.json stays deployed (checker).
  No file deleted: deleting art is the owner's choice; assets/support is reported as unused for the owner to wire in or remove.
- Check: `git ls-files -ci --exclude-from=.vercelignore` (git's matcher, the same syntax): 31 files under assets excluded (26 paintings, loading-source, 4 support); atlas.webp, the three loading
  pictures and everything under assets/game are NOT excluded. Vercel docs (deployments/vercel-ignore, and the Rust runtime page's `target/**` + `!target/release`) show "!" re-including after a wildcard.
- NOT checked: a preview deployment (no push from here). The coordinator/owner should look at one preview: portraits in the menus and the loading picture.
- Commit: message starts ".vercelignore keeps the art the site never loads off the deployment".

## package-json-missing-basics: in hand
- Found: no "test" script; "engines" was added by an earlier stage (c9e5205, node >=22.2, because plot.js needs zlib.crc32).
- Changed package.json: "test": "node tools/golden.js --quick && node tools/maplint.js"; README.md "Guarding a change" gains one sentence naming it.
  Left out (checker): Playwright as a dependency (README says no dependencies), aliases for lab/plot/assets.
- Check: `npm test` in the worktree: "all 6 identical", "8 of 8 passed", exit 0, 1.9 s, git status clean afterwards (writes nothing).
- Commit: message starts "npm test exists".

## gitignore-readme-out-dir: in hand
- Found: the README half is already fixed (a49a266: the lab and plot examples write under shots/, which is ignored; plot.js's default --out is shots/plot; lab writes lab-out/). So no `out/` line is needed.
  `git check-ignore .env .vercel` printed nothing: not ignored, as found.
- Changed .gitignore: added `.env*` and `.vercel/`.
- Check: git check-ignore -v now names .gitignore:8 for .env and .env.local and :9 for .vercel/project.json; `git ls-files -ci --exclude-standard` prints nothing (no tracked file matches).
- Commit: message starts ".gitignore covers local env files".

## index-title-em-dash: in hand (index.html is the app team's file: line 5 only)
- Found as described: index.html:5 `<title>Helm's Deep — Modern Defense Simulator</title>`; nothing in src or tools reads the title (grep "Modern Defense Simulator|document.title").
  The app worktree (/home/user/hd-wt/app, read only) had not changed this line when looked at, so no duplicate there yet; if the app team makes the same edit the merge is clean, if another wording it is a one-line conflict.
- Changed index.html line 5 only: `<title>Helm’s Deep · Modern Defense Simulator</title>`. The meta description's apostrophe (optional in the plan) is left: not a string a player reads on screen.
- Check: git diff shows the one line; the page title is read back in the final browser pass (document.title).
- Commit: message starts "The page's title uses".

## manifest-bytes-never-read: in hand
- Found as described: writers tools/assets/build.js (buildUnit's return), prop.js:69, patina.py:49; readers none (grep "bytes" over src, sw.js, tools: the other hits are unrelated locals in glb.js, glbinfo.js, import.js).
  src/render/assets.js reads u.pack, u.texture, p.file, t.file; sw.js reads pack, texture, file.
- Changed: the three writers no longer write it; assets/game/manifest.json (outside the team's set; the finding cannot be fixed without it) re-serialized by a one-off node script with the field deleted
  (the file round-tripped byte for byte through JSON.stringify(m, null, 2) + '\n' before the change, so only the bytes lines and the commas before them moved).
- Check: 29 entries had the field; the new manifest is deep-equal to the old one less the field; every name in it is a file in assets/game; node --check on build.js and prop.js, py_compile on patina.py.
  The page is loaded in the final browser pass (models must arrive: app.assetsReady, no console warnings). Before copy: $S/fix-site/manifest-before.json.
- Commit: message starts "The models' manifest loses the \"bytes\"".

## Next: wait for the "before" browser run (background, holds a place in the /tmp/hd-browser.lock queue), then edit src/main.js line 1482 (sw-param), docs/roadmap.md:517-521, then the final browser pass.

## sw-param-does-not-disable-installed-worker: done (browser "after" run pending)
- "Before" browser run (swvisits.mjs, SW=sw-before.js, main.js unchanged; 16 min, nearly all of it waiting for the lock): visits 3-7 all `controller=true registrations=1`, including both ?sw=0 visits
  (hits 1 = the manifest each time; the earlier stage's prune fix already holds). So ?sw=0 left the installed worker in charge, as found.
- Changed src/main.js (app team's file; ONE line, 1482): `if ('serviceWorker' in navigator) { if (params.get('sw') === '0') navigator.serviceWorker.getRegistration().then((r) => r && r.unregister()).catch(() => {}); else ...register('sw.js')... }`
  with a trailing comment. getRegistration() (this page's scope), not getRegistrations() (checker's correction). The app worktree's line is still the original (it sits at 1509 there): a one-line merge, flagged in the report.
- Changed docs/roadmap.md section 12: "`?sw=0` removes the worker (from the next load; the files it kept stay on the device), and a visit without it puts it back"; and "touches only `assets/game/`" (no leading slash, after the sub-path fix).
- Commit: message starts "?sw=0 removes a service worker".

## Final browser pass (next)
1. flock /tmp/hd-browser.lock sh -c: swvisits.mjs worktree 5381 after ; swvisits.mjs worktree 5383 after /sub/ ; csp-check.mjs worktree/ 5384   (outputs to $S/fix-site/after-*.out)
2. flock ... smoke.js /home/user/hd-wt/tools 5380 $S/smoke-tools ; look at the three screenshots
3. flock ... env NODE_PATH=/opt/node-tools/node_modules node tools/uicheck.js
If the page breaks under the content policy: revert the server-no-csp-parity commit and report it.

## Final browser pass: done, all clean (one hold of /tmp/hd-browser.lock, 21:13-21:31; outputs in $S/fix-site/after-*.out)
- swvisits after, at / : visit 1 = 55 server hits (manifest 1, props 4, units 50); visits 2-3 = 1 hit (manifest); visit 4 (?sw=0) controller=true registrations=0;
  visit 5 (?sw=0 again) controller=false, 55 hits (worker out of the path), cache intact (55 entries); visits 6-7 plain: registered again, controller=true, 1 hit. Console warnings/errors: none.
  (Before, same script on the old worker and main.js: both ?sw=0 visits controller=true registrations=1.)
- swvisits after, under /sub/ : the same seven lines (cache fills, 1 hit a visit, ?sw=0 as above). The checker measured 0 cache entries and 55 hits a visit there with the old worker.
- csp-check on the real server.js: headers = the policy without frame-ancestors, permissions-policy, referrer-policy strict-origin-when-cross-origin, nosniff, no x-frame-options;
  title "Helm’s Deep · Modern Defense Simulator"; injected style applies (as shots.js needs); a battle starts and runs; second load through the worker fine; a deliberately injected inline
  script is refused (the policy bites); the only violation and console error is that deliberate one. No model warning, so every pack loaded with the manifest stripped of "bytes".
  (app.assetsReady resolves 0: loadUnitPacks only counts when given a progress callback and main.js passes null. Not on this list, src/render is the render team's; noted for the report.)
- smoke.js: {"started":true,"t":120.3,"def":501,"orc":16766}, "no page errors"; the three screenshots look right (welcome dialog; setup with portraits from atlas.webp and the map; battle with both sides, HUD, minimap).
- uicheck: 9 PASS lines, the last "PASS  no errors on the page / none", exit 0.
- node tools/golden.js --quick after the last commit: all 6 identical. No commit touched src/sim, config, scenarios, score or rng, so the full golden was not needed.

## Result: 13 findings: 12 fixed here or already fixed (prune: 38f1dd3), assets-support partly (kept off the deployment; the art itself is the owner's to wire in or delete). Nothing skipped.
Worktree clean, nothing pushed.
