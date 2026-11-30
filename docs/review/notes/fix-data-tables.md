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
