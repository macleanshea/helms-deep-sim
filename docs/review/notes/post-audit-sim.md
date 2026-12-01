# post-audit-sim: audit of open-sim.json on the merged tree (read and report only)

Tree judged: /home/user/helms-deep-sim at 16ae7c5 (HEAD is 8370dd4, which only adds docs/review/notes/refix-sim.md).
List: scratchpad/open-sim.json, 22 entries (some ids repeat: support-dead-fields x2, support-drag-dead x2, X2 x2).
Scripts and outputs: scratchpad/post/audit-sim/. Nothing is changed under /home/user.

Step 1: print the list, look each id up in docs/review/part6-findings.json, then check the merged code for each.

## First pass by grep on the merged tree (line numbers are the merged tree's)
- sim-pickladderseg-stale-gate-bound / F3: sim.js:1288 and :1296 still `(this.rand() * this.map.GATE) | 0`. Owner's (named in the task).
- sim-tower-stuck-alert-wording: sim.js:1173 now 'Siege tower stuck · troops dismounting' (708e9c8, app team); sim.js:1171 'Siege tower abandoned' still has no place. On the leftovers list.
- cfl-f17: lashed.js:26 comment (93ded57) and docs/engine-redesign.md:340 (60e7edf) both done.
- cfl-d1: company.js:18 done (93ded57); docs/engine-redesign.md:120-121 still "**standing** (crossbows halted at volley range, 84 m; ...)" with no forming-up line. On the leftovers list.
- wall-never-returns: docs/engine-redesign.md:192-193 done (927e038); the rule itself is the owner's.
- score-sections-breached-counts-gate: score.js:29,32 wallBr (f8b46a7); ui.js:719 counts wall sections too.
- hud-strength-ignores-reinforcements: ui.js:429,431,714 use sim.defTotal; getter at sim.js:266 (5fadd11). score.js:22 still spells it out and the getter keeps `|| 0`: after-merge-C patch, on the leftovers list.
- stats-reinforced-uninitialised: sim.js:149 `reinforced: 0`, support.js:194 `this.stats.reinforced++`, score.js:22 `st.reinforced` (4ba8c2e).
- support-dead-fields: transport until, cpStats.calls, score win gone (3f4bb77); support.max gone (4ba8c2e); FxQueue.dropped gone (a7b2711, src/sim/fxqueue.js). Still there: `?? SUPPORT[k].def` at sim.js:152, `def: 4` x4 at config.js:177-180, comment config.js:175. After-merge-A, on the leftovers list.
- support-drag-dead: config.js:177 `drag: true` still there; no reader. After-merge-A, on the leftovers list.
- layout-centre-key-doc / X2: doc block done (2ef827f); key still `centre` (layout.js:92,100; director.js:96,106; warlord.js:278,290,306,584,629). After-merge-B, on the leftovers list.
- setup-placement-not-strict: main.js:155 fitCount, :253, :611, :987 all strict (20b8bf2).
- readme-omits-layout: README.md:346 (b87bed4).
- X1: sim.js:166-170 sectors are { short, x, y } (e15f04a).
- F11: sim.js:1263 sets gType (a97d2a6).
- All three after-merge patches pass `git apply --check` on the merged tree (not applied).

Next: verify the ones called done by a run (defTotal, score line, support table), the import-order entry, the wall-return texts in other places, and whether patches A/B cover every reader.

## Checks by run (scripts and output in scratchpad/post/audit-sim/)
- reinf.mjs (first-night, one Reinforce at the court, 90 s): reinforced 30, defCombat 121, initial[0] 91, defTotal 121; stats.reinforced 0 at start;
  cpStats has no `calls`; support table rows are { left, ready, cd, cost } (no max) in challenge and sandbox; with the gate and wall section 5
  breached, stats.breaches 2 and the score line reads "1 section breached"; scoreBattle returns total, medal, lines (no win).
  SUPPORT.air still has keys def and drag (patch A not yet applied on the merged tree).
- order.mjs (each sim module imported first): director, company, warlord, platoon, lashed, engines, posts throw
  "Cannot access '<x>Methods' before initialization"; sim, support, morale, flow, fxqueue load. Outside src/sim the only direct importers are
  ui.js:4 and main.js:9 (support.js), main.js:15 (fxqueue.js), tools/checks.js:17 (warlord.js, after its sim.js import, with a comment).
  So no path in the tree shows it. The cure is a leaf module for the constants shared between sim.js, warlord.js, director.js, company.js and
  lashed.js (eight files, re-exports for the tools): a refactor, not a fix. Verdict: rightly left.
- strict.mjs: uruk x40 at (1130, 520): 40 positions loose, 0 strict; riflemen 80 = 80. main.js:155 (fitCount), :253, :987 all pass true.
- No reader of a sector's `.name` in src or tools (grep).

## Found beside the list
- lashed.js:194, inline comment "a mate that is not closing (its carriers cut down on the way) is given up for another": the same wrong
  statement cfl-f17 corrected at lashed.js:26 and docs/engine-redesign.md:340; the test on :195 is "not within 8 m of the foot and more than
  MATE_WAIT since the pair was made". Comment only. Not on the leftovers list. Reported as a low issue.
- support.js:191 `a.tries = (a.tries || 0) + 1`: the transport's `tries` is created on first use (literal at support.js:139 has dropped but
  not tries); same kind as stats-reinforced-uninitialised. Reported as a low nit.

## Verdicts (22 entries)
done: cfl-f17, score-sections-breached-counts-gate, hud-strength-ignores-reinforcements, stats-reinforced-uninitialised,
  setup-placement-not-strict, readme-omits-layout, X1, F11.
owner decides: sim-pickladderseg-stale-gate-bound, F3, wall-never-returns (doc part done 927e038), checks-keep-open.
rightly left: director-company-not-loadable-first.
open, on the leftovers list: sim-tower-stuck-alert-wording, cfl-d1 (doc line), support-dead-fields x2 (def), support-drag-dead x2,
  layout-centre-key-doc, X2 x2.
Nothing changed in any worktree. Finished.
(Correction: the transport literal is at support.js:137, not :139. The state hash, sim.js:2165, reads tick, counts and each unit's x, y, hp only, so neither of the two issues beside the list can move a golden line.)
