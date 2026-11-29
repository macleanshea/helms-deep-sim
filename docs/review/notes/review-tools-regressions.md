# Review of the tools worktree (/home/user/hd-wt/tools, branch part6-tools) -- lens: REGRESSIONS

Task: read-only review of the 63 commits cb4870c..HEAD (5b1b502). Change nothing in the worktree.
Step 1 (started): read `git log --stat`, then each commit's diff oldest first, grouped by file:
 checks.js/autopilot.js -> headless/golden/matrix -> lab/plot/shots/uicheck/browser/maplint -> tools/assets -> sw.js/server.js/site -> docs.
For each: try to break it (callers, second sites, 0-valued team/index, leaks, wording).

## Read so far (no regression established yet)
- checks.js + autopilot.js (a9d2dd5..48fe9be, 2c054a1): re-derived each. OCS is 16, so `OCS / 2` = the old 8. rifle hook: kill() keeps grp/crewOf/x/y and the slot is
  only pushed on `free` at the end of kill(), so reading the dead target after fire() is sound. stuck test sits inside the `tick % 10` block. x0 is sized sim.x.length.
  buildPreset resets nextId, so shared battles = the ones keep used to replay. renumber: group id is read only at scenarios.js:149 (jitter seed).
- headless.js: OPTION_KEYS covers every `opt.<key>` the sim reads (grep: aimSector ammoMult cpCap cpRate cpStart dawn morale rout sandbox seed support). runBattle has no
  caller outside headless.js. dir.cmdReserve is decremented when a wave comes on (director.js:121).
- golden.js, matrix.js: read; nothing found by reading. To run: matrix through a pipe with --max 1, golden --quick.
- lab.js / plot.js / shots.js / uicheck.js / browser.js / maplint.js: eslint no-undef over tools/*.js, tools/assets/*.js, server.js, sw.js: only browser globals
  inside page.evaluate. `node tools/maplint.js`: 8 of 8 passed.
- tools/assets: prop flag read only by build.js `all`, generate.js:113, prop.js:46; every prop recipe has `rigid`, so generate.js's second build call (line 145) needs no guard.
  manifest.json == old manifest minus "bytes" (script), every named file on disk, nothing reads bytes.
- site: sw.js, server.js, .vercelignore, package.json read. Site loads only assets/units/atlas.webp and assets/splash/loading-{phone,tall,wide}.webp (grep in all four worktrees).
Next: docs diffs (README, roadmap) against the code; then run: golden --quick, npm test, matrix/headless/lab/plot edge cases, shots --compare under the CSP server, uicheck.
