# Review (completeness lens) of the tools worktree /home/user/hd-wt/tools, branch part6-tools
Step 1: read git log cb4870c..HEAD (63 commits). Next: for each area (tools-sim, tools-lab-misc, tools-assets, site, docs) print fixlist and fix notes, map finding ids to commits, list any id that is neither fixed nor skipped.

## tools-sim (20 findings; fix notes say 20 fixed, 0 skipped; commits a9d2dd5..63a02fb)
Read fixlist, fix notes, and the combined diff cb4870c..63a02fb of checks.js, autopilot.js, headless.js, golden.js, matrix.js.
All 20 ids map to a change that matches the checker's plan. One deviation (tanks/layout: renumber() in tools/checks.js instead of
resetGroupIds export in src/scenarios.js) is tools-only and cures the defect per the fix notes' ids.out (282 blows in both orders).
To verify still: (a) runBattle's new allow-lists (policy, garrison, opt keys) against other callers (lab.js, plot.js) - regression risk;
(b) other hand-built scenarios in checks.js; (c) re-run headless bad-argument cases and golden at HEAD.
Next: tools-lab-misc list + notes + diffs.

## tools-lab-misc (18 findings; fix notes: 17 fixed, 1 partly (shots-baseline-dir-missing); commits 15cf1ad..f7e754f)
Read fixlist, fix notes, combined diff 63a02fb..f7e754f. Every id maps to a change that follows the checker's plan.
- shots-baseline-dir-missing: the lab-misc stage did only the README `out` -> shots/ examples; the citations of docs/baseline/shots
  were fixed later by 1f250cc (docs stage) - to confirm when reading that commit. `.gitignore` anchoring `/shots/` (checker: "independently") - to check.
- lab-worth-uses-nominal-points: code fixed (85112c6). Checker also asked for a line in docs/worklog.md saying Worth tables are computed
  from fielded sizes from this commit on; not written (worklog is off limits to the fix agents). To report for the coordinator.
- tools-copied-constants: lab.js colsFor copy and buildSetup map positions left, as the checker said.
Next: tools-assets.

## tools-assets (12 findings; fix notes: 9 fixed, 1 partly (build-wrap-uv-one: mg not rebuilt), 2 skipped (src/render/assets.js, done on part6-render); commits 0ebd9ce..a1f9efa)
Read fixlist, fix notes, diff f7e754f..a1f9efa.
- All tools/assets code changes match the checker's plans. grep: recipe.prop read only at build.js:434, generate.js:113, prop.js:46.
- build-wrap-uv-one: code fixed c3daea0; mg pack not rebuilt (packs are outside the team's file set; rebuild deletes two shipped files) -> allowed skip; coordinator/owner item.
- assets-ready-excludes-props / assets-orphaned-jsdoc: skipped here; render worktree has e265eea and f9b4da7 (seen in its git log). RESIDUE: /home/user/hd-wt/render/src/render/assets.js:66
  still `if (progress) progress(++done, names.length);` and returns done -> resolves to 0 from main.js (progress null), while the @returns says the number attempted. Half of the finding not done anywhere.
- readme-unit-models-stale (a1f9efa): paragraph is the render branch's text; fortress pieces/patina/prop.js/patina.py added to the structures.js bullet. RESIDUE: generate.js is named nowhere in README.md
  (grep at HEAD: no hit), though the checker's plan lists it in the pipeline. Low.
Next: site list + notes + diff a1f9efa..d574e6a (roughly: 38f1dd3? no - sw commits cb8a1bc, ce4198d, ab94c94, 86f5e19, cfcdf09, 3cdbddb, 9f919c0, d574e6a, e32c0c9, 1392c3c, 187cebb).
