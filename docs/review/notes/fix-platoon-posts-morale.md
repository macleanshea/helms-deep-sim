# Fix notes: platoon-posts-morale (worktree /home/user/hd-wt/sim, branch part6-sim)
Step 1: start. HEAD at start 20d7bff. List saved to notes/fixlist-platoon-posts-morale.txt (15 findings).
Last golden run before me: notes/golden-last.txt (= golden-company-flow-lashed-7.txt): 7 of 13 differ from baseline golden.json (earlier agents' battle fixes). My neutral commits must reproduce that file exactly.
Earlier commits already cover part of grid-consts-duplicated: 3e1884d (DCS/OCS etc imported from sim.js), 1f07b4b (MAXG once, in morale.js). To verify by grep.
Plan: neutral first (def-gstate-dead, platoon-comments, morale-cap-unbounded clamp, grid-consts check, wall-never-returns = doc text only -> docs is tools team: header only / skip, isplatoon-unused = main.js is app team), golden run; then battle-changing one at a time: rearm-no-exit + home-cleared-move-failed (one change), retreat-keeps-task-home, party-recall-stale, merged-platoon-exempt, post-is-centroid, rout-bastion-mismatch, remnant-ignores-court, party-picks-mortars.
Step 2: neutral commits made (scratch scripts in scratchpad/fpm/, common.mjs takes HD_ROOT):
 153ca0d def-gstate-dead: platoon.js _platoons (gAlive test kept, with comment), _ladderParties, _remnant: gState >= 2 terms out; _autoThink `w.range`.
 (next) platoon-comments: header (remnant sentence out of the Auto paragraph), parties record comment, _platoons doc "Every 2 s", _autoMove doc "two a look (2 s)".
 (next) morale-cap-unbounded: morale.js _morale clamp `if (m > cap) m = cap; if (m < 0) m = 0;`. fpm/cap.mjs: breaks 4..7 -> 28, 10, 0, 0 (main checkout: 28, 10, -8, -26).
 (next) isplatoon-unused: export deleted from platoon.js (xcut-determinism's plan says delete too; grep of src/tools/index.html/css/docs/README in all four worktrees: no importer; main.js keeps its inline test, app team's file).
 (next) wall-never-returns: docs/engine-redesign.md section 6 line corrected only (checker's plan: no code change; owner decides whether wall platoons return). Also "two a look (2 s)" there. docs is the tools team's dir: one-line change, the finding has no other fix.
 grid-consts-duplicated: already fixed by 3e1884d (grid) and 1f07b4b (MAXG). support.js keeps its copy on purpose (commit message of 3e1884d: main.js and ui.js import support.js directly). Nothing left to do.
Next: golden run 1 (must equal golden-last.txt), then battle-changing fixes.
Step 3: golden-platoon-posts-morale-1.txt (after the 5 neutral commits, HEAD 927e038) IDENTICAL to golden-last.txt (7 of 13 differ from golden.json, all from earlier agents).
Step 4: rearm-no-exit + home-cleared-move-failed (one change, platoon.js _autoThink task-3 block, last line of _autoThink, new _goHome). UNCOMMITTED at this point.
 Added the checker's optional exit too (nobody at or below 40% of his load: a cache hands such men nothing).
 Before tree for comparisons: scratchpad/fpm/before (git archive of 927e038). Scripts fpm/rearm.mjs, fpm/home.mjs (HD_ROOT=<tree>).
 before: flood platoon 86 stays task 3 at 998,500 frac 0.26 to t=380. after: t=23.1 _autoMove task0 -> 1031,446 ok, task 0 from then.
 before: refused move -> task 3 home -1, stuck after a free look. after: home kept (990), free look -> task 0, 79 of 79 moving.
 unreachable post (orderMove false): before task 3 home -1; after task 0 home -1, next look uses no solve.
 mixed platoon at 78% beside a live cache: before task 3 kept; after sent home.
Next: headless --verify, golden run 2, compare, commit.
 headless --verify: "deterministic: hash 14f97c15 reproduced". golden-platoon-posts-morale-2.txt v golden-last: 3 battles moved:
  garrison auto s1: win 1200 s 219/497 v 5092 -> win 1200 s 242/497 v 3499
  three-hundred none s1: win 900 s 95/309 v 6625 -> LOSS 845 s 0/309 v 6402   (FLIP: report under large shifts)
  three-hundred auto s2: loss 714 s 0/309 v 6301 -> loss 838 s 0/309 v 5683
 fpm/trace.mjs three-hundred 1 (outputs fpm/t300-before.txt, t300-after.txt): before g9 parked 21040 man-seconds in task 3 at the dead cache; after: t=311.1 task0 -> 966,353 ok. Same battle to t=311; at t=600 after has 243 def v 6849 (before 225 v 7017); then collapses, lost at 845.
 COMMITTED (see git log: "A platoon gone back for ammo leaves the re-arming task..."). golden-last.txt overwritten with run 2.
Next: retreat-keeps-task-home (sim.js _toKeep).
Step 5: retreat-keeps-task-home. sim.js _toKeep: first statement of the loop clears gTask and gHomeX of the man's group. UNCOMMITTED at this point.
 fpm/before re-made at 61493a6. fpm/retreat.mjs 3 [rout]: before: in keep at t=140, t=143.1 _autoMove task0 -> 975,312, 337 m out again at t=260. after: task 0 home -1 at once, 20 of 20 in keep to t=260. Rout (_break) path: same clearing.
Next: headless --verify, golden run 3, commit.
 verify: hash 14f97c15 reproduced. golden run 3 v run 2: only three-hundred auto s2 moved: loss 838 s 0/309 v 5683 -> loss 839.5 s 0/309 v 5697. COMMITTED; golden-last.txt = run 3.
Next: party-recall-stale (platoon.js _ladderParties live filter).
Step 6: party-recall-stale. platoon.js _ladderParties: `live` filter keeps only men whose place (ax, ay) is within 20 m of the ladder's head. UNCOMMITTED at this point.
 fpm/before re-made at 60edeaa. fpm/party.mjs <preset> <seed> [none].
 three-hundred s1, general retreat at t=431.2 with 2 parties just sent: before: t=471.1 both recalls send 3 men each (places 60 m from keep center) back to posts 389/387 m out, and they are there at t=521. after: no recall, men 90-136 m out walking in to 60.
 siege-train s1 no orders, unmodified battle: before 3 recalls took 5 men posted elsewhere since (80/79, 320/294, 43 m from the head); after 0.
 Places of party men when sent are at most 7.1 m from the head (flood s2), so the 20 m bound holds no valid recall back.
Next: verify, golden run 4, commit.
