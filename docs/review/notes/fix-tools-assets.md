# fix-tools-assets: running notes

Worktree /home/user/hd-wt/tools, branch part6-tools. HEAD at start: f7e754f (36 earlier fix commits since cb4870c, none in tools/assets, sw.js or src/render/assets.js as far as the log subjects show).
List: 12 findings, printed to scratchpad/fixlist-tools-assets.txt.
Step 1: read build.js, generate.js, prop.js, rigid.js, glb.js, quadruped.js, texture.py, patina.py, sw.js, src/render/assets.js, README.md:270-290.

## Found before starting
- The render worktree (/home/user/hd-wt/render, branch part6-render) already holds fixes for three of my findings under other ids:
  e265eea (assets-props-textures-not-awaited) = my assets-ready-excludes-props, except the `done` count (still `if (progress) progress(++done, ...)`, so the promise still resolves to 0 with no callback, and their new @returns says "the number of unit packs attempted");
  f9b4da7 (assets-orphan-jsdoc) = my assets-orphaned-jsdoc;
  6e3453d (readme-file-models-and-dots-stale) rewrote README "Unit models from files" (25 packs, aircraft, emplacements) but does not mention the three fortress pieces, the patina, or generate.js / prop.js / patina.py.
  Decision: src/render/assets.js is the render team's file and they changed the same lines -> skip both assets.js findings here (a second edit would conflict on merge); report the `done` residue. README: see that finding below.
- Build test bed: scratchpad/bt-assets/base = copy of tools/assets + assets/game. `node tools/assets/build.js` there (75 s for 22 units, 2 s a unit) and `build.js jet cargo helo` give files byte-identical to the committed assets/game (diff -rq clean, manifest same). So any build.js change can be checked for identical bytes. Never build inside the worktree unless a rebuild is to be committed.

Next: findings in order: build-all-skips-aircraft-prop-flag, sw-prune, build-manifest-stale, wrap-uv-one, legacy texture path, unread values, rigid skirt block, generate key, prop comment, README.

## build-all-skips-aircraft-prop-flag: FIXED, commit 0ebd9ce
Re-derived: helo/jet/cargo had "prop": true; build.js's `all` filter dropped them. Removed the line from the three recipes; generate.js fixed-branch build guarded with `!recipe.prop &&` (+ why-comment). Check: recomputed build.js's `all` list in Node: 25 names, equal to manifest.units (none missing, none extra). Baseline build of jet cargo helo in the scratch tree was already byte-identical to the committed files, so the next full build changes nothing.

## sw-prune-drops-props-textures: FIXED (commit after 0ebd9ce, see git log)
Script scratchpad/sw-prune-test.js runs sw.js's own prune() on a mock cache of every file in assets/game. Before: "55 files cached, 4 deleted: gatehorse-prop... hallfront-prop... horn-prop... patina...". After: "0 deleted". With three stale names added, exactly those three are deleted. One line added in prune() (props and textures by `file`).
To do at the end: show it in Chromium (caches.open('unit-models-v1').keys() after a second manifest fetch).

Next: build-manifest-stale-on-failure (build.js: move unlink after the pack write, write manifest per unit).

## build-manifest-stale-on-failure: FIXED (commit: "build.js removes a unit's earlier files only after...")
build.js buildUnit: the unlink of `${name}.*` moved from before the texture step to after the pack write, skipping packFile and texFile; the manifest is written inside the loop after each unit.
Check (scratch trees made by scratchpad/bt-assets/mk.sh <name> [ref]; t-old = code at cb4870c, t-new = worktree code), mg's recipe height changed so its hashes change:
 - `build.js mg nosuchunit`: old code -> manifest still names mg.96aa01e7e1.bin / mg.0f42075734.webp, disk has only mg.fc17cf16b2.bin / mg.8a853f3ce4.webp. New code -> manifest names the files on disk.
 - `build.js mg` with a python3 whose `pack` step fails (bt-assets/fakebin): old code -> no mg.* on disk at all. New code -> the old pair still on disk, manifest unchanged.
 - unchanged recipes, new code, `build.js mg warg tank`: diff -rq against committed assets/game clean.

Next: build-wrap-uv-one.

