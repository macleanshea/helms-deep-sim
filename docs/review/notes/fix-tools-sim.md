# fix-tools-sim: running notes (worktree /home/user/hd-wt/tools, branch part6-tools)

Step 1. Read `git log cb4870c..HEAD`: no earlier fix commits in this worktree. Printed the list
(fixlist.js tools-sim): 20 confirmed findings. Files involved: tools/checks.js, tools/golden.js,
tools/headless.js, tools/matrix.js, tools/autopilot.js, and one export in src/scenarios.js
(resetGroupIds, for checks-tanks-layout-depend-on-order).
Order planned: headless (args, garrison/opt, captains, error path, header) -> golden (update errors,
stale keys, header) -> matrix (args, header) -> checks (stuck, silence, hunter, rifles, dead bits,
keep, limits, comment, magic numbers, tanks/layout).
Baseline to record before any edit: `node tools/golden.js` output.

Step 2. Baseline `node tools/golden.js` started under the cpu lock before any edit (output to
scratchpad/golden-tools-sim-base.txt). 4 CPUs, golden spawns headless.js children as it goes, so
headless.js, autopilot.js and src/scenarios.js are NOT edited until that run has finished.
Meanwhile checks.js (golden does not use it):

- checks-stuck-sample-float-time: FIXED a9d2dd5. play(): `t % 10 < 0.05` -> `sim.tick % 100 === 0`.
  Node sum of 0.1 over 24000 ticks: old test passes 96 of 240 marks, tick test 240.
- checks-silence-index-past-log: FIXED 1a272e8. silence check: `if (at >= log.length - 1) { late++; continue; }`
  before `n++`, and "; N too late in the battle to judge" in the verdict text. Arithmetic shown in Node:
  old code throws at index = log.length, gives NaN at log.length-1; new code skips both.
- checks-hunter-air-count: FIXED 0ac5398. hunt(): `strikes` counted on a successful callSupport, `P.hunterAir`,
  detail line prints "air strikes by the hunter N, by the stand-in M". (To be seen in a `captains` run.)
- checks-rifles-killed-target-counted-open: FIXED c275df0. `if (t < 0 || !sim.alive[t])` -> `if (t < 0)`.
  kill() in sim.js leaves grp/crewOf/x/y intact (checked by reading).
Next: checks-dead-bits, checks-keep-replays-shared-battles, checks-stated-limits-differ,
checks-comment-three-or-four-battles, the checks.js half of tools-magic-numbers-match-sim; then (after
golden baseline) headless/autopilot/scenarios/golden/matrix. Then run
`flock /tmp/hd-cpu.lock node tools/checks.js crews rifles silence stuck lanes tanks layout captains` once.

Step 3. Baseline golden (before any edit to headless/autopilot/src): all 13 identical, exit 0
(scratchpad/golden-tools-sim-base.txt).
- checks-dead-bits: FIXED 3d16f2a (x0 field, `&& i < x0.length`, `(p, w)`; `key: d.key` left, a harmless label).
- checks-keep-replays-shared-battles: FIXED ee2297a. keep check: `if (keepDoors) return;` first; hold loop takes
  `battles().find(...)` P when there is one. Being measured: scratch copies scratchpad/fts/keep-before.mjs
  (HEAD before the fix) and keep-after.mjs, imports made absolute and both PRESETS filters narrowed to
  first-night; `deep keep` run on each under the cpu lock in the background -> scratchpad/fts/keep-before.out,
  keep-after.out. Expect: before prints the keep verdict twice, after once, same "held the wall" numbers.
  If the after run differs in the keep row, revert ee2297a.
- checks-stated-limits-differ: FIXED 7c07082 (text only: "(wanted none) ... along a wall (limit 0.1%)", "(limit 31)").
- checks-comment-three-or-four-battles: FIXED (comment only). docs/baseline/checks.txt left alone (checker: a dated record).
- tools-magic-numbers-match-sim: FIXED (checks.js FINE_CELL x2; autopilot.js S_DONE, OCS / 2). Full golden still to run
  once the headless edits are in (values are identical: 2, 8, 3).
Next: src/scenarios.js resetGroupIds + checks tanks/layout; headless.js findings; golden.js; matrix.js; then full golden.

Step 4. headless.js (golden baseline done, so it may be edited). Case script scratchpad/fts/hcases.sh
(22 calls, prints exit code + first lines); outputs hcases-before.out, hcases-A.out, hcases-B.out.
- headless-captains-in-reserve-not-counted: FIXED 574e9c1. `if (sim.dir) captains += sim.dir.cmdReserve;`.
  `--max 0.05 --quiet`: first-night 3/3 (was 1/3), garrison 23/23 (was 5/23).
- headless-header-omits-garrison: FIXED 317ce33 (comment).
  (An earlier pair of commits swept the uncommitted checks.js change in with `git add -A`; they were local
  only, so I reset to 48fe9be and recommitted the two headless changes alone. Use `git add <file>` only.)
- headless-args-nan-and-missing: FIXED (commit "Headless stops on a missing or non-numeric argument"). parseArgs:
  missing value, `num()` for --seed/--max/--horde/positional seconds/HORDE env, `--opt` without `=`;
  parseArgs moved inside the try. All eight bad cases now exit 1 with one line; good cases unchanged.
- headless-garrison-opt-unvalidated: FIXED (commit "Headless refuses a --garrison or --opt key"). runBattle:
  GARRISONS, OPTION_KEYS (DEFAULT_OPTIONS minus support, plus aimSector), support.<kind> must be in
  DEFAULT_OPTIONS.support. `--garrison reff`, `--opt cprate=9`, `support.nuke=2`, `support=3` exit 1; valid
  --opt/--garrison cases print the same JSON as before.
- checks-tanks-layout-depend-on-order: change is in the working tree of tools/checks.js, NOT yet committed
  (`renumber(groups)` helper: ids 1..n by position, used by the tanks check and inside the layout loop).
  Tools-only on purpose: src/scenarios.js belongs to the other team and the only consumer of group ids is
  the jitter seed (scenarios.js:149), so the export the checker proposed is not needed. Test queued in the
  background behind the cpu lock: scratchpad/fts/ids.out (before/after x "tanks layout"/"layout tanks").
Next: headless-error-path-drops-stack (headless catch + errorLine shared with golden.js and matrix.js),
golden-update-records-errors, golden-stale-keys-never-reported, golden-header-each-challenge,
matrix-args-silently-ignored, matrix-header-example-recon; then full golden under the lock.
