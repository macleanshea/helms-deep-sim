# review-render-completeness (lens: completeness) — notes
Step 1: read git log cb4870c..HEAD in /home/user/hd-wt/render, the four fix lists and fix notes. Nothing changed in the worktree by this reviewer.

## Area renderer (14 findings, fix notes say all 14 fixed, none skipped)
Read the list (fixlist.js renderer), fix-renderer.md, and the 15 diffs 022f29e..ee3caa1. Each finding has a commit:
hdr-fallback 022f29e, low-keeps-post 363db44, dead-fields 0a86f7e, torch-cap 10f2101, thumb-torchlight 74fdba9,
lights 211d050 (checker's "preferred" selection change, visual only; a comment-only minimum was offered: owner may want to look),
magic numbers 0e47782, camera key d500335, assets awaited e265eea, jsdoc f9b4da7, context loss fee40c0 (+2 lines main.js),
perf clamp c3406bb (main.js), zoom anchor ca9256b (main.js), README 6e3453d + st.tier ee3caa1.
All match the checker's plan. README claims checked against manifest (25 packs; no pack: cache wire hedgehog mine claymore crate; size>=7 list). No gap found so far in this area.
Open doubt to check later: none.
Next: shaders-materials-fx list + notes + diffs.

## Area shaders-materials-fx (18 confirmed: A B C D1..D11 D12b D13 D14 D15)
Read list (scratchpad/fixlist-smf.txt), fix notes, diffs 1e7d080 c84a0af 0a988c4 0001944 d720326 c0e491c a6366b7 f0f010c 3575dab 3dc1feb f05e757 8babf08 2aeea98 a7b2711.
A 1e7d080, B c84a0af (box margin CELL instead of the checker's +2, with a measured reason), C 0a988c4 (_fall helper as planned),
D1-D4 0001944, D13 d720326, D10 c0e491c, D6 a6366b7, D12b f0f010c, D8 3575dab, D9 3dc1feb, D15 0e47782 + f05e757,
D11 covered by 211d050 (comment now true), D14 8babf08 (minimum, comments only; fuller fix left: changes reference pictures), D7 2aeea98, D5 a7b2711 (full golden identical per notes).
All match the plans. No gap found in this area by reading.
Next: structures-mesh-atlas list + notes + diffs.

## Area structures-mesh-atlas (13 confirmed: F1 F4 F5 F2 F3 D1 D2 D3a D3b D3c D3d D4 L1)
Read list (scratchpad/fixlist-sma.txt), fix notes, diffs 091c7fe a20dde9 0e50698 0396a09 e745251 a851d05 4f05ba9 f11bf9d 7d58142 cf05af1.
Fixed as planned: D1 091c7fe, D3b+D3c a20dde9, D3d 0e50698, D3a 0396a09, F3 e745251, L1 a851d05, F1 4f05ba9 (firelight of a fallen brazier stays in the baked map: checker put that outside the finding, commit says so), F2 f11bf9d (14 SPR names, grep confirms exactly those 14 are used), F4 7d58142 and F5 cf05af1 (own commits, fortress lines move as predicted).
Skipped D2: checker's plan is "No change needed" -> allowed.
Skipped D4 (config.js `spr: N` on 27 unit rows): left to the data-tables finding units-spr-turret-dead. Checked: 27 rows still in every worktree (render, sim, app, tools) and at each HEAD; there is no fix-data-tables.md in the notes. So D4 is OPEN until a data-tables fix stage does it. Report as low (carry-over, not a miss of this stage: the checker allowed leaving it to config.js's owner).
Next: models list + notes + diffs; then run checks (node --check, golden --quick, model build) and decide on browser re-runs.

## Area models (12 confirmed, fix notes say all 12 fixed)
Read list (scratchpad/fixlist-models.txt), fix notes, diffs 9bc67a8 c624460 a3a2ba2 cd3a733 0d5275e 2dfd866 b59e277 11886e6 9816782 bdb1029 578acdc a7a094f.
Each finding has its commit and follows the checker's plan. Greps at HEAD: no tall/bbox/name on records, blade/inHand/cap/hatch lost the unused params, MAT.ROCK bare, no k===1 loops, no water/earth/white, armor/tire, header lists big? man?. MESH_OF ladder/ram -> ladderBare/ramBare; no other consumer of meshes.ladder/ram/bolt in src or tools.
Item (8) of minor-dead (lod box for never-boxed models) left, as the checker said. Cargo blade step unchanged (design choice), as the checker said.
Next: re-run the node-level reproductions at HEAD (fr/*.mjs, fsmf/*.mjs, sma/*.mjs, fixm/dump.mjs), node --check on changed files, golden --quick.

## Re-ran reproductions at HEAD a7a094f (node only, nothing written to the worktree)
node --check on every changed .js: ok. golden --quick: 2 of 6 differ, only the fortress mesh lines (147090 403a8ef8a4ba8348, 151596 087fff598f12025f) = what F4+F5 say.
fr/hdr.mjs: fallback returns 8-bit post, no throw. fr/torch.mjs: 30,000 dots view 1877 of 1877 torch lights. fr/lights.mjs: blast keeps slot 0. fr/zoom.mjs: capped.
fsmf/a.mjs: rifle/mg bounced 0, corpseMan. fsmf/bc.mjs: fallen z 0 after breach; fallen stays 2500; trimmed troll corpseTroll@8.17. fsmf/b2.mjs: 0 12 0 12.
sma/f1.mjs: fires rebuilt, 0 verts over section 5. sma/f4.mjs: slits 0.151..0.309 m proud. vsma/f5.mjs: 0.0 deg. fixm/dump.mjs at HEAD == fixm/cur.txt (the fixer's final dump).
git merge-tree part6-render with part6-app / part6-tools / part6-sim (committed heads): no conflicts (README.md, src/main.js, tools/shots.js, src/audio.js are touched on two branches).

## Gaps found so far
1. render-no-context-loss-handling (fee40c0): the notice is ui.banner, whose CSS animation ends at opacity 0 after 4.2 s (css/style.css `animation: banner 4.2s forwards`), and the pause is undone by Space / a speed button (main.js app.setSpeed) or by starting a battle (main.js beginBattle sets app.paused = false and shows another banner). If the context is not given back (no restored event), the battle then runs on over a dead canvas with nothing on screen saying why: the finding's symptom again. Fix: one line at the top of frame() in src/main.js: `if (renderer.lost && !app.paused) renderer.onLost();`.
2. D4 (structures-mesh-atlas) spr: N still on 27 rows in every worktree; left to data-tables units-spr-turret-dead; no fix stage for data-tables has run yet.
Next: look for anything else: the perf overlay / _time while lost; README wording; look at smoke screenshots only if needed (fix agents ran smoke x2 + uicheck at their HEADs; the models stage ran them at a7a094f, the final HEAD).

## Gap 1 shown in the page (scratchpad/rc/lost.mjs <worktree> 5307; swiftshader, ?q=medium&sw=0&assets=0, garrison battle, WEBGL_lose_context.loseContext(), no restore)
0.6 s after loss: lost true, paused true, banner "Graphics lost · reload the page" opacity 1.
5.6 s after loss: paused true, banner opacity 0 (faded).
Space: paused false; 2 s later sim.time 0.5 -> 2.5, context still lost, banner opacity 0, 0 page errors.
=> "battle runs on over the lost context with no notice: true". The fix cures the first seconds only.
Next: check the mid-ladder dead (unlisted, seen by the smf checker) just enough to say whether it is real; then write the report.

## Final (HEAD a7a094f, worktree untouched by this review: git status clean)
Mid-ladder dead (unlisted): real by reading (sim.js unitZ gives a climber a height between the ground and the wall top; sim.js:351 passes it to fx.death; fx._fall stores it). Not on any list; for the owner/orchestrator.
211d050 does not revert cleanly (tested in a scratch clone, removed after: conflict in renderer.js with f05e757's edit of the same constructor line).
REPORT (3 issues, all low):
 1. render-no-context-loss-handling / fee40c0 / src/main.js:1503: notice fades after 4.2 s, pause can be undone, battle runs on over the dead canvas. Fix: `if (renderer.lost && !app.paused) renderer.onLost();` after `last = now;` in frame().
 2. D4 (structures-mesh-atlas) / no commit / src/config.js:87: `spr: N` still on 27 unit rows in all four worktrees; to be done with data-tables units-spr-turret-dead (full golden).
 3. render-lights-newest-not-brightest + D11 / 211d050 / src/render/renderer.js:878: selection change made where the comment-only minimum existed and D11's plan was comment only; visual call for the owner; manual revert needed if not wanted.
For the summary, not issues: F1 leftover firelight in the baked torch map; D14 fuller fix left; auto reload on context restore discards the battle; golden.json needs re-recording for the two fortress lines (F4, F5); mid-ladder dead unlisted.
DONE.
