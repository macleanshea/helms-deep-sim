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

Step 5.
- headless-error-path-drops-stack: FIXED 5f85620. headless.js: `usage()` marks call errors (preset, policy
  (now validated in runBattle), garrison, option, flag, numbers); catch prints err.stack for anything else;
  exported `errorLine(stderr)` used by golden.js and matrix.js. Test: scratch headless with sim.stepp():
  before "sim.stepp is not a function", after the stack; errorLine on it gives
  "TypeError: sim.stepp is not a function (at runBattle (...:58:9))"; on an uncaught error's stderr it gives the
  TypeError line where the old pick gave "Node.js v22.23.5" (scratchpad/fts/errline.mjs).
- golden-update-records-errors: FIXED 0d43e71. Scratch copies (file redirected to scratchpad/fts/golden-scratch.json,
  BATTLES replaced; they never name docs/baseline): before `--update` with an unknown preset recorded "ERROR ..."
  and exit 0, compare "all 7 identical"; after: prints the failed key, "not recorded: a battle failed", exit 1,
  file not written.
- golden-stale-keys-never-reported: FIXED 423802d. Compare without --quick prints `STALE <key>` and exits 1
  ("0 of 8 differ; 1 recorded but no longer produced"); `--quick --update` still merges; full `--update` writes
  `now` alone (stale key gone). Shown on the scratch copy, before and after.
- golden-header-each-challenge: FIXED d433966 (comment). `golden --quick`: all 6 identical.
- checks-keep-replays-shared-battles: MEASURED. first-night-only scratch, `deep keep`: before prints the keep verdict
  twice, 4 m 20 s; after once, 2 m 31 s; keep row identical ("fell back 3/3, 95% left; held the wall 3/3, 70% left"),
  deep row identical.
- checks-tanks-layout-depend-on-order: FIXED (commit "The tanks and layout checks number their groups from 1").
  scratchpad/fts/ids.out: before, tanks alone 282 blows but after layout 1459 (4 of 4 destroyed); after the fix
  282 in both orders; layout rows identical in all four runs.
- MISTAKE to report: scratchpad/fts/mcases.sh had a last case `matrix.js first-night` (a bare word). The old
  matrix ignores it and ran the full default 36 battles on all 4 cores, outside the cpu lock (several minutes).
  Case removed. It does show the defect (unknown arguments ignored).
Next: matrix-args-silently-ignored, matrix-header-example-recon; full golden; checks run
(crews rifles silence stuck lanes captains); browser smoke + uicheck.

Step 6.
- matrix-args-silently-ignored: FIXED f278484. matrix.js: argument walk (known flag + value, else usage and exit 1),
  --seeds must be a positive integer, --horde forwarded, per-cell "(n failed)" / "no result (n failed)", exit 1 when
  any battle failed. Cases in scratchpad/fts/mcases.sh; mcases-before.out / mcases-after.out. After: `--seeds 2,3`,
  `--seeds` (no value), `--preset ...`, bare `first-night`, `--seeds 0`, `--seeds 1.5` all exit 1 with usage;
  `--horde 500` now gives 499/499 attackers (was the stock 4165); a recon row gives "no result (2 failed)", exit 1.
- matrix-header-example-recon: FIXED 63a02fb. Example uses first-night,garrison "(seeds 1-5)"; default presets from
  PRESETS (same six, same order: printed and compared). `matrix --policies none --seeds 1 --max 1` runs all six.
All 20 findings handled (20 fixed, 0 skipped). Deviation from the checker's plan: tanks/layout fixed inside
tools/checks.js (renumber) instead of exporting resetGroupIds from src/scenarios.js.
Running in the background now: full golden -> scratchpad/fts/golden-final.txt, then
`node tools/checks.js crews rifles silence stuck lanes captains tanks layout` -> scratchpad/fts/checks-final.txt.
Then: browser smoke (port 5380) and tools/uicheck.js under /tmp/hd-browser.lock; read the screenshots.

Step 7. Final checks (all at HEAD 63a02fb, worktree clean).
- Full `flock /tmp/hd-cpu.lock node tools/golden.js`: all 13 identical, exit 0; output is byte-identical to the
  baseline taken before any edit (scratchpad/fts/golden-final.txt vs scratchpad/golden-tools-sim-base.txt).
- `node tools/checks.js crews rifles silence stuck lanes captains tanks layout` (7 m 42 s under the cpu lock):
  15 of 15 passed (scratchpad/fts/checks-final.txt). stuck: n60 2, worst 90 s (the checker's numbers with the
  tick test). rifles: 1% far (86% exposed, 13% near shields of 145,967). silence: 7 surges, none late.
  captains: "air strikes by the hunter 3, by the stand-in 4". lanes text shows "(limit 0.1%)" and "(limit 31)".
  tanks 282 blows. keep/deep not run whole (29 battles); measured on the one-preset scratch copy instead.
- Browser smoke (port 5380): {"started":true,"t":120.3,"def":501,"orc":16766}, no page errors; screenshots
  1-welcome, 2-setup, 3-battle in scratchpad/smoke-tools look right (setup panel and map; battle at 02:00 with HUD).
- `tools/uicheck.js`: every line PASS, "no errors on the page", exit 0.
Done: 20 fixed, 0 skipped, no golden line moved. Nothing pushed.
