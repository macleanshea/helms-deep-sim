# post-audit-app-render: audit of open-apprender.json on merged tree 16ae7c5

Task: read and report only. For every entry in scratchpad/open-apprender.json, decide: done on merged tree / owner decides / rightly left / open.
Step 1: read the list, the findings json, git log of the merged tree.

Note: HEAD of /home/user/helms-deep-sim is 25bf66b; `git diff --stat 16ae7c5 HEAD` shows docs only (worklog, review notes, wip/post.patch), so src/ and tools/ are the merged tree.
List has 21 entries (3 ids appear twice: sim-fields-for-consumers-unread, tools-enum-literals, lab-base-garrison-cost-doc). Helper: post/audit-app-render/find.js <id...> prints a finding.

1-3. fallback-button-tooltip, ui-fallback-button-everyone, ui-fallback-button-ignores-selection: src/ui/ui.js:333 still `() => app.retreat(false)` with the old tooltip; main.js:369/705 unchanged. OWNER DECIDES (named in the task).
4. ui-strength-duplicate-and-stale-comment: DONE, commit a219a2a. config.js:171 `export const strengthOf`, ui.js:132/210 use it, sim.js:262 `_per(d) { return strengthOf(d); }`, scenarios.js:333 uses it. No `const strength` left in ui.js.
Next: D2, D4 (both areas), layout-magic-numbers-js-css, mine-props-never-removed.

5. D2 (structures-mesh-atlas, hallArcade scan, src/render/structures.js:518-521): unchanged; the checker's own plan is "no change needed" (one buried run on the frozen, golden-hashed map; nothing open at 360). RIGHTLY LEFT.
6. D4 (structures-mesh-atlas, config.js spr) and 17. "structures-mesh-atlas D4": DONE on the merged tree by 8554a9f (sim team, data-tables units-spr-turret-dead): `grep -c 'spr: ' src/config.js` = 0; `\bspr\b` over src/tools/index.html finds only fx.js's particle field. (post-leftovers.md item 8 says the same.)
7. layout-magic-numbers-js-css: main.js:76 TOP_H/LEFT_W/RIGHT_W, used at :89, :642, :1286. The CSS offsets (338/328/206) left as the checker advised. DONE (checker's plan in full).
8. mine-props-never-removed: DONE 9b374db (sim.js:122, :415, :547).
Next: checks-stuck-float-modulo, fx-death-warg-branch-dead, sim-fields-for-consumers-unread (x2), tools-unused-imports, tools-enum-literals (x2).

9. checks-stuck-float-modulo: DONE a9d2dd5 (tools/checks.js:126 `sim.tick % 100 === 0`).
10. fx-death-warg-branch-dead: DONE 0a988c4 (src/render/fx.js:306 `if (d.role === R.TROLL)`, no 'warg' test left in fx.js).
11/19. sim-fields-for-consumers-unread (both entries): main part DONE (sim.js:148-149 stats literal has routsDef, reinforced, reformed, autoMoves, ladderParties; no startDef, pinnedDef, support max; no `|| 0` at morale.js:114, support.js:194, platoon.js:281, score.js:22, headless.js:82). Still there: src/sim/platoon.js:51 `this.stats.autoMoves = 0; this.stats.ladderParties = 0;` (_initPlatoons is called once, from the constructor at sim.js:161, after the literal: a pure repeat) and sim.js:266 `(this.stats.reinforced || 0)`. Both are on the leftovers list (repeated stats initializer; defTotal tidy). OPEN, on the leftovers list.
12. tools-unused-imports: DONE 5d0980d (lab.js: no workerData, ORC, pad; randomGarrison(budget, seed); PRESETS now read at lab.js:370; plot.js config import has no U; checks.js has no `(p, w) =>`). The same id's second finding also named travel() in src/sim/warlord.js: gone on the merged tree, b62eecc (grep travel in warlord.js: nothing).
13/20. tools-enum-literals (both entries): autopilot.js:62 S_DONE (48fe9be), lab.js:165 S_FLEE (7e96d37) done. tools/checks.js:130 `d.role !== 1` and :171 `sim.occ[...] >= 4` still literal; CAP is exported (sim.js:29, 3e1884d). OPEN, on the leftovers list. Optional remainder the checker named, not on that list: checks.js:124 `sim.gState[g] >= 2` and :130 `sim.gState[g] < 2` are G_ROUT (exported, morale.js:13). gPin and gOrder have no exported names. Raised as a low issue.
14. fx-nan-test-and-extra-arg: DONE d720326 (fx.js:286 Number.isNaN) and 0001944 (renderer.js:970 fx.fill with three arguments). (The shaders-materials-fx D2 and D4 with the same short ids, lift and the fill argument, are also in 0001944.)
15/21. lab-base-garrison-cost-doc: DONE fd85d87 (lab.js:62 BASE_COST worked out, :217 heading, :20 "1.5 times their worth") and df655cb (docs/engine-redesign.md:54 reads 1,430). No 1,470 or 1,510 left outside docs/lab and docs/review.
16. matrix-usage-unknown-preset: DONE 63a02fb (matrix.js:4 names first-night,garrison; :20 default from PRESETS). node --check ok.
18. render-lights-newest-not-brightest / D11: the strongest-six selection (211d050) is in the merged renderer.js:878-882; comment and code agree. OWNER DECIDES (the six scene lights, named in the task).
Run: post/audit-app-render/mines.mjs garrison (seed 1, ref garrison): start 90 mines / 90 alive props; at 730 s 68 mines / 68 alive props of 90, propVersion 22. The invariant sum(sim.mines) == alive mine props holds, so 9b374db works.
All named commits checked with `git merge-base --is-ancestor <c> 16ae7c5`: all in.
Next: final answer (StructuredOutput).

G_ROUT: `import { Sim } ...sim.js; import { G_ROUT } ...morale.js` loads under node and prints 2; no tool uses G_ROUT yet. Issue raised (low, no battle change): tools/checks.js:124 and :130.
Result: 21 verdicts. done 12 (strength, structures D4 x2, layout, mines, stuck, warg, unused imports, nan/extra arg, lab cost x2, matrix); owner decides 4 (Fall Back x3, lights); rightly left 1 (structures D2); open and on the leftovers list 4 (sim-fields x2, tools-enum-literals x2). One issue outside the leftovers list: G_ROUT in tools/checks.js. Nothing was changed under /home/user. Finished.
