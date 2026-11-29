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
