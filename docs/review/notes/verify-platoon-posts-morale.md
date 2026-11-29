# Verify: platoon.js / posts.js / morale.js findings (skeptic pass)
Step 1: reading src/sim/platoon.js in full, then morale.js, then sim.js call sites (orderMove, _toKeep, orderRetreat), support.js re-arm.
14 findings to verdict: rearm-no-exit, home-cleared-move-failed, retreat-keeps-task-home, party-recall-stale, merged-platoon-exempt, wall-never-returns, post-is-centroid, morale-cap-unbounded, party-picks-mortars, rout-bastion-mismatch, remnant-ignores-court, def-gstate-dead, isplatoon-unused, grid-consts-duplicated, platoon-comments.
