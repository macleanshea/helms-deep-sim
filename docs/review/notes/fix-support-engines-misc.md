# fix-support-engines-misc: running notes

Worktree /home/user/hd-wt/sim, branch part6-sim. Started at HEAD 762accc (clean tree), 2026-11-30 00:57 UTC.
Fix list printed to notes/fixlist-support-engines-misc.txt (12 findings).
golden-last.txt at start: 7 of 13 differ from docs/baseline/golden.json (earlier agents' battle-changing fixes); "identical" for my neutral commits means identical to that file.

Plan: neutral findings first (11), one golden run, then crew-pulled-into-wall-cells (CHANGES BATTLES: yes; check first whether ca0c33f already fixed it), then browser checks.
Findings in other teams' files: hud-strength-ignores-reinforcements (ui.js part), reinforce toast in main.js, fxqueue? (fxqueue.js is src/sim -> mine).

## What earlier work already covers (read 2026-11-30 01:05)
In this worktree:
- crew-pulled-into-wall-cells: ca0c33f (engines.js _crewStep now tests canEnter(c0, c1, d.sz, true, true) before moving the carrier). To do: re-run a count of carriers in elev cells to confirm.
- supply-stale-cache-slot: root cause removed by 4604b6b (kill pushes to `freed`, released at top of _buildAux, which rebuilds this.caches): a list entry can no longer name another unit. To do: re-run the checker's repro (kill cache after _buildAux, spawn rifleman) to confirm.
- engines-support-magic-numbers, grid part: 3e1884d (DEF_CELL/DEF_W/DEF_H exported; support.js keeps its copy on purpose: main.js/ui.js import support.js directly). Left for me: SHIELD_PACE (3.36) and NIGHT (1200).
On other teams' branches (read-only look at /home/user/hd-wt/app and /render; NOT in this worktree):
- part6-app 4ba8c2e: stats literal gains reinforced: 0 (and others), support.js `this.stats.reinforced++`, score.js:22 `sim.initial[0] + st.reinforced`, sim.js support[k] loses `max`. => stats-reinforced-uninitialised and the `max` part of support-dead-fields are done there on the same lines.
- part6-app f8b46a7: score.js wallBr, byte-identical to the checker's plan => score-sections-breached-counts-gate done there.
- part6-app also changed config.js SUPPORT air row (desc), so deleting `def: 4` here would conflict on that row.
- part6-render a7b2711: FxQueue.dropped removed (lines 15, 20, 22, 26) => that part of support-dead-fields done there.
Decision: do not repeat an edit another branch has already made to the same lines (a different edit on those lines would conflict at the merge; the same edit adds nothing). Report these as skipped / partly fixed with the other branch's commit.
- hud-strength-ignores-reinforcements: ui.js is the app team's; a defTotal getter added here would have no reader on this branch, and score.js:22 is changed on part6-app. Skip.
- reinforce toast in main.js:438: app team's file. Sim part (canLand + refusal) done here.

Order: A reinforce canLand, B drops, C bounty, D draft comment, E dead fields (until, cpStats.calls, score win), F exports (FX_CALLS, MEDALS), G SHIELD_PACE + NIGHT, then golden, then repro checks for crew/cache, then browser.
