# refix-tools: second pass over the tools team's commits (worktree /home/user/hd-wt/tools, branch part6-tools)

Start: HEAD 5b1b502. Ten problems from two reviewers (review-tools-completeness.md, review-tools-regressions.md).
Plan: take each in turn, re-derive in code, fix as a new commit or skip with reason; then smoke.js + uicheck.

## 1 checks-silence-late-surges-miscounted-in-text (tools/checks.js, silence check, the verdict line)
Real: `late++; continue;` comes before `n++`, so `${n} surges called` leaves the late ones out and the detail says "none called" when only late ones were.
Changed the verdict line: `${n + late} surges called`, detail falls back to n ? 'each was followed by quiet' : late ? 'none could be judged' : 'none called in these battles'.
node --check clean. Running `flock /tmp/hd-cpu.lock node tools/checks.js silence` in the background -> scratchpad/refix-tools/silence.txt. NOT YET COMMITTED (waiting for the run).

## 3 gitignore-readme-out-dir (docs/engine-redesign.md:64)
Real: `git check-ignore out/dir/x.png` rc=1; shots/lab/x.png is ignored (.gitignore:4). Changed the example to `--plot shots/lab`. No other example writes to out/ (grep README, docs/*.md, tools).
Committed (see git log: "docs/engine-redesign.md: the lab's --plot example ..."). To do when the cpu lock is free: run the documented command once, see PNGs under shots/lab, remove them.

Next: 4 readme generate.js (must not touch README lines 288-295: a trial `git merge-file` with part6-render's README conflicts if a paragraph is added after them;
put it in the src/render bullet of "How it works", lines 313-314, which neither part6-render nor part6-app touches), then 2 vercelignore, 6 engines, then the skip items (5, 7, 8, 9, 10) with their present state.

## 4 readme-unit-models-stale (README.md "How it works", src/render bullet)
Real: grep generate.js README.md -> no hit at 5b1b502. A paragraph added under "Unit models from files" conflicts with part6-render's README in a trial
`git merge-file` (scratchpad/refix-tools/README.B). Put instead at the end of the src/render bullet: "(`assets.js` loads them, and the skinned path in `renderer.js`
draws them; `tools/assets/generate.js` makes a new one, from its concept prompt to its pack)". Trial merge with part6-render's and then part6-app's README: rc=0 both.
Wording checked against generate.js's header (concept prompt -> Meshy -> import.js -> build.js). Commit 2889de0.

## 2 vercelignore-ships-unused-art (.vercelignore)
Real: 3cdbddb added `assets/units/*` + `!assets/units/atlas.webp`; both checkers left the paintings to the owner; no preview deployment can be looked at from here (no push, no deploy).
Took the two lines out and reworded the comment (paintings stay on the deployment until the owner says). Kept assets/splash/loading-source.webp and assets/support.
Check with git's matcher (core.excludesFile=.vercelignore, check-ignore --no-index): atlas.webp, rifle.webp, loading-wide.webp deployed; loading-source.webp, support/air.webp excluded.
Sizes: assets/units 8.26 MB in all (atlas 0.18 MB), loading-source 0.45 MB, assets/support 1.14 MB. For the owner: assets/support is loaded by nothing (grep index.html css src sw.js).
Committed (".vercelignore no longer takes the 26 full-size paintings off ...").

Next: 6 engines in package.json (look up what Vercel does with engines.node), then the skip items with their present state in the other worktrees; silence run still going.

## 6 plot-node-version (package.json engines)
Real: c9e5205 added "engines": { "node": ">=22.2" }; site checker V9 (verify-site.md:48) said "Vercel reads engines.node; skip or pin deliberately ... test script only".
Vercel's docs (functions/runtimes/node-js/node-js-versions, read through the Vercel docs search): engines#node in package.json overrides the version selected in Project Settings.
(That an open range also follows new majors and prints a build warning is my recollection, not in the excerpt read.)
No preview deployment can be made from here, so took the field out (the state before the review); README:351 keeps "The tools need Node 22.2 or later".
npm test after: golden --quick identical, maplint 8 of 8. Committed ("package.json loses the "engines" field again ..."; amended once to trim the message, my own commit).
For the owner: if the field is wanted, "22.x" is the form Vercel documents.

Next: skip items 5, 7, 8, 9, 10: record present state in the other worktrees; then commit 1 when the silence run ends; then lab example run; smoke.js; uicheck.

## 1 (more) wording shown without a run: scratchpad/refix-tools/silence-text.mjs evaluates the verdict line of a given checks.js for chosen counts.
Before (HEAD): judged 3 late 1 -> "3 surges called; ...; 1 too late"; judged 0 late 1 -> "0 surges called; ...; 1 too late" over "none called in these battles".
After: "4 surges called; ...; 1 too late" / "1 surges called; ...; 1 too late" over "none could be judged"; judged 0 late 0 unchanged ("none called in these battles"); a failing case still FAIL with its note.

## Skips established (state at 22:50, heads: app be37bb8, render a7a094f, sim 20d7bff)
- 8 assets-ready-excludes-props: /home/user/hd-wt/render/src/render/assets.js:66 still `if (progress) progress(++done, names.length);`, :68 `return done;`; src/main.js:1484 passes null.
  A one-line fix made in the tools worktree (src/render/assets.js:60 here) CONFLICTS with part6-render's version in a trial git merge-file (render changed the lines next to it),
  so not made here. For the coordinator: on part6-render line 66 -> `done++; if (progress) progress(done, names.length);`.
- 9 tools-unused-imports (src half): `function travel(type, dist)` at src/sim/warlord.js:34 in all four worktrees. It is a confirmed finding on the sim team's lists
  (verify-warlord-director.md:107 "delete travel(), gdef ..."; verify-xcut-determinism.md:66 F8), whose fix stages have not run yet (no fix-warlord-director.md / fix-xcut-determinism.md in notes/).
  Not deleted here: the sim team's file, and its own planned edit deletes more around it (gdef), so a deletion here would conflict.
- 10 orphaned-jsdoc-blocks (scenarios half): src/scenarios.js:106-109 still above obstacleRow's comment (110-114), groupPositions at 135, in all four worktrees.
  Confirmed on the data-tables list (verify-data-tables.md:47-48) and xcut-determinism X3 (verify-xcut-determinism.md:70); those fix stages have not run. Left to them.
- 7 build-wrap-uv-one: build.js has the fix (wrap() at lines 104 and 318); assets/game/manifest.json still names mg.96aa01e7e1.bin / mg.0f42075734.webp; tools/assets/src/mg is in the repository,
  so `node tools/assets/build.js mg` can be run in the merged tree. Not run here: it replaces two shipped files outside the team's set (owner's choice).
- 5 lab-worth-uses-nominal-points: docs/worklog.md:15 (Next item 3) still quotes 1.64 from docs/lab/after3.md; lab.js:211 caption says "both as fielded". The missing sentence belongs in the
  Part 6 entry, which this stage must leave alone. For the coordinator (figures from fix-tools-lab-misc.md:39-40: tank Worth 1.75 1.75 1.70 1.64 before -> 1.55 1.55 1.50 1.59 after, open wire ramp wall).

Running now: silence check (cpu lock), smoke.js on 5380 (browser lock) -> scratchpad/refix-tools/smoke.txt. Then: commit 1, lab example run, uicheck, look at the smoke screenshots.

## 1 committed: 37bdfd7. `flock /tmp/hd-cpu.lock node tools/checks.js silence` (4 min 22 s): "PASS  silence: 7 surges called; 0 at a sector still firing ...", "each was followed by quiet", exit 0
(no late surge in the seven battles, so the new branches are shown only by silence-text.mjs above).
## 3 checked by a run: the documented `node tools/lab.js --one ... --plot shots/lab --by company` (2 s) wrote t0000.png ... under shots/lab; git status stayed clean; shots/lab removed after.

Commits of this pass, oldest first: b8af707 (3), 2889de0 (4), c5774ce (2), 9b92cc4 (6), 37bdfd7 (1). Skipped: 5, 7, 8, 9, 10.
Left: smoke.js (queued on the browser lock behind the app team's run) -> scratchpad/refix-tools/smoke.txt; then uicheck; look at scratchpad/smoke-tools/*.png; StructuredOutput.

## Browser checks at HEAD 37bdfd7
smoke.js (5380, 5 min 41 s with the wait for the lock): {"started":true,"t":120.2,"def":501,"orc":16766}, "no page errors", exit 0. Screenshots scratchpad/smoke-tools/1-welcome.png, 2-setup.png,
3-battle.png looked at: welcome dialog; setup with the unit portraits in the list (atlas.webp loads) and the map labeled; battle at 02:00, wave 1 of 4, fires and shield walls on the field. Sane.
(Seen in 3-battle.png, not this team's: the top bar's "ATTACKERS · 14,323..." label is cut off at 1280 px wide; src/ui / css, the app team's.)
uicheck: started under the browser lock (background task bhajng9nu, waiting behind another team's browser job) -> scratchpad/refix-tools/uicheck.txt. Then StructuredOutput.

## uicheck at HEAD 37bdfd7: 9 of 9 PASS (pick 0.102 m worst; wall drags 40 of 40; box select 46 of 47; "no errors on the page: none"), exit 0 (24 min 51 s, mostly waiting for the lock).
## DONE. Five commits (b8af707, 2889de0, c5774ce, 9b92cc4, 37bdfd7), five skips (5, 7, 8, 9, 10). Worktree clean. Final answer through StructuredOutput.
