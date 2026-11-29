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