## build-wrap-uv-one: PARTLY FIXED (code fixed; mg's shipped pack not rebuilt)
build.js: both `wrap` helpers (rider join, gear join) now `(q > 0 && q === Math.floor(q) ? 0.9999 : q - Math.floor(q))`, with a why-comment.
Check: full build with the new code in scratch tree t-wrap (25 units, exit 0, log bt-assets/wrap-all.log): every file byte-identical to the committed assets/game EXCEPT mg: mg.96aa01e7e1.bin -> mg.d806ec95fc.bin, mg.0f42075734.webp -> mg.eaf0891b39.webp. The pack's data section is byte-identical (451,432 bytes, 0 differ) and its header differs only in the texture name; the two WebPs differ by at most 22/255 in any channel (82,775 of 393,216 pixels differ at all: lossy coding spreads the repainted texels), none by more than 24.
Not done: `node tools/assets/build.js mg` in the worktree and committing assets/game/mg.*.bin, mg.*.webp and manifest.json. Reason: packs are outside this team's file set ("scripts, not the model sources or packs") and a rebuild deletes two shipped files; the code fix does not need it. After this commit the committed mg pack is the one file set a full build would change.

Next: legacy-unpainted-texture-path (build.js else branch, strip/vScale, texture.py default mode).

## legacy-unpainted-texture-path: FIXED (commit "build.js and texture.py lose the texture path from before...")
Re-derived: paint = rebake(...) whenever colour is set, so `if (paint) ... else execFileSync(texture.py <default mode>)` inside `if (colour)` never took the else; texture.py is called only with raw (build.js, prop.js) and pack (build.js); all 37 sources have colour.jpg.
build.js: dropped `tmp`, the else branch, `strip`/`vScale` (and `* vScale` in the textureless branch); swatchUV's fallback is [0, 0]; comments on the gear boxes and swatches reworded. The textureless branch (no colour.jpg) is kept; the optional "throw when a source has no picture" was not added (a change in the tool's behavior).
texture.py: default mode deleted (incl. the overwritten assignment), docstring rewritten for raw and pack in American spelling, swatch-order and recipe-color comments moved to the pack branch, any other mode exits 1 with a message.
Check: full build (25 units) + prop.js horn/hallfront/gatehorse in scratch tree t-legacy: diff -rq against t-wrap's output clean (i.e. identical to the committed files but for mg, which the wrap fix moved). `texture.py x` prints the error and exits 1.

Next: asset-tools-unread-values (build.js meshed/saddleTop, quadruped.js up, glb.js parents + doc).

## asset-tools-unread-values: FIXED (commit "The asset tools drop four values nothing reads...")
build.js: `let meshed;` (every branch assigns or throws), `saddleTop: top` dropped (grep: no other use in tools/src/docs). quadruped.js: `let leg = 0;` and `const up = ...` inside the block. glb.js skinnedMesh: `parents` and its two lines removed (the only caller, import.js, reads pos/nrm/uv/joints/weights/index/skin/baseColorImage; writeSource takes named parts only); doc comment lists skin.names and no longer nodes/parents. sampleClip's own `parents` untouched.
Check: node --check on the three; full build in t-unread identical to t-legacy; both modules import.

Next: rigid-duplicated-skirt-block. Plan: synthetic g = { gltf, accessor } for a turret recipe and an arm recipe, run old (git show cb4870c:tools/assets/rigid.js) and new rigid(), compare arrays byte for byte.

## rigid-duplicated-skirt-block: FIXED (commit "rigid.js hands the straddling triangles to the moving part in one place...")
rigid.js: the two identical blocks (under `part && !opts.turret` and under `opts.turret`) are one block under `if (names.length > 1)` (names gains its second entry under exactly those two conditions), followed by `if (opts.turret) {` with the deck code only.
Check: scratchpad/rigid-test/test.js imports the old rigid.js (cb4870c) and the new one and runs both on a synthetic one-shell model (3 seeds) under every committed recipe's `rigid` options (24) plus plain / turret without pivot / turret+arm / arm / slide: sha256 over every returned array and field. "29 cases x 3 models: 0 differ; 33 runs added skirt or deck vertices". Real .glb inputs (assets-src/) are not committed, so import.js cannot be re-run.

Next: generate-key-on-command-line (curl -H @- with the header on stdin; test against a local listener only, never the real service).

## generate-key-on-command-line: FIXED (commit "generate.js gives curl the image service's key on standard input...")
generate.js step 1: `'-H', '@-'` and execFileSync's third argument `{ input: 'Authorization: Bearer <key>\n' }`.
Check (no external call): scratchpad/curl-test/test.js reads the curl call out of generate.js, swaps the URL for a 127.0.0.1 listener, runs curl 8.5.0 and reads /proc/<pid>/cmdline while the listener holds the request. Before: header and multipart form arrive, "key in curl's argument list while the request ran: YES". After: same header and form (model, image[], prompt intact, size, quality, file bytes), "...: no". The real request was not made (paid service); needs curl 7.55 or later.

