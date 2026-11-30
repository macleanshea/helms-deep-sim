# review-sim-completeness (read-only review of /home/user/hd-wt/sim, cb4870c..HEAD = f31bf77, 88 commits)
Step 1: print each area's fixlist and the fix notes, compare with commits. Areas: sim-setup-move, sim-orc, company-flow-lashed, platoon-posts-morale, warlord-director, support-engines-misc, data-tables, xcut-determinism, sim-def-fire.
Step 2: read all nine fix notes (fix-<area>.md) and the whole diff of sim.js. So far by the notes:
- sim-setup-move: 11/11 fixed. sim-orc: 7 fixed, 2 skipped by rule 3 (pickladderseg, alert wording): allowed.
- Items the fix agents left "for after the merge" or to other branches (to verify on part6-app/render/tools, read-only):
  support-dead-fields (`def: 4`, `?? SUPPORT[k].def`, support.max, FxQueue.dropped), support-drag-dead (`drag: true`),
  layout-centre-key-doc / X2 (rename centre -> center), X1 (long sector names), stats-reinforced-uninitialised,
  score-sections-breached-counts-gate (score.js is the sim team's file), hud-strength-ignores-reinforcements (ui.js),
  cfl-f17 doc half (docs/engine-redesign.md), tools/checks.js:95 sector literals, X5 leftover exports.
- Possible conflict between checkers: sim-tower-survivors-exempt-group's checker said leave _towerUnload's gType alone (shield lock on the walk), F11 (a97d2a6) set it. To check in warlord.js.
Next: fix plans of the other areas against the diffs; then re-run reproductions at HEAD.

## Thread 2 (resumed). HEAD still f31bf77, tree clean, 88 commits.
Step 3: mapped every finding id to commits by `git log --grep`. Unmapped ids and their disposition per fix notes:
- sim-orc: sim-ladder-stacked-head-cell = d0ea24a (earlier, verified by agent); pickladderseg skipped (owner, rule 3); tower-stuck-alert-wording skipped (app strings). OK.
- cfl-f4 = a006cbe, cfl-s1 = 4d29197 (earlier). grid-consts-duplicated = 3e1884d + 1f07b4b. crew-pulled-into-wall-cells = ca0c33f. supply-stale-cache-slot = 4604b6b. wire-cut-comment = 1581522. xcut F1..F8, X3/X4/X5 = earlier commits (fix-xcut notes).
- Other teams' files: setup-placement-not-strict (part6-app 20b8bf2), readme-omits-layout (part6-tools b87bed4), hud-strength-ignores-reinforcements (ui.js, not done anywhere at app 4ba8c2e).
- Done on other branches, verified by me: score wallBr on part6-app (score.js:29), support.max gone on part6-app sim.js:146, FxQueue.dropped gone on part6-render (a7b2711).
- Left "after the merge" for a merge-conflict reason (not a rule-3 reason): config.js `def: 4` x4 + sim.js:149 `?? SUPPORT[k].def` (support-dead-fields rest), config.js:175 `drag: true` (support-drag-dead, no reader: grep `.drag` hits only render/fx.js particle field), X2 AP.centre -> center (every reader is an alert line). All small and neutral; to report as do-after-merge.
Next: check F11 vs sim-tower-survivors-exempt-group; scan battle-changing commits for scope creep; re-run a few reproductions at HEAD.
Step 4: warlord-director: all 12 diffs match the checker's plans (706c0a7 A, 6505482 B guarded, 3fb1db8 split + guard, e50f01f, 762accc, 8d59d33). Residual noted by its agent, outside the finding: plan.main not updated after a surge, so some waves never take the late look.
sim-orc vs xcut: sim-tower-survivors checker said leave _towerUnload's gType "unless the owner wants it"; F11's checker confirmed the same change as a separate finding and measured it neutral; a97d2a6 made it. Golden neutral. Flag to coordinator, low.
sim-setup-move c042db4 matches plan (a)(b)(c). Its agent recorded flips (first-night none, three-hundred auto s2) and the stuck check at 180 s at 4604b6b; later the warlord agent's checks at 762accc had stuck PASS (110 s).
Next: platoon-posts-morale, company-flow-lashed, sim-def-fire, data-tables diffs vs plans.
Step 5: platoon-posts-morale diffs match plans; 61493a6 also took the checker's optional "nobody at or below 40%" exit (allowed, optional in plan; no oscillation: task 3 starts only at frac < 0.15). 927e038 edits docs/engine-redesign.md (tools team) for wall-never-returns: the plan was doc-only, acceptable.
cfl-f17: lashed.js comment done (93ded57); its docs/engine-redesign.md:340 half ("given up after 45 s" -> "45 s after the pair was made") done nowhere (also not on part6-tools). Gap.
hud-strength-ignores-reinforcements: ui.js:429/431/714 on part6-app still divide by sim.initial[0]; checker's plan also has a defTotal getter in sim.js (our file). Not done anywhere. Gap, hand to app team.
sim-def-fire diffs match plans. Behavior checks: base 25/25 (scratchpad/base/checks.txt); at 828dcc2 23/25: catapults FAIL (garrison/1 34% -> 53%, rocks 93 -> 139), keep PASS -> OPEN. Not bisected by anyone; catapults not re-run after f31bf77. Running `node tools/checks.js catapults` at HEAD now -> notes/rc-checks-catapults.txt.
Step 6: company-flow-lashed battle diffs (811c363 cf87d87 2530000 abc0e87 eb3f361 20d7bff 1bebc37) match the checker's plans. 12707c3 (tower foot) differs in form from the plan (falls through to the existing linkT/speed<=0 spill branch) but has the same effect. 8554a9f/3bd2679: no reader of spr/turret/WOOD on any of the four branches.
Re-ran at HEAD: fsdf/keep.mjs early -> t=120 wall 0 keep 241 (cured). fpm/rearm.mjs flood -> leaves task 3 at t=23.1, home at (1031,448) (cured; stays at frac 0.26 by the 0.15 trigger, by design).
Waiting on rc-checks-catapults.txt.
Step 7: `node tools/checks.js catapults` at HEAD f31bf77: PASS, 0%, 38%, 36%, 0%, 25%, 4%, 25% (garrison/1 rocks 108, 5/12 catapults lost). The FAIL seen at 828dcc2 (53%) is gone. keep: PASS at base, OPEN since the sim-setup-move fixes (not attributed by anyone).
Verified on part6-app: stats.reinforced (sim.js literal, support.js:185, score.js:22). part6-tools tools/checks.js:95 still writes `f.sector === 4 || f.sector === 5`.
FINAL list of issues for the report:
 1 cfl-f17 doc half (docs/engine-redesign.md:340) done nowhere.
 2 hud-strength-ignores-reinforcements done nowhere (ui.js on part6-app; optional defTotal getter in sim.js).
 3 support-dead-fields rest (`def: 4` x4, `?? SUPPORT[k].def` sim.js:149) and 4 support-drag-dead (`drag: true` config.js:175): skipped for merge conflicts only; do after merge.
 5 X2 / layout-centre-key-doc rename AP.centre -> center: after merge.
 6 F11 a97d2a6 vs sim-tower-survivors checker ("leave unless the owner wants it"): flag.
 7 dir-weaksector-magic-16: tools/checks.js:95 literals, tools team.
 8 checks keep PASS -> OPEN since sim-setup-move battle fixes.
No fix found that fails to cure its defect; no rule/balance overreach beyond the optional exit in 61493a6 (in the checker's plan). DONE.
