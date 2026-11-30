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
