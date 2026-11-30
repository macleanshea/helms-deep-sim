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

## A reinforce-unlandable-target-charged: FIXED e67efe8
support.js: new canLand(x, y) beside canSupport (same 90-point spiral as the landing, rifleman's canPlace); callSupport returns false before charging when kind === 'reinforce' && !canLand.
Check: scratchpad/fsem2/support.mjs <root> (output before: fsem2/support-before.txt). Before: reinforce at (306, 10) returned true, cp 10 -> 6, landed 0. After: returned false, cp stays 10, ready 0; court (936, 676) still lands 30. canLand vs the spiral on an 8 m grid incl. 40 m beyond the world: 24,700 points, 0 disagree.
Not done: toast in main.js:438 (app team's file).

## B drops-spawn-at-untested-point: FIXED (commit after e67efe8, see git log)
support.js _drops: crate moved only to a candidate that passes canPlace (12 candidates, as the checker's plan), else stays at drop point; clamped to [4, W-4] x [4, H-4]. callSupport refuses 'supply' aimed outside that box before charging.
Check: fsem2/support.mjs B lines: off-world W/E/N now return false, cp stays 10, no crates. Inner court (968, 724): crates 9.0 and 10.0 m off (were 29.9 and 25.2), still canPlace false (owner's rule). fsem2/drops-eq.mjs: 40,016 drop points on a 6 m grid, same spot at 24,647 (all that had a placeable spot), 15,369 fall-through; outside the world old 2,054, new 0.

Next: C bounty (sim.js kill), D draft comment, E dead fields, F exports, G constants, golden.

## C bounty-at-cap-reported-in-full: FIXED 270b55b
sim.js kill: got = min(amt, max(0, cpCap - cp)); cpStats.bounty/earned += got; 'cp' event only when got > 0, carrying got. cp computed as before.
Check (fsem2/support.mjs C lines): at the cap before: bounty +0.3627, events [0.073, 0.29]; after: +0, no events; 0.1 under the cap: +0.1, event 0.1; at 5: +0.2902 as before.

## D draft-radius-never-applied: FIXED (comments only) 21a4647
engines.js: comment on DRAFT_R2 and on _draft's doc line. Scan untouched (balance: owner).

## E support-dead-fields: PARTLY 3f4bb77
Done: transport `until` (support.js literal and the st 0 -> 1 line), cpStats.calls (sim.js, support.js), scoreBattle().win (score.js).
Not done here: support[k].max (removed on part6-app 4ba8c2e, same line), FxQueue.dropped (removed on part6-render a7b2711, same lines), SUPPORT `def: 4` x4 in config.js + `?? SUPPORT[k].def` in sim.js + config.js comment naming `def` (part6-app changed the air row and the support[k] line: do after the merge).

## F fxqueue-score-unneeded-exports: FIXED 754eadb (grep of all four worktrees: no import of FX_CALLS or MEDALS)

## G engines-support-magic-numbers: FIXED (commit after 754eadb): config.js SHIELD_PACE, NIGHT; used in sim.js (2), engines.js, director.js, score.js, DEFAULT_OPTIONS.dawn. Grid part: 3e1884d.

Next: full golden (must equal golden-last.txt), headless verify, then repro checks for crew-pulled (ca0c33f) and stale cache slot (4604b6b), then browser checks (smoke, uicheck, maplint).

## Checks after the seven commits (HEAD 36deac9)
- Full golden: notes/golden-support-engines-misc-1.txt, identical line for line to golden-last.txt as it stood (7 of 13 differ from the baseline, all from earlier agents' fixes). Copied over golden-last.txt.
- headless first-night --max 300 --policy auto --verify: "deterministic: hash 96a7c00f reproduced".
- crew-pulled-into-wall-cells (ca0c33f): checker's instrumented battle pointed at this worktree (fsem2/battle.mjs siege-train 1 -> fsem2/battle-siege.json): carriers in wall cells 0 (was 8), released on the walk 0 (was 8), ladders up 16, loss at 885.5 s. Bounty in the same run: 0 clipped bounties counted (was 8), cpStats.earned 20 = cp 20.
- supply-stale-cache-slot (4604b6b): fsem2/cache.mjs. Original checkout: rifleman takes the dead cache's slot 392, is drained and killed, "Ammo cache empty". This worktree: he gets slot 4278, alive with 60 rounds, _supply sees 0 live non-cache entries. No type guard added (not needed).

Next: smoke.js on 5420, screenshots, uicheck, maplint; a page check of the Reinforce refusal if cheap.

## Browser checks (HEAD 36deac9)
- smoke.js /home/user/hd-wt/sim 5420: {"started":true,"t":120.3,"def":501,"orc":16778}, no page errors (fsem2/smoke.txt). Screenshots 2-setup.png and 3-battle.png looked at: setup panels, wave list, battle HUD (Command 10, +2 / min, support buttons with costs) all normal.
- uicheck: 9 PASS, 0 FAIL (fsem2/uicheck.txt). maplint: 8 of 8 passed.
- Page check of the refusals: fsem2/page.js <checkout> <port> <out> (arms the tool via app.armSupport, clicks the map; 5 min limit). Base commit extracted to fsem2/base (git archive cb4870c). First version (110 mouse moves at zoom 1.4) ran over 10 min holding the browser lock: stopped, rewritten to a few clicks.
  Before (fsem2/page-before.txt, older variant of the script): reinforce/supply on open ground work (cp 10 -> 6, toast "Reinforcements inbound"/"Resupply inbound"); the cliff and off-world clicks did not reach the map (mouse off the overlay), so no before figure for those from the page yet.
  After: queued behind another agent's smoke+uicheck on the lock (01:49).

## Page check of the refusals, before and after (fsem2/page.js, final version; outputs fsem2/page-before.txt, fsem2/page-after.txt; screenshots fsem2/page-before/, fsem2/page-after/)
first-night battle, tool armed with app.armSupport, one click on the map, cp set to 10 before each:
- Reinforce on the cliffs, picked (1139, 154), 0 of 30 can land. Before: cp 10 -> 6, cooldown to 60, a helicopter, toast "Reinforcements inbound". After: cp stays 10, no cooldown, no aircraft, tool still armed (main.js plays deny).
- Reinforce on open ground (712, 495): cp 10 -> 6, helicopter, toast, both before and after.
- Resupply on open ground (706, 498): cp 10 -> 6, both.
- Resupply off the world, picked (-10, 506). Before: cp 10 -> 6, 14 s on 1 unit outside the world, defBox[0] -18.4. After: cp stays 10, tool still armed, 0 units outside, defBox[0] 697.
No page errors in either run.

## Trial merge (git merge-tree --write-tree --name-only HEAD part6-app / part6-render / part6-tools): no conflicted files with any of the three.

## FINAL STATE: HEAD 36deac9, tree clean. Seven commits: e67efe8, 6015001, 270b55b, 21a4647, 3f4bb77, 754eadb, 36deac9. No golden line moved by them.
Per finding:
- reinforce-unlandable-target-charged: fixed e67efe8 (toast in main.js left to the app team; sim.canLand(x, y) is there for it)
- crew-pulled-into-wall-cells: fixed earlier, ca0c33f (re-checked: 0 carriers in wall cells in siege-train seed 1)
- drops-spawn-at-untested-point: fixed 6015001
- supply-stale-cache-slot: fixed earlier, 4604b6b (re-checked with fsem2/cache.mjs); no type guard added
- draft-radius-never-applied: fixed 21a4647 (comments; scan unchanged)
- bounty-at-cap-reported-in-full: fixed 270b55b
- score-sections-breached-counts-gate: skipped here; made on part6-app f8b46a7 (same lines, the checker's exact text)
- hud-strength-ignores-reinforcements: skipped; ui.js is the app team's (not yet changed on part6-app at 4ba8c2e: ui.js:431/433/716 still divide by sim.initial[0])
- support-dead-fields: partly 3f4bb77; left after merge: `def: 4` x4 in config.js SUPPORT, `?? SUPPORT[k].def` in sim.js, config.js comment naming `def`
- stats-reinforced-uninitialised: skipped here; made on part6-app 4ba8c2e
- fxqueue-score-unneeded-exports: fixed 754eadb
- engines-support-magic-numbers: fixed 36deac9 + 3e1884d (grid)
Not run: npm run checks (30 min; no battle moved).