Next: prop-comment-names-wrong-key (prop.js comment, patina.py spelling; texture.py's spelling went with the legacy-path commit).

## prop-comment-names-wrong-key: FIXED, commit a7c1ae5
prop.js comment: key written "centre" as the code and the two recipes have it (key not renamed, following 3039aae), "top two fifths". patina.py docstring: leveled, mid gray (twice). texture.py's "colour(s)" prose went in the legacy-path commit (129ace1). File name colour.jpg and `colour` identifiers untouched. node --check prop.js; patina.py parses.

## readme-unit-models-stale: FIXED (commit "README: most units are drawn from packs...")
The render branch had already rewritten the same paragraph (6e3453d). A different rewrite here would conflict on merge; a new paragraph right after it also conflicts (tried with git merge-file: the insertion slides against their hunk). So: (1) the paragraph here is replaced by the render branch's text verbatim (an identical change on both sides merges cleanly); (2) what their text lacks (three sculpted fortress pieces, the patina, prop.js, patina.py, the fallback) is added to the `structures.js` bullet under "How it works", far from their hunks.
Check: scratchpad/readme-merge: git merge-file of this README against base cb4870c with the render, app and sim branches' READMEs in turn: 0 conflicts each, either order gives the same text. generate.js is not named in the README (it is in docs/roadmap.md, which the paragraph points to); naming it would mean editing the shared paragraph.

## SKIPPED: assets-ready-excludes-props, assets-orphaned-jsdoc
src/render/assets.js is the render team's file and their branch already has both fixes (e265eea, f9b4da7) on the same lines. Left for the coordinator: `if (progress) progress(++done, names.length);` still only counts when a callback is passed, so loadUnitPacks resolves to 0 from main.js (which passes null) while the new @returns says "the number of unit packs attempted". One-line fix on the render branch: `done++; if (progress) progress(done, names.length);`.

Next: browser checks. (1) service worker cache before/after in Chromium; (2) smoke.js; (3) uicheck.js. Then final full build check and StructuredOutput.

## Browser: service worker (scratchpad/sw-browser/swtest.mjs <root> <port>)
Loads the game in headless Chromium, reloads so the worker controls the page, fetches the manifest once more through the worker, then lists the cache.
 before (sw.js at cb4870c, served from sw-browser/old = symlinks to the worktree + the old sw.js): "cache holds 51 entries", DROPPED horn-prop, hallfront-prop, gatehorse-prop, patina. No page errors.
 after (worktree): "cache holds 55 entries", all four kept. No page errors.

## Final build check (bt-assets/t-final, code at a1f9efa)
Full build: exit 0, 25 units (was 22: the three aircraft are in), props horn/hallfront/gatehorse rebuilt: everything byte-identical to the committed assets/game except mg (new names mg.d806ec95fc.bin, mg.eaf0891b39.webp: the wrap fix). Worktree clean.

Next: smoke.js on port 5380, look at its screenshots, then uicheck.js. Then StructuredOutput.

## Browser: smoke.js (port 5380, worktree at a1f9efa)
{"started":true,"t":120.3,"def":501,"orc":16766} / "no page errors; screenshots in .../scratchpad/smoke-tools" / exit 0. Looked at 2-setup.png and 3-battle.png: setup screen with map, panels and place names; battle at 02:00 with both forces, HUD and command bar. Sane.
uicheck.js started in the background (log: scratchpad/uicheck-tools-assets.log); it waits its turn on /tmp/hd-browser.lock.

## Browser: uicheck.js (worktree at a1f9efa)
9 PASS, 0 FAIL, "PASS  no errors on the page / none", exit 0 (log: scratchpad/uicheck-tools-assets.log).

## DONE. Ten commits on part6-tools, 0ebd9ce..a1f9efa. Golden not run: no file under src, tools/golden.js or tools/headless.js was touched by this stage.
Result per finding: fixed 9 (build-all-skips-aircraft-prop-flag, sw-prune-drops-props-textures, build-manifest-stale-on-failure, legacy-unpainted-texture-path, asset-tools-unread-values, rigid-duplicated-skirt-block, generate-key-on-command-line, prop-comment-names-wrong-key, readme-unit-models-stale); partly fixed 1 (build-wrap-uv-one: mg not rebuilt); skipped 2 (the two src/render/assets.js findings: already fixed on part6-render).
Left for the coordinator: (a) rebuild mg (`node tools/assets/build.js mg`) and commit its three files if the corrected picture is to ship; (b) the `done` count in loadUnitPacks on part6-render; (c) the README paragraph here is a copy of part6-render's: if that branch changes it again, take theirs.
