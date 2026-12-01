# fix-data-tables: running notes (worktree /home/user/hd-wt/sim, branch part6-sim)

## Start (01:56)
- HEAD at start: 36deac9 (tree clean). golden-last.txt equals golden-support-engines-misc-1.txt: 7 of 13 battle lines differ from docs/baseline/golden.json (earlier agents' battle-changing fixes); "neutral" for me means identical to golden-last.txt.
- List: fixlist-data-tables.txt (13 findings, all CHANGES BATTLES: no).
- Plan: config.js (units-spr-turret-dead, crewed-armor-and-wood-column-dead, support-drag-dead, wire-cut-comment), scenarios.js (horde-singles-fan-off-map + dead-group-options, magic-numbers-duplicated, orphaned-grouppositions-doc), map.js (map-return-dead-fields, court-flood-seed-fragile), layout.js (layout-centre-key-doc). Other teams' files: setup-placement-not-strict (main.js), readme-omits-layout (README.md) -> skipped; dead-group-options parts in tools/ and main.js -> left to the other teams.

## Other branches (read with git, not edited): what they already hold for my list
- setup-placement-not-strict: made on part6-app 20b8bf2 (fitCount + groupPositions(map, g, true) at all three main.js sites). Skipped here.
- readme-omits-layout: made on part6-tools b87bed4 (README names src/layout.js). Skipped here.
- dead-group-options, the `layout: true` at tools/checks.js x2 and tools/maplint.js: made on part6-tools 7ef5e5f. Not repeated here.
- part6-app changed two lines in my files: scenarios.js line 3 (adds strengthOf to the config.js import) and config.js SUPPORT air row (desc). The agent before me left `def: 4` on that row for after the merge for the same reason (fix-support-engines-misc.md line 18-20). I keep off both lines.
- wire-cut-comment: already fixed in this worktree, 1581522 (comment now reads "cuts 1 on two ticks in five ... nothing while his company is pinned flat"). Re-read config.js:26-28 against sim.js _cut: agrees.

## units-spr-turret-dead: fixed 8554a9f
- grep `\bspr\b` and `turret` over src, tools, index.html in all four worktrees: only fx.js's particle array and the renderer's own turret meshes/clips. Removed ` spr: N,` from 27 rows and ` turret: N,` from ifv and tank (sed; word diff shows only those tokens removed).
- Check: UNITS of the worktree against the main checkout's with spr/turret deleted: "27 units compared with the main checkout, 0 differ beyond spr/turret".

## crewed-armor-and-wood-column-dead: fixed (option b), commit below
- Only reader of armor: sim.js damage(): `ARMOR_MULT[w.kind][d.crew ? A.ENGINE : d.armor]` (same on all branches). Dropped WOOD from A (INF 2, VEH 3, GUN 4, ENGINE 5), the third number of each ARMOR_MULT row, and `armor:` from ladder, ram, catapult, tower. Comment on the table says an engine has no armor of its own.
- Check: every kind x unit multiplier against the main checkout: "216 kind x unit multipliers compared with the main checkout, 0 differ; rows 6,6,6,6,6,6,6,6 classes 6"; the four units without armor all have crew. Full golden to follow.
3bd2679 The 

## support-drag-dead: NOT made here (left for after the merge)
- `drag: true` is on the SUPPORT air row of config.js, the one row part6-app changed (its desc). Deleting the field here would conflict on that row at the merge; same case and same row as the `def: 4` the agent before me left. After the merge: delete `drag: true,  ` from the air row (no reader: grep `\.drag\b` gives only app.drag and fx.js's particle array).

## horde-singles-fan-off-map: fixed, commit below
- Scripts (mine): scratchpad/fdt/groups.mjs <checkout> <out.json> (lost figures per setup by strict groupPositions, singles on one spot, and a hash of each setup's groups + positions); scratchpad/fdt/spawn.mjs <checkout> (units a Sim really starts with).
- Before (fdt/before.txt): horde 16000 one wave sapper 1/18; 20000 chief 1/25 sapper 4/22; 30000 chief 3/38 sapper 15/33; 40000 chief 6/50 sapper 26/44; garrison sandbox sapper 2/20; benchmark sandbox chief 3/38 sapper 15/33. (Same as the reviewer's and checker's figures.)
- Change: scenarios.js horde(), the checker's two lines exactly (chief fan offsets [0, 19, 57, -19, -38, 38] per lane, sapper fan wraps at 13 with a 23 m shift), plus a comment saying why.
- After (fdt/after1.txt): lost none in all 27 setups, no singles on one spot. Hash compare before/after: changed only "horde 16000/20000/30000/40000 one wave; horde 40000 default waves; garrison sandbox; benchmark sandbox"; 20 unchanged, all eight challenge builds among them.
- spawn.mjs after: horde 20000 one wave sapper 22/22 chief 25/25; 40000 sapper 44/44 chief 50/50 (nearest two singles 12.0 m, y 102 to 877); garrison sandbox sapper 20/20. Before: 18/22 + 24/25; 18/44 + 44/50 (y -569 to 1409); 18/20.
- maplint 8 of 8 passed.
88e9a7a The 

## dead-group-options: fixed 080877c (scenarios.js) + next commit (main.js, two readers)
- scenarios.js: bare block in horde() unwrapped and dedented; `(g.spread || 1)` gone from runPositions and groupPositions; alongRing loses `r` (nine callers pass four arguments) and uses KEEP.r.
- main.js (the app team's file; needed to finish the finding, two tokens): runBand `Math.min(d.spacing, 1.5)`, and `${g.spread || 1},` out of groupExtent's cache key. Own commit so it can be dropped alone.
- tools `layout: true`: already removed on part6-tools 7ef5e5f; not touched here (tools/checks.js and tools/maplint.js in this worktree still pass it; horde() ignores it).
- Check: fdt/groups.mjs hashes of all 27 setups identical to the commit before (after2.json = after1.json). grep `spread` in src: only prose in comments.
- Trial merge after these (git merge-tree --write-tree --name-only HEAD <branch>): no conflicted files with part6-app, part6-render, part6-tools.

## magic-numbers-duplicated: fixed e6b50f7
- scenarios.js walkable(): gw/gh = GW/GH, `dz > STEP`; obstacleRow: 4 -> CELL, 2 -> CELL / 2 (cell index, cell center, row length). map.js: `cz[c] > STEP` for a wall section's foot. layout.js: imports PLATEAU_Z from config.js (config.js imports nothing: no cycle), its own PLATEAU = 12 is gone.
- The new names come in on an import line of their own in scenarios.js (after the rng import), since part6-app edits the first import line. AFTER THE MERGE: fold `import { CELL, GW, GH, STEP } from './config.js';` into the first import.
- Check: LAYOUT JSON identical to the main checkout's (t1.z 23, t2.z 31); all 27 setups' groups and positions identical (after3.json = after1.json, wire and obstacle rows included); golden --quick "all 6 identical".

## orphaned-grouppositions-doc: fixed, commit below (comment block moved from above obstacleRow to above groupPositions)
e998a46 grou
(correction to the dead-group-options entry above: the main.js commit is 3e7d750, made before e6b50f7)

## map-return-dead-fields: fixed 7822934
- grep posternHead|rampZ over src, tools, index.html, docs, README on all four worktrees: only map.js's own local rampZ (kept: causeZ and rearZ use it) and the returned object. Removed both from the return. golden --quick: all 6 identical.

## court-flood-seed-fragile: fixed 48cd76e
- map.js: the flood is seeded from cellOf(L.posts.court) when that cell is tier-0 court; the scan for the first court cell stays as the fallback.
- Check: vdt/f9.mjs same before and after ("first tier-0 court cell 235 161 court cells 736 tier0 365 posts.court cell 234 169 type 4 tier 0"); "cells whose type or tier differs from the main checkout: 0 of 86400"; golden --quick all 6 identical.

## layout-centre-key-doc: PARTLY fixed, commit below (doc only)
- Done: the doc block names the key as it is (`centre`) and lists alertX, open, captainY (readers checked: director.js, warlord.js, scenarios.js walkable()).
- NOT done: the checker's rename of the key to `center`. Its seven readers are AP.centre on _alert lines in director.js (2) and warlord.js (5), and part6-app has reworded one of them (warlord.js 'Whole horde attacking'): a rename here conflicts there, and a wrong resolution leaves AP.centre undefined (alert pinned at NaN) with nothing to catch it.
  AFTER THE MERGE: sed -i 's/\bAP\.centre\b/AP.center/g' src/sim/director.js src/sim/warlord.js; in src/layout.js `centre: 480` -> `center: 480` and `centre` -> `center` in the doc block; then `grep -rn centre src` must print nothing.
2ef827f layo

## Full golden after all ten commits (8554a9f .. 2ef827f): golden-data-tables-1.txt
- Every line identical to golden-last.txt as it stood (golden-support-engines-misc-1.txt), timing lines aside: 6 map/fortress lines same, the same 7 battle lines differ from the baseline with the same hashes and outcomes. No line moved by my commits. Copied to golden-last.txt.
- Trial merge at 2ef827f: git merge-tree --write-tree --name-only HEAD part6-app / part6-render / part6-tools all exit 0, no conflicted files.
Next: headless --verify, maplint, the layout rows of tools/checks.js if they can be run alone, then smoke.js and uicheck in the browser.

## Checks after the list (HEAD 2ef827f, tree clean)
- node tools/headless.js --preset first-night --max 300 --policy auto --verify --quiet: "deterministic: hash 96a7c00f reproduced".
- node tools/maplint.js: 8 of 8 passed ("a horde of any size fits on the field: 500 ... 40000: 0 left out").
- node tools/checks.js layout: PASS, "20000: 0 left out ... 30000: 0 left out ... 40000: 0 left out"; 1 of 1 passed. The other checks (30 min) not run: no battle line moved.
- smoke.js (fdt/smoke.txt): {"started":true,"t":120.3,"def":501,"orc":16778}, "no page errors"; screenshots smoke-sim/2-setup.png and 3-battle.png looked at: setup panels, map with labels, battle HUD and units all drawn.
- tools/uicheck.js (fdt/uicheck.txt): 9 PASS, 0 FAIL, "no errors on the page".
- Page check of the fans (fdt/page.js <checkout> <port>; output fdt/page.txt): sandbox, The Hornburg Garrison as it opens, Begin battle; then a raised horde of 30,000.
  Before (base cb4870c, fsem2/base): garrison listed sapper 20, in battle 18; horde 30,000 listed chief 38 sapper 33, in battle chief 35 sapper 18.
  After (worktree): garrison 20 of 20; horde 30,000 chief 38 of 38, sapper 33 of 33. No page errors in either.

## FINAL STATE: HEAD 2ef827f, tree clean. Ten commits: 8554a9f, 3bd2679, 88e9a7a, 080877c, 3e7d750, e6b50f7, e998a46, 7822934, 48cd76e, 2ef827f. No golden line moved.
Per finding:
- horde-singles-fan-off-map: fixed 88e9a7a
- setup-placement-not-strict: skipped; main.js is the app team's, made on part6-app 20b8bf2
- units-spr-turret-dead: fixed 8554a9f
- crewed-armor-and-wood-column-dead: fixed 3bd2679 (class and column dropped)
- dead-group-options: fixed 080877c + 3e7d750 (main.js, two tokens); the tools' `layout: true` is removed on part6-tools 7ef5e5f
- map-return-dead-fields: fixed 7822934
- support-drag-dead: skipped here: the air row is changed on part6-app; delete `drag: true,  ` after the merge (with the `def: 4` already waiting on that row)
- magic-numbers-duplicated: fixed e6b50f7 (second config.js import line in scenarios.js to fold into the first after the merge)
- court-flood-seed-fragile: fixed 48cd76e
- orphaned-grouppositions-doc: fixed e998a46
- wire-cut-comment: fixed earlier, 1581522
- layout-centre-key-doc: partly fixed 2ef827f (doc); the rename centre -> center waits for the merge (commands above)
- readme-omits-layout: skipped; README is the tools team's, made on part6-tools b87bed4
