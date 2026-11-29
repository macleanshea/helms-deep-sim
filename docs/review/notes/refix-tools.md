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
