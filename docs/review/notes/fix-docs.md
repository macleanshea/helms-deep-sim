# fix-docs: running notes (area "docs", 18 findings; worktree /home/user/hd-wt/tools, branch part6-tools)

Step 1. Read the fix list (saved as scratchpad/fixlist-docs.txt) and `git log cb4870c..HEAD` in the worktree (HEAD 187cebb at start).
Earlier stages (tools-sim, tools-lab-misc, tools-assets, site) have already committed fixes that cover parts of this list:
sw prune (38f1dd3), shots --compare (f8dbb66), lab numbers (fd85d87, 59ae944), unused imports (5d0980d), tool headers (63a02fb, 317ce33, f7e754f),
British spellings (a7c1ae5), .vercelignore (3cdbddb), README unit models (a1f9efa), golden header (d433966). Each to be re-derived in the code before reporting.
Next: list the other worktrees to see which src findings other teams have taken; then take the findings in the list's order.

Step 2. Re-derived every finding against the worktree at 187cebb. State of each:
- ui-fallback-button-ignores-selection: SKIP. Owner's choice by the task's rule 3 (button versus tooltip), and src/ui is the app team's.
- sw-prune-drops-props-and-textures: ALREADY FIXED by 38f1dd3 (sw.js prune(): second loop over manifest.props and manifest.textures, keep.add(DIR + p.file)). Read sw.js:17-18. Nothing to add.
- shots-compare-vacuous-pass: tools/shots.js ALREADY FIXED by f8dbb66 (exit 2 when the reference folder is missing, :85; counts `compared`, fails with 'nothing compared', :184-192). STILL OPEN: README.md:399 cites `-- --compare docs/baseline/shots` (folder does not exist); roadmap :146 and :541 the same. To do here (README) and with the roadmap finding.
- readme-fallback-paragraph-stale: OPEN. README:369-374. To do.
- readme-unit-models-stale: paragraph ALREADY rewritten by a1f9efa (wording shared with render branch 6e3453d: do not touch README:280-287 again or the two branches conflict). STILL OPEN: triangle figures :260-261; 'most units are generated in code' :300-302; ?hdr=0 and ?sw=0 / sw.js not mentioned. To do, in lines the render and app branches did not change (render changed :273-276 and :280-287, app :242-243).
- claude-md-duplicate-session-sections: SKIP (CLAUDE.md is the coordinator's).
- golden-skips-build-challenges: header ALREADY corrected by d433966 ('the three laid-out challenges ... the Build challenges are not covered'). Adding battles is the owner's choice: not done.
- ui-strings-against-vocabulary: SKIP here; src/ui, src/main.js, src/score.js are the app team's and that team has made every change in the plan in its worktree (/home/user/hd-wt/app): 24fd358 (routs, help tab Attackers, Shots fired), 23fbaef (' · ' in the two toasts), 82d953a (score clock pads minutes). The optional rename of the hidden benchmark preset ('vs. the Host', src/scenarios.js) not done.
- claude-md-where-text-lives-gaps: SKIP (CLAUDE.md).
- tool-headers-stale: ALREADY FIXED: matrix.js:4 names first-night,garrison (63a02fb); headless.js header lists --garrison (317ce33) and the 'pacing=steady' example is gone (:135 now 'dawn=900, morale=false', by 4d6cb8d); maplint.js:7 names src/layout.js (f7e754f).
- lab-stale-numbers: ALREADY FIXED by fd85d87 (cost worked out) and 59ae944 (header :20 '1.5 times their worth of Uruk-hai'). grep for 1,470 / 1,510 / 'six times' in tools/lab.js: none.
- tools-unused-imports: tools part ALREADY FIXED by 5d0980d (workerData, ORC, pad, plot's U, randomGarrison's key). PRESETS in lab.js is now read (:370, --search refuses a non-Build preset, 9460e35), so it stays. travel() in src/sim/warlord.js: NOT done here: src/sim is the sim team's and the same leftover is on its lists (warlord-director wl-stepoff-leftovers, xcut-determinism F8); still present in /home/user/hd-wt/sim at 12707c3.
- sim-sector-name-unused: SKIP here: src/sim/sim.js is the sim team's, the line has moved there already (sim worktree :161), and the same finding is on xcut-determinism X1 and xcut-uitext UT-10.
- assets-unreferenced-images: ALREADY FIXED the non-destructive way by 3cdbddb (.vercelignore: assets/units/* with !atlas.webp, assets/splash/loading-source.webp, assets/support). No file deleted (owner's choice).
- british-spellings-prose: ALREADY FIXED: texture.py's docstring and comments by 129ace1 (rewritten in American spelling), patina.py by a7c1ae5. grep of tools, server.js, sw.js, README, docs for British forms: only identifiers and the file name colour.jpg remain (out of scope), and the prompt files (left as the record of what was sent).
- roadmap-stale-references: OPEN. To do.
- orphaned-jsdoc-blocks: SKIP here: both files are other teams'. src/render/assets.js is fixed in the render worktree (f9b4da7). src/scenarios.js:106-109 is still stranded in every worktree; it is on data-tables (orphaned-grouppositions-doc) and xcut-determinism X3.
- readme-how-it-works-gaps: OPEN. To do.

Merge care: other branches changed README at :242-243 (app), :273-276 and :280-287 (render). Check each README commit with `git merge-tree --write-tree HEAD part6-render` / part6-app (writes no worktree).
Next: README commits in this order: (1) --compare example; (2) falling-back paragraph + lashed ladders bullet; (3) unit-model leftovers (triangles, generated in code, ?hdr=0, ?sw=0); (4) how-it-works gaps (modules, uicheck, opening sentence, bullet lead-in). Then roadmap.

Step 3. Commits so far (all doc text; node --check tools/shots.js passed):
- 1f250cc shots-compare-vacuous-pass (+ the two docs/baseline/shots sentences of roadmap-stale-references): README 'Guarding a change' example now `-- --out /tmp/after --compare /tmp/before`; roadmap :146 drops 'beside the starting point in docs/baseline/shots/'; roadmap guard rails say no reference set is kept and that --compare fails with nothing to compare; tools/shots.js header examples use shots/before, shots/after. grep 'baseline/shots' over README, docs/*.md, tools: none left.
  Trial merges `git merge-tree --write-tree HEAD part6-render|part6-app|part6-sim`: rc 0, no CONFLICT.
- (next hash) readme-fallback-paragraph-stale: README 'Falling back at once' rewritten from checks.js keep (:357-394), worklog parts 4-5 and engine-redesign section 9 (rule: wins 3/3, at least as often as holding, median left > holding + 25 points; loses on Hornburg Garrison and Three Hundred; First Night inside the margin; Siege Train bimodal, accepted, 'Wall held' is score.js:32's line). New bullet 'Lashed ladders' under Rules worth knowing, from ui.js:566 help text and lashed.js header (21 m walk; gives way with four or more: lashed.js:327; heaved off it breaks).
Next: commit 3 unit-model leftovers in README (triangle figures :260-261, 'most units are generated in code' :300-302, ?hdr=0 / ?sw=0 / sw.js); commit 4 how-it-works gaps; then roadmap rows and :5, :298.

Step 4. More commits (README only):
- 1e14f64 readme-fallback-paragraph-stale (as described in step 3).
- 84c11cc readme-unit-models-stale leftovers: README detail ladder gives the packs' levels (measured with scratchpad/docs-lods.mjs, parsePack over the manifest's 25 packs: soldiers 4000/900/250/60, vehicles, engines and aircraft about 10000/2500/600/120; renderer.js:1105 puts the finest at zClose, :981 'some sixty pixels tall'); 'most units are generated in code' reworded; models/ bullet says the built-in models stand until a pack loads; `?hdr=0` line after `?q=` (renderer.js:78).
- (this step) readme-how-it-works-gaps: sim modules from their file headers, src/layout.js, src/rng.js, sw.js with ?sw=0 (main.js:1482, as 187cebb left it), uicheck sentence in 'Guarding a change' (from tools/uicheck.js's header), opening sentence split, 'In a challenge:' lead-in.
Trial merges with part6-render, part6-app, part6-sim after each: rc 0, no CONFLICT. (README paragraph :280-287 untouched, as the render branch carries the same text.)
Next: roadmap-stale-references: :5 branch sentence; :298 anim.js; status rows 3, 6, 9. Then smoke test, uicheck, final report.

Step 5. b87bed4 readme-how-it-works-gaps (+ sw.js / ?sw=0 of readme-unit-models-stale). 1aa9cb8 roadmap-stale-references: :5 'The work so far is merged to main' (6cd6f8c, the old branch's tip, is contained in main); status rows 3, 6, 9; the '3b, to come' paragraph now 'done since' (HDR :321, Auto quality :330); section 6 names renderer.js, shaders.js skinVS, assets.js instead of anim.js. Left: ':469 the Advanced button' (a dated progress entry).
All list items handled. Next: smoke test (port 5380, output scratchpad/smoke-tools), look at its screenshots, then tools/uicheck.js; final merge-tree check; report.

Step 6. Proofread the README diff. Follow-up commit (see git log, after 1aa9cb8) on readme-fallback-paragraph-stale: took out 'No challenge is free by that rule' (worklog Next item 2 and part 5: the Siege Train fall-back is free on a run where it wins all three; accepted by the owner).
Smoke test started 21:37 as a background command, queued on /tmp/hd-browser.lock behind other agents (its log: scratchpad/smoke-tools-docs.log; screenshots go to scratchpad/smoke-tools, where 1-welcome/2-setup/3-battle.png dated 21:21-21:23 are an EARLIER stage's). Then uicheck.

Step 7. Thread resumed by a new agent. Smoke test finished: "no page errors" (log scratchpad/smoke-tools-docs.log; t=120 s, def 501, orc 16766); screenshots 21:55-21:57 viewed: setup and battle views sane. Running uicheck now (log scratchpad/uicheck-docs.log).
uicheck (worktree, HEAD 5b1b502): rc=0, 9 PASS, no FAIL, "no errors on the page". Trial merges with part6-render/app/sim: rc 0, no CONFLICT. Task done; final report sent.
