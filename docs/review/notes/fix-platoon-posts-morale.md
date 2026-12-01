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
 verify: 14f97c15 reproduced. golden run 4 v run 3: only first-night none s1 moved: win 600 s 1/91 v 2318 -> win 600 s 10/91 v 2343 (cause: the stale recall at t=355.1 in the before tree, 3 men whose platoon had shifted 67 m; gone after). Survivors 1 -> 10: list under large shifts (9 men of 91). COMMITTED; golden-last.txt = run 4.
Next: merged-platoon-exempt (platoon.js _platoonsStart).
Step 7: merged-platoon-exempt. platoon.js _platoonsStart: after the join loop, gExempt of every platoon in `list` set from its size (< 5). UNCOMMITTED at this point.
 fpm/before re-made at b5a51d8. fpm/exempt.mjs <rows-file>: before: exempt platoons of 5+: first-night 18,19; siege-train 70,73,76,77; benchmark 16,18,20,24,25,36,29,31,69,67. after: none. diff of all 145 defender group rows: exactly those 16 flip 1 -> 0.
 synthetic: ten singles exempt 1 -> 0 (and with gSup 500: pin 0 morale 100 -> pin 2 morale 11); 3 then 20: 1 -> 0; 20 then 3: 0; 2 and 2 (4 men): stays 1; 3 alone: stays 1.
Next: verify, golden run 5 (first-night x2 and benchmark expected to move), commit.
 verify: hash 96a7c00f reproduced (first-night hash moves with this fix, as it must). golden run 5 v run 4: first-night none s1 win 10/91 v 2343 -> win 4/91 v 2382; first-night auto s1 win 58/91 v 1354 -> win 80/91 v 1415 (survivors +38%: large shifts); benchmark 400 s 965/965 v 23680 -> v 23660. COMMITTED; golden-last.txt = run 5.
Next: post-is-centroid (platoon.js _anchor; three home assignments and the mseg lookup).
Step 8: post-is-centroid. platoon.js: new _anchor(g, ids) (member nearest the centroid) and _markPost(g, ids) (sets gHomeX/Y from the anchor unless a post is remembered); the three `gHomeX = cx` sites call _markPost; the wall branch's mseg lookup uses the anchor. UNCOMMITTED at this point.
 fpm/before re-made at 88e4172. fpm/post.mjs: 4 of 78 wall platoons have a centroid off the walk (three-hundred g36, escalade g58, g59, siege-train g60). before: post not on wall level, no wall section for the shift search, return puts 0 of 12/27/17/7 on a walk. after: post on wall level, section found, 12/12, 27/27, 17/17, 7/7 on a walk.
Next: verify, golden run 6, commit.
 verify: 96a7c00f reproduced. golden run 6 v run 5: five battles moved a little: first-night none win 4/91 v 2382 -> win 19/91 v 2268 (wall shifts 5 -> 12, fpm/tfn-*.txt: same to t=300); garrison none loss 1005 -> loss 1012 (v 8235 -> 8005); garrison auto win 242 -> 236 (v 3499 -> 3614); three-hundred none loss 845 -> 840; three-hundred auto s2 loss 839.5 -> 819. COMMITTED; golden-last.txt = run 6.
Next: party-picks-mortars (platoon.js _ladderParties first skip), then rout-bastion-mismatch, remnant-ignores-court.
Step 9: party-picks-mortars. platoon.js _ladderParties: first skip of the nearest-man loop also skips non-platoonable men. fpm/mortar.mjs: before 0 parties, after 1 party of three riflemen. verify 96a7c00f reproduced; golden run 7 IDENTICAL to run 6. COMMITTED; golden-last.txt = run 7.
Next: rout-bastion-mismatch (shared predicate _outsideKeep in sim.js, used by orderRetreat and morale.js _break).
Step 10: rout-bastion-mismatch. sim.js: new _outsideKeep(i) (distance from the keep center if outside, else 0; a man on the ring's walk, elevD 2, is inside), used by orderRetreat and by morale.js _break; morale.js no longer imports KEEP. UNCOMMITTED at this point.
 fpm/bastion.mjs (garrison, ring platoon 46 moved onto bastion cells 80-82 m out, then _break): before 12 of 12 marched off + "Platoon routed · Hornburg"; after 0 and no log line; orderRetreat sends 0 in both. Control (Deeping Wall platoon 4): 72 of 72 marched off in both.
Next: verify, golden run 8, commit.
 verify 96a7c00f reproduced. golden run 8 v run 7: garrison none loss 1012 -> 990 (v 8005 -> 8070); three-hundred none loss 840 (v 6521 -> 6501); three-hundred auto s2 loss 819 -> 824.5 (v 5522 -> 5605). COMMITTED; golden-last.txt = run 8.
Next: remnant-ignores-court (platoon.js _remnant + 'and court' in docs/engine-redesign.md section 6).
Step 11: remnant-ignores-court. platoon.js _remnant: the remnant's court (tier under its first man) is taken with its level and a candidate in another court is skipped, as _platoonsStart's `near` does; docs/engine-redesign.md section 6 remnant sentence gains "(and in their court of the Hornburg)". UNCOMMITTED at this point.
 fpm/remnant.mjs (blank map): next court 14 m away: before joined, after not joined; same court 14 m away: joined in both. No wall-walk cell has a tier other than 0, so walls are unaffected.
Next: verify, golden run 9, commit. Then browser checks (smoke, uicheck, maplint), npm run checks, a few-seed comparison of start-of-my-work v end for the summary.
 verify 96a7c00f reproduced; golden run 9 IDENTICAL to run 8. COMMITTED; golden-last.txt = run 9.
All 15 findings handled. Remaining: npm run checks, maplint, smoke.js, uicheck.js, look at screenshots; seeds comparison for the summary.
Step 12: checks. maplint 8 of 8 passed. smoke.js (fpm/smoke.txt): {"started":true,"t":120.3,"def":501,"orc":16778}, no page errors; screenshots smoke-sim/1-welcome, 2-setup, 3-battle looked at: sane. tools/checks.js throwdown pinned alerts keep lanes rifles running in the background -> fpm/checks-final.txt. uicheck next.
 uicheck (fpm/uicheck.txt, 10 min): 9 PASS, 0 FAIL, "no errors on the page: none".
 Page check of merged-platoon-exempt (fpm/click.cjs, output fpm/click.txt; before tree fpm/base = b5a51d8): first-night platoons 18 and 19: before exempt 1, a click on one man selects 1; worktree exempt 0, a click selects 5 of 5. No page errors.
 checks subset so far: throwdown PASS (1 of 95 thrown down), pinned PASS (2-5%, longest 45 s), alerts PASS; keep, lanes, rifles still running.
 checks subset finished (fpm/checks-final.txt, 25 min): "9 of 10 passed; known and open: keep". keep (OPEN, as before my work: fsm/checks-after-move.txt had it OPEN with First Night and Siege Train FREE): now Siege Train only is FREE (fell back 3/3, 82% left; held the wall 2/3, 55% left).
 More seeds, start of my battle fixes (fpm/base0 = 927e038) v HEAD: fpm/seeds.sh -> fpm/seeds-base.txt, seeds-head.txt, seeds-compare.txt (running; three-hundred none 2-5 and auto 1,3,4,5; first-night none/auto 2-5; garrison none/auto 2,3).
Step 13: seeds comparison done (fpm/seeds-compare.txt): 20 more battles, no win/loss flips. three-hundred none seeds 2-5 are losses before and after (755-849 s; later in 3 of 4); three-hundred auto 1,3,5 wins both, 4 loss both; first-night auto 2-5 wins both (survivors 75/50/68/49 -> 15/71/78/39); first-night none 2-5 losses both; garrison auto 2,3 wins both (235/174 -> 234/94); garrison none 2,3 losses both.
FINAL: all 15 findings have an item. HEAD 7144cf4, tree clean, golden-last.txt = golden-platoon-posts-morale-9.txt. Nothing pushed; golden.json not touched.
Commits: 153ca0d def-gstate-dead; 0710866 platoon-comments; 39e88c0 morale-cap-unbounded; 958d347 isplatoon-unused; 927e038 wall-never-returns (doc text only); 61493a6 rearm-no-exit + home-cleared-move-failed; 60edeaa retreat-keeps-task-home; b5a51d8 party-recall-stale; 88e4172 merged-platoon-exempt; b693eae post-is-centroid; bc38b50 party-picks-mortars; be6ac0a rout-bastion-mismatch; 7144cf4 remnant-ignores-court; grid-consts-duplicated already 3e1884d + 1f07b4b.
Large shifts: three-hundred none s1 win 95/309 -> loss at 845 s (61493a6); first-night none s1 survivors 1 -> 10 (b5a51d8) -> 4 (88e4172) -> 19 (b693eae); first-night auto s1 58 -> 80 (88e4172).
